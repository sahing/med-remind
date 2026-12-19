import { getStore } from '@netlify/blobs';
import { makeHandler } from '../staging.mjs';

const storage=()=>getStore({name:'medremind-test-v1',consistency:'strong'});
export default (request,context)=>makeHandler({env:process.env,getStore:storage})(request,context);

export const config={path:[
 '/', '/index.html', '/app.js', '/style.css', '/sw.js', '/manifest.webmanifest',
 '/icon.svg', '/icon-192.png', '/icon-512.png', '/offline.js',
 '/setup', '/setup/', '/register', '/register/', '/login', '/login/',
 '/app', '/app/', '/admin', '/admin/', '/privacy', '/terms', '/t/*', '/api/*'
]};
