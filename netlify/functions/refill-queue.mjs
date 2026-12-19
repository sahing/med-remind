import { getStore } from '@netlify/blobs';
import { runScheduled } from '../staging.mjs';

export default async ()=>{
 const getTestStore=()=>getStore({name:'medremind-test-v1',consistency:'strong'});
 await runScheduled(process.env,getTestStore);
 return new Response(null,{status:204});
};
export const config={schedule:'0 * * * *'};
