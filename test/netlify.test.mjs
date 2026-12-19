import { test } from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {BlobState,makeHandler,runScheduled} from '../netlify/staging.mjs';
import {cryptoBox,today,addDays} from '../domain.mjs';

function fixture(){
 let version=0;
 const map=new Map();
 const store={
  async getWithMetadata(key){return map.get(key)??null;},
  async set(key,data,{onlyIfMatch,onlyIfNew}){
   const old=map.get(key);
   if((onlyIfNew&&old)||(onlyIfMatch&&old?.etag!==onlyIfMatch))return {modified:false};
   const etag=String(++version);map.set(key,{data,etag});return {modified:true,etag};
  }
 };
 const env={URL:'https://medremind-test.example.test'};
 for(const k of ['DATA_KEY','SETUP_TOKEN','STAGING_GATE','CRON_SECRET'])env[k]=randomBytes(32).toString('hex');
 return {env,store,map,getStore:()=>store};
}

test('Netlify Blob adapter uses conditional writes and isolated encrypted state',async()=>{
 const {env,store,map}=fixture(), box=cryptoBox(env.DATA_KEY);
 const x=new BlobState(store,'pharmacy/x',box),y=new BlobState(store,'pharmacy/y',box);
 await Promise.all([x.update(()=>({count:0}),v=>v.count++),x.update(()=>({count:0}),v=>v.count++)]);
 assert.equal((await x.read(()=>({count:0}))).data.count,2);
 assert.equal((await y.read(()=>({count:0}))).data.count,0);
 assert.ok(!map.get('pharmacy/x').data.includes('count'));
});

test('Netlify staging: gate, owner setup, pricing, two pharmacies, reminders and payment',async()=>{
 const {env,getStore,map}=fixture(),origin=env.URL;
 const auth='Basic '+Buffer.from('review:'+env.STAGING_GATE).toString('base64');
 let handle=makeHandler({env,getStore});
 const send=(path,options)=>handle(new Request(origin+path,options),{ip:'fictional-test'});
 const locked=await send('/setup');
 assert.equal(locked.status,401);
 assert.match(locked.headers.get('www-authenticate'),/^Basic/);
 assert.equal((await send('/api/cron',{headers:{Authorization:auth}})).status,404);
 assert.equal((await send('/.env',{headers:{Authorization:auth}})).status,404);
 const setupPage=await send('/setup',{headers:{Authorization:auth}});
 assert.match(await setupPage.text(),/MedRemind/);
 assert.equal(setupPage.headers.get('cache-control'),'private, no-store');
 assert.equal((await send('/app.js',{headers:{Authorization:auth}})).status,200);
 const notConfigured=makeHandler({env:{URL:origin},getStore});
 assert.equal((await notConfigured(new Request(origin+'/api/bootstrap'))).status,503);
 function browser(){
  let cookie='';
  return async(route,body,requestOrigin=origin)=>{
   const r=await send('/api/'+route,{method:body===undefined?'GET':'POST',
    headers:{Authorization:auth,Cookie:cookie,Origin:requestOrigin,'Content-Type':'application/json'},
    ...(body===undefined?{}:{body:JSON.stringify(body)})});
   const header=r.headers.get('set-cookie');
   if(header){assert.match(header,/HttpOnly/);assert.match(header,/Secure/);cookie=header.split(';')[0];}
   return {status:r.status,data:await r.json()};
  };
 }
 const owner=browser(), a=browser(), b=browser(), pw='fictional test-only password';
 const login=name=>({email:name+'@example.test',password:pw,name});
 const ownerSetup={...login('owner'),token:env.SETUP_TOKEN};
 assert.equal((await owner('setup',ownerSetup,'https://wrong.example.test')).status,403);
 assert.equal((await owner('setup',ownerSetup)).status,200);
 assert.equal((await owner('setup',ownerSetup)).status,409);
 assert.equal((await owner('admin/pricing',{price:29})).status,200);
 for(const [request,name] of [[a,'alpha'],[b,'beta']]){
  assert.equal((await request('register',login(name))).status,200);
  assert.equal((await request('shop/profile',{name:'Test Pharmacy '+name,phone:'9999999999',language:'en'})).status,200);
  assert.equal((await request('bootstrap')).data.shop.plan,29);
 }
 const aid=(await a('bootstrap')).data.shop.id;
 assert.equal((await b('admin/pricing',{id:aid,price:99})).status,401);
 for(const price of [99,0,49]){
  assert.equal((await owner('admin/pricing',{id:aid,price})).status,200);
  assert.equal((await a('bootstrap')).data.shop.plan,price);
  assert.equal((await b('bootstrap')).data.shop.plan,29);
  if(price===0)assert.equal((await a('shop/payment',{reference:'FICTIONAL-0'})).status,409);
 }
 const sale=await a('shop/action',{action:'sale',customer:{name:'Fictional customer',phone:'9999999999',consent:true},items:[{name:'Sample A',days:30,date:addDays(today(),-30)}],operationId:'sample'});
 assert.equal(sale.status,200);
 const purchase=sale.data.purchases[0];
 assert.equal(purchase.refill,today());
 await runScheduled(env,getStore);
 assert.equal((await b('shop/data')).data.customers.length,0);
 assert.equal((await b('shop/action',{action:'openReminder',purchaseId:purchase.id})).status,403);
 const reminder=await a('shop/action',{action:'openReminder',purchaseId:purchase.id});
 assert.equal(reminder.status,200);
 assert.match(reminder.data.url,/^https:\/\/medremind-test\.example\.test\/t\//);
 assert.equal((await a('shop/action',{action:'confirmSent',id:reminder.data.id})).status,200);
 assert.equal((await b('public',{token:new URL(reminder.data.url).pathname.slice(3),action:'optout'})).status,200);
 assert.equal((await a('shop/action',{action:'openReminder',purchaseId:purchase.id})).status,403);
 assert.equal((await a('shop/payment',{reference:'FICTIONAL-49'})).status,200);
 const payment=(await owner('admin')).data.payments[0];
 assert.equal(payment.amount,49);
 assert.equal((await owner('admin/payment',{id:payment.id,status:'approved'})).status,200);
 assert.equal((await owner('admin/payment',{id:payment.id,status:'approved'})).status,409);
 handle=makeHandler({env,getStore});
 const fresh=browser();
 assert.equal((await fresh('login',login('alpha'))).status,200);
 assert.equal((await fresh('shop/data')).data.customers.length,1);
 assert.equal([...map.keys()].filter(k=>k.startsWith('pharmacy/')).length,2);
});
