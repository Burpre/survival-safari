// Draws the battlefield described in layout.js.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import * as L from './layout.js';
import { VR, vrWorld, neonBoxes, outline, lineM, glow } from './vr.js';
export const SUN = new THREE.Vector3(.52, .5, .42).normalize();
const FOG = new THREE.Color(.62, .70, .78);
const loader = new THREE.TextureLoader(), coarse = matchMedia('(pointer: coarse)').matches;
export function tex(name, srgb, rep = true) { return new Promise((ok, no) => loader.load('assets/' + name, t => { if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = coarse ? 2 : 4; ok(t); }, undefined, () => no(new Error('Could not load ' + name)))); }
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
uniform sampler2D nz;
float fb(vec2 p){return texture2D(nz,p*.03125).r;}`;
// cloudy noise, worked out once and then looked up: far quicker than doing the sums for every dot on the screen
const nz = { value: null };
function cloudy(N = 1024) {
  const a = new Float32Array(N * N), R = L.rng(77);
  for (let o = 0, P = 32, amp = .5; o < 5; o++, P *= 2, amp *= .5) {
    const t = new Float32Array(P * P); for (let i = 0; i < t.length; i++) t[i] = R(); const c = N / P;
    for (let j = 0, k = 0; j < N; j++) { const v = j / c, y = v | 0, f = v - y, fy = f * f * (3 - 2 * f), r0 = y * P, r1 = (y + 1) % P * P; for (let i = 0; i < N; i++, k++) { const u = i / c, x = u | 0, g = u - x, fx = g * g * (3 - 2 * g), x1 = (x + 1) % P, p = t[r0 + x], q = t[r1 + x]; a[k] += amp * ((p + (t[r0 + x1] - p) * fx) * (1 - fy) + (q + (t[r1 + x1] - q) * fx) * fy); } }
  }
  const h = new Uint16Array(N * N); for (let i = 0; i < h.length; i++) h[i] = THREE.DataUtils.toHalfFloat(a[i]);
  const x = new THREE.DataTexture(h, N, N, THREE.RedFormat, THREE.HalfFloatType); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.magFilter = THREE.LinearFilter; x.minFilter = THREE.LinearMipmapLinearFilter; x.generateMipmaps = true; x.needsUpdate = true; return x;
}
// shadow edges: 4 looks at the shadow map for each dot in place of 16
{ const C = THREE.ShaderChunk, s = C.shadowmap_pars_fragment, i = s.indexOf('shadow = (', s.indexOf('SHADOWMAP_TYPE_PCF_SOFT')), j = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )'); if (i > 0 && j > i) C.shadowmap_pars_fragment = s.slice(0, i) + `shadow = mix(mix(texture2DCompare(shadowMap,uv,shadowCoord.z),texture2DCompare(shadowMap,uv+vec2(dx,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,uv+vec2(0.,dy),shadowCoord.z),texture2DCompare(shadowMap,uv+texelSize,shadowCoord.z),f.x),f.y);\n` + s.slice(j); }

function makeSky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { nz, vr: VR.on, sun: { value: SUN }, t: { value: 0 }, fogc: { value: FOG } },
    vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `varying vec3 d;uniform vec3 sun,fogc;uniform float t,vr;${NOISE}
    void main(){vec3 v=normalize(d);if(vr>.5){float y=max(v.y,0.),a=atan(v.z,v.x);vec3 g=vec3(.05,1.,.42),b=vec3(.03,.42,1.6);vec2 q=vec2(a*24.,asin(clamp(v.y,-1.,1.))*24.);vec2 w=fwidth(q),l=abs(fract(q-.5)-.5)/max(w,vec2(1e-4));float gr=(1.-min(min(l.x,l.y)*.8,1.))*step(max(w.x,w.y),.5);vec2 s=floor(q*9.);float st=step(.9965,h21(s))*smoothstep(.5,.1,length(fract(q*9.)-.5));vec3 c=mix(g,b,clamp(y*2.2+.25*sin(a*2.),0.,1.));gl_FragColor=vec4(c*(exp(-y*16.)*.28+gr*.10*exp(-y*1.5)+st*.9),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;}float y=max(v.y,0.),s=max(dot(v,sun),0.);
    vec3 c=mix(fogc*1.05,vec3(.13,.30,.62),pow(y,.52));c+=vec3(1.,.72,.42)*(pow(s,6.)*.16+pow(s,48.)*.35);c=mix(c,vec3(.95,.84,.70),(1.-smoothstep(0.,.22,y))*pow(s*.5+.5,4.)*.5);
    if(v.y>.015){vec2 q=v.xz/(v.y+.13)*1.25+t*.004;float n=fb(q),n2=fb(q+sun.xz*.16);float k=smoothstep(.49,.74,n)*smoothstep(.015,.16,v.y);float lit=clamp(.62+(n-n2)*3.2,0.,1.);
    vec3 cl=mix(vec3(.50,.55,.63),vec3(1.12,1.06,.98),lit)+vec3(1.,.8,.55)*pow(s,10.)*.5;c=mix(c,cl,k*.92);c+=vec3(9.,7.6,5.6)*smoothstep(.9994,.9998,s)*(1.-k);}
    c=mix(c,fogc,smoothstep(.02,-.03,v.y));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), m); s.frustumCulled = false; s.renderOrder = 10; /* last, so hidden sky costs nothing */ return s;
}

export async function buildWorld(scene, renderer, progress) {
  const names = ['grass', 'dirt', 'asphalt', 'brick', 'plaster', 'metal', 'wood', 'bark']; const T = {}; let n = 0;
  await Promise.all([...names.flatMap(k => [tex(k + '.jpg', true).then(t => { T[k] = t; progress(++n / 18); }), tex(k + '_n.jpg').then(t => { T[k + '_n'] = t; progress(++n / 18); })]), ...['leaf', 'pine'].map(k => tex(k + '.png', true, false).then(t => { T[k] = t; progress(++n / 18); }))]);
  const W = { T, wind: { value: 0 }, herds: [] }; nz.value = cloudy();
  scene.fog = new THREE.FogExp2(FOG, .0034);
  W.sky = makeSky(); scene.add(W.sky);
  { const s = new THREE.Scene(), k = makeSky(); s.add(k); const g = new THREE.Mesh(new THREE.CircleGeometry(5, 24).rotateX(-Math.PI / 2).translate(0, -.4, 0), new THREE.MeshBasicMaterial({ color: 0x4a4f30 })); s.add(g); const pm = new THREE.PMREMGenerator(renderer); W.env = pm.fromScene(s, 0, .01, 20).texture; scene.environment = W.env; scene.environmentIntensity = .62; }
  const sun = W.sun = new THREE.DirectionalLight(0xffe3bd, 3.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -62; sc.right = sc.top = 62; sc.near = 1; sc.far = 320; sun.shadow.bias = -.0004; sun.shadow.normalBias = .045; scene.add(sun, sun.target);
  const mats = W.mats = makeMats(T), real = new THREE.Group(); scene.add(real); terrain(real, W); blocks(real, mats, L.boxes, L.roofs); plants(real, W, mats); W.grass = grass(real, W); extras(real, mats); zoneWall(scene, W);
  // the VR world is made the first time somebody goes there. The layout has to be switched first
  let cyber = null; const day = scene.fog.color.clone(); W.vr = false;
  W.setVR = v => { W.vr = v; if (v && !cyber) { cyber = vrWorld(L); scene.add(cyber); } if (cyber) cyber.visible = v; real.visible = !v; VR.on.value = v ? 1 : 0; lineM.visible = v; scene.fog.color.copy(v ? new THREE.Color(.002, .010, .014) : day); scene.fog.density = v ? .0062 : .0034; scene.environmentIntensity = v ? .12 : .62; sun.intensity = v ? .6 : 3.5; };
  // everything from the map builder sits in one group that is made again after each change
  const made = new THREE.Group(); scene.add(made);
  W.rebuild = () => { for (const m of [...made.children]) { made.remove(m); m.geometry.dispose(); m.dispose?.(); } if (W.vr) { neonBoxes(made, L.madeBoxes()); blocks(made, vrMats ||= Object.fromEntries([...Object.keys(mats).filter(k => k !== 'flame'), 'wood2', 'paint2', 'steel2', 'sand'].map(k => [k, glow(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), 6)])), [], L.madeRoofs()); stunts(made, vrMats); outline(made); } else { blocks(made, mats, L.madeBoxes(), L.madeRoofs()); stunts(made, mats); W.rebare(); } }; let vrMats = null;
  W.update = (cam, t) => {
    VR.t.value = t % 6000; if (W.vr) { W.sky.position.copy(cam.position); W.wind.value = t; for (const o of cyber.userData.sky) o.rotation.set(t * o.userData.s, t * o.userData.s * 1.3, 0); return; }
    W.wind.value = t; W.sky.material.uniforms.t.value = t; W.sky.position.copy(cam.position);
    // keep the shadow map centred ahead of the viewer, moving in whole texels so edges do not shimmer
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); f.y = 0; f.normalize(); const c = cam.position.clone().addScaledVector(f, 34), tx = 124 / sun.shadow.mapSize.x;
    const r = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), SUN).normalize(), u = new THREE.Vector3().crossVectors(SUN, r), a = Math.round(c.dot(r) / tx) * tx, b = Math.round(c.dot(u) / tx) * tx, d = c.dot(SUN);
    sun.target.position.set(0, 0, 0).addScaledVector(r, a).addScaledVector(u, b).addScaledVector(SUN, d); sun.position.copy(sun.target.position).addScaledVector(SUN, 160);
    W.grass.material.userData.cam.value.copy(cam.position); herdStep(W, cam, r, u, a, b);
  };
  return W;
}
function makeMats(T) {
  const S = (k, rough, o = {}) => new THREE.MeshStandardMaterial({ map: T[k], normalMap: T[k + '_n'], roughness: rough, vertexColors: true, ...o });
  return { brick: S('brick', .92), plaster: S('plaster', .94), concrete: S('plaster', .9), wood: S('wood', .78), metal: S('metal', .5, { metalness: .35 }), steel: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .55 }), paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), glass: new THREE.MeshStandardMaterial({ color: 0x10161b, roughness: .06, metalness: .9, envMapIntensity: 1.6 }), bark: S('bark', .95), roof: S('metal', .8, { metalness: .05, map: T.plaster }) };
}
const SCALE = { brick: 2.4, plaster: 4, concrete: 3, wood: 1.9, metal: 2.2, bark: 1.5, roof: 2.6 };

function terrain(scene, W) {
  const c = []; for (let v = -640; v < -200; v += 22) c.push(v); for (let v = -200; v <= 200; v += 2) c.push(v); for (let v = 222; v <= 640; v += 22) c.push(v);
  const n = c.length, pos = new Float32Array(n * n * 3), ix = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = c[i], z = c[j], k = (j * n + i) * 3; pos[k] = x; pos[k + 1] = Math.abs(x) <= 200 && Math.abs(z) <= 200 ? L.H(x, z) : L.rawHeight(x, z); pos[k + 2] = z; if (i < n - 1 && j < n - 1) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  // splat map: red road, green dirt, blue shade under trees and beside walls
  const N = 1024, d = new Uint8Array(N * N * 4), clamp = v => Math.max(0, Math.min(255, v * 255));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5) / N * 400 - 200, z = (j + .5) / N * 400 - 200, k = (j * N + i) * 4, w = (L.fbm(x / 1.7, z / 1.7, 2) - .37) * 1.3, a = L.roadDist(x, z, 'asphalt'), b = L.roadDist(x, z, 'dirt'), v = Math.hypot(x, z);
    d[k] = clamp(.5 - (a + w * .5) * 2.6); let dirt = Math.max(.5 - (b + w) * 1.1, 1 - (a + w) * .8, 0); dirt = Math.max(dirt, (L.fbm(x / 13 + 40, z / 13, 3) - .45) * 5 * (v < 66 ? 1.4 : .75) + (v < 56 ? .3 : 0)); d[k + 1] = clamp(dirt); d[k + 3] = 255;
  }
  const dark = (x, z, r, s) => { const u = (x + 200) / 400 * N, v = (z + 200) / 400 * N, q = r / 400 * N; for (let j = Math.max(0, v - q | 0); j < Math.min(N, v + q); j++) for (let i = Math.max(0, u - q | 0); i < Math.min(N, u + q); i++) { const e = Math.hypot(i + .5 - u, j + .5 - v) / q; if (e < 1) { const k = (j * N + i) * 4 + 2; d[k] = Math.max(d[k], 255 * s * (1 - e) ** .8); } } };
  for (const t of L.trees) dark(t.x, t.z, 3.2 * t.s, .5); for (const r of L.rocks) dark(r.x, r.z, r.s * 1.5, .75); for (const r of L.bushes) dark(r.x, r.z, r.s * 1.1, .6);
  for (const b of L.solids) { if (b.y - b.hy > L.H(b.x, b.z) + .4 || b.hy < .3) continue; const r = Math.max(Math.min(b.hx, b.hz), .3) + 1; const nx = Math.ceil(b.hx / .8), nz = Math.ceil(b.hz / .8); for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { if (nx > 3 && nz > 3 && i > 0 && j > 0 && i < nx && j < nz) continue; const lx = (i / nx * 2 - 1) * b.hx, lz = (j / nz * 2 - 1) * b.hz; dark(b.x + lx * b.c + lz * b.s, b.z - lx * b.s + lz * b.c, Math.min(r, 1.3), .62); } }
  const bare = (list, undo) => { for (const b of list) { const r = Math.hypot(b.hx, b.hz), f = q => Math.max(0, Math.min(N - 1, (q + 200) / 400 * N)); for (let j = f(b.z - r) | 0; j <= f(b.z + r); j++) for (let i = f(b.x - r) | 0; i <= f(b.x + r); i++) { const dx = (i + .5) / N * 400 - 200 - b.x, dz = (j + .5) / N * 400 - 200 - b.z, k = (j * N + i) * 4 + 3; if (Math.abs(dx * b.c - dz * b.s) < b.hx + .15 && Math.abs(dx * b.s + dz * b.c) < b.hz + .15) { undo?.push(k, d[k]); d[k] = 0; } } } };
  const isFloor = b => b.mat === 'concrete' && b.hy === .5 && Math.min(b.hx, b.hz) >= 2.4; bare(L.boxes.filter(isFloor)); // no grass on floors
  { let undo = []; W.rebare = () => { for (let i = undo.length - 2; i >= 0; i -= 2) d[undo[i]] = undo[i + 1]; undo = []; bare([...L.madeBoxes().filter(isFloor), ...L.floors], undo); W.splat.needsUpdate = true; }; }
  const sp = W.splat = new THREE.DataTexture(d, N, N); sp.magFilter = THREE.LinearFilter; sp.minFilter = THREE.LinearMipmapLinearFilter; sp.generateMipmaps = true; sp.anisotropy = 8; sp.needsUpdate = true; W.splatData = d; W.splatN = N;
  const m = new THREE.MeshStandardMaterial({ map: W.T.grass, normalMap: W.T.grass_n, roughness: .97 });
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * n * 2).map((_, i) => (i & 1 ? pos[(i >> 1) * 3 + 2] : pos[(i >> 1) * 3]) / 5), 2));
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { nz, splat: { value: sp }, dirt: { value: W.T.dirt }, dirtN: { value: W.T.dirt_n }, asph: { value: W.T.asphalt }, asphN: { value: W.T.asphalt_n } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 wp;uniform sampler2D splat,dirt,dirtN,asph,asphN;vec3 spl;${NOISE}`)
      .replace('#include <map_fragment>', `vec2 su=wp/400.+.5;spl=texture2D(splat,su).rgb;if(any(greaterThan(abs(wp),vec2(199.))))spl=vec3(0.);
      
#ifdef LOW
vec3 gr=texture2D(map,vMapUv*.8).rgb;
#else
vec3 ga=texture2D(map,vMapUv).rgb,gb=texture2D(map,vMapUv.yx*.23+.3).rgb;vec3 gr=mix(ga,gb,.45);
#endif
float big=fb(wp*.021),mid=fb(wp*.13+9.);float lum=dot(gr,vec3(.3,.6,.1));
      gr=mix(gr,vec3(lum),.34)*vec3(1.06,.98,.95);gr=mix(gr,vec3(lum)*vec3(1.75,1.5,.92),smoothstep(.36,.66,big)*.62);gr*=.72+.6*mid;
      
#ifdef LOW
vec3 di=texture2D(dirt,wp*.22).rgb,as=texture2D(asph,wp*.27).rgb*(.8+.45*mid);
#else
vec3 di=mix(texture2D(dirt,wp*.31).rgb,texture2D(dirt,wp*.083+.4).rgb,.45);vec3 as=texture2D(asph,wp*.27).rgb*(.8+.45*fb(wp*.7));
#endif

      float kd=smoothstep(.25,.75,spl.g+(lum-.12)*1.2*(1.-spl.g)*spl.g*4.),ka=smoothstep(.35,.62,spl.r);vec3 col=mix(gr,di,kd);col=mix(col,as,ka);col*=1.-spl.b*.62;diffuseColor.rgb*=col;`)
      .replace('#include <normal_fragment_maps>', `
#ifndef LOW
vec3 na=texture2D(normalMap,vNormalMapUv).xyz*2.-1.,nd=texture2D(dirtN,wp*.31).xyz*2.-1.,nr=texture2D(asphN,wp*.27).xyz*2.-1.;vec3 mapN=normalize(mix(mix(na,nd,kd),nr*vec3(.7,.7,1.),ka));normal=normalize(tbn*mapN);
#endif
`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.82,smoothstep(.35,.62,spl.r));');
  };
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.renderOrder = 5; scene.add(mesh); W.terrain = mesh; W.plain = v => { if (v) m.defines.LOW = ''; else delete m.defines.LOW; m.needsUpdate = true; };
}

const col = new THREE.Color();
export function paint(g, hex, flat) { col.set(hex); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
function boxGeo(b, sc) {
  const g = new THREE.BoxGeometry(b.hx * 2, b.hy * 2, b.hz * 2), u = g.attributes.uv, p = g.attributes.position, nr = g.attributes.normal, o = (b.x * .37 + b.z * .21) % 1;
  for (let i = 0; i < u.count; i++) { const x = p.getX(i), y = p.getY(i) + b.y, z = p.getZ(i); let a, c; if (Math.abs(nr.getY(i)) > .5) { a = x; c = z; } else if (Math.abs(nr.getX(i)) > .5) { a = z; c = y; } else { a = x; c = y; } if (b.mat === 'metal' && b.hz > b.hx * 20 && 0) a = z; u.setXY(i, a / sc + o, c / sc); }
  g.rotateY(b.yaw); g.translate(b.x, b.y, b.z); return paint(g, b.tint);
}
function blocks(scene, mats, boxes, roofs) {
  const by = {}; const bags = [];
  for (const b of boxes) { if (b.mat === 'bag') { bags.push(b); continue; } (by[b.mat] ||= []).push(boxGeo(b, SCALE[b.mat] || 2)); }
  for (const r of roofs) { // two sloping slabs and the triangular wall ends
    const O = .5, len = (r.alongX ? r.w : r.d), span = (r.alongX ? r.d : r.w) / 2, sl = Math.hypot(span, r.rise) * (1 + O / span), ang = Math.atan2(r.rise, span), th = .11;
    const place = g => { if (!r.alongX) g.rotateY(Math.PI / 2); g.rotateY(r.yaw); g.translate(r.x, r.y, r.z); return g; };
    for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(len + O * 1.6, th, sl), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 2.6, p.getZ(i) / 2.6); g.translate(0, th / 2, sl / 2); g.rotateX(ang * 1); g.translate(0, 0, 0); if (s < 0) g.rotateY(Math.PI); g.translate(0, r.rise, 0); (by.roof ||= []).push(paint(place(g), r.roof)); }
    for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(), x = s * (len / 2 - .02), v = [x, 0, -span, x, 0, span, x, r.rise, 0]; const v2 = s > 0 ? [v[6], v[7], v[8], ...v.slice(3, 6), ...v.slice(0, 3)] : v; g.setAttribute('position', new THREE.Float32BufferAttribute(v2, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([s, 0, 0, s, 0, 0, s, 0, 0], 3)); const sc = SCALE[r.mat] || 2; g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 2].flatMap(i => [v2[i * 3 + 2] / sc, v2[i * 3 + 1] / sc]), 2)); g.setIndex([0, 1, 2]); (by[r.mat] ||= []).push(paint(place(g), r.tint)); }
  }
  for (const k in by) { const m = new THREE.Mesh(mergeGeometries(by[k]), mats[k]); m.castShadow = k !== 'glass'; m.receiveShadow = true; scene.add(m); }
  if (!bags.length) return; const bg = new THREE.SphereGeometry(1, 14, 10); { const p = bg.attributes.position; const f = (v, e) => Math.sign(v) * Math.abs(v) ** e; for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i), .5) * .37, f(p.getY(i), .75) * .14, f(p.getZ(i), .6) * .21); bg.computeVertexNormals(); }
  inst(scene, bg, mats.plaster.clone(), bags, b => [b.x, b.y, b.z, b.yaw, 1, b.tint]).material.vertexColors = false;
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), VS = new THREE.Vector3(), E = new THREE.Euler();
function inst(scene, geo, mat, list, f) { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); m.count = list.length; list.forEach((o, i) => { const [x, y, z, r, s, c, rx = 0, rz = 0] = f(o); M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, r, rz, 'YXZ')), VS.setScalar(s)); m.setMatrixAt(i, M4); if (c !== undefined) m.setColorAt(i, col.set(c)); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }

// Trees, bushes and rocks: only the ones in view are drawn, far ones in a simpler shape, and only the
// ones near enough to throw a shadow go into the shadow map.
function herd(scene, W, geo, far, mat, list, f) {
  const n = Math.max(1, list.length), mesh = (g, c) => { const m = new THREE.InstancedMesh(g, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (c) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.receiveShadow = true; } m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const cast = mesh(far || geo, false), h = { near: mesh(geo, true), far: far ? mesh(far, true) : null, cast, items: [] }; cast.castShadow = true; cast.onBeforeShadow = () => { cast.count = h.shade; }; cast.onBeforeRender = () => { cast.count = 0; };
  geo.computeBoundingSphere(); const s = geo.boundingSphere; for (const o of list) { const [x, y, z, r, k, c] = f(o); M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, r, 0, 'YXZ')), VS.setScalar(k)); if (c !== undefined) col.set(c); else col.setRGB(1, 1, 1); const p = s.center.clone().applyMatrix4(M4); h.items.push({ m: M4.toArray(), c: col.toArray(), p, r: s.radius * k }); } W.herds.push(h);
}
const FR = new THREE.Frustum(), FM = new THREE.Matrix4(), SPH = new THREE.Sphere();
function herdStep(W, cam, r, u, a, b) {
  cam.updateMatrixWorld(); FR.setFromProjectionMatrix(FM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const lim = (W.low ? 32 : 55) * Math.max(1, 65 / cam.fov);
  for (const h of W.herds) {
    let n = 0, f = 0, s = 0; const N = h.near, F = h.far, C = h.cast;
    for (const o of h.items) {
      if (Math.abs(o.p.dot(r) - a) < 62 + o.r && Math.abs(o.p.dot(u) - b) < 62 + o.r) C.instanceMatrix.array.set(o.m, s++ * 16);
      SPH.center = o.p; SPH.radius = o.r; if (!FR.intersectsSphere(SPH)) continue;
      if (!F || o.p.distanceToSquared(cam.position) < lim * lim) { N.instanceMatrix.array.set(o.m, n * 16); N.instanceColor.array.set(o.c, n++ * 3); } else { F.instanceMatrix.array.set(o.m, f * 16); F.instanceColor.array.set(o.c, f++ * 3); }
    }
    h.shade = s; N.count = n; if (F) F.count = f; for (const [m, k] of [[N, n], [F, f], [C, s]]) if (m && k) for (const [q, z] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) if (q) { q.clearUpdateRanges(); q.addUpdateRange(0, k * z); q.needsUpdate = true; }
  }
}
// a simpler tree: the trunk and every other clump of leaves, made bigger
const thin = (l, k) => l.filter((g, i) => i % 2 === 0).map(g => { const q = g.clone(); q.computeBoundingBox(); const c = q.boundingBox.getCenter(new THREE.Vector3()); return q.translate(-c.x, -c.y, -c.z).scale(k, k, k).translate(c.x, c.y, c.z); });

function limb(a, b, r0, r1, seg = 7) { const d = new THREE.Vector3().subVectors(b, a), l = d.length(), g = new THREE.CylinderGeometry(r1, r0, l, seg, 1, true); g.translate(0, l / 2, 0); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.max(1, Math.round(r0 * 5)), u.getY(i) * l / 1.6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return g.translate(a.x, a.y, a.z); }
function card(c, s, rx, ry, rz, mid) { const g = new THREE.PlaneGeometry(s, s, 1, 1); g.rotateZ(rz); g.rotateX(rx); g.rotateY(ry); g.translate(c.x, c.y, c.z); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < 4; i++) { V.set(p.getX(i) - mid.x, (p.getY(i) - mid.y) * 1.15 + .5, p.getZ(i) - mid.z).normalize(); n.setXYZ(i, V.x, V.y, V.z); } return g; }
function broadleaf(seed) {
  const R = L.rng(seed), wood = [], leaf = [], V3 = (x, y, z) => new THREE.Vector3(x, y, z), lean = V3((R() - .5) * .9, 0, (R() - .5) * .9), mid = V3(lean.x, 5.6, lean.z); let a = V3(0, -.3, 0), r = .27;
  for (let i = 1; i <= 5; i++) { const b = V3(lean.x * (i / 5) ** 1.5 + (R() - .5) * .18, i * 1.28, lean.z * (i / 5) ** 1.5 + (R() - .5) * .18); wood.push(limb(a, b, r, r * .8, 9)); a = b; r *= .8; if (i > 1) for (let k = 0; k < 3; k++) { const an = R() * 6.28, l = (2.5 - Math.abs(i - 3.4) * .42) * (.75 + R() * .4), e = V3(b.x + Math.cos(an) * l, b.y + .5 + R() * 1.1, b.z + Math.sin(an) * l); wood.push(limb(b, e, r * .5, .025, 5)); for (let q = 0; q < 6; q++) { const t = .45 + R() * .65, c = b.clone().lerp(e, t).add(V3((R() - .5) * 1.3, (R() - .4) * 1.2, (R() - .5) * 1.3)); leaf.push(card(c, 1.5 + R() * .9, (R() - .5) * 2.2, R() * 6.28, R() * 6.28, mid)); } } }
  for (let q = 0; q < 26; q++) { const an = R() * 6.28, rr = Math.sqrt(R()) * 1.9; leaf.push(card(V3(lean.x + Math.cos(an) * rr, 7.1 + (1.9 - rr) * .75 + (R() - .5) * .5, lean.z + Math.sin(an) * rr), 1.6 + R() * .8, -1.2 + R() * 2.4, R() * 6.28, R() * 6.28, mid)); }
  return [mergeGeometries(wood), mergeGeometries(leaf), mergeGeometries(wood.slice(0, 1).concat(wood.filter((g, i) => i && g.attributes.position.count > 12))), mergeGeometries(thin(leaf, 1.38))];
}
function pine(seed) {
  const R = L.rng(seed), V3 = (x, y, z) => new THREE.Vector3(x, y, z), wood = [limb(V3(0, -.3, 0), V3(0, 5.5, 0), .23, .14, 8), limb(V3(0, 5.5, 0), V3(.05, 11, 0), .14, .02, 6)], leaf = [];
  for (let y = 1.7, k = 0; y < 10.6; y += .52, k++) { const s = 3.1 * (1 - (y - 1) / 10.9) + .5, n = 6; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + k * .9 + R() * .4, g = new THREE.PlaneGeometry(s * .95, s, 1, 2), p = g.attributes.position; g.translate(0, s / 2, 0); for (let q = 0; q < p.count; q++) p.setZ(q, -((p.getY(q) / s) ** 2) * s * .2); g.rotateX(Math.PI / 2 - .12 + R() * .2 - y * .02); g.rotateY(a); g.translate(0, y + R() * .25, 0); const nn = g.attributes.normal; for (let q = 0; q < p.count; q++) { V.set(p.getX(q), .9, p.getZ(q)).normalize(); nn.setXYZ(q, V.x, V.y, V.z); } leaf.push(g); } }
  return [mergeGeometries(wood), mergeGeometries(leaf), null, mergeGeometries(thin(leaf, 1.34))];
}
function sway(m, W, amt) { m.onBeforeCompile = s => { s.uniforms.wind = W.wind; s.vertexShader = 'uniform float wind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2;transformed.xz+=vec2(sin(wind*1.3+ph+position.y*.6),cos(wind*1.1+ph+position.x))*${amt}*max(position.y-1.,.15);`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal=normalize(vNormal);\n#endif'); }; return m; }
function plants(scene, W, mats) {
  const bark = mats.bark.clone(); bark.vertexColors = false;
  const leafM = k => sway(new THREE.MeshStandardMaterial({ map: W.T[k], alphaTest: .45, side: THREE.DoubleSide, roughness: .85, envMapIntensity: .8 }), W, '.011');
  const lm = leafM('leaf'), pm = leafM('pine'), R = L.rng(5), all = [...L.trees];
  for (let i = 0; i < 420; i++) { const a = R() * 6.28, d = 206 + R() * 90, x = Math.max(-1, Math.min(1, Math.cos(a) * 1.4)) * d, z = Math.max(-1, Math.min(1, Math.sin(a) * 1.4)) * d; if (L.roadDist(x, z) > 3) all.push({ x, z, y: L.rawHeight(x, z) - .9, s: .9 + R() * .6, r: R() * 6, k: R() < .4 ? 0 : 1, v: R() * 3 | 0, t: R() }); }
  for (let v = 0; v < 3; v++) for (const k of [0, 1]) { const [w, l, w2, l2] = k ? pine(40 + v) : broadleaf(11 + v), list = all.filter(t => t.v === v && t.k === k); herd(scene, W, w, w2, bark, list, t => [t.x, t.y, t.z, t.r, t.s]); herd(scene, W, l, l2, k ? pm : lm, list, t => [t.x, t.y, t.z, t.r, t.s, new THREE.Color().setHSL(k ? .3 : .19 + t.t * .07, .22, .72 + t.t * .22)]); }
  const bl = []; for (let i = 0; i < 16; i++) bl.push(card(new THREE.Vector3((R() - .5) * .9, .35 + R() * .45, (R() - .5) * .9), .85 + R() * .4, (R() - .5) * 1.6, R() * 6, R() * 6, new THREE.Vector3(0, .1, 0)));
  herd(scene, W, mergeGeometries(bl), null, lm, L.bushes, b => [b.x, b.y, b.z, b.r, b.s * 1.25, new THREE.Color().setHSL(.2, .2, .8)]);
  for (let v = 0; v < 3; v++) { let g = new THREE.IcosahedronGeometry(1, 5); g.deleteAttribute("uv"); g.deleteAttribute("normal"); g = mergeVertices(g, 1e-3); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const q = V.clone(); let k = .62 + L.fbm(q.x * 1.6 + v * 9 + q.z, q.y * 1.6 + 30 + q.z * 1.3, 4) * .85; k = Math.min(k, 1.02 / Math.max(.3, Math.abs(q.x * .8 + q.y * .5 + v * .1) + .55)); p.setXYZ(i, q.x * k, q.y * k * .8, q.z * k * .9); } g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) + p.getY(i) * .3, p.getZ(i) + p.getY(i) * .9); const m = mats.concrete.clone(); m.vertexColors = false; m.color.set(0x8d8a80); m.normalScale.set(2, 2); herd(scene, W, g, null, m, L.rocks.filter(r => r.v === v), r => [r.x, r.y + r.s * .12, r.z, r.r, r.s]); }
}
function grass(scene, W) {
  const N = 26000, R = L.rng(3), blade = [], idx = []; const tip = []; let vi = 0;
  for (let b = 0; b < 5; b++) { const a = R() * 6.28, r = R() * .13, x = Math.cos(a) * r, z = Math.sin(a) * r, f = R() * 6.28, w = .011 + R() * .008, h = .17 + R() * .2, bend = .05 + R() * .12, cx = Math.cos(f), cz = Math.sin(f); for (const [t, ww] of [[0, 1], [.55, .75], [1, 0]]) { const o = bend * t * t; blade.push(x + cz * w * ww + cx * o, h * t, z - cx * w * ww + cz * o, x - cz * w * ww + cx * o, h * t, z + cx * w * ww + cz * o); tip.push(t, t); } idx.push(vi, vi + 1, vi + 2, vi + 1, vi + 3, vi + 2, vi + 2, vi + 3, vi + 4); vi += 6; }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(blade, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(blade.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1)); g.setIndex(idx); const o = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) o[i] = R(); g.setAttribute('off', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = N;
  const hd = new Uint16Array(201 * 201); for (let i = 0; i < hd.length; i++) hd[i] = THREE.DataUtils.toHalfFloat(L.heights[i]); const ht = new THREE.DataTexture(hd, 201, 201, THREE.RedFormat, THREE.HalfFloatType); ht.magFilter = ht.minFilter = THREE.LinearFilter; ht.needsUpdate = true;
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); const cam = m.userData.cam = { value: new THREE.Vector3() };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { nz, cam, wind: W.wind, ht: { value: ht }, splat: { value: W.splat } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float tip;attribute vec4 off;uniform vec3 cam;uniform float wind;uniform sampler2D ht,splat;varying vec4 gc;${NOISE}`)
      .replace('#include <begin_vertex>', `const float S=76.;vec2 wx=off.xy*S;wx=cam.xz+mod(wx-cam.xz,S)-S*.5;float ds=distance(wx,cam.xz);vec4 sp=textureLod(splat,wx/400.+.5,0.);float big=fb(wx*.021);
      float k=(1.-smoothstep(.2,.55,sp.g))*(1.-smoothstep(.1,.3,sp.r))*(1.-smoothstep(S*.32,S*.5,ds))*step(max(abs(wx.x),abs(wx.y)),198.)*(1.-smoothstep(.5,.62,sp.b));k*=step(.6,sp.a)*(.55+.9*vn(wx*.22)*(.6+.8*off.z));
      float an=off.w*6.283;mat2 ro=mat2(cos(an),sin(an),-sin(an),cos(an));vec3 transformed=position*k*(1.+ds*.012);transformed.xz=ro*transformed.xz*(1.+ds*.03);
      float w1=sin(wind*1.7+wx.x*.35+wx.y*.21)+.5*sin(wind*3.1+wx.x*1.3);transformed.xz+=vec2(.05,.03)*w1*tip*tip*k;transformed.xz+=wx;transformed.y+=textureLod(ht,((wx+200.)/2.+.5)/201.,0.).r-.01;
      vec3 c=mix(vec3(.10,.135,.035),vec3(.27,.30,.10),tip);gc=vec4(mix(c,vec3(.46,.40,.20)*(.35+.75*tip),smoothstep(.36,.66,big)*.7+off.z*.22)*(1.-sp.b*.5),1.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 gc;').replace('#include <map_fragment>', 'diffuseColor=vec4(gc.rgb,1.);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
  };
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
function extras(scene, mats) {
  const plain = (m, c) => { const q = m.clone(); q.vertexColors = false; if (c) q.color.set(c); return q; };
  { const pts = [[0, 0], [.29, 0], [.3, .02], [.285, .05], [.285, .28], [.3, .3], [.285, .32], [.285, .58], [.3, .6], [.285, .62], [.285, .86], [.3, .88], [.29, .9], [.27, .87], [0, .87]].map(p => new THREE.Vector2(...p)); inst(scene, new THREE.LatheGeometry(pts, 24), plain(mats.metal), L.barrels, b => [b.x, b.y, b.z, b.t * 6, 1, [0x3f6b8a, 0x8a3f2c, 0x5e6b45, 0x9a9a92][b.t * 4 | 0]]).material.normalMap = null; }
  { const g = new THREE.CylinderGeometry(.72, .72, 1.3, 28, 4).rotateX(Math.PI / 2); const m = plain(mats.bark, 0xffe2a0); m.color.setRGB(3.4, 2.7, 1.5); inst(scene, g, m, L.bales, b => [b.x, b.y, b.z, b.yaw, 1]); }
  { const g = mergeGeometries([limb(new THREE.Vector3(0, -.4, 0), new THREE.Vector3(0, 7.4, 0), .14, .1, 9), new THREE.BoxGeometry(.1, .12, 1.9).translate(0, 6.9, 0).toNonIndexed(), ...[-.8, 0, .8].map(z => new THREE.CylinderGeometry(.03, .05, .16, 6).translate(0, 7.04, z).toNonIndexed())].map(q => q.index ? q.toNonIndexed() : q)); inst(scene, g, plain(mats.bark), L.poles, p => [p.x, p.y, p.z, p.yaw, 1]);
    const v = []; for (let i = 0; i < L.poles.length - 1; i++) { const a = L.poles[i], b = L.poles[i + 1]; if (Math.hypot(a.x - b.x, a.z - b.z) > 65) continue; for (const o of [-.8, 0, .8]) { const e = p => [p.x + Math.sin(p.yaw) * o, p.y + 7.12, p.z + Math.cos(p.yaw) * o], A = e(a), B = e(b); for (let k = 0; k < 10; k++) for (const t of [k / 10, (k + 1) / 10]) v.push(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - 3.2 * t * (1 - t), A[2] + (B[2] - A[2]) * t); } } const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); scene.add(new THREE.LineSegments(g2, new THREE.LineBasicMaterial({ color: 0x1c1d1e }))); }
}
function zoneWall(scene, W) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { nz, t: W.wind, r: { value: 200 } }, vertexShader: 'varying vec3 p;varying float vd;uniform float r;void main(){vec4 w=modelMatrix*vec4(position,1.);p=vec3(uv.x*r*6.283,w.y,0.);vd=distance(w.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec3 p;varying float vd;uniform float t;${NOISE}void main(){float h=1.-smoothstep(0.,70.,p.y+12.);float n=fb(p.xy*.09+vec2(0.,-t*.35));float g=smoothstep(.96,1.,fract(p.x*.125))+smoothstep(.96,1.,fract(p.y*.125));gl_FragColor=vec4(vec3(.16,.5,.95)*(h*(.10+n*.42)+g*.1*h),1.)*smoothstep(.5,7.,vd);}` });
  const g = new THREE.CylinderGeometry(1, 1, 120, 128, 1, true); W.zone = new THREE.Mesh(g, m); W.zone.frustumCulled = false; W.zone.visible = false; scene.add(W.zone); W.setZone = z => { W.zone.visible = z.r > .2; W.zone.position.set(z.x, 20, z.z); W.zone.scale.set(z.r, 1, z.r); m.uniforms.r.value = Math.max(8, Math.round(z.r / 8) * 8); };
}

// ---- ramps and loops for the map builder -------------------------------------------------------
function shape() { // collects flat four-sided pieces; corners go anticlockwise seen from the front
  const v = [], n = [], u = [], c = [], A = new THREE.Vector3(), B = new THREE.Vector3(); return {
    quad(a, b, d, e, hex, uv = 2) { A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); B.set(e[0] - a[0], e[1] - a[1], e[2] - a[2]); const w = A.length() / uv, h = B.length() / uv; A.cross(B).normalize(); col.set(hex); for (const [p, s, t] of [[a, 0, 0], [b, w, 0], [d, w, h], [a, 0, 0], [d, w, h], [e, 0, h]]) { v.push(...p); n.push(A.x, A.y, A.z); u.push(s, t); c.push(col.r, col.g, col.b); } },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; } };
}
function bar(sh, a, b, r, hex) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = new THREE.Vector3(0, 1, 0); if (Math.abs(d.y) > .9) s.set(1, 0, 0); const x = new THREE.Vector3().crossVectors(d, s).normalize(), y = new THREE.Vector3().crossVectors(x, d), k = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => [x.x * p + y.x * q, x.y * p + y.y * q, x.z * p + y.z * q].map(t => t * r)); for (let i = 0; i < 4; i++) { const p = k[i], q = k[(i + 1) % 4], at = (o, e) => [o[0] + e[0], o[1] + e[1], o[2] + e[2]]; sh.quad(at(a, p), at(b, p), at(b, q), at(a, q), hex); } }
function stunts(group, mats) {
  const add = (sh, mat, f, y) => { const g = sh.geo(); g.rotateY(f.yaw); g.translate(f.x, y, f.z); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; group.add(m); }; const both = W => (W.side = THREE.DoubleSide, W); const wood = mats.wood2 ||= both(mats.wood.clone()), pnt = mats.paint2 ||= both(mats.paint.clone()), stl = mats.steel2 ||= both(mats.steel.clone());
  for (const f of L.ramps) {
    const w = f.w, l = f.L, h = f.h, a = shape(), b = shape(), y = z => h * (l - z) / (2 * l), n = Math.round(l * 2 / .5);
    for (let i = 0; i < n; i++) { const z0 = l - 2 * l * i / n, z1 = l - 2 * l * (i + 1) / n + .02; a.quad([-w, y(z0), z0], [w, y(z0), z0], [w, y(z1), z1], [-w, y(z1), z1], i % 2 ? 0xc79a68 : 0xb68857, 1.9); }
    a.quad([w, -1, -l], [-w, -1, -l], [-w, h, -l], [w, h, -l], 0x8d6b45, 1.9); for (const s of [-1, 1]) { const m = 6; for (let i = 0; i < m; i++) { const p = l - 2 * l * i / m, q = l - 2 * l * (i + 1) / m; a.quad([s * w, -1, p], [s * w, -1, q], [s * w, y(q), q], [s * w, y(p), p], 0x9b7750, 1.9); } }
    const k = 10; for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const p = l - 2 * l * i / k, q = l - 2 * l * (i + 1) / k; b.quad([s * w - .13, y(p) + .03, p], [s * w + .13, y(p) + .03, p], [s * w + .13, y(q) + .03, q], [s * w - .13, y(q) + .03, q], i % 2 ? 0x1b1b1a : 0xf2c230); b.quad([s * w + s * .13, y(p) - .2, p], [s * w + s * .13, y(q) - .2, q], [s * w + s * .13, y(q) + .03, q], [s * w + s * .13, y(p) + .03, p], i % 2 ? 0x1b1b1a : 0xf2c230); }
    for (let i = 0; i < 8; i++) { const p = -w + 2 * w * i / 8, q = -w + 2 * w * (i + 1) / 8; b.quad([q, h - .32, -l - .03], [p, h - .32, -l - .03], [p, h + .02, -l - .03], [q, h + .02, -l - .03], i % 2 ? 0xf4f1e8 : 0xc22a1c); } add(a, wood, f, f.base); add(b, pnt, f, f.base);
  }
  for (const f of L.arenas) { // sand floor, two painted rings and burning torches
    const disc = (r0, r1, y, c, mt) => { const g = r0 ? new THREE.RingGeometry(r0, r1, 64) : new THREE.CircleGeometry(r1, 64), u = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) / 3, q.getY(i) / 3); g.rotateX(-Math.PI / 2).translate(f.x, f.y + y, f.z); const m = new THREE.Mesh(paint(g, c), mt); m.receiveShadow = true; group.add(m); };
    const sand = mats.sand ||= new THREE.MeshStandardMaterial({ map: mats.plaster.map, normalMap: mats.plaster.normalMap, vertexColors: true, roughness: 1 }); disc(0, 8.7, .05, 0xd9bd8a, sand); disc(7.7, 7.85, .06, 0xf4efe2, mats.paint); disc(1.5, 1.62, .06, 0xb3341f, mats.paint);
    const fl = mats.flame ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.5, .4), toneMapped: false }); for (let i = 0; i < 24; i++) if (i % 12 && i % 3 === 1) { const a = i / 24 * Math.PI * 2, [x, z] = L.outFrame(f, Math.sin(a) * 8.5, Math.cos(a) * 8.5), g = new THREE.ConeGeometry(.11, .42, 10).translate(x, f.y + 2.62, z), b = paint(new THREE.CylinderGeometry(.17, .1, .16, 12).translate(x, f.y + 2.36, z), 0x3a3a3a); group.add(new THREE.Mesh(g, fl), new THREE.Mesh(b, mats.steel)); }
  }
  for (const f of L.loops) {
    const { r, w } = L.LOOP, a = shape(), b = shape(), n = 84, at = (th, x, o) => [L.loopX(th) + x, r - (r - o) * Math.cos(th), -(r - o) * Math.sin(th)]; // o is height above the track, towards the middle
    for (let i = 0; i < n; i++) { const p = i / n * Math.PI * 2, q = (i + 1) / n * Math.PI * 2, T = i % 2 ? 0x50555a : 0x595f65, R = (i >> 1) % 2 ? 0xf4f1e8 : 0xc22a1c; a.quad(at(p, -w, 0), at(p, w, 0), at(q, w, 0), at(q, -w, 0), T); a.quad(at(p, w, -.18), at(p, -w, -.18), at(q, -w, -.18), at(q, w, -.18), 0x3c4146); a.quad(at(p, -.09, .015), at(p, .09, .015), at(q, .09, .015), at(q, -.09, .015), (i >> 1) % 2 ? 0xf2c230 : T); for (const s of [-1, 1]) { const x = s * w; b.quad(at(p, x, -.2), at(p, x, .42), at(q, x, .42), at(q, x, -.2), R); b.quad(at(p, x + s * .12, -.2), at(p, x + s * .12, .42), at(q, x + s * .12, .42), at(q, x + s * .12, -.2), R); b.quad(at(p, x, .42), at(p, x + s * .12, .42), at(q, x + s * .12, .42), at(q, x, .42), R); } }
    const c = shape(), top = 2 * r + .45; for (const s of [-1, 1]) { for (const q of [-1, 1]) { bar(c, [s * 5.7, -.2, q * 6.4], [s * 3.3, top, q * .35], .15, 0x39424a); bar(c, [s * 4.6, top * .46, q * 3.7], [s * 4.6, top * .46, 0], .08, 0x39424a); } } bar(c, [-3.5, top, 0], [3.5, top, 0], .17, 0x39424a); add(a, stl, f, f.y); add(b, pnt, f, f.y); add(c, stl, f, f.y);
  }
}
