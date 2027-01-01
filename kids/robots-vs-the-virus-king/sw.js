// Offline cache for one game. V changes whenever the game changes.
const P='kids-robots-vs-the-virus-king-',V=P+'7aa07d598b',CORE=["./", "icon-192.png", "icon-512.png", "manifest.webmanifest", "../lib/three-160.module.js", "../lib/addons-160/geometries/RoundedBoxGeometry.js", "../lib/addons-160/postprocessing/EffectComposer.js", "../lib/addons-160/postprocessing/MaskPass.js", "../lib/addons-160/postprocessing/OutputPass.js", "../lib/addons-160/postprocessing/Pass.js", "../lib/addons-160/postprocessing/RenderPass.js", "../lib/addons-160/postprocessing/ShaderPass.js", "../lib/addons-160/postprocessing/UnrealBloomPass.js", "../lib/addons-160/shaders/CopyShader.js", "../lib/addons-160/shaders/LuminosityHighPassShader.js", "../lib/addons-160/shaders/OutputShader.js", "../lib/addons-160/utils/BufferGeometryUtils.js", "../lib/addons-160/environments/RoomEnvironment.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(P)&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),mine=u.origin===location.origin;
  if(!mine&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
  const save=x=>{if(x.ok||x.type==='opaque'){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x};
  // Pages and game code: newest first, saved copy when there is no internet. Pictures, fonts and libraries: saved copy first.
  if(r.mode==='navigate'||(mine&&/\.(js|html)$/.test(u.pathname)&&!u.pathname.includes('/lib/')))
    e.respondWith(fetch(r.mode==='navigate'?r:new Request(r,{cache:'no-cache'})).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));
  else e.respondWith(caches.match(r).then(m=>m||fetch(r).then(save)))});
