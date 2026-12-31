// Plants: ivy on the walls, hanging vines, grass in the cracks, wild trees and bushes.
const leafTex = (draw, s = 256) => { const [c, g] = mk(s); draw(g, s); const d = g.getImageData(0, 0, s, s); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] < 8) { d.data[i] = 58; d.data[i + 1] = 84; d.data[i + 2] = 30; d.data[i + 3] = 1; } g.putImageData(d, 0, 0); const t = tex(c, 1); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; };
const green = (a = 0) => `hsl(${rr(72, 108) + a},${rr(34, 56)}%,${rr(17, 40)}%)`;
function ivyLeaf(g, x, y, r, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = green(); g.beginPath(); g.moveTo(0, r); for (const [px, py] of [[.35, .35], [1, .3], [.55, -.1], [.75, -.65], [.25, -.5], [0, -1.1], [-.25, -.5], [-.75, -.65], [-.55, -.1], [-1, .3], [-.35, .35]]) g.lineTo(px * r, py * r); g.closePath(); g.fill();
  g.strokeStyle = '#c6d79255'; g.lineWidth = r * .08; g.beginPath(); g.moveTo(0, r * .8); g.lineTo(0, -r * .9); g.moveTo(0, r * .2); g.lineTo(r * .75, r * .15); g.moveTo(0, r * .2); g.lineTo(-r * .75, r * .15); g.stroke(); g.restore();
}
const ivyT = leafTex((g, s) => { g.strokeStyle = '#4b3a24'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(rr(60, 200), s - 20); g.quadraticCurveTo(rr(0, s), s / 2, rr(40, 216), 24); g.stroke(); } for (let i = 0; i < 330; i++) { const a = rr(0, 6.283), q = Math.sqrt(rng()) * s * .42; ivyLeaf(g, s / 2 + Math.cos(a) * q, s / 2 + Math.sin(a) * q, rr(15, 27), rr(-.9, .9)); } }, 512);
const hangT = leafTex((g, s) => { for (let k = 0; k < 5; k++) { const x0 = 26 + k * 51, L = rr(.55, 1) * s; g.strokeStyle = '#4b3a24'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, 0); for (let y = 0; y < L; y += 8) g.lineTo(x0 + Math.sin(y * .05 + k) * 7, y); g.stroke(); for (let y = 4; y < L; y += 9) ivyLeaf(g, x0 + Math.sin(y * .05 + k) * 7 + rr(-13, 13), y, rr(8, 14) * (1.15 - y / s * .5), rr(2, 4)); } });
const grassT = leafTex((g, s) => { for (let i = 0; i < 70; i++) { const x = rr(50, 206), t = x + (x - 128) * rr(.1, .7) + rr(-20, 20), h = rr(70, 245); g.fillStyle = rng() < .25 ? `hsl(${rr(46, 60)},42%,${rr(34, 50)}%)` : green(-8); g.beginPath(); g.moveTo(x - 4, s); g.quadraticCurveTo(x - 3, s - h * .6, t, s - h); g.quadraticCurveTo(x + 4, s - h * .6, x + 5, s); g.fill(); } });
const fernT = leafTex((g, s) => { g.lineCap = 'round'; for (let k = 0; k < 13; k++) { const a = -Math.PI / 2 + (k - 6) * .23, L = rr(150, 205); let x = 128, y = s - 4, b = -Math.PI / 2 + (a + Math.PI / 2) * .4; for (let i = 0; i < 26; i++) { const n = L / 26; b += (a - b) * .12; x += Math.cos(b) * n; y += Math.sin(b) * n; const w = 26 * Math.sin((i + 3) / 30 * Math.PI); g.strokeStyle = green(4); g.lineWidth = 3.2; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b + q * 1.1) * w, y + Math.sin(b + q * 1.1) * w); g.stroke(); } } } });
function plantMat(map, sway, flip) {
  const m = new T.MeshStandardMaterial({ map, alphaTest: .4, side: T.DoubleSide, roughness: .62 });
  m.onBeforeCompile = s => { s.uniforms.wt = skyU.t; s.vertexShader = 'uniform float wt;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;float sw=${flip ? '1.-uv.y' : 'uv.y'};vec3 ip=instanceMatrix[3].xyz;transformed.x+=sin(wt*1.5+ip.x*.6+ip.z*.4)*${sway.toFixed(3)}*sw;transformed.z+=cos(wt*1.1+ip.x*.3+ip.z*.7)*${(sway * .7).toFixed(3)}*sw;`); };
  m.customProgramCacheKey = () => 'pl' + sway + flip; return m;
}
const pineT = leafTex((g, s) => { const c = s / 2; g.strokeStyle = '#4a3626'; g.lineWidth = 5; g.beginPath(); g.moveTo(c, 0); g.lineTo(c, s * .95); g.stroke(); for (let i = 0; i < 26; i++) { const y = 6 + i * 9, L = Math.sin((i + 5) / 32 * Math.PI) * 112; for (const q of [-1, 1]) for (let k = 0; k < 13; k++) { const t = k / 13, x = c + q * L * t; g.strokeStyle = `hsl(${rr(100, 140)},${rr(24, 42)}%,${rr(13, 30)}%)`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y + t * 14); g.lineTo(x + q * rr(6, 14), y + t * 14 + rr(4, 20)); g.stroke(); } } });
const PQ = { pine: [], ivy: [], hang: [], grass: [], fern: [], crown: [] }, _o = new T.Object3D(); _o.rotation.order = 'YXZ';
function put(q, x, y, z, s, ry, rx = 0, rz = 0, sy = s, tint = rr(.62, 1.15)) { _o.position.set(x, y, z); _o.rotation.set(rx, ry, rz); _o.scale.set(s, sy, s); _o.updateMatrix(); PQ[q].push([_o.matrix.clone(), tint]); }
const vineQ = [];
for (const [x0, z0, x1, z1, h, cx, cz, near] of walls) {
  const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L; let nx = -uz, nz = ux; if (nx * (x0 + L / 2 * ux - cx) + nz * (z0 + L / 2 * uz - cz) < 0) { nx = -nx; nz = -nz; }
  const ry = Math.atan2(nx, nz), at = (u, y, o, s, q = 'ivy', tilt = rr(-.16, .16)) => put(q, x0 + ux * u + nx * o, y, z0 + uz * u + nz * o, s, ry + rr(-.22, .22), tilt, q === 'ivy' ? rr(0, 6.3) : 0, s);
  if (!near) { if (cx * nx + cz * nz < 0) for (let i = 0; i < 7; i++) { const u = rr(0, L), t = h * rr(.3, 1); for (let y = 2; y < t; y += 4.5) at(u + rr(-2, 2), y, .3, 6.5); } continue; }
  const roots = 2 + Math.floor(rng() * L / 4);
  for (let r = 0; r < roots; r++) { // climbing from the pavement
    let u = rr(0, L), px = u, py = 0; const top = h * Math.pow(rng(), .7) * 1.02, w = rr(.8, 2.2);
    for (let y = .3; y < top; y += 1.05) {
      u = clamp(u + rr(-.7, .7), 0, L); const ww = w * (1 - y / top * .75), n = 1 + Math.round(ww); for (let k = 0; k < n; k++) at(clamp(u + rr(-ww, ww), 0, L), y + rr(-.4, .4), rr(.1, .3), rr(1.3, 2.3));
      stem([x0 + ux * px + nx * .1, py, z0 + uz * px + nz * .1], [x0 + ux * u + nx * .1, y, z0 + uz * u + nz * .1], .045); px = u; py = y;
    }
  }
  if (rng() < .75) { const c = rr(0, L), w = rr(2, 5); for (let u = Math.max(0, c - w); u < Math.min(L, c + w); u += 1.1) { const s = rr(2.2, 4.6); put('hang', x0 + ux * u + nx * .42, h + .9 - s / 2, z0 + uz * u + nz * .42, 2, ry + rr(-.2, .2), rr(-.05, .05), 0, s); at(u, h + .9, rr(-.3, .3), 1.8); } }
  for (let u = 0; u < L; u += rr(1, 3.2)) { const s = rr(.5, 1.3), q = rng() < .6 ? 'grass' : 'fern'; at(u, s * .45, rr(.2, .7), s, q, 0); at(u + .2, s * .45, rr(.3, .8), s, q, 0); }
}
function stem(a, b, r) { const A = new V3(...a), B = new V3(...b), g = part(new T.CylinderGeometry(r, r, A.distanceTo(B), 4, 1, true), '#43331f'); g.applyMatrix4(new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), B.sub(A).normalize()), new V3(1, 1, 1))); vineQ.push(g); }
// vines strung across the streets
for (let i = 0; i < 46; i++) {
  const along = rng() < .5, r = (Math.floor(rng() * 6) - 2.5) * 40, s = (Math.floor(rng() * 7) - 3) * 40 + rr(-10, 10), y = rr(6.5, 12), sag = rr(1.4, 3), skew = rr(-3, 3); let last = null;
  for (let k = 0; k <= 12; k++) { const t = k / 12, a = r + (t - .5) * 14.4, b = s + skew * t, yy = y - sag * 4 * t * (1 - t), p = along ? [a, yy, b] : [b, yy, a]; if (last) stem(last, p, .04); last = p; if (rng() < .85) { const hh = rr(1, 2.8); put('hang', p[0], p[1] - hh / 2, p[2], rr(1, 1.7), rr(0, 3.1), 0, 0, hh); } }
}
// grass and ferns through cracks, thick in the lots
const freeAt = (x, z) => { const c = cell(x, z); return c < 0 || !blocked[c]; };
const tuft = (x, z, s, q = rng() < .75 ? 'grass' : 'fern') => { const a = rr(0, 3); put(q, x, s * .46, z, s, a); put(q, x, s * .46, z, s, a + 1.57); };
for (let i = 0; i < 2300; i++) { const st = (Math.floor(rng() * 8) - 3.5) * 40 + pickR([-1, 1]) * rr(3.2, 6.6), x = rr(-145, 145), [a, b] = rng() < .5 ? [st, x] : [x, st]; if (freeAt(a, b)) tuft(a, b, rr(.25, .85)); }
for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const k = LOTS[i + ',' + j] || (Math.abs(i) === 3 && Math.abs(j) === 3 ? 'ship' : 0); if (!k) continue; for (let q = 0; q < (k === 'plaza' ? 90 : 170); q++) { const x = i * 40 + rr(-13.6, 13.6), z = j * 40 + rr(-13.6, 13.6); if (freeAt(x, z) && !pads.some(p => Math.abs(p[0] - x) < 4 && Math.abs(p[1] - z) < 4)) tuft(x, z, rr(.4, 1.15)); } }
for (const [x, z] of vaults) { for (let i = 0; i < 34; i++) { const s = Math.floor(rng() * 4), u = rr(-3, 3), y = rr(.4, 2.9), o = 3.25; if (s === 0 && Math.abs(u) < 1.6 && y < 1.7) continue; const p = [[u, o, 0], [u, -o, Math.PI], [o, u, 1.57], [-o, u, -1.57]][s]; put('ivy', x + p[0], y, z + p[1], rr(1.1, 1.9), p[2], 0, rr(0, 6)); } for (let i = 0; i < 14; i++) put('ivy', x + rr(-3, 3), 2.98 + rng() * .15, z + rr(-3, 3), rr(1.5, 2.4), rr(0, 6), -1.57 + rr(-.2, .2)); }
for (const [x, h, z] of trees) for (let i = 0; i < 70; i++) { const a = rr(0, 6.3), r = Math.sqrt(rng()) * 2.7, y = h * .92 + rr(-1, 1.7) * (1 - r / 3.4); put('crown', x + Math.cos(a) * r, y, z + Math.sin(a) * r, rr(1.3, 2.3), rr(0, 6.3), rr(-1, 1), rr(0, 6.3), undefined, rr(.5, 1.25)); }
for (const c of cols) if (c.y1 < 3.4 && c.y1 > 1.4 && Math.abs(c.x0) < 150 && c.x1 - c.x0 < 8 && c.x1 - c.x0 > 1.5 && c.z1 - c.z0 > 1.5 && rng() < .75) for (let i = 0; i < 7; i++) put('ivy', rr(c.x0 + .3, c.x1 - .3), c.y1 + (c.y1 > 3 ? .1 : -.35) + rr(0, .15), rr(c.z0 + .2, c.z1 - .2), rr(.8, 1.5), rr(0, 6), -1.57 + rr(-.35, .35)); // wrecks

// forest
for (const [x, h, z, pine, near] of ftrees) {
  if (pine) for (let y = near ? 4.3 : 3; y < h + .4; y += near ? .95 : 1.7) { const k = 1 - y / (h + 1.2), L = 1 + k * 4.2, n = near ? 5 : 4; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + y * 1.3, t = 1.15 + rr(-.1, .15); put('pine', x + Math.sin(a) * L * .42, y - L * .16, z + Math.cos(a) * L * .42, L * .95, a, -t, 0, L, rr(.7, 1.2)); } }
  else for (let i = 0; i < (near ? 30 : 16); i++) { const a = rr(0, 6.3), q = Math.sqrt(rng()) * 3.6, y = h * .86 + rr(-2.4, 2.2) * (1 - q / 4.6); put('crown', x + Math.cos(a) * q, y, z + Math.sin(a) * q, rr(2.4, 4), rr(0, 6.3), rr(-1, 1), rr(0, 6.3), undefined, rr(.45, 1.2)); }
  if (near && rng() < .4) for (let y = .5; y < 5; y += .9) put('ivy', x + rr(-.25, .25), y, z + rr(-.25, .25), rr(.9, 1.4), rr(0, 6), 0, rr(0, 6));
}
for (let i = 0; i < 1500; i++) { const x = rr(-44, 84), z = rr(147, 266); if (Math.hypot(x - FX, z - FZ) < 23.5 || Math.abs(x - FX) < 1.8 && z < FZ || !freeAt(x, z)) continue; tuft(x, z, rr(.5, 1.5), rng() < .5 ? 'grass' : 'fern'); }

const plane = new T.PlaneGeometry(1, 1), plants = new T.Group(); city.add(plants);
const PMAT = { pine: plantMat(pineT, .06, 0), ivy: plantMat(ivyT, .02, 0), hang: plantMat(hangT, .16, 1), grass: plantMat(grassT, .16, 0), fern: plantMat(fernT, .1, 0), crown: plantMat(ivyT, .05, 0) }, _c = new T.Color();
// split into tiles so that plants behind the player are skipped
for (const k in PQ) { const tiles = {}; for (const e of PQ[k]) { const m = e[0].elements, id = Math.floor((m[12] + 300) / 60) + '_' + Math.floor((m[14] + 300) / 60); (tiles[id] ||= []).push(e); } for (const id in tiles) { const l = tiles[id], o = new T.InstancedMesh(plane, PMAT[k], l.length); l.forEach((e, i) => { o.setMatrixAt(i, e[0]); o.setColorAt(i, _c.setRGB(e[1], e[1] * rr(.92, 1.06), e[1] * .9)); }); o.castShadow = k === 'crown' || k === 'pine' || k === 'hang'; o.receiveShadow = true; o.computeBoundingSphere(); plants.add(o); } }
add(merge(vineQ), M.rough);
