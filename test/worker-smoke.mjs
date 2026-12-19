import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { today,addDays } from '../domain.mjs';

const v=Object.fromEntries(readFileSync('.dev.vars','utf8').trim().split('\n').map(x=>x.split('=')));
const transport=v.APP_ORIGIN;
const basic='Basic '+Buffer.from('review:'+v.STAGING_GATE).toString('base64');
const options={headers:{Authorization:basic}};
const boot=await fetch(transport+'/api/bootstrap');
assert.equal(boot.status,401);
assert.match(boot.headers.get('www-authenticate'),/^Basic/);
const root=await fetch(transport+'/setup',options);
assert.equal(root.status,200);
assert.match(await root.text(),/MedRemind/);
assert.match(root.headers.get('cache-control'),/no-store/);
assert.equal((await fetch(transport+'/.dev.vars',options)).status,404);
assert.equal((await fetch(transport+'/app.js',options)).status,200);

function client(){
 let cookie='';
 return async(path,body,origin=v.APP_ORIGIN)=>{
  const resp=await fetch(transport+'/api/'+path,{
   method:body===undefined?'GET':'POST',
   headers:{Authorization:basic,Origin:origin,Cookie:cookie,'Content-Type':'application/json'},
   ...(body===undefined?{}:{body:JSON.stringify(body)})
  });
  const c=resp.headers.get('set-cookie');
  if(c){assert.match(c,/Secure/);assert.match(c,/HttpOnly/);cookie=c.split(';')[0];}
  return {status:resp.status,data:await resp.json()};
 };
}
const owner=client(),a=client(),b=client();
const password='test-only sample passphrase 6425';
const post=(email,extra={})=>({email,password,name:'Fictional '+email,...extra});
const setup=post('owner@example.test',{token:v.SETUP_TOKEN});
if(process.argv.includes('--after-restart')){
 assert.equal((await owner('bootstrap')).data.configured,true);
 assert.equal((await owner('login',post('owner@example.test'))).status,200);
 assert.equal((await a('login',post('a@example.test'))).status,200);
 assert.equal((await a('shop/data')).data.customers.length,1);
 assert.equal((await owner('admin')).data.shops.length,2);
 console.log('PASS: durable records and credentials survive restart');
}else{
 assert.equal((await owner('bootstrap')).data.configured,false);
 assert.equal((await a('register',post('a@example.test'))).status,503);
 assert.equal((await owner('setup',setup,'https://wrong.example.test')).status,403);
 assert.equal((await owner('setup',{...setup,token:'wrong'})).status,403);
 assert.equal((await owner('setup',setup)).status,200);
 assert.equal((await owner('setup',setup)).status,409);
 assert.equal((await a('register',post('someone@example.com'))).status,400);
 for(const [c,n] of [[a,'a'],[b,'b']]){
  const reg=await c('register',post(n+'@example.test'));
  assert.equal(reg.status,200,JSON.stringify(reg));
  assert.equal((await c('shop/profile',{name:'Sample Pharmacy '+n,phone:'9999999999',language:'en'})).status,200);
 }
 assert.equal((await a('admin')).status,401);
 const aId=(await a('bootstrap')).data.shop.id;
 const bId=(await b('bootstrap')).data.shop.id;
 assert.equal((await b('admin/pricing',{id:aId,price:0})).status,401);
 for (const invalid of [-1,0.5,'29',100001]) assert.equal((await owner('admin/pricing',{id:aId,price:invalid})).status,400);
 assert.equal((await owner('admin/pricing',{price:29})).status,200);
 assert.equal((await a('bootstrap')).data.price,29);
 assert.equal((await b('bootstrap')).data.shop.plan,99);
 assert.equal((await owner('admin/pricing',{id:bId,price:29})).status,200);
 assert.equal((await b('shop/payment',{reference:'FICTITIOUS-29'})).status,200);
 for (const price of [99,0,49]){
  assert.equal((await owner('admin/pricing',{id:aId,price})).status,200);
  assert.equal((await a('bootstrap')).data.shop.plan,price);
  assert.equal((await b('bootstrap')).data.shop.plan,29);
  if(price===0){
   assert.equal((await a('bootstrap')).data.shop.usable,true);
   assert.equal((await a('shop/payment',{reference:'FICTITIOUS-FREE'})).status,409);
   assert.equal((await owner('admin/shop',{id:aId,action:'suspend'})).status,200);
   assert.equal((await a('bootstrap')).data.shop.usable,false);
   assert.equal((await owner('admin/shop',{id:aId,action:'activate'})).status,200);
  }else if (price===99){
   assert.equal((await a('shop/payment',{reference:'FICTITIOUS-99'})).status,200);
  }
 }

 const sale={action:'sale',customer:{name:'Test Example',phone:'9999999999',consent:true},items:[{name:'Sample medicine',days:30,date:addDays(today(),-30)}],operationId:'unique'};
 const result=await a('shop/action',sale);
 assert.equal(result.status,200,JSON.stringify(result));const p=result.data.purchases[0];assert.equal(p.refill,today());
 assert.equal((await b('shop/data')).data.customers.length,0);
 assert.equal((await b('shop/action',{action:'openReminder',purchaseId:p.id})).status,403);
 const msg=await a('shop/action',{action:'openReminder',purchaseId:p.id});assert.equal(msg.status,200);
 assert.ok(msg.data.url.startsWith(v.APP_ORIGIN+'/t/'));
 assert.equal((await a('shop/action',{action:'confirmSent',id:msg.data.id})).status,200);
 const publicToken=new URL(msg.data.url).pathname.slice(3);
 assert.equal((await b('public',{token:publicToken,action:'optout'})).status,200);
 assert.equal((await a('shop/action',{action:'openReminder',purchaseId:p.id})).status,403);
 assert.equal((await a('shop/payment',{reference:'TEST-1234'})).status,200);
 const dashboard=(await owner('admin')).data;assert.equal(dashboard.shops.length,2);
 assert.ok(!JSON.stringify(dashboard).includes('Test Example'));
 assert.deepEqual(dashboard.payments.map(p=>p.amount),[49,99,29]);
 assert.deepEqual((await b('shop/data')).data.payments.map(p=>p.amount),[29]);

 assert.equal((await owner('admin/payment',{id:dashboard.payments[0].id,status:'approved'})).status,200);
 assert.equal((await owner('admin/payment',{id:dashboard.payments[0].id,status:'approved'})).status,409);
 const sid=(await a('bootstrap')).data.shop.id;
 assert.equal((await owner('admin/shop',{id:sid,action:'suspend'})).status,200);
 assert.equal((await a('shop/action',sale)).status,403);
 assert.equal((await a('shop/data')).data.customers.length,1);
 console.log('PASS: private gate, protected setup, two isolated pharmacies, sale, refill opt-out, ₹0/29/49/99 pricing, payment approval and suspension');
}
