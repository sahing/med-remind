import http from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import {join,extname,resolve} from 'node:path';
import {cryptoBox,Store,password,verify,err} from './core.mjs';
import {createApp} from './app.mjs';
const env=process.env, mode=env.MODE||'local', remote=mode==='supabase', staging=mode==='staging', hosted=remote||staging, port=Number(env.PORT||3000), origin=env.APP_ORIGIN||(staging?env.RENDER_EXTERNAL_URL:null)||`http://localhost:${port}`, dataDir=resolve(env.DATA_DIR||'data'), box=cryptoBox(env.DATA_KEY);
if(!['local','supabase','staging'].includes(mode)||!env.SETUP_TOKEN||env.SETUP_TOKEN.length<32||!env.CRON_SECRET||env.CRON_SECRET.length<32)throw Error('Run npm run init or configure strong SETUP_TOKEN, DATA_KEY and CRON_SECRET.');
if(remote&&(!origin.startsWith('https://')||!env.CONTROL_SUPABASE_URL||!env.CONTROL_SUPABASE_SECRET_KEY||!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET||!env.SUPABASE_OAUTH_CLIENT_ID||!env.SUPABASE_OAUTH_CLIENT_SECRET))throw Error('Production requires HTTPS, central Supabase and OAuth configuration.');
if(!hosted&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))throw Error('Local mode is loopback-only.');
if(staging&&(!/^https:\/\/[^/]+$/.test(origin)||env.GOOGLE_CLIENT_ID||env.SUPABASE_OAUTH_CLIENT_ID))throw Error('Staging requires an HTTPS origin and no external OAuth credentials.');
mkdirSync(dataDir,{recursive:true,mode:0o700});
const control=new Store({dir:join(dataDir,'control'),box,url:remote?env.CONTROL_SUPABASE_URL:undefined,key:env.CONTROL_SUPABASE_SECRET_KEY});

const stores=new Map();
function getTenant(s){
 const key=s.id+':'+(s.projectKey||'local');
 if(!stores.has(key))stores.set(key,new Store({dir:join(dataDir,'shops',s.id),box,url:remote?`https://${s.projectRef}.supabase.co`:undefined,key:s.projectKey,table:'medremind_tenant'}));
 return stores.get(key);
}
const rates=new Map();function rate(req,key,max=12){const k=req.socket.remoteAddress+':'+key,now=Date.now();let v=rates.get(k);if(!v||v.until<now)v={n:0,until:now+600000};v.n++;rates.set(k,v);if(v.n>max)throw err('Too many attempts. Try again later.',429)}
setInterval(()=>{for(const [k,v] of rates)if(v.until<Date.now())rates.delete(k)},600000).unref();
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};

function serveAsset(req,res,p){const m=req.method; if(!p.startsWith('/api/')){if(m!=='GET'&&m!=='HEAD')throw err('Method not allowed',405);const file=/^\/(app\.js|style\.css|sw\.js|manifest\.webmanifest|icon\.svg|icon-192\.png|icon-512\.png|offline\.js)$/.test(p)?p.slice(1):'index.html';res.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':file==='index.html'?'no-cache':'public, max-age=300'});return res.end(readFileSync(join('public',file)))}
}
const {handle,runJob}=createApp({env,mode,origin,control,getTenant,rate,password,verify,serveAsset,tenantSchema:()=>readFileSync('sql/tenant.sql','utf8')});
const interval=setInterval(()=>runJob().catch(()=>{}),60000);interval.unref();
const server=http.createServer(handle);
server.listen(port,hosted?'0.0.0.0':'127.0.0.1',()=>console.log(`MedRemind ${mode} mode: ${origin}`));
