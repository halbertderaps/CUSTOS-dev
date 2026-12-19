import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)])}
const files=walk('dist').filter(f=>!f.endsWith('/sw.js')).sort()
const h=createHash('sha256');for(const f of files)h.update(f).update(readFileSync(f))
const paths=files.map(f=>'./'+f.slice(5))
writeFileSync('dist/sw.js',`
const prefix='custos:'+self.registration.scope+':';
const cacheName=prefix+'${h.digest('hex').slice(0,16)}';
const files=${JSON.stringify(paths)};
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName);
 if(r.mode==='navigate'){return (await cache.match('./index.html'))||fetch(r)}
 const found=await cache.match(r);return found||fetch(r);
 })());
});
`)
