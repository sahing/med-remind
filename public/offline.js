// Optional trusted-device cache. A passphrase is required on each new page session.
let key=null, current=null;
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('medremind-private-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('vault');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function op(mode,fn){const d=await db();return new Promise((ok,no)=>{const t=d.transaction('vault',mode),r=fn(t.objectStore('vault'));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=()=>{d.close();no(t.error)}})}
const get=()=>op('readonly',s=>s.get('cache')),put=v=>op('readwrite',s=>s.put(v,'cache'));
const bytes=x=>new Uint8Array(x), enc=new TextEncoder(),dec=new TextDecoder();
async function derive(pass,salt){const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(salt),iterations:310000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
export async function exists(){return !!await get()}
export async function enable(pass,data){if(pass.length<12)throw Error('Use a passphrase of at least 12 characters.');if(await exists())throw Error('Unlock or clear the existing offline vault first.');const salt=crypto.getRandomValues(new Uint8Array(16));key=await derive(pass,salt);current={salt:[...salt],data,queue:[]};await persist()}
export async function unlock(pass){const v=await get();if(!v)throw Error('No offline vault found.');const k=await derive(pass,v.salt);try{const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(v.iv)},k,bytes(v.cipher));current={salt:v.salt,...JSON.parse(dec.decode(plain))};key=k;return current}catch{throw Error('Incorrect offline passphrase.')}}
async function persist(){if(!key||!current)return;const iv=crypto.getRandomValues(new Uint8Array(12));const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify({data:current.data,queue:current.queue})));await put({salt:current.salt,iv:[...iv],cipher:[...new Uint8Array(cipher)]})}
export const unlocked=()=>!!key;export const snapshot=()=>current;
export async function refresh(data){if(!current||current.data.shop.id!==data.shop.id)return;current.data=data;await persist()}
export async function enqueue(payload){if(!current)throw Error('Unlock offline vault first.');current.queue.push(payload);await persist()}
export async function shift(){current.queue.shift();await persist()}
export async function clear(){key=null;current=null;await op('readwrite',s=>s.delete('cache'))}
export function lock(){key=null;current=null}
