/* Offline: erst Netz (max. 3 s), sonst gespeicherte Fassung */
const C='korkenknall-10',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','bagel.woff2','bagel-ext.woff2','figtree.woff2','figtree-ext.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('korkenknall-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const old=()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?caches.match('./'):undefined));
  if(r.mode!=='navigate')return e.respondWith(old().then(x=>x||fetch(r)));
  e.respondWith(new Promise(ok=>{
    const t=setTimeout(()=>old().then(x=>x&&ok(x)),3000);
    fetch(r).then(n=>{clearTimeout(t);if(n.ok){const k=n.clone();caches.open(C).then(c=>c.put('./',k));ok(n)}else old().then(x=>ok(x||n))}).catch(()=>{clearTimeout(t);old().then(x=>ok(x||Response.error()))});
  }));
});
