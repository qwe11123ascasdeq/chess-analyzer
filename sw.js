// Works offline. Opens the saved copy at once, then looks for a newer version.
const C='chess',BASE=new URL('./',location).href,PAGE=BASE+'index.html',VER=BASE+'version.json';
const EXTRA=['manifest.webmanifest','icon-192.png','icon-512.png'].map(f=>BASE+f);
async function refresh(){const c=await caches.open(C),old=await c.match(VER),r=await fetch(VER,{cache:'no-store'});if(!r.ok)return;const v=await r.clone().json(),o=old&&await old.json();if(o&&o.version>=v.version&&await c.match(PAGE))return;
const p=await fetch(PAGE+'?v='+v.version,{cache:'no-store'});if(!p.ok)return;const b=await p.arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==v.sha256)return;
await c.put(PAGE,new Response(b,{headers:{'content-type':'text/html; charset=utf-8'}}));await c.put(VER,r);if(o)for(const w of await self.clients.matchAll())w.postMessage('updated')}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(EXTRA)).then(refresh))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=e.request.url;if(!u.startsWith(BASE)||e.request.method!=='GET')return;
if(e.request.mode==='navigate'&&(u.split(/[?#]/)[0]===BASE||u.startsWith(PAGE))){e.respondWith(caches.match(PAGE).then(r=>r||fetch(e.request)));e.waitUntil(refresh().catch(()=>{}))}
else if(EXTRA.includes(u))e.respondWith(caches.match(u).then(r=>r||fetch(e.request)))});
