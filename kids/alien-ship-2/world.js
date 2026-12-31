// World: renderer, sky, textures, city, ship interior, collisions, pathfinding.
const T = THREE, V3 = T.Vector3;
let seed = 2027;
const rng = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + rng() * (b - a), rnd = (a, b) => a + Math.random() * (b - a), pickR = a => a[Math.floor(rng() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

const canvas = document.getElementById('gl');
const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.autoClear = false;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(72, 1, 0.05, 600);
camera.rotation.order = 'YXZ';
const wscene = new T.Scene(), wcam = new T.PerspectiveCamera(55, 1, 0.01, 10);

// ---------- geometry merging ----------
function part(g, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  g = g.index ? g.toNonIndexed() : g.clone();
  g.applyMatrix4(new T.Matrix4().compose(new V3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new V3(...s)));
  g.userData.c = Array.isArray(color) ? color : new T.Color(color).toArray(); return g;
}
function merge(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  for (const g of list) {
    const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2);
    if (g.attributes.color) C.set(g.attributes.color.array, o * 3); else { const k = g.userData.c || [1, 1, 1]; for (let i = 0; i < c; i++) C.set(k, (o + i) * 3); }
    o += c;
  }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(P, 3)); b.setAttribute('normal', new T.BufferAttribute(N, 3)); b.setAttribute('color', new T.BufferAttribute(C, 3)); b.setAttribute('uv', new T.BufferAttribute(U, 2)); return b;
}
const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n), sph = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b);

// ---------- procedural textures ----------
const NS = 512, noise = (() => { // tiling fbm noise
  const out = new Float32Array(NS * NS);
  for (let o = 0, f = 4, a = .5; o < 7; o++, f *= 2, a *= .55) {
    const g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = rng();
    for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) {
      const u = x / NS * f, v = y / NS * f, i = u | 0, j = v | 0; let s = u - i, t = v - j; s = s * s * (3 - 2 * s); t = t * t * (3 - 2 * t);
      const i1 = (i + 1) % f, j1 = (j + 1) % f;
      out[y * NS + x] += a * lerp(lerp(g[j * f + i], g[j * f + i1], s), lerp(g[j1 * f + i], g[j1 * f + i1], s), t);
    }
  }
  let lo = 9, hi = -9; for (const v of out) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  return out.map(v => (v - lo) / (hi - lo));
})();
const nAt = (x, y) => noise[((y & 511) * NS) + (x & 511)];
const mk = (s = 512) => { const c = document.createElement('canvas'); c.width = c.height = s; return [c, c.getContext('2d')]; };
function paint(fn) { const [c, g] = mk(NS), d = g.createImageData(NS, NS); for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) { const v = fn(x, y), i = (y * NS + x) * 4; d.data[i] = v[0]; d.data[i + 1] = v[1]; d.data[i + 2] = v[2]; d.data[i + 3] = v[3] ?? 255; } g.putImageData(d, 0, 0); return c; }
function tex(c, srgb, rep = 1) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }
const grime = paint((x, y) => { const v = nAt(x, y), w = nAt(x * 6, y >> 1); return [40, 30, 22, clamp((v * .7 + w * .5 - .5) * 330, 0, 190)]; });
const fine = paint((x, y) => { const v = 128 + (nAt(x * 5 + 17, y * 5) - .5) * 200; return [v, v, v, 70]; });

const moss = paint((x, y) => { const v = nAt(x + 60, y + 140) * .75 + nAt(x * 5, y * 5) * .4, n = nAt(x * 8, y * 8); return [52 + n * 50, 74 + n * 56, 24 + n * 20, clamp((v - .62) * 900, 0, 215)]; });
const asph = paint((x, y) => { const n = nAt(x * 7, y * 7), b = nAt(x, y), cr = Math.abs(nAt(x + 90, y + 33) - .5) < .006 ? 26 : 0, v = 46 + n * 46 + b * 26 - cr; const mo = clamp((nAt(x + 300, y + 210) - .6) * 6, 0, .75) + (cr ? .2 : 0); return [lerp(v, 48, mo), lerp(v * .98, 66, mo), lerp(v * .95, 26, mo)]; });
const asphR = paint((x, y) => { const b = nAt(x + 200, y + 80), p = clamp((b - .58) * 9, 0, 1), v = lerp(225 - nAt(x * 7, y * 7) * 40, 18, p); return [255, v, 0]; });
const asphB = paint((x, y) => { const p = clamp((nAt(x + 200, y + 80) - .58) * 9, 0, 1), v = lerp(nAt(x * 7, y * 7) * 200, 60, p); return [v, v, v]; });
const M = {};
M.road = new T.MeshStandardMaterial({ map: tex(asph, 1, 34), roughnessMap: tex(asphR, 0, 34), bumpMap: tex(asphB, 0, 34), bumpScale: 1.4 });
const pave = (() => { const [c, g] = mk(); g.drawImage(asph, 0, 0); g.fillStyle = '#b0a79ac0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${i * 37 % 60 + 40},50,40,${.05 + (i * 7 % 5) * .03})`; g.fillRect((i % 4) * 128, (i >> 2) * 128, 128, 128); } g.strokeStyle = '#3a342e'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); } g.drawImage(grime, 0, 0); g.drawImage(moss, 0, 0); return c; })();
M.pave = new T.MeshStandardMaterial({ map: tex(pave, 1), bumpMap: tex(pave), bumpScale: 1.2, roughness: .85 });
const dirt = paint((x, y) => { const n = nAt(x * 4, y * 4), b = nAt(x, y); return b > .38 ? [52 + n * 50, 70 + n * 62, 26 + n * 26] : [88 + n * 50, 70 + n * 40, 48 + n * 34]; });
M.dirt = new T.MeshStandardMaterial({ map: tex(dirt, 1), bumpMap: tex(asphB), bumpScale: 3, roughness: 1 });
const conc = paint((x, y) => { const v = 118 + nAt(x, y) * 50 + nAt(x * 8, y * 8) * 34; return [v, v * .97, v * .92]; });
M.conc = new T.MeshStandardMaterial({ map: tex(conc, 1), bumpMap: tex(asphB), bumpScale: 1, roughness: .92, vertexColors: true });
M.metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .75, roughnessMap: tex(asphR) });
M.paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .45, map: tex(paint((x, y) => { const v = nAt(x, y) > .62 ? [150, 92, 60] : [235, 235, 235]; return v; }), 1) });
M.rough = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
M.glow = new T.MeshBasicMaterial({ vertexColors: true });

function facade(st) {
  const [c, g] = mk(), [o, h] = mk(), [e, q] = mk(), [b, k] = mk();
  g.fillStyle = st.wall; g.fillRect(0, 0, 512, 512); h.fillStyle = 'rgb(255,220,0)'; h.fillRect(0, 0, 512, 512); q.fillStyle = '#000'; q.fillRect(0, 0, 512, 512); k.fillStyle = '#aaa'; k.fillRect(0, 0, 512, 512);
  if (st.brick) for (let y = 0; y < 64; y++) for (let x = -1; x < 32; x++) { const v = rr(-16, 16); g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 200 : 0},${v > 0 ? 150 : 0},${Math.abs(v) / 60})`; g.fillRect(x * 16 + (y % 2) * 8, y * 8, 15, 7); k.fillStyle = '#777'; k.fillRect(x * 16 + (y % 2) * 8, y * 8 + 7, 16, 1); }
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const W = st.w, H = st.h, X = x * 128 + (128 - W) / 2, Y = y * 128 + (128 - H) / 2, broke = rng() < .5, lit = rng() < .04;
    g.fillStyle = st.trim; g.fillRect(X - 7, Y - 7, W + 14, H + 16); k.fillStyle = '#fff'; k.fillRect(X - 7, Y - 7, W + 14, H + 16);
    const gr = g.createLinearGradient(X, Y, X + W, Y + H); gr.addColorStop(0, broke ? '#0b0a0a' : '#5d6f78'); gr.addColorStop(1, broke ? '#050505' : '#2b363c'); g.fillStyle = gr; g.fillRect(X, Y, W, H);
    h.fillStyle = broke ? 'rgb(255,230,0)' : 'rgb(255,22,200)'; h.fillRect(X, Y, W, H); k.fillStyle = '#333'; k.fillRect(X, Y, W, H);
    if (broke) { g.fillStyle = '#5d6f78'; h.fillStyle = 'rgb(255,22,200)'; for (let i = 0; i < 5; i++) { const a = X + rr(0, W); for (const z of [g, h]) { z.beginPath(); z.moveTo(a - 12, Y + H); z.lineTo(a + 12, Y + H); z.lineTo(a, Y + H - rr(10, 40)); z.fill(); } } g.fillStyle = '#000a'; g.beginPath(); g.ellipse(X + W / 2, Y - 8, W * .5, 26, 0, 0, 7); g.fill(); }
    else if (lit) { q.fillStyle = '#ffbe6a'; q.fillRect(X, Y, W, H); q.fillStyle = '#0008'; q.fillRect(X, Y, W, H * rr(.1, .5)); }
    else if (rng() < .5) { g.fillStyle = '#cfc4ae55'; g.fillRect(X, Y, W, H * rr(.2, .6)); }
    g.fillStyle = st.trim; k.fillStyle = '#ddd'; for (const z of [g, k]) { z.fillRect(X + W / 2 - 2, Y, 4, H); z.fillRect(X, Y + H * .4, W, 4); } q.fillStyle = '#000'; q.fillRect(X + W / 2 - 2, Y, 4, H);
  }
  g.drawImage(grime, 0, 0); g.drawImage(moss, 0, 0); g.globalCompositeOperation = 'overlay'; g.drawImage(fine, 0, 0);
  return new T.MeshStandardMaterial({ map: tex(c, 1), roughnessMap: tex(o), metalnessMap: tex(o), metalness: 1, roughness: 1, emissiveMap: tex(e, 1), emissive: 0xffffff, emissiveIntensity: 1.6, bumpMap: tex(b), bumpScale: 4, vertexColors: true });
}
const FAC = [facade({ wall: '#8a4a36', trim: '#c9b99c', w: 62, h: 84, brick: 1 }), facade({ wall: '#a89a86', trim: '#5b534a', w: 78, h: 78 }), facade({ wall: '#5f676c', trim: '#33383c', w: 112, h: 104 }), facade({ wall: '#6d5344', trim: '#3b2e27', w: 56, h: 92, brick: 1 })];
M.shop = (() => {
  const [c, g] = mk(), [o, h] = mk(); g.fillStyle = '#4a4139'; g.fillRect(0, 0, 512, 512); h.fillStyle = 'rgb(255,210,0)'; h.fillRect(0, 0, 512, 512);
  const cols = ['#7d2f27', '#2f5a57', '#a37a35', '#34466b'];
  for (let i = 0; i < 4; i++) {
    const X = i * 128 + 8; g.fillStyle = cols[i]; g.fillRect(X, 40, 112, 76);
    if (i % 2) { for (let y = 130; y < 500; y += 14) { g.fillStyle = y % 28 ? '#8d8a84' : '#6b6863'; g.fillRect(X, y, 112, 13); g.fillStyle = '#0005'; g.fillRect(X, y + 11, 112, 3); } h.fillStyle = 'rgb(255,120,160)'; h.fillRect(X, 130, 112, 370); }
    else { g.fillStyle = '#10161a'; g.fillRect(X, 130, 112, 310); h.fillStyle = 'rgb(255,20,220)'; h.fillRect(X, 130, 112, 310); g.fillStyle = '#5a4a3a'; g.save(); g.translate(X, 200 + i * 20); g.rotate(-.12); g.fillRect(0, 0, 118, 24); g.fillRect(0, 90, 112, 24); g.restore(); }
  }
  g.drawImage(grime, 0, 0); g.drawImage(moss, 0, 0); g.globalCompositeOperation = 'overlay'; g.drawImage(fine, 0, 0);
  return new T.MeshStandardMaterial({ map: tex(c, 1), roughnessMap: tex(o), metalnessMap: tex(o), metalness: 1, roughness: 1, vertexColors: true });
})();

// ---------- sky, sun, themes ----------
const skyU = { top: { value: new T.Color() }, hor: { value: new T.Color() }, sunC: { value: new T.Color() }, sunD: { value: new V3() }, cl: { value: .5 }, t: { value: 0 } };
const skyMat = new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunC,sunD;uniform float cl,t;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.1+3.7;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.45));float s=max(dot(v,sunD),0.);
  c+=sunC*(pow(s,6.)*.35+pow(s,60.)*.9+smoothstep(.9992,.9996,s)*14.);
  if(v.y>.01){vec2 p=v.xz/(v.y+.12)*1.3+t*.006;float f=fb(p),g=fb(p+sunD.xz*.25);float m=smoothstep(1.-cl,1.25-cl,f+.15)*smoothstep(.01,.16,v.y);
  vec3 k=mix(hor*.35+top*.2,hor*.8+sunC*(.25+pow(s,4.)*1.2),clamp((f-g)*3.+.45,0.,1.));c=mix(c,k,m*.85);}
  gl_FragColor=vec4(min(c,vec3(12.)),1.);}`});
const sky = new T.Mesh(new T.SphereGeometry(1, 32, 20), skyMat); sky.frustumCulled = false; sky.renderOrder = 5; scene.add(sky);
const sun = new T.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 190 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
const hemi = new T.HemisphereLight(0xffffff, 0x443322, 1); scene.add(sun, sun.target, hemi);
const flash = new T.PointLight(0xffb050, 0, 22, 1.6); scene.add(flash);
const wsun = new T.DirectionalLight(0xffffff, 2), whemi = new T.HemisphereLight(0xffffff, 0x333333, 1); wscene.add(wsun, wsun.target, whemi);
scene.fog = new T.FogExp2(0x000000, .012);
const THEMES = {
  dusk: { top: '#3b7fb8', hor: '#f3cdb0', sunC: '#ffd9a6', dir: [-.7, .42, -.55], si: 4.8, hi: 1.35, fog: '#cbb6a6', fd: .0085, cl: .5 },
  storm: { top: '#56646b', hor: '#a9b0a8', sunC: '#d8e0d8', dir: [.3, .8, -.5], si: 1.8, hi: 1.9, fog: '#8b9490', fd: .015, cl: .95, rain: 1 },
  night: { top: '#101c3c', hor: '#355a70', sunC: '#a8c8ff', dir: [.5, .55, -.65], si: 2.2, hi: 1.5, fog: '#22394a', fd: .012, cl: .5 },
  red: { top: '#5a2a3a', hor: '#d9785a', sunC: '#ffa878', dir: [.8, .22, -.4], si: 4.4, hi: 1.3, fog: '#96584a', fd: .012, cl: .75 },
  hunt: { top: '#4b6f8e', hor: '#f2cf9a', sunC: '#ffe0a8', dir: [-.5, .42, .7], si: 4.6, hi: 1.3, fog: '#c9ab86', fd: .0125, cl: .6 },
  clear: { top: '#1f6fd0', hor: '#bfe2f5', sunC: '#fff2d8', dir: [-.4, .75, -.5], si: 4.5, hi: 1.8, fog: '#bcdcec', fd: .004, cl: .38 },
  ship: { top: '#40261c', hor: '#b08468', sunC: '#ffd8b8', dir: [.15, .95, .2], si: 3, hi: 4, fog: '#3a231a', fd: .012, cl: .1 }
};
const pmrem = new T.PMREMGenerator(renderer), envScene = new T.Scene();
{ const s = new T.Mesh(sky.geometry, skyMat); s.scale.setScalar(50); s.frustumCulled = false; envScene.add(s); const g = new T.Mesh(new T.CircleGeometry(60, 24), new T.MeshBasicMaterial({ color: 0x2c2723 })); g.rotation.x = -Math.PI / 2; g.position.y = -3; envScene.add(g); }
let theme = null, envRT = null;
function setTheme(k) {
  if (theme === k) return; theme = k; const t = THEMES[k];
  skyU.top.value.set(t.top); skyU.hor.value.set(t.hor); skyU.sunC.value.set(t.sunC); skyU.sunD.value.set(...t.dir).normalize(); skyU.cl.value = t.cl;
  sun.color.set(t.sunC); sun.intensity = t.si; hemi.color.set(t.hor).lerp(new T.Color(t.top), .4); hemi.groundColor.set(t.fog).multiplyScalar(.3); hemi.intensity = t.hi;
  wsun.color.copy(sun.color); wsun.intensity = t.si * .8; whemi.color.copy(hemi.color); whemi.intensity = t.hi;
  scene.fog.color.set(t.fog); scene.fog.density = t.fd; rain.visible = !!t.rain; ash.visible = k !== 'clear' && k !== 'ship' && !t.rain; sky.visible = k !== 'ship';
  const n = pmrem.fromScene(envScene, .02, .1, 100); if (envRT) envRT.dispose(); envRT = n; scene.environment = wscene.environment = n.texture;
}

// weather that wraps around the camera
function weather(n, line, size, speed, color, alpha) {
  const a = [], e = []; for (let i = 0; i < n; i++) { const p = [Math.random() * 40, Math.random() * 20, Math.random() * 40]; a.push(...p); e.push(0); if (line) { a.push(...p); e.push(1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('e', new T.Float32BufferAttribute(e, 1));
  const m = new T.ShaderMaterial({ uniforms: { t: skyU.t, cam: { value: camera.position } }, transparent: true, depthWrite: false, vertexShader: `attribute float e;uniform float t;uniform vec3 cam;void main(){vec3 p=position;p.y-=t*${speed.toFixed(2)};p.x+=${line ? 't*1.5' : 'sin(t*.4+position.z)*2.+t'};p=mod(p-cam,vec3(40.,20.,40.))-vec3(20.,10.,20.)+cam;p.y+=e*.55;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=${size.toFixed(1)}/max(1.,-v.z);}`, fragmentShader: `void main(){${line ? '' : 'if(length(gl_PointCoord-.5)>.5)discard;'}gl_FragColor=vec4(${color},${alpha});}` });
  const o = line ? new T.LineSegments(g, m) : new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 8; scene.add(o); return o;
}
const rain = weather(900, true, 1, 16, '.75,.82,.85', .28), ash = weather(260, false, 60, .5, '1.,.75,.5', .55);

// ---------- colliders ----------
const cols = []; // {x0,x1,z0,z1,y0,y1}
const addCol = (x, z, w, d, h, y0 = 0, o = {}) => { const c = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1: h, ...o }; cols.push(c); return c; };
const rmCols = l => { for (const c of l) { const i = cols.indexOf(c); if (i >= 0) cols.splice(i, 1); } };
function collide(p, r, h, alien) {
  let hit = null; const f = p.f || 0; // f is the height of the floor you stand on
  for (const c of cols) {
    if (c.y0 >= f + h || f && c.y1 <= f + .02 || c.al && !alien || p.x < c.x0 - r || p.x > c.x1 + r || p.z < c.z0 - r || p.z > c.z1 + r) continue;
    const qx = clamp(p.x, c.x0, c.x1), qz = clamp(p.z, c.z0, c.z1), dx = p.x - qx, dz = p.z - qz, d = dx * dx + dz * dz;
    if (d > r * r) continue; hit = c;
    if (d > 1e-7) { const l = Math.sqrt(d); p.x = qx + dx / l * r; p.z = qz + dz / l * r; }
    else { const a = p.x - c.x0, b = c.x1 - p.x, e = p.z - c.z0, f = c.z1 - p.z, m = Math.min(a, b, e, f); if (m === a) p.x = c.x0 - r; else if (m === b) p.x = c.x1 + r; else if (m === e) p.z = c.z0 - r; else p.z = c.z1 + r; }
  }
  return hit;
}
function rayWorld(o, d, max) { // nearest box hit distance
  let best = max; if (d.y < -1e-4) best = Math.min(best, -o.y / d.y);
  for (const c of cols) {
    if (c.al) continue; let a = 0, b = best;
    for (const [s, v, lo, hi] of [[o.x, d.x, c.x0, c.x1], [o.y, d.y, c.y0, c.y1], [o.z, d.z, c.z0, c.z1]]) {
      if (Math.abs(v) < 1e-7) { if (s < lo || s > hi) { b = -1; break; } continue; }
      let t0 = (lo - s) / v, t1 = (hi - s) / v; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); if (a > b) break;
    }
    if (a <= b && a > 0) best = a;
  }
  return best;
}
const _d = new V3(); const los = (a, b) => { _d.copy(b).sub(a); const l = _d.length(); _d.divideScalar(l || 1); return rayWorld(a, _d, l) >= l - .05; };

// ---------- city ----------
const walls = [], city = new T.Group(); scene.add(city);
const add = (g, m, sh = 1, rc = 1, parent = city) => { const o = new T.Mesh(g, m); o.castShadow = !!sh; o.receiveShadow = !!rc; parent.add(o); return o; };
const PITCH = 40, HALF = 14, pads = [], vaults = [], lootSpots = [], shipSpots = [[120, 120], [-120, 120], [120, -120], [-120, -120]], fires = [];
const fq = FAC.map(() => []), shopQ = [], concQ = [], metalQ = [], roughQ = [], glowQ = [], paveQ = [], dirtQ = [], lineQ = [];

function wallQuad(x0, z0, x1, z1, y0, y1, us, vs, sh0, sh1) { // vertical quad, outward to the right of travel
  const L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L, U = Math.max(1, Math.round(L / 3.5)) / 4 * us, uo = Math.floor(rng() * 4) / 4, Vv = (y1 - y0) * vs;
  const g = new T.BufferGeometry(), P = [], N = [], C = [], UV = [];
  for (const [t, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { P.push(lerp(x0, x1, t), y ? y1 : y0, lerp(z0, z1, t)); N.push(nx, 0, nz); const s = y ? sh1 : sh0; C.push(s, s, s); UV.push(uo + t * U, y * Vv); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); return g;
}
function building(x, z, w, d, floors, solid = true) {
  const k = Math.floor(rng() * 4), h = 4 + floors * 3.5, a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2;
  for (const [x0, z0, x1, z1] of [[a, e, b, e], [b, e, b, c], [b, c, a, c], [a, c, a, e]]) {
    const q = [x0, z0, x1, z1]; walls.push([...q, h, x, z, solid]); shopQ.push(fixQ(wallQuad(...q, 0, 4, 1, .25, .5, .95))); const mid = Math.min(h, 14); fq[k].push(fixQ(wallQuad(...q, 4, mid, 1, 1 / 14, .72, 1))); if (h > 14) { const g = wallQuad(...q, mid, h, 1, 1 / 14, 1, 1); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) + 10 / 14); fq[k].push(fixQ(g)); }
  }
  concQ.push(part(box(w, .3, d), '#8a847a', [x, h, z]), part(box(w + .5, .35, d + .5), '#9b9184', [x, 4.1, z]));
  for (const [px, pz, pw, pd] of [[x, c, w + .5, .4], [x, e, w + .5, .4], [a, z, .4, d + .5], [b, z, .4, d + .5]]) concQ.push(part(box(pw, 1, pd), '#8d8375', [px, h + .4, pz]));
  if (rng() < .5) for (let i = 0; i < 7; i++) { const s = rr(1, 3.4); concQ.push(part(box(rr(1, 3), s, rr(.6, 2)), '#6f675d', [rr(a + 1, b - 1), h + s / 2, pickR([c + .5, e - .5])], [rr(-.1, .1), 0, rr(-.14, .14)])); metalQ.push(part(cyl(.03, .03, 1.6, 4), '#5a3a28', [rr(a, b), h + 2.6, pickR([c + .5, e - .5])], [rr(-.4, .4), 0, rr(-.4, .4)])); }
  metalQ.push(part(box(2.4, 1.4, 1.8), '#8b8d8c', [x + rr(-w / 4, w / 4), h + 1, z + rr(-d / 4, d / 4)]));
  if (rng() < .5) { const s = pickR([-1, 1]); for (let y = 6.6; y < Math.min(h - 2, 20); y += 3.5) { metalQ.push(part(box(3.6, .08, 1.1), '#3b3431', [x + 2 * s, y, e + .55]), part(box(3.6, .05, .05), '#3b3431', [x + 2 * s, y + 1, e + 1.08])); for (let i = 0; i < 6; i++) metalQ.push(part(box(.04, 1, .04), '#3b3431', [x + 2 * s - 1.7 + i * .68, y + .5, e + 1.08])); } }
  const aw = pickR(['#8a2f25', '#2c5a52', '#97712f', '#444a5c']); if (rng() < .7) roughQ.push(part(box(rr(3, 6), .08, 1.5), aw, [x + rr(-w / 4, w / 4), 3.2, e + .7], [.35, 0, rr(-.06, .06)]));
  if (solid) addCol(x, z, w, d, h + 1);
}
// the faces are wound for either side; make them point outward
function fixQ(g) { const p = g.attributes.position, n = g.attributes.normal, a = new V3().fromBufferAttribute(p, 0), b = new V3().fromBufferAttribute(p, 1), c = new V3().fromBufferAttribute(p, 2), k = b.sub(a).cross(c.sub(a)); if (k.dot(new V3().fromBufferAttribute(n, 0)) < 0) for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), 0, -n.getZ(i)); return g; }
function rubble(x, z, r) { for (let i = 0; i < 12; i++) { const s = rr(.15, .7), a = rr(0, 6.3), q = rr(0, r); concQ.push(part(rng() < .5 ? new T.DodecahedronGeometry(s, 0) : box(s * 2, s, s * 1.4), pickR(['#8a8175', '#6d665d', '#a3543c']), [x + Math.cos(a) * q, s * .4, z + Math.sin(a) * q], [rr(0, 3), rr(0, 3), rr(0, 3)])); } }
// a hut with a crawl hole that only a small player fits through
function vault(x, z) {
  const c = '#857b6c', S = 6, H = 2.8; concQ.push(part(box(S, H, .3), c, [x, H / 2, z - S / 2]), part(box(.3, H, S), c, [x - S / 2, H / 2, z]), part(box(.3, H, S), c, [x + S / 2, H / 2, z]), part(box(2.4, H, .3), c, [x - 1.8, H / 2, z + S / 2]), part(box(2.4, H, .3), c, [x + 1.8, H / 2, z + S / 2]), part(box(1.2, H - .7, .3), c, [x, H / 2 + .35, z + S / 2]), part(box(S + .6, .25, S + .6), '#5d564d', [x, H, z]));
  glowQ.push(part(box(1.3, .06, .06), [1.2, 3, .4], [x, .74, z + S / 2 + .17]), part(box(.06, .7, .06), [1.2, 3, .4], [x - .64, .36, z + S / 2 + .17]), part(box(.06, .7, .06), [1.2, 3, .4], [x + .64, .36, z + S / 2 + .17]), part(box(1.4, .06, .3), [3, 2.4, 1.5], [x, H - .2, z]));
  addCol(x, z - S / 2, S, .3, H); addCol(x - S / 2, z, .3, S, H); addCol(x + S / 2, z, .3, S, H); addCol(x - 1.8, z + S / 2, 2.4, .3, H); addCol(x + 1.8, z + S / 2, 2.4, .3, H); addCol(x, z + S / 2, 1.2, .3, H, .65);
  vaults.push([x, z]);
}
const LOTS = { '0,0': 'plaza', '1,-1': 'lot', '-1,1': 'lot', '2,0': 'lot', '-2,-1': 'lot', '0,-3': 'lot', '1,3': 'lot', '-3,1': 'lot' };
const trees = [];
function deadTree(x, z) { const h = rr(4, 7); trees.push([x, h, z]); roughQ.push(part(cyl(.12, .24, h, 7), '#4a3a2c', [x, h / 2, z], [rr(-.08, .08), 0, rr(-.08, .08)])); for (let i = 0; i < 7; i++) { const a = rr(0, 6.3), l = rr(1, 2.2), t = rr(.5, 1.1); roughQ.push(part(cyl(.02, .07, l, 5).translate(0, l / 2, 0), '#4a3a2c', [x, h * rr(.5, .98), z], [0, a, t])); } addCol(x, z, .5, .5, h); }
for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
  const x = i * PITCH, z = j * PITCH, corner = Math.abs(i) === 3 && Math.abs(j) === 3, kind = corner ? 'ship' : LOTS[i + ',' + j];
  { const g = part(box(28, .12, 28), '#fff', [x, 0, z]); const uv = g.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) * 5, uv.getY(q) * 5); (kind && kind !== 'plaza' ? dirtQ : paveQ).push(g); }
  concQ.push(...[[0, -14, 28.3, .3], [0, 14, 28.3, .3], [-14, 0, .3, 28.3], [14, 0, .3, 28.3]].map(([a, b, w, d]) => part(box(w, .16, d), '#a39b8e', [x + a, .02, z + b])));
  if (kind === 'plaza') {
    concQ.push(part(cyl(4, 4.3, .8, 28), '#9d9384', [x, .4, z - 6]), part(cyl(.6, .9, 3, 14), '#a89e8e', [x, 1.6, z - 6]), part(cyl(1.7, .5, .5, 18), '#a89e8e', [x, 3, z - 6])); addCol(x, z - 6, 7, 7, 1.1);
    pads.push([x + 8, z + 6]); for (const [a, b] of [[-11, -11], [11, -11], [-11, 11]]) deadTree(x + a, z + b);
    for (const a of [-7, -3]) { roughQ.push(part(box(2.2, .1, .6), '#6e4d30', [a, .5, 10]), part(box(2.2, .5, .08), '#6e4d30', [a, .85, 10.3], [.2, 0, 0])); metalQ.push(part(box(.1, .5, .5), '#333', [a - .9, .25, 10]), part(box(.1, .5, .5), '#333', [a + .9, .25, 10])); addCol(a, 10.1, 2.2, .8, .9); }
  } else if (kind === 'lot') {
    pads.push([x + 6, z - 5]); vault(x - 6, z + 4); deadTree(x + 9, z + 10); deadTree(x - 10, z - 10); rubble(x - 2, z - 9, 3); rubble(x + 4, z + 9, 2); lootSpots.push([x + 1, z + 10], [x - 9, z - 5]);
  } else if (kind === 'ship') { for (let q = 0; q < 6; q++) { const a = q * 1.05; rubble(x + Math.cos(a) * 12, z + Math.sin(a) * 12, 2); } }
  else {
    const n = Math.floor(rng() * 3), far = Math.max(Math.abs(i), Math.abs(j)), f = () => Math.floor(rr(2, 6 + far * 1.6));
    if (n === 0) building(x, z, 24.5, 24.5, f());
    else if (n === 1) { building(x - 7, z, 10.5, 24.5, f()); building(x + 7, z + 3.5, 10.5, 17.5, f()); lootSpots.push([x, z], [x + 7, z - 9]); rubble(x, z + 6, 1); }
    else { building(x - 7, z - 7, 10.5, 10.5, f()); building(x + 7, z - 7, 10.5, 10.5, f()); building(x - 7, z + 7, 10.5, 10.5, f()); building(x + 7, z + 7, 10.5, 10.5, f()); lootSpots.push([x, z], [x, z + 9]); }
  }
  for (const [a, b] of [[-13, -13], [13, 13]]) { metalQ.push(part(cyl(.07, .12, 6, 8), '#3a3d3c', [x + a, 3, z + b]), part(box(1.6, .08, .1), '#3a3d3c', [x + a - Math.sign(a) * -.8, 6, z + b]), part(box(.7, .12, .3), '#3a3d3c', [x + a + Math.sign(a) * 1.5, 5.95, z + b])); if (rng() < .5) glowQ.push(part(box(.5, .05, .22), [4, 3, 1.6], [x + a + Math.sign(a) * 1.5, 5.87, z + b])); addCol(x + a, z + b, .3, .3, 6); }
}
for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, h = Math.floor(rr(6, 22)); if (Math.sin(a) > .75) continue; building(Math.cos(a) * rr(185, 215), Math.sin(a) * rr(185, 215), 21, 21, h, false); } // skyline
for (let k = -4; k < 4; k++) for (let s = -146; s < 146; s += 6) { const r = k * 40 + 20; if (Math.abs(((s + 1.5 + 200) % 40) - 20) < 7) continue; lineQ.push(part(box(.18, .02, 3), '#c9b98a', [r, .012, s + 1.5]), part(box(3, .02, .18), '#c9b98a', [s + 1.5, .012, r])); }
for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) for (let q = 0; q < 6; q++) lineQ.push(part(box(.6, .02, 2.6), '#bdb7aa', [i * 40 + 20 - 4.4 + q * 1.75, .012, j * 40 + 12.2]));

// wrecked cars and trucks
const carShape = (() => { const s = new T.Shape(); s.moveTo(-2.15, .3); s.lineTo(-2.2, .85); s.lineTo(-1.5, .98); s.lineTo(-.95, 1.45); s.lineTo(.65, 1.47); s.lineTo(1.25, 1); s.lineTo(2.1, .85); s.lineTo(2.2, .35); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelSize: .08, bevelThickness: .1, bevelSegments: 3 }).translate(0, 0, -.8); })();
const paintQ = [], glassQ = [];
function car(x, z, turn) {
  const truck = rng() < .25, c = pickR(['#7c2a22', '#2f4a63', '#b9b2a3', '#3b3d3a', '#a67a2a', '#50645a', '#d8d3c6']), tilt = rr(-.05, .05), R = [0, turn ? Math.PI / 2 : 0, 0];
  const at = (g, col, p, r = [0, 0, 0]) => { const h = part(g, col, p, r); h.applyMatrix4(new T.Matrix4().compose(new V3(x, 0, z), new T.Quaternion().setFromEuler(new T.Euler(tilt, R[1], 0, 'YXZ')), new V3(1, 1, 1))); return h; };
  if (truck) {
    paintQ.push(at(box(5, 2.6, 2.4), '#bab3a4', [1, 2.05, 0]), at(box(1.7, 1.9, 2.3), c, [-2.5, 1.7, 0])); glassQ.push(at(box(.06, .8, 1.9), '#1a2226', [-3.37, 2, 0]), at(box(.8, .7, 2.34), '#1a2226', [-2.7, 2, 0])); metalQ.push(at(box(6.8, .15, 1.2), '#2a2725', [0, .72, 0]));
    for (const a of [-2.4, 1.4, 2.6]) for (const b of [-1, 1]) roughQ.push(at(cyl(.48, .48, .3, 16), '#171616', [a, .48, b], [Math.PI / 2, 0, 0]));
    turn ? addCol(x, z, 2.4, 6.9, 3.3, .62) : addCol(x, z, 6.9, 2.4, 3.3, .62);
  } else {
    paintQ.push(at(carShape, c, [0, 0, 0])); glassQ.push(at(box(1.35, .36, 1.82), '#141b1f', [-.15, 1.2, 0]), at(box(.05, .5, 1.45), '#141b1f', [1.0, 1.21, 0], [0, 0, .86]), at(box(.05, .5, 1.45), '#141b1f', [-1.27, 1.21, 0], [0, 0, -.86]));
    for (const a of [-1.35, 1.35]) for (const b of [-.82, .82]) if (rng() < .85) { roughQ.push(at(cyl(.34, .34, .24, 18), '#141313', [a, .34, b], [Math.PI / 2, 0, 0])); metalQ.push(at(cyl(.2, .2, .26, 10), '#8d8d8a', [a, .34, b], [Math.PI / 2, 0, 0])); }
    metalQ.push(at(box(.12, .16, 1.6), '#55524d', [2.24, .5, 0]), at(box(.12, .16, 1.6), '#55524d', [-2.24, .5, 0])); glassQ.push(at(box(.06, .14, .3), '#d8d2bd', [2.2, .74, .6]), at(box(.06, .14, .3), '#d8d2bd', [2.2, .74, -.6]));
    turn ? addCol(x, z, 1.9, 4.5, 1.5) : addCol(x, z, 4.5, 1.9, 1.5);
  }
}
for (let i = 0; i < 74; i++) { const turn = rng() < .5, r = (Math.floor(rng() * 8) - 4) * 40 + 20 + pickR([-3.6, 3.6]), s = (Math.floor(rng() * 7) - 3) * 40 + rr(-9, 9); turn ? car(r, s, true) : car(s, r, false); if (i % 9 === 0) fires.push(turn ? [r, s] : [s, r]); }
for (let i = 0; i < 26; i++) { const x = (Math.floor(rng() * 6) - 2.5) * 40 + rr(-4, 4), z = (Math.floor(rng() * 7) - 3) * 40 + rr(-8, 8); concQ.push(part(box(2.4, .9, .5), '#a8a092', [x, .45, z]), part(box(2.4, .2, .8), '#a8a092', [x, .1, z]), part(box(2.41, .15, .52), '#c0762c', [x, .66, z])); addCol(x, z, 2.4, .8, .95); }
for (let i = 0; i < 24; i++) rubble((Math.floor(rng() * 6) - 2.5) * 40 + rr(-5, 5), (Math.floor(rng() * 7) - 3) * 40 + rr(-9, 9), 1.6);

// the forest, just south of the city
const FX = 20, FZ = 205, ftrees = [];
function forestTree(x, z, solid) { const pine = rng() < .5, h = pine ? rr(11, 17) : rr(8, 13), w = rr(.24, .42); if (solid && ftrees.some(t => Math.hypot(t[0] - x, t[2] - z) < 5.2)) return; ftrees.push([x, h, z, pine, solid]); roughQ.push(part(cyl(w * .35, w, h, 9), pine ? '#5a3f2c' : '#5d4d3a', [x, h / 2, z], [rr(-.03, .03), 0, rr(-.03, .03)])); for (let i = 0; i < 4; i++) { const a = i * 1.6 + rr(0, .6); roughQ.push(part(cyl(.05, w * .5, 1.5, 6).translate(0, .75, 0), '#54402e', [x + Math.sin(a) * w * 2.6, 0, z + Math.cos(a) * w * 2.6], [-.95, a, 0])); } if (solid) addCol(x, z, w * 2, w * 2, h); }
for (let i = 0; i < 560; i++) { const x = rr(-46, 86), z = rr(151, 268); if (Math.abs(x - FX) < 4.5 && z < FZ || Math.hypot(x - FX, z - FZ) < 26) continue; forestTree(x, z, 1); }
for (let i = 0; i < 90; i++) { const k = i % 3; forestTree(k === 0 ? rr(-82, -48) : k === 1 ? rr(88, 122) : rr(-60, 100), k === 2 ? rr(270, 292) : rr(150, 285), 0); }
{ const g = part(box(220, .1, 170), '#fff', [20, .02, 231]), uv = g.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) * 38, uv.getY(q) * 30); dirtQ.push(g); }
for (let z = 144; z < 195; z += 1.7) concQ.push(part(cyl(rr(.6, .95), rr(.8, 1), .1, 9), '#a59b8a', [FX + Math.sin(z * .2) * .8, .08, z], [0, rr(0, 3), 0]));
for (let i = 0; i < 16; i++) { const x = rr(-36, 76), z = rr(155, 262); if (Math.hypot(x - FX, z - FZ) < 27 || Math.abs(x - FX) < 6) continue; roughQ.push(part(cyl(.35, .42, rr(3, 6), 10), '#5b4632', [x, .38, z], [Math.PI / 2, rr(0, 3), 0])); }
for (let i = 0; i < 70; i++) { const x = rr(-40, 80), z = rr(152, 264), s = rr(.12, .34); if (Math.hypot(x - FX, z - FZ) < 24 || Math.abs(x - FX) < 3) continue; roughQ.push(part(cyl(s * .3, s * .4, s * 1.6, 8), '#e6dcc6', [x, s * .8, z])); (i % 3 ? roughQ : glowQ).push(part(new T.SphereGeometry(s, 14, 8, 0, 6.3, 0, 1.6), i % 3 ? '#b8402c' : [.3, 1.7, 1.5], [x, s * 1.5, z], [0, 0, 0], [1, .75, 1])); }

const ground = add(new T.PlaneGeometry(520, 520).rotateX(-Math.PI / 2), M.road, 0); ground.position.y = 0;
FAC.forEach((m, i) => fq[i].length && add(merge(fq[i]), m)); add(merge(shopQ), M.shop); add(merge(concQ), M.conc); add(merge(metalQ), M.metal); add(merge(roughQ), M.rough); add(merge(glowQ), M.glow, 0, 0);
add(merge(paveQ), M.pave, 0); add(merge(dirtQ), M.dirt, 0); add(merge(lineQ), new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, map: tex(conc, 1) }), 0);
add(merge(paintQ), M.paint); add(merge(glassQ), new T.MeshStandardMaterial({ vertexColors: true, roughness: .08, metalness: .6 }));

// fires
const fireMat = new T.ShaderMaterial({ uniforms: { t: skyU.t }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'varying vec2 u;varying float s;void main(){u=uv;s=modelMatrix[3].x;vec4 c=modelViewMatrix*vec4(0.,position.y,0.,1.);c.x+=position.x;gl_Position=projectionMatrix*c;}', fragmentShader: 'varying vec2 u;varying float s;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=vec2(u.x*4.+s,u.y*3.-t*2.4);float f=n(p)*.6+n(p*2.3)*.4;float w=1.-abs(u.x-.5)*2.;float a=smoothstep(.0,.5,w*(1.25-u.y)-u.y*.75+f*.75-.42)*smoothstep(0.,.08,u.y)*smoothstep(1.,.7,u.y);gl_FragColor=vec4(mix(vec3(1.5,.22,.02),vec3(3.2,1.7,.5),a*(1.-u.y))*a,a);}' });
const smokeMat = new T.ShaderMaterial({ uniforms: { t: skyU.t }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: fireMat.vertexShader, fragmentShader: fireMat.fragmentShader.replace(/void main[\s\S]*/, 'void main(){vec2 p=vec2(u.x*3.+s-u.y,u.y*4.-t*.35);float f=n(p)*.6+n(p*2.7)*.4;float w=1.-abs(u.x-.5)*2.;gl_FragColor=vec4(vec3(.07,.06,.055),smoothstep(.35,.95,f+w*.5-.15)*w*(1.-u.y)*smoothstep(0.,.1,u.y)*.75);}') });
for (const [x, z] of fires) { const s = add(new T.PlaneGeometry(9, 30).translate(0, 15, 0), smokeMat, 0, 0); s.position.set(x, 1.4, z); s.renderOrder = 6; const f = add(new T.PlaneGeometry(2.6, 3.4).translate(0, 1.7, 0), fireMat, 0, 0); f.position.set(x, .7, z); f.renderOrder = 7; }

// ---------- pathfinding ----------
const GN = 210, G0 = -150, blocked = new Uint8Array(GN * GN), flow = new Int16Array(GN * GN), queue = new Int32Array(GN * GN);
const cell = (x, z) => { const i = Math.floor((x - G0) / 2), j = Math.floor((z - G0) / 2); return i < 0 || j < 0 || i >= GN || j >= GN ? -1 : j * GN + i; };
for (const c of cols) { if (c.y0 > 1) continue; for (let j = Math.floor((c.z0 - .5 - G0) / 2); j <= (c.z1 + .5 - G0) / 2; j++) for (let i = Math.floor((c.x0 - .5 - G0) / 2); i <= (c.x1 + .5 - G0) / 2; i++) { if (i < 0 || j < 0 || i >= GN || j >= GN) continue; const px = G0 + i * 2 + 1, pz = G0 + j * 2 + 1; if (px > c.x0 - .75 && px < c.x1 + .75 && pz > c.z0 - .75 && pz < c.z1 + .75) blocked[j * GN + i] = 1; } }
for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const x = G0 + i * 2 + 1, z = G0 + j * 2 + 1; if (z > 144 ? x < -41 || x > 81 || z > 262 : Math.abs(x) > 144 || z < -144) blocked[j * GN + i] = 1; }
function computeFlow(x, z, lim) {
  flow.fill(-1); let s = cell(x, z), h = 0, t = 0; if (s < 0) return; flow[s] = 0; queue[t++] = s;
  while (h < t) { const c = queue[h++], d = flow[c]; if (d > 75) break; const i = c % GN; for (const n of [i > 0 ? c - 1 : -1, i < GN - 1 ? c + 1 : -1, c - GN, c + GN]) { if (n < 0 || n >= GN * GN || flow[n] >= 0 || (blocked[n] && d > 2)) continue; if (lim) { const a = G0 + (n % GN) * 2 + 1, b = G0 + Math.floor(n / GN) * 2 + 1; if (Math.abs(a) > lim || Math.abs(b) > lim) continue; } flow[n] = d + 1; queue[t++] = n; } }
}
function flowDir(x, z, out) {
  const c = cell(x, z); if (c < 0) return false; const i = c % GN, j = Math.floor(c / GN); let best = flow[c] < 0 ? 999 : flow[c], bx = 0, bz = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= GN || q >= GN) continue; const f = flow[q * GN + p]; if (f < 0) continue; if (a && b && (blocked[j * GN + p] || blocked[q * GN + i])) continue; if (f < best) { best = f; bx = p; bz = q; } }
  if (!bx && !bz) return false; out.set(G0 + bx * 2 + 1 - x, 0, G0 + bz * 2 + 1 - z).normalize(); return true;
}

// ---------- ship interior, far from the city ----------
const SX = 600, inside = new T.Group(); scene.add(inside); inside.visible = false;
const hull = (() => { const [c, g] = mk(), [o, h] = mk(), [e, q] = mk(); g.fillStyle = '#7d8088'; g.fillRect(0, 0, 512, 512); h.fillStyle = 'rgb(255,95,210)'; h.fillRect(0, 0, 512, 512); q.fillStyle = '#000'; q.fillRect(0, 0, 512, 512); g.strokeStyle = '#23223a'; g.lineWidth = 6; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const X = i * 128, Y = j * 128; g.fillStyle = `rgba(20,16,50,${rr(0, .35)})`; g.beginPath(); g.roundRect(X + 6, Y + 6, 116, 116, 26); g.fill(); g.stroke(); g.fillStyle = '#c9c8e0'; for (const [a, b] of [[24, 24], [104, 24], [24, 104], [104, 104]]) { g.beginPath(); g.arc(X + a, Y + b, 4, 0, 7); g.fill(); } } q.fillStyle = '#ff9a3c'; q.fillRect(0, 252, 512, 8); g.drawImage(fine, 0, 0); return new T.MeshStandardMaterial({ map: tex(c, 1), roughnessMap: tex(o), metalnessMap: tex(o), metalness: 1, roughness: 1, emissiveMap: tex(e, 1), emissive: 0xffffff, emissiveIntensity: 2.2, bumpMap: tex(c), bumpScale: 2 }); })();
const uvS = (g, a, b) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); return g; };
{
  const w = (x, z, W, D, col = 1, H = 7) => { const m = add(uvS(box(W, H, D), Math.max(W, D) / 6, H / 6), hull, 0, 1, inside); m.position.set(SX + x, H / 2, z); if (col) addCol(SX + x, z, W, D, H); };
  w(-4.5, -14, 1, 32); w(4.5, -14, 1, 32); w(0, 2, 10, 1); w(-11.5, -30.5, 14, 1); w(11.5, -30.5, 14, 1); w(-18.5, -49, 1, 38); w(18.5, -49, 1, 38); w(0, -68, 38, 1);
  for (const [a, b] of [[-9, -40], [9, -40], [-9, -56], [9, -56]]) { w(a, b, 2, 2); const r = add(new T.TorusGeometry(1.7, .1, 8, 28).rotateX(Math.PI / 2), M.glow.clone(), 0, 0, inside); r.material.vertexColors = false; r.material.color.setRGB(3.4, 1.3, .3); r.position.set(SX + a, 3.6, b); }
  for (const [a, b] of [[-2.6, -12], [2.6, -21], [-14, -48], [14, -48]]) w(a, b, 1.6, 1.6, 1, 1.2);
  const f = add(uvS(new T.PlaneGeometry(40, 74).rotateX(-Math.PI / 2), 6, 12), hull, 0, 1, inside); f.position.set(SX, .01, -33); const c = add(uvS(new T.PlaneGeometry(40, 74).rotateX(Math.PI / 2), 6, 12), hull, 0, 0, inside); c.position.set(SX, 7, -33);
}
const btn = new T.Group(); btn.position.set(SX, 0, -62); inside.add(btn); addCol(SX, -62, 2, 2, 1.1);
{ const q = add(merge([part(cyl(.9, 1.2, .9, 24), '#8a88a5', [0, .45, 0]), part(cyl(.95, .95, .12, 24), '#e0b62e', [0, .95, 0])]), M.metal, 1, 1, btn); }
const redBtn = add(cyl(.62, .66, .3, 28), new T.MeshStandardMaterial({ color: 0xd8100a, emissive: 0xff1a08, emissiveIntensity: 1.4, roughness: .25 }), 1, 1, btn); redBtn.position.y = 1.12;
const dome = add(new T.SphereGeometry(.95, 24, 12, 0, 6.3, 0, 1.57), new T.MeshStandardMaterial({ color: 0xaaddff, transparent: true, opacity: .28, roughness: .05, metalness: .3 }), 0, 0, btn); dome.position.y = 1;

// ---------- the saucer ----------
const saucer = new T.Group(); scene.add(saucer); saucer.visible = false;
{
  // a spinning ring around a round cabin, held by four arms
  const b = add(uvS(new T.TorusGeometry(10, 1.7, 22, 72).rotateX(Math.PI / 2), 14, 3), hull, 1, 1, saucer); b.position.y = 2.6; b.scale.y = .75;
  const q = [part(new T.SphereGeometry(4.4, 32, 20), '#8b8f98', [0, 2.6, 0], [0, 0, 0], [1, .8, 1]), part(cyl(3, 2.4, 1.2, 28), '#4b4f58', [0, -.6, 0])]; for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; q.push(part(cyl(.55, .8, 6, 12).rotateZ(Math.PI / 2), '#6b6f78', [Math.cos(a) * 6.6, 2.6, Math.sin(a) * 6.6], [0, -a, 0]), part(cyl(.1, .5, 3.4, 10), '#6b6f78', [Math.cos(a) * 10, 5, Math.sin(a) * 10])); } add(merge(q), M.metal, 1, 1, saucer);
  const d = add(new T.SphereGeometry(3.3, 32, 14, 0, 6.3, 0, 1.57), new T.MeshStandardMaterial({ color: 0xffb066, emissive: 0xc24a10, emissiveIntensity: .8, roughness: .08, metalness: .4 }), 1, 0, saucer); d.position.y = 4.9;
  const L = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; L.push(part(sph(.3, 10, 8), i % 2 ? [5, 1.7, .3] : [.5, 2.6, 4.4], [Math.cos(a) * 11.6, 2.6, Math.sin(a) * 11.6])); } for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; L.push(part(sph(.35, 10, 8), [5, .5, .3], [Math.cos(a) * 10, 6.8, Math.sin(a) * 10])); } add(merge(L), M.glow, 0, 0, saucer);
  const beam = add(cyl(2.6, 4.4, 5, 28), new T.MeshBasicMaterial({ color: new T.Color(1.4, .6, .15), transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), 0, 0, saucer); beam.geometry = new T.CylinderGeometry(2.6, 4.4, 5, 28, 1, true); beam.position.y = -2.5; beam.renderOrder = 7;
}

// ---------- post processing: bloom, tone mapping, grade ----------
const fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsQ = new T.Mesh(new T.PlaneGeometry(2, 2)), fsS = new T.Scene(); fsS.add(fsQ); fsQ.frustumCulled = false;
const fv = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fm = (f, un) => new T.ShaderMaterial({ uniforms: un, vertexShader: fv, fragmentShader: 'varying vec2 u;' + f, depthTest: false, depthWrite: false });
const brightM = fm('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=min(texture2D(a,u+p*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(8.));c+=s*smoothstep(.95,1.9,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}', { a: { value: null }, p: { value: new T.Vector2() } });
const blurM = fm('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+p*1.385).rgb+texture2D(a,u-p*1.385).rgb)*.316;c+=(texture2D(a,u+p*3.231).rgb+texture2D(a,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { a: { value: null }, p: { value: new T.Vector2() } });
const gradeU = { a: { value: null }, b: { value: null }, t: { value: 0 }, hurt: { value: 0 }, goo: { value: 0 }, white: { value: 0 }, bl: { value: .75 }, asp: { value: 1 } };
const gradeM = fm(`uniform sampler2D a,b;uniform float t,hurt,goo,white,bl,asp;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u-.5;float r=dot(q,q);vec3 c=vec3(texture2D(a,u+q*r*.004).r,texture2D(a,u).g,texture2D(a,u-q*r*.004).b);c+=texture2D(b,u).rgb*bl;c*=.95;c=aces(c);
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08);c=pow(c,vec3(1./2.2));c*=1.-r*.75;c=mix(c,vec3(.75,.05,.02),hurt*smoothstep(.08,.5,r)*.8);c=mix(c,vec3(.45,.8,.1),goo*smoothstep(.12,.55,r)*.55);
c+=(fract(sin(dot(u*vec2(917.,613.)+t,vec2(12.98,78.23)))*43758.5)-.5)*.035;gl_FragColor=vec4(mix(c,vec3(1.),white),1.);}`, gradeU);
let rt, b1, b2, quality = 3;
function resize() {
  const w = innerWidth || 300, h = innerHeight || 300, pr = Math.min(devicePixelRatio || 1, [.7, 1, 1.4, 1.9][quality]); renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  const W = Math.max(2, Math.floor(w * pr)), H = Math.max(2, Math.floor(h * pr)); for (const r of [rt, b1, b2]) if (r) r.dispose();
  const o = { type: T.HalfFloatType, generateMipmaps: false }; rt = new T.WebGLRenderTarget(W, H, { ...o, samples: quality > 1 ? 4 : 0 }); b1 = new T.WebGLRenderTarget(W >> 2 || 1, H >> 2 || 1, { ...o, depthBuffer: false }); b2 = b1.clone();
  camera.aspect = wcam.aspect = w / h; camera.updateProjectionMatrix(); wcam.updateProjectionMatrix();
}
function setQuality(q) { quality = q; renderer.shadowMap.enabled = q > 0; const s = [512, 1024, 1536, 2048][q]; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } scene.traverse(o => { if (o.material && !Array.isArray(o.material)) o.material.needsUpdate = true; }); resize(); }
const pass = (m, dst) => { fsQ.material = m; renderer.setRenderTarget(dst); renderer.render(fsS, fsCam); };
function present(showW) {
  renderer.setRenderTarget(rt); renderer.setClearColor(scene.fog.color, 1); renderer.clear(); renderer.render(scene, camera);
  if (showW) { renderer.clearDepth(); renderer.render(wscene, wcam); }
  brightM.uniforms.a.value = rt.texture; brightM.uniforms.p.value.set(1 / rt.width, 1 / rt.height); pass(brightM, b1);
  for (let i = 0; i < (quality > 1 ? 3 : 1); i++) { const s = 1 + i * 1.3; blurM.uniforms.a.value = b1.texture; blurM.uniforms.p.value.set(s / b1.width, 0); pass(blurM, b2); blurM.uniforms.a.value = b2.texture; blurM.uniforms.p.value.set(0, s / b1.height); pass(blurM, b1); }
  gradeU.a.value = rt.texture; gradeU.b.value = b1.texture; pass(gradeM, null);
}
addEventListener('resize', resize);
