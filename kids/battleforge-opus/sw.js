// Offline cache for one game. V changes whenever the game changes.
const P='kids-battleforge-opus-',V=P+'b6427f8775',CORE=["./", "assets/asphalt.jpg", "assets/asphalt_n.jpg", "assets/bark.jpg", "assets/bark_n.jpg", "assets/brick.jpg", "assets/brick_n.jpg", "assets/dirt.jpg", "assets/dirt_n.jpg", "assets/grass.jpg", "assets/grass_n.jpg", "assets/leaf.png", "assets/metal.jpg", "assets/metal_n.jpg", "assets/pine.png", "assets/plaster.jpg", "assets/plaster_n.jpg", "assets/soldier.jpg", "assets/soldier.json", "assets/soldier_n.jpg", "assets/wood.jpg", "assets/wood_n.jpg", "icon-192.png", "icon-512.png", "js/audio.js", "js/dance.js", "js/duel.js", "js/forge.js", "js/layout.js", "js/look.js", "js/main.js", "js/net.js", "js/pad.js", "js/parts.js", "js/rifle.js", "js/sim.js", "js/soldiers.js", "js/vehicles.js", "js/vr.js", "js/world.js", "manifest.webmanifest", "../lib/three-170.module.js", "../lib/BufferGeometryUtils.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(P)&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),mine=u.origin===location.origin;
  if(!mine&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
  const save=x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x};
  // Pages and game code: newest first, saved copy when there is no internet. Pictures, fonts and libraries: saved copy first.
  if(r.mode==='navigate'||(mine&&/\.(js|html)$/.test(u.pathname)&&!u.pathname.includes('/lib/')))
    e.respondWith(fetch(r.mode==='navigate'?r:new Request(r,{cache:'no-cache'})).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));
  else e.respondWith(caches.match(r).then(m=>m||fetch(r).then(save)))});
