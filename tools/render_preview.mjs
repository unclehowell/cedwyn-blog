import fs from 'node:fs';
import crypto from 'node:crypto';
const data = fs.readFileSync('worker/data.js','utf8').replace(/^export /gm,'');
const shell = fs.readFileSync('worker/shell.js','utf8').replace(/^export const /gm,'const ');
const idx = fs.readFileSync('worker/index.js','utf8').replace(/^import .*$/gm,'');
const out = 'audits/pr27-preview';
fs.rmSync(out,{recursive:true,force:true});
const files=[['/blog/','index.html'],['/blog/feed.json','feed.json'],['/blog/p/1824-the-first-record-that-names-the-house/','p/1824-the-first-record-that-names-the-house/index.html']];
for(const [f0,f] of files){const d=out+'/'+f.split('/').slice(0,-1).join('/'); if(!fs.existsSync(d))fs.mkdirSync(d,{recursive:true});}
const b='_b_'+Date.now()+'.mjs';
fs.writeFileSync(b,data+'\n'+shell+'\n'+idx);
const w=(await import('./../'+b)).default;
for(const [p,f] of files){const r=await w.fetch(new Request('https://cedwyn-274.pages.dev'+p),{},{waitUntil(){}});const t=await r.text();fs.writeFileSync(out+'/'+f,t);console.log(p,r.status,r.headers.get('content-type'),Buffer.byteLength(t),crypto.createHash('sha256').update(t).digest('hex').slice(0,32));}
fs.rmSync(b,{force:true});
