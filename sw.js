/* offline play: always try the network first so updates show up, fall back to the saved copy */
const CACHE='natta-v1',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  /* only the game and its fonts; scores and matchmaking always go to the network */
  if(r.method!=='GET'||(u.origin!==location.origin&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  const key=r.mode==='navigate'?'./':r;
  e.respondWith(fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(key,copy))}return res})
    .catch(()=>caches.match(key).then(hit=>hit||Response.error())));
});
