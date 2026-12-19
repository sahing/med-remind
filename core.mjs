import {randomBytes,scryptSync} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {err,equal} from './domain.mjs';
export * from './domain.mjs';
export function password(p){if(typeof p!=='string'||p.length<12||p.length>128)throw err('Password must be 12–128 characters.');const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(p,salt,64).toString('hex')}
export function verify(p,h){if(typeof p!=='string'||p.length>128||!h)return false;const [s,k]=h.split(':');return equal(scryptSync(p,s,64).toString('hex'),k)}
export class Store{
 constructor({dir,box,url,key,table='medremind_control'}){this.box=box;this.url=url;this.key=key;this.table=table;if(!url){mkdirSync(dir,{recursive:true,mode:0o700});this.db=new DatabaseSync(join(dir,'state.sqlite'));this.db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS state (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, ciphertext TEXT NOT NULL)')}}
 async request(path,options={}){const headers={apikey:this.key,'Content-Type':'application/json',...(this.key.startsWith('ey')?{Authorization:'Bearer '+this.key}:{}),...options.headers};const r=await fetch(this.url+'/rest/v1/'+this.table+path,{...options,headers,signal:AbortSignal.timeout(20000)});if(!r.ok)throw err('Database unavailable ('+r.status+').',503);const text=await r.text();return text?JSON.parse(text):null}
 async read(initial){let row;if(this.db){row=this.db.prepare('SELECT * FROM state WHERE id=?').get('main');if(!row){this.db.prepare('INSERT OR IGNORE INTO state VALUES(?,?,?)').run('main',0,this.box.seal(initial()));row=this.db.prepare('SELECT * FROM state WHERE id=?').get('main')}}else{row=(await this.request('?id=eq.main&select=*'))[0];if(!row){await this.request('?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify({id:'main',revision:0,ciphertext:this.box.seal(initial())})});row=(await this.request('?id=eq.main&select=*'))[0]}}return {revision:Number(row.revision),data:this.box.open(row.ciphertext)}}
 async update(initial,fn){for(let i=0;i<6;i++){const {revision,data}=await this.read(initial);const result=fn(data);const ciphertext=this.box.seal(data);let ok;if(this.db)ok=this.db.prepare('UPDATE state SET revision=?,ciphertext=? WHERE id=? AND revision=?').run(revision+1,ciphertext,'main',revision).changes===1;else ok=(await this.request('?id=eq.main&revision=eq.'+revision,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({revision:revision+1,ciphertext})})).length===1;if(ok)return result}throw err('Concurrent update. Please retry.',409)}
}
