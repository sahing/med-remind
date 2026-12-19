import {DurableObject} from 'cloudflare:workers';
import {Buffer} from 'node:buffer';
import {createApp} from './app.mjs';
import {cryptoBox,hash,equal,err} from './domain.mjs';

const requestLimit=300_000, stateLimit=1_500_000;
const privateHeaders={
 'Cache-Control':'private, no-store',
 'X-Robots-Tag':'noindex, nofollow',
 'X-Content-Type-Options':'nosniff',
 'X-Frame-Options':'DENY',
 'Referrer-Policy':'no-referrer',
 'Strict-Transport-Security':'max-age=31536000',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
};
export class MedState extends DurableObject {
 constructor(ctx,env){
  super(ctx,env); this.sql=ctx.storage.sql;
  this.sql.exec('CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, ciphertext TEXT NOT NULL)');
  this.sql.exec('CREATE TABLE IF NOT EXISTS rate_limit (k TEXT PRIMARY KEY,n INTEGER NOT NULL,until_ms INTEGER NOT NULL)');
 }
 readRow(){return this.sql.exec('SELECT revision,ciphertext FROM app_state WHERE id=1').toArray()[0]??null;}
 initRow(ciphertext){
  this.sql.exec('INSERT OR IGNORE INTO app_state VALUES(1,0,?)',ciphertext);
  return this.readRow();
 }
 compareWrite(revision,ciphertext){
  return this.sql.exec('UPDATE app_state SET revision=revision+1,ciphertext=? WHERE id=1 AND revision=? RETURNING revision',ciphertext,revision).toArray().length===1;
 }
 allow(key,max){
  const now=Date.now();
  const row=this.sql.exec('SELECT n,until_ms FROM rate_limit WHERE k=?',key).toArray()[0];
  if(row&&row.until_ms>now&&row.n>=max)return false;
  if(row&&row.until_ms>now){this.sql.exec('UPDATE rate_limit SET n=n+1 WHERE k=?',key);}
  else{this.sql.exec('DELETE FROM rate_limit WHERE until_ms<=?',now);this.sql.exec('INSERT INTO rate_limit VALUES(?,1,?)',key,now+600_000);}
  return true;
 }
}
class EdgeStore{
 constructor(stub,box){this.stub=stub;this.box=box;}
 async read(initial){
  const row=await this.stub.readRow()??await this.stub.initRow(this.box.seal(initial()));
  return {revision:row.revision,data:this.box.open(row.ciphertext)};
 }
 async update(initial,fn){
  for(let i=0;i<6;i++){
   const {revision,data}=await this.read(initial);
   const result=fn(data), ciphertext=this.box.seal(data);
   if(ciphertext.length>stateLimit)throw err('Staging storage limit reached; export your test records.',413);
   if(await this.stub.compareWrite(revision,ciphertext))return result;
  }
  throw err('Concurrent update. Please retry.',409);
 }
}
function check(env){
 if(!/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?$/i.test(env.APP_ORIGIN??'') ||
   !/^[a-f0-9]{64}$/i.test(env.DATA_KEY??'') ||
   !/^[a-f0-9]{64}$/i.test(env.PASSWORD_PEPPER??'') ||
   !/^[A-Za-z0-9_-]{32,128}$/.test(env.SETUP_TOKEN??'') ||
   !/^[A-Za-z0-9_-]{32,128}$/.test(env.STAGING_GATE??'') ||
   !/^[A-Za-z0-9_-]{32,128}$/.test(env.CRON_SECRET??''))throw Error('Missing staging settings');
}
function application(env){
 const store=(name,box)=>new EdgeStore(env.STATE.getByName(name),box);
 const box=cryptoBox(env.DATA_KEY);
 const pepper=env.PASSWORD_PEPPER;
 // Test-only login. Use a random staging pepper in addition to unique salts.
 async function digest(p,salt){
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p+'\u0000'+pepper),'PBKDF2',false,['deriveBits']);
  return Buffer.from(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:100000,hash:'SHA-256'},k,256)).toString('hex');
 }
 async function password(p){
  if(typeof p!=='string'||p.length<12||p.length>128)throw err('Password must be 12–128 characters.');
  const salt=crypto.getRandomValues(new Uint8Array(16)),hex=Buffer.from(salt).toString('hex');
  return 'pbkdf2-v1:'+hex+':'+await digest(p,salt);
 }
 async function verify(p,h){
  if(typeof p!=='string'||p.length>128||!/^pbkdf2-v1:[a-f0-9]{32}:[a-f0-9]{64}$/.test(h??''))return false;
  const [,s,k]=h.split(':');
  return equal(await digest(p,Buffer.from(s,'hex')),k);
 }
 async function rate(req,key,max=12){
  const ipHash=hash(req.socket.remoteAddress);
  const shard=env.STATE.getByName('rate:'+ipHash.slice(0,2));
  if(!await shard.allow(ipHash+':'+key,max))throw err('Too many attempts. Try again later.',429);
 }
 return createApp({
  env:{SETUP_TOKEN:env.SETUP_TOKEN,CRON_SECRET:env.CRON_SECRET},
  mode:'staging', origin:env.APP_ORIGIN, password, verify, rate,
  control:store('control',box), getTenant:s=>store('tenant:'+s.id,box)
 });
}
function plain(s,status,headers={}){return new Response(s,{status,headers:{...privateHeaders,...headers}});}
function authorized(req,env){
 const auth=req.headers.get('Authorization')??'';
 if(!auth.startsWith('Basic ')||auth.length>1024)return false;
 try{return equal(atob(auth.slice(6)),'review:'+env.STAGING_GATE);}catch{return false;}
}
async function callApi(app,request,url){
 const headers=Object.fromEntries(request.headers);
 const method=request.method;
 if(method==='POST'&&!/^application\/json(?:\s*;|$)/i.test(headers['content-type']??''))
  return plain('{"error":"Use JSON"}',415,{'Content-Type':'application/json'});
 const input={method,url:url.pathname+url.search,headers,socket:{remoteAddress:headers['cf-connecting-ip']??'local'},
  async *[Symbol.asyncIterator](){
   if(!request.body)return;
   const reader=request.body.getReader(),decoder=new TextDecoder();let bytes=0;
   try{
    for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;
     if(bytes>requestLimit){await reader.cancel();throw err('Request too large',413);}
     yield decoder.decode(value,{stream:true});}
    yield decoder.decode();
   }finally{reader.releaseLock();}
  }
 };
 const out=new Headers(privateHeaders);let status=200,body=null;
 const res={headersSent:false,setHeader:(k,v)=>out.set(k,v),
  writeHead:(code,add={})=>{status=code;for(const [k,v] of Object.entries(add))out.set(k,v);res.headersSent=true;},
  end:(content)=>{body=content??null;res.headersSent=true;}
 };
 await app.handle(input,res);
 out.set('Cache-Control','private, no-store');
 return new Response(body,{status,headers:out});
}
export default {
 async fetch(request,env){
  const u=new URL(request.url);
  try{check(env);}catch{
   const message='MedRemind staging is not configured.';
   return u.pathname.startsWith('/api/')
    ?plain(JSON.stringify({error:message}),503,{'Content-Type':'application/json; charset=utf-8'})
    :plain(message,503);
  }
  const expected=new URL(env.APP_ORIGIN);
  // Wrangler local runs HTTP, while the configured public origin and POST Origin check remain HTTPS.
  if(u.host!==expected.host)return plain('Not found',404);
  if(!authorized(request,env))return plain('Private MedRemind staging.',401,{'WWW-Authenticate':'Basic realm="MedRemind staging", charset="UTF-8"'});
  if(u.pathname==='/api/cron')return plain('Not found',404);
  if(u.pathname.startsWith('/api/'))return callApi(application(env),request,u);
  if(!['GET','HEAD'].includes(request.method))return plain('Method not allowed',405);
  const staticFile=/^\/(app\.js|style\.css|sw\.js|manifest\.webmanifest|icon\.svg|icon-192\.png|icon-512\.png|offline\.js)$/.test(u.pathname);
  const appRoute=u.pathname==='/'||/^\/(?:setup|login|register|admin|app|privacy|terms|t\/[a-f0-9-]+\.[A-Za-z0-9_-]+)\/?$/.test(u.pathname);
  if(!staticFile&&!appRoute)return plain('Not found',404);
  if(!staticFile){u.pathname='/';u.search='';}
  const a=await env.ASSETS.fetch(new Request(u,{method:request.method}));
  const h=new Headers(a.headers);
  for(const [k,v] of Object.entries(privateHeaders))h.set(k,v);
  return new Response(a.body,{status:a.status,headers:h});
 },
 async scheduled(_event,env){
  check(env);
  await application(env).runJob();
 }
};
