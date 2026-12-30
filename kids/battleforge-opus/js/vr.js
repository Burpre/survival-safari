// The look of the VR world: everything black, with lines that go from green to blue.
import * as THREE from 'three';
export const VR = { on: { value: 0 }, t: { value: 0 } };
export const NEON = `vec3 neon(float k){return mix(vec3(.01,.95,.20),vec3(.01,.30,1.45),smoothstep(0.,1.,k));}
vec3 neonAt(vec3 p){return neon(.5+.5*sin(p.x*.031+p.z*.023+p.y*.11));}\n`;
// gives an ordinary material a second look that is switched on in the VR world
export function glow(m, size = 1.6, rim = .5) {
  m.onBeforeCompile = s => { s.uniforms.vrOn = VR.on; s.vertexShader = 'varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;'); s.fragmentShader = 'uniform float vrOn;varying vec3 vL;\n' + NEON + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif(vrOn>.5)diffuseColor.rgb=vec3(.004,.007,.009);').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif(vrOn>.5){float f=1.-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance=neon(.5+dot(vL,vec3(.5))/float(${size.toFixed(2)}))*pow(f,3.)*float(${rim.toFixed(2)});}`); }; m.customProgramCacheKey = () => 'glow' + size + '/' + rim; return m;
}
// bright lines along the sharp edges of a shape; one material, so one switch shows or hides them all
export const lineM = new THREE.LineBasicMaterial({ vertexColors: true, toneMapped: false, visible: false });
const A = new THREE.Color(.02, .85, .25), Z = new THREE.Color(.02, .32, 1), C = new THREE.Color();
export function edges(geo, angle = 32) {
  const g = new THREE.EdgesGeometry(geo, angle), p = g.attributes.position; g.computeBoundingBox(); const b = g.boundingBox, s = b.getSize(new THREE.Vector3()), ax = s.z >= s.x && s.z >= s.y ? 'Z' : s.x >= s.y ? 'X' : 'Y', lo = b.min[ax.toLowerCase()], len = s[ax.toLowerCase()] || 1, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) C.lerpColors(A, Z, (p['get' + ax](i) - lo) / len).toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const l = new THREE.LineSegments(g, lineM); l.userData.edge = true; return l;
}
// adds edge lines to every solid shape in a group, once
export function outline(o) { const l = []; o.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.userData.lined && m.material.blending !== THREE.AdditiveBlending) l.push(m); }); for (const m of l) { m.userData.lined = true; m.add(edges(m.geometry)); } }

// ---- the land, the buildings and the sky things -------------------------------------------------
const flat = (frag, o = {}) => { const m = new THREE.MeshBasicMaterial({ color: 0 }); m.onBeforeCompile = s => { s.uniforms.vt = VR.t; s.vertexShader = (o.edge ? 'attribute vec4 e;varying vec4 ve;' : '') + 'varying vec3 wp;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;${o.edge ? 've=e;' : ''}`); s.fragmentShader = (o.edge ? 'varying vec4 ve;' : '') + 'varying vec3 wp;uniform float vt;\n' + NEON + s.fragmentShader.replace('#include <color_fragment>', frag); }; m.customProgramCacheKey = () => frag; return m; };
let boxM, landM, roadM;
function mats() {
  // e: where on the face, and half the size of the face, in metres
  boxM ||= flat(`vec2 q=ve.zw-abs(ve.xy);float d=min(q.x,q.y),w=max(fwidth(ve.x)+fwidth(ve.y),.0005)*.75,W=max(.03,w);float l=1.-smoothstep(W,W+w,d);vec2 g=abs(fract(ve.xy/2.+.5)-.5)*2.;float gl=(1.-smoothstep(.02,.02+w,min(g.x,g.y)))*step(2.5,min(ve.z,ve.w))*(1.-smoothstep(.1,.5,w));float pulse=pow(max(0.,sin(wp.y*.5-vt*1.4+wp.x*.05)),12.);
    diffuseColor.rgb=vec3(.004,.008,.011)+neonAt(wp)*(l*1.15+exp(-d*7.)*.10+gl*(.10+.5*pulse));`, { edge: true });
  landM ||= flat(`vec2 a=wp.xz/4.,b=wp.xz/20.,fa=fwidth(a),fb=fwidth(b);vec2 ga=abs(fract(a-.5)-.5)/max(fa,1e-4),gb=abs(fract(b-.5)-.5)/max(fb,1e-4);float l=(1.-min(min(ga.x,ga.y)*.7,1.))*(1.-smoothstep(.15,.6,max(fa.x,fa.y))),L=(1.-min(min(gb.x,gb.y)*.5,1.))*(1.-smoothstep(.2,.8,max(fb.x,fb.y)));float r=length(wp.xz),p=exp(-pow(mod(r-vt*22.,240.)-120.,2.)*.02);
    diffuseColor.rgb=vec3(.002,.005,.007)+neonAt(wp)*(l*(.20+p*.9)+L*(.62+p*.6));`);
  roadM ||= flat(`float d=ve.z-abs(ve.x),w=fwidth(ve.x);float l=1.-smoothstep(.10,.10+w*1.5,d),c=(1.-smoothstep(.07,.07+w,abs(ve.x)))*step(.5,fract(ve.y/6.-vt*.7));diffuseColor.rgb=vec3(.003,.007,.010)+neonAt(wp)*(l*1.3+exp(-d*3.)*.12+c*.8);`, { edge: true });
}
const QF = [[[2, 1, 0], 0], [[2, 1, 0], 0], [[0, 2, 1], 1], [[0, 2, 1], 1], [[0, 1, 2], 2], [[0, 1, 2], 2]];
export function neonBoxes(scene, list) { // every box in one mesh: one thing to draw
  mats(); const L = list.filter(b => b.mat !== 'glass'); if (!L.length) return; const N = L.length * 24, P = new Float32Array(N * 3), E = new Float32Array(N * 4), I = new Uint32Array(L.length * 36); let v = 0, n = 0;
  for (const b of L) { const h = [b.hx, b.hy, b.hz]; for (let f = 0; f < 6; f++) { const [[u, w], ax] = QF[f], s = f & 1 ? -1 : 1; for (let k = 0; k < 4; k++) { const a = k === 1 || k === 2 ? 1 : -1, c = k > 1 ? 1 : -1, p = [0, 0, 0]; p[ax] = h[ax] * s; p[u] = h[u] * a; p[w] = h[w] * c; P[v * 3] = b.x + p[0] * b.c + p[2] * b.s; P[v * 3 + 1] = b.y + p[1]; P[v * 3 + 2] = b.z - p[0] * b.s + p[2] * b.c; E.set([h[u] * a, h[w] * c, h[u], h[w]], v * 4); v++; } const o = v - 4; I.set([o, o + 1, o + 2, o, o + 2, o + 3], n); n += 6; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('e', new THREE.BufferAttribute(E, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); boxM.side = THREE.DoubleSide; const m = new THREE.Mesh(g, boxM); m.userData.vr = true; scene.add(m); return m;
}
export function vrWorld(L) {
  mats(); const G = new THREE.Group(); neonBoxes(G, L.boxes);
  { const c = []; for (let v = -640; v < -200; v += 22) c.push(v); for (let v = -200; v <= 200; v += 4) c.push(v); for (let v = 222; v <= 640; v += 22) c.push(v); const n = c.length, p = [], ix = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = c[i], z = c[j]; p.push(x, Math.abs(x) <= 200 && Math.abs(z) <= 200 ? L.H(x, z) : L.rawHeight(x, z), z); if (i < n - 1 && j < n - 1) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, landM); m.renderOrder = 5; G.add(m); }
  { const p = [], e = [], ix = []; for (const r of L.ROADS) { let s = 0; for (let i = 0; i < r.p.length - 1; i++) { const [ax, az] = r.p[i], [bx, bz] = r.p[i + 1], d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 2), nx = -(bz - az) / d, nz = (bx - ax) / d; for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; for (const q of [-1, 0, 1]) { const X = x + nx * q * r.w, Z = z + nz * q * r.w; p.push(X, L.H(X, Z) + .07, Z); e.push(q * r.w, s + d * k / n, r.w, 1); } if (k < n) { const o = p.length / 3 - 3; for (const q of [0, 1]) ix.push(o + q, o + q + 1, o + q + 3, o + q + 1, o + q + 4, o + q + 3); } } s += d; } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 4)); g.setIndex(ix); roadM.side = THREE.DoubleSide; roadM.polygonOffset = true; roadM.polygonOffsetFactor = -2; roadM.polygonOffsetUnits = -4; const m = new THREE.Mesh(g, roadM); m.renderOrder = 4; G.add(m); }
  const sky = G.userData.sky = []; const S = [new THREE.IcosahedronGeometry(1, 0), new THREE.BoxGeometry(1.5, 1.5, 1.5), new THREE.OctahedronGeometry(1.2, 0), new THREE.TorusGeometry(1.2, .28, 6, 10), new THREE.IcosahedronGeometry(1, 1)]; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 60 + (i * 37) % 130, l = edges(S[i % 5], 1); l.position.set(Math.cos(a) * r, 46 + (i * 23) % 50, Math.sin(a) * r); l.scale.setScalar(5 + (i * 7) % 9); l.userData.s = .1 + (i % 4) * .07; G.add(l); sky.push(l); }
  return G;
}
// ---- wings: two fans of light blades. root on the back, drawn for up to 100 players -------------
export function wingGeo() {
  const p = [], a = [], s = [], ix = []; for (const k of [-1, 1]) for (const [an, len, w] of [[1.25, 1.0, .10], [.92, 1.32, .13], [.58, 1.4, .14], [.22, 1.2, .13], [-.16, .92, .11], [-.52, .62, .08]]) {
    const c = Math.cos(an), n = Math.sin(an), at = (u, v) => { p.push(k * (.07 + c * u - n * v), .10 + n * u + c * v, .24 + u * .10); s.push(k); }, o = p.length / 3; at(.04, 0); a.push(0); at(len * .55, w); a.push(0); at(len, 0); a.push(0); at(len * .5, -w * .8); a.push(0); at(len * .52, 0); a.push(1); ix.push(o, o + 1, o + 4, o + 1, o + 2, o + 4, o + 2, o + 3, o + 4, o + 3, o, o + 4);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 1)); g.setAttribute('sd', new THREE.Float32BufferAttribute(s, 1)); g.setIndex(ix); return g;
}
export const wingMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: VR.t }, vertexShader: `attribute float a,sd,fl;uniform float t;varying float va,vk;void main(){vec3 p=position;float w=abs(p.x),h=t*(fl>.5?11.:1.6)+instanceMatrix[3].x+instanceMatrix[3].z;float an=(fl>.5?.05+sin(h-w*.9)*.55:.75+sin(h)*.06);vec2 q=vec2(w-.07,p.z-.24);q=mat2(cos(an),sin(an),-sin(an),cos(an))*q;p.x=sd*(.07+q.x);p.z=.24+q.y;va=a;vk=length(position.xy)/1.4;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`, fragmentShader: `varying float va,vk;${NEON}void main(){float w=fwidth(va);float l=1.-smoothstep(w*.9,w*2.2,va);gl_FragColor=vec4(neon(vk)*(l*1.1+.16+.2*(1.-va)),1.);}` });
