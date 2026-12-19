import {randomBytes} from 'node:crypto';
import {existsSync,writeFileSync} from 'node:fs';
if(existsSync('.env')) {console.log('.env already exists; not overwritten.'); process.exit(0)}
const token=randomBytes(24).toString('hex');
writeFileSync('.env',`MODE=local\nPORT=3000\nAPP_ORIGIN=http://localhost:3000\nSETUP_TOKEN=${token}\nDATA_KEY=${randomBytes(32).toString('hex')}\nCRON_SECRET=${randomBytes(32).toString('hex')}\n`,{mode:0o600,flag:'wx'});
console.log('Private .env created. Setup token (keep private): '+token+'\nRun npm start and open http://localhost:3000/setup');
