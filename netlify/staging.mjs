import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createApp } from '../app.mjs';
import { cryptoBox, equal, err, hash } from '../domain.mjs';
import { password, verify } from '../core.mjs';

const security = {
 'Cache-Control':'private, no-store', 'Netlify-CDN-Cache-Control':'no-store',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
 'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff',
 'X-Robots-Tag':'noindex, nofollow','Permissions-Policy':'camera=(), microphone=(), geolocation=()',
};
const media = {'index.html':'text/html; charset=utf-8','app.js':'text/javascript; charset=utf-8','style.css':'text/css; charset=utf-8','sw.js':'text/javascript; charset=utf-8','manifest.webmanifest':'application/manifest+json','icon.svg':'image/svg+xml','icon-192.png':'image/png','icon-512.png':'image/png','offline.js':'text/javascript; charset=utf-8'};
const pagePath = /^\/(?:setup|register|login|app|admin|privacy|terms|t\/[a-f0-9-]+\.[A-Za-z0-9_-]+)\/?$/;
const dataLimit=700_000, requestLimit=300_000;
export class BlobState {
 constructor(store,key,box){this.store=store;this.key=key;this.box=box;}
 async read(initial){
  const row=await this.store.getWithMetadata(this.key,{type:'text'});
  if(row&&!row.etag)throw err('Staging persistence is unavailable.',503);
  return {etag:row?.etag,data:row?this.box.open(row.data):initial()};
 }
 async update(initial,fn){
  for(let i=0;i<7;i++){
   const {etag,data}=await this.read(initial);
   const result=fn(data), sealed=this.box.seal(data);
   if(sealed.length>dataLimit)throw err('Staging storage limit reached.',413);
   const written=await this.store.set(this.key,sealed,etag?{onlyIfMatch:etag}:{onlyIfNew:true});
   if(written.modified)return result;
  }
  throw err('Concurrent update. Please retry.',409);
 }
}
function settings(env){
 const raw=env.APP_ORIGIN||env.URL, url=new URL(raw);
 if(url.origin!==raw||url.protocol!=='https:'||!/^([a-f0-9]{64})$/i.test(env.DATA_KEY??'')||
    !['SETUP_TOKEN','STAGING_GATE','CRON_SECRET'].every(k=>/^[A-Za-z0-9_-]{32,128}$/.test(env[k]??'')))
   throw Error('Missing staging settings');
 return {origin:url.origin,box:cryptoBox(env.DATA_KEY)};
}
function application(env,store,{origin,box}){
 const state=key=>new BlobState(store,key,box);
 return createApp({
  env:{SETUP_TOKEN:env.SETUP_TOKEN,CRON_SECRET:env.CRON_SECRET},mode:'staging',origin,password,verify,
  control:state('control'),getTenant:shop=>state('pharmacy/'+shop.id),
  async rate(req,key,max=12){
   const value=state('rate/'+hash(req.socket.remoteAddress)+':'+key);
   const allow=await value.update(()=>({n:0,until:0}),r=>{
    const now=Date.now(); if(r.until<now){r.n=0;r.until=now+600_000;}
    if(r.n>=max)return false;
    r.n++;return true;
   });
   if(!allow)throw err('Too many attempts. Try again later.',429);
  }
 });
}
const response=(body,status,headers={})=>new Response(body,{status,headers:{...security,...headers}});
const error=(status,message,api)=>response(api?JSON.stringify({error:message}):message,status,
 {'Content-Type':api?'application/json; charset=utf-8':'text/plain; charset=utf-8'});
function authorized(request,env){
 const auth=request.headers.get('Authorization')??'';
 if(!auth.startsWith('Basic ')||auth.length>1024)return false;
 return equal(Buffer.from(auth.slice(6),'base64').toString('utf8'),'review:'+env.STAGING_GATE);
}
export function makeHandler({env,getStore,assets=resolve('public')}){
 return async function(request,context={}){
  const u=new URL(request.url), api=u.pathname.startsWith('/api/');
  let config;
  try{config=settings(env);}catch{return error(503,'MedRemind staging is not configured.',api);}
  if(u.origin!==config.origin)return error(404,'Not found',api);
  if(!authorized(request,env))return response('Private MedRemind staging.',401,{
   'WWW-Authenticate':'Basic realm="MedRemind staging", charset="UTF-8"',
   'Content-Type':'text/plain; charset=utf-8'
  });
  if(u.pathname==='/api/cron')return error(404,'Not found',true);
  if(!api){
   if(!['GET','HEAD'].includes(request.method))return error(405,'Method not allowed',false);
   const file=(u.pathname==='/'||pagePath.test(u.pathname))?'index.html':u.pathname.slice(1);
   if(!Object.hasOwn(media,file))return error(404,'Not found',false);
   return response(request.method==='HEAD'?null:await readFile(resolve(assets,file)),200,{'Content-Type':media[file]});
  }
  if(request.method==='POST'&&!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')??''))
   return error(415,'Use JSON.',true);
  if(Number(request.headers.get('Content-Length'))>requestLimit)return error(413,'Request too large',true);
  const incoming={method:request.method,url:u.pathname+u.search,headers:Object.fromEntries(request.headers),
   socket:{remoteAddress:context.ip||'unavailable'},
   async *[Symbol.asyncIterator](){
    if(!request.body)return;
    const reader=request.body.getReader(),decoder=new TextDecoder();let n=0;
    try{
     while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;
      if(n>requestLimit){await reader.cancel();throw err('Request too large',413);}
      yield decoder.decode(value,{stream:true});
     }
     yield decoder.decode();
    }finally{reader.releaseLock();}
   }
  };
  const headers=new Headers(security);let status=200,content=null;
  const outgoing={headersSent:false,setHeader:(k,v)=>headers.set(k,v),
   writeHead:(n,h={})=>{status=n;for(const [k,v] of Object.entries(h))headers.set(k,v);outgoing.headersSent=true;},
   end:(value)=>{content=value??null;outgoing.headersSent=true;}
  };
  try{await application(env,getStore(),config).handle(incoming,outgoing);}
  catch{return error(503,'Staging persistence is unavailable.',true);}
  headers.set('Cache-Control',security['Cache-Control']);
  return new Response(content,{status,headers});
 };
}
export function runScheduled(env,getStore){return application(env,getStore(),settings(env)).runJob();}
