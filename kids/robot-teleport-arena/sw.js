// Offline cache for one game. V changes whenever the game changes.
const P='kids-robot-teleport-arena-',V=P+'646d400845',CORE=["./", "boot.js", "game.js", "garage.js", "icon-192.png", "icon-512.png", "manifest.webmanifest", "people.js", "people/eye1.jpg", "people/eye2.jpg", "people/eye3.jpg", "people/eye4.jpg", "people/eyebrow001.png", "people/eyebrow010.png", "people/jacket.jpg", "people/jacket_n.jpg", "people/jeans.jpg", "people/jeans_n.jpg", "people/lash.png", "people/long01.png", "people/man.bin", "people/manjacket.bin", "people/overalls.jpg", "people/overalls_n.jpg", "people/people.json", "people/ponytail01.png", "people/shoes01.jpg", "people/shoes02.jpg", "people/short01.png", "people/short02.png", "people/skin_f1.jpg", "people/skin_f2.jpg", "people/skin_m1.jpg", "people/skin_m2.jpg", "people/woman.bin", "people/womanlong.bin", "robot.js", "world.js", "../lib/three-128.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(P)&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),mine=u.origin===location.origin;
  if(!mine&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
  const save=x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x};
  // Pages and game code: newest first, saved copy when there is no internet. Pictures, fonts and libraries: saved copy first.
  if(r.mode==='navigate'||(mine&&/\.(js|html)$/.test(u.pathname)&&!u.pathname.includes('/lib/')))
    e.respondWith(fetch(r.mode==='navigate'?r:new Request(r,{cache:'no-cache'})).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));
  else e.respondWith(caches.match(r).then(m=>m||fetch(r).then(save)))});
