// The battlefield: terrain heights, buildings, props, collisions and pathfinding. No graphics here.
export const HALF = 200, SIZE = 400;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function noise(x, y) { const a = Math.floor(x), b = Math.floor(y), u = smooth(x - a), v = smooth(y - b); return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v; }
export const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 31; a *= .5; } return s; };

// Roads: lists of points, [half width, kind]
export const ROADS = [
  { w: 3.6, k: 'asphalt', p: [[-215, -38], [-150, -30], [-95, -8], [-50, 0], [50, 0], [95, 12], [150, 40], [215, 52]] },
  { w: 3.6, k: 'asphalt', p: [[12, -215], [20, -150], [6, -95], [0, -50], [0, 50], [-14, 100], [-10, 150], [-26, 215]] },
  { w: 2, k: 'dirt', p: [[-95, -8], [-112, 45], [-108, 100], [-60, 128], [-14, 118]] },
  { w: 2, k: 'dirt', p: [[95, 12], [118, -40], [108, -100], [62, -122], [12, -118]] },
  { w: 2, k: 'dirt', p: [[95, 12], [90, 70], [120, 118]] }, { w: 2, k: 'dirt', p: [[-95, -8], [-92, -70], [-122, -118]] },
  { w: 8, k: 'asphalt', p: [[48, 177], [190, 177]] }, { w: 2, k: 'dirt', p: [[-11, 152], [25, 156], [54, 174]] }];   // the runway and the track to it
export function roadDist(x, z, kind) { let best = 1e9; for (const r of ROADS) { if (kind && r.k !== kind) continue; for (let i = 0; i < r.p.length - 1; i++) { const [ax, az] = r.p[i], [bx, bz] = r.p[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t) - r.w); } } return best; }

let inVR = false; const PADS = [{ x: 0, z: 0, r: 58 }, { x: -118, z: 100, r: 30 }, { x: 112, z: -104, r: 32 }, { x: 124, z: 124, r: 28 }, { x: -126, z: -124, r: 28 }];
const raw = (x, z) => (fbm(x / 95 + 9, z / 95 + 4) - .47) * 26 + (fbm(x / 22, z / 22, 3) - .44) * 2.2;
for (const p of PADS) p.h = raw(p.x, p.z) * .5;
const STRIP = raw(115, 170) * .35;
const rawVR = (x, z) => (fbm(x / 90 + 63, z / 90 + 21) - .47) * 15;
export function rawHeight(x, z) {
  if (inVR) { let h = rawVR(x, z); for (const [px, pz, r] of [[0, 0, 46], [119, 175, 0]]) { const d = r ? Math.hypot(x - px, z - pz) - r : Math.hypot(x - clamp(x, 48, 190), z - 175) - 14; h *= smooth(d / 34); } const o = Math.max(Math.abs(x), Math.abs(z)) - 190; if (o > 0) h += Math.min(1, o / 120) ** 1.2 * (30 + 190 * Math.abs(fbm(x / 70 + 5, z / 70 + 9, 3) - .47) * 3); return h; }
  let h = raw(x, z);
  for (const p of PADS) { const d = Math.hypot(x - p.x, z - p.z); h += (p.h - h) * (1 - smooth((d - p.r) / 34)); }
  { const d = Math.hypot(x - clamp(x, 48, 190), z - 175); h += (STRIP - h) * (1 - smooth((d - 14) / 34)); }
  const out = Math.max(Math.abs(x), Math.abs(z)) - 188;
  if (out > 0) h += Math.min(1, out / 170) ** 1.3 * (50 + 150 * fbm(x / 120 + 50, z / 120, 5));
  return h;
}
const GN = SIZE / 2 + 1; export const heights = new Float32Array(GN * GN);
for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) heights[j * GN + i] = rawHeight(i * 2 - HALF, j * 2 - HALF);
export function H(x, z) { const u = clamp((x + HALF) / 2, 0, GN - 1.001), v = clamp((z + HALF) / 2, 0, GN - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GN + i; return (heights[k] * (1 - a) + heights[k + 1] * a) * (1 - b) + (heights[k + GN] * (1 - a) + heights[k + GN + 1] * a) * b; }

// ---- parts: every solid or visible block -------------------------------------------------------
export const boxes = [], roofs = [], trees = [], rocks = [], barrels = [], bales = [], poles = [], bushes = [];
export const solids = [];
function box(mat, x, y, z, hx, hy, hz, yaw = 0, o = {}) {
  const b = { mat, x, y, z, hx, hy, hz, yaw, c: Math.cos(yaw), s: Math.sin(yaw), tint: o.tint || 0xffffff, see: o.see, lp: o.lp };
  if (!o.ghost) solids.push(b); if (!o.hidden) boxes.push(b); return b;
}
function local(cx, cz, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw); return (x, z) => [cx + x * c + z * s, cz - x * s + z * c]; }
let R = rng(77);

function house(cx, cz, w, d, yaw, o = {}) {
  const base = H(cx, cz), P = local(cx, cz, yaw), T = .13, hgt = 3, mat = o.mat || 'brick', tint = o.tint || 0xffffff, floors = o.floors || 1;
  const put = (m, lx, y, lz, hx, hy, hz, opt) => { const [x, z] = P(lx, lz); return box(m, x, base + y, z, hx, hy, hz, yaw, opt); };
  put('concrete', 0, -.42, 0, w / 2 + .25, .5, d / 2 + .25, { tint: 0xb5b0a6 });          // floor, 8 cm above ground
  const wall = (ax, az, len, alongX, openings, y0 = 0, m = mat, tn = tint) => {
    openings.sort((a, b) => a.at - b.at); let cur = -len / 2;
    const seg = (a, b, lo, hi) => { if (b - a < .02 || hi - lo < .02) return; const mid = (a + b) / 2, h = (b - a) / 2; put(m, ax + (alongX ? mid : 0), y0 + (lo + hi) / 2, az + (alongX ? 0 : mid), alongX ? h : T, (hi - lo) / 2, alongX ? T : h, { tint: tn }); };
    for (const q of openings) {
      seg(cur, q.at - q.w / 2, 0, hgt); seg(q.at - q.w / 2, q.at + q.w / 2, q.hi, hgt); if (q.lo) seg(q.at - q.w / 2, q.at + q.w / 2, 0, q.lo);
      const fr = (a, b, lo, hi, dp = .19) => put('paint', ax + (alongX ? (a + b) / 2 : 0), y0 + (lo + hi) / 2, az + (alongX ? 0 : (a + b) / 2), alongX ? (b - a) / 2 : dp, (hi - lo) / 2, alongX ? dp : (b - a) / 2, { ghost: 1, tint: o.trim || 0xe8e4da });
      const l = q.at - q.w / 2, r = q.at + q.w / 2; fr(l - .05, l + .05, q.lo, q.hi); fr(r - .05, r + .05, q.lo, q.hi); fr(l - .1, r + .1, q.hi - .05, q.hi + .08); if (q.lo) fr(l - .14, r + .14, q.lo - .08, q.lo + .02, .27);
      if (q.glass) { put('glass', ax + (alongX ? q.at : 0), y0 + (q.lo + q.hi) / 2, az + (alongX ? 0 : q.at), alongX ? q.w / 2 : .03, (q.hi - q.lo) / 2, alongX ? .03 : q.w / 2, { ghost: 1 }); fr(q.at - .03, q.at + .03, q.lo, q.hi, .06); fr(l, r, (q.lo + q.hi) / 2 - .03, (q.lo + q.hi) / 2 + .03, .06); }
      cur = q.at + q.w / 2;
    } seg(cur, len / 2, 0, hgt);
  };
  const door = at => ({ at, w: 1.9, lo: 0, hi: 2.35 }), win = (at, g) => ({ at, w: 1.3, lo: .95, hi: 2.25, glass: g });
  const wins = (len, g) => len > 8 ? [win(-len * .3, g), win(len * .3, g)] : [win(0, g)];
  wall(0, -d / 2, w, true, [door(o.doorAt || 0), ...(w > 7 ? [win(-w * .34), win(w * .34)] : [])]);
  wall(0, d / 2, w, true, o.back === false ? wins(w) : [door(-w * .2), win(w * .25)]);
  wall(-w / 2, 0, d, false, wins(d)); wall(w / 2, 0, d, false, wins(d));
  if (w > 9) wall(w * .12, 0, d - .3, false, [door(d * .18)], 0, 'plaster', 0xe9e2d2);
  put('wood', 0, hgt + .1, 0, w / 2, .1, d / 2, { tint: 0x9b7a58 });
  let top = hgt + .2;
  if (floors > 1) { const G = 1; wall(0, -d / 2, w, true, [win(-w * .3, G), win(0, G), win(w * .3, G)], top); wall(0, d / 2, w, true, [win(-w * .25, G), win(w * .25, G)], top); wall(-w / 2, 0, d, false, wins(d, G), top); wall(w / 2, 0, d, false, wins(d, G), top); top += hgt; put('wood', 0, top + .05, 0, w / 2, .05, d / 2); solids.push({ ...put('wood', 0, top - 1.5, 0, w / 2 - .3, 1.5, d / 2 - .3, { ghost: 1, hidden: 1 }) }); }
  if (o.flat) { const hw = w / 2 + .1, hd = d / 2 + .1; for (const [a, b, c, e] of [[0, -hd, hw, .15], [0, hd, hw, .15], [-hw, 0, .15, hd], [hw, 0, .15, hd]]) put('concrete', a, top + .3, b, c, .4, e, { tint: 0xc9c4b8 }); }
  else { const rise = Math.min(w, d) * .36, alongX = w >= d; roofs.push({ x: cx, y: base + top, z: cz, w, d, rise, yaw, alongX, mat, tint, roof: o.roof || 0x8a4b38 }); put('wood', 0, top + rise * .3, 0, alongX ? w / 2 : w * .22, rise * .3, alongX ? d * .22 : d / 2, { hidden: 1 }); if (o.chimney !== false) put('brick', w * .3, top + rise * .9, alongX ? d * .12 : 0, .4, rise * .75, .4); }
  // furniture gives cover inside
  if (w > 6) { put('wood', -w * .28, .5, d * .12, .75, .42, .45, { tint: 0xa98660 }); put('wood', w / 2 - .5, .95, -d * .28 + .2, .3, .87, .65, { tint: 0x7d5c40 }); }
}
function warehouse(cx, cz, w, d, yaw, tint) {
  const base = H(cx, cz), P = local(cx, cz, yaw), h = 5.2, put = (m, lx, y, lz, a, b, c, o) => { const [x, z] = P(lx, lz); return box(m, x, base + y, z, a, b, c, yaw, o); };
  put('concrete', 0, -.42, 0, w / 2 + .5, .5, d / 2 + .5, { tint: 0xa9a59b });
  for (const s of [-1, 1]) {
    put('metal', s * w / 2, h / 2 + .4, 0, .1, h / 2 - .4, d / 2, { tint }); put('concrete', s * w / 2, .4, 0, .16, .42, d / 2, { tint: 0xc4c0b6 });
    for (const q of [-1, 1]) put('metal', q * (w / 4 + 1.5), h / 2, s * d / 2, w / 4 - 1.5, h / 2, .1, { tint });
    put('metal', 0, h - .5, s * d / 2, 3, .5, .1, { tint });
    for (let i = -2; i <= 2; i++) put('steel', s * (w / 2 - .25), h / 2, i * d / 4.6, .12, h / 2, .12, { tint: 0x7c8288 });
  }
  for (let i = -2; i <= 2; i++) put('steel', 0, h - .15, i * d / 4.6, w / 2, .15, .1, { ghost: 1, tint: 0x7c8288 });
  roofs.push({ x: cx, y: base + h, z: cz, w, d, rise: 1.7, yaw, alongX: false, mat: 'metal', tint, roof: 0xb9bdc0 }); put('metal', 0, h + .4, 0, w / 2, .4, d / 2, { hidden: 1 });
  crates(...P(-w * .3, -d * .25), yaw, 3); crates(...P(w * .28, d * .2), yaw + .3, 4); crates(...P(w * .3, -d * .3), yaw, 2); container(...P(-w * .26, d * .22), yaw + Math.PI / 2, 0x4f6f86);
}
function container(x, z, yaw, tint) {
  const y = H(x, z), P = local(x, z, yaw); box('metal', x, y + 1.36, z, 3.03, 1.29, 1.22, yaw, { tint });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [a, b] = P(sx * 2.98, sz * 1.18); box('steel', a, y + 1.36, b, .09, 1.33, .09, yaw, { ghost: 1, tint }); }
  for (const sz of [-1, 1]) for (const yy of [.1, 2.62]) { const [a, b] = P(0, sz * 1.2); box('steel', a, y + yy, b, 3.05, .08, .07, yaw, { ghost: 1, tint }); }
}
function crates(x, z, yaw, n) {
  const P = local(x, z, yaw); for (let i = 0; i < n; i++) {
    const up = i === n - 1 && n > 2, s = .5 + R() * .12, [a, b] = up ? P(.55, .05) : P(i * 1.22, (R() - .5) * .3), y = H(a, b) + (up ? 1.12 : 0) + s, yw = yaw + (R() - .5) * .3;
    box('wood', a, y, b, s, s, s, yw, { tint: 0xb08a5c }); for (const e of [-1, 1]) box('wood', a, y + e * (s - .06), b, s + .025, .06, s + .025, yw, { ghost: 1, tint: 0x8d6b45 });
  }
}
const barrier = (x, z, yaw) => { const y = H(x, z); box('concrete', x, y + .16, z, 1.5, .2, .3, yaw, { tint: 0xc9c5ba }); box('concrete', x, y + .62, z, 1.5, .28, .12, yaw, { tint: 0xc9c5ba }); };
function sandbags(x, z, yaw, len = 5) { const P = local(x, z, yaw), y0 = H(x, z); for (let r = 0; r < 4; r++) for (let i = 0; i < len; i++) { const [a, b] = P((i - (len - 1) / 2 + (r % 2 ? .25 : -.25)) * .68, 0); box('bag', a, H(a, b) + .11 + r * .23, b, .35, .125, .2, yaw + (R() - .5) * .12, { ghost: 1, tint: [0xa8966f, 0x9c8a63, 0xb3a17a][i % 3] }); } box('bag', x, y0 + .46, z, len * .34 + .1, .5, .22, yaw, { hidden: 1 }); }
const barrel = (x, z) => { const y = H(x, z); barrels.push({ x, y, z, t: R() }); box('metal', x, y + .45, z, .29, .45, .29, 0, { hidden: 1 }); };

// ---- village and outposts ----------------------------------------------------------------------
const br = 'brick', pl = 'plaster', PI = Math.PI;
house(-17, -15, 11, 8, PI, { mat: br, floors: 2 }); house(-35, -14, 8, 7, PI, { mat: pl, tint: 0xe9dcc0 }); house(17, -16, 12, 9, PI, { mat: pl, tint: 0xd9c7a5, floors: 2, roof: 0x6d4236 }); house(37, -14, 9, 7, PI, { mat: br });
house(-16, 16, 9, 8, 0, { mat: pl, tint: 0xdfe0d8, roof: 0x5c5e62 }); house(-35, 17, 11, 9, 0, { mat: br, floors: 2, roof: 0x5c5e62 }); house(18, 16, 11, 8, 0, { mat: br, tint: 0xe6d6cc }); house(38, 17, 10, 9, 0, { mat: pl, tint: 0xcfd6d4, flat: 1, floors: 2 });
house(-14, -40, 9, 8, PI / 2, { mat: pl, tint: 0xe4cfae }); house(15, -42, 8, 8, -PI / 2, { mat: br }); house(-15, 41, 8, 9, PI / 2, { mat: br, roof: 0x5c5e62 }); house(15, 42, 10, 8, -PI / 2, { mat: pl, tint: 0xddd3bd, floors: 2 });
warehouse(-122, 100, 16, 26, .25, 0xa9b7bd); container(-100, 92, .4, 0x9c4a35); container(-103, 107, 1.4, 0x5c7a54); container(-139, 116, .2, 0x4b6b8c); house(-104, 121, 8, 7, .3, { mat: pl, flat: 1, tint: 0xcfcabd });
warehouse(116, -106, 18, 28, -.35, 0xb5ab95); container(94, -112, .9, 0x4b6b8c); container(97, -92, -.35, 0xa8763a); container(134, -122, .1, 0x9c4a35); container(100, -124, -.4, 0x5c7a54);
house(118, 116, 11, 8, .5, { mat: br, roof: 0x6d4236 }); house(134, 132, 8, 7, -1, { mat: pl, tint: 0xe4d6b8 }); house(112, 138, 7, 6, 2, { mat: 'wood', tint: 0x9a7552, back: false });
house(-126, -118, 12, 9, .8, { mat: pl, tint: 0xddd0b4, floors: 2 }); house(-140, -136, 7, 7, 0, { mat: 'wood', tint: 0x8c6b4c, back: false }); house(-108, -134, 9, 7, -.6, { mat: br });
house(70, 60, 8, 7, .9, { mat: 'wood', tint: 0x9a7552 }); house(-68, 62, 9, 7, -.5, { mat: br }); house(60, -66, 8, 7, 2.3, { mat: pl, tint: 0xe0d2b6 }); house(-62, -70, 9, 8, 1.1, { mat: 'wood', tint: 0x8c6b4c });
house(166, -20, 9, 7, 1.6, { mat: br }); house(-170, 10, 9, 8, -1.5, { mat: pl, tint: 0xd8cbb0 }); house(20, 172, 10, 8, .1, { mat: br }); house(-30, -172, 9, 7, 3, { mat: pl, tint: 0xe0d2b6 });
for (const [x, z, y] of [[-7, -6.5, .1], [7, 6.5, .1], [-26, 5, 1.5], [27, -5, 1.6], [5.5, -28, 0], [-5.5, 29, .1], [-52, 5, 1.5], [54, -5, 1.6], [6, 60, .2], [-6, -62, .1]]) barrier(x, z, y);
for (const [x, z, y] of [[-9, 8, .8], [10, -8, .7], [-27, -4.8, 0], [28, 5, 0], [0, 34, 0], [2, -33, 0], [-90, 90, 1.2], [90, -88, .8], [100, 110, .4], [-108, -108, -.5], [70, 0, 1.5], [-75, 5, 1.4], [150, 60, .8], [-150, -60, .3], [40, 110, .2], [-50, -120, .9]]) sandbags(x, z, y);
for (const [x, z, n] of [[-25, -8, 3], [26, 9, 4], [6, 24, 3], [-6, -23, 4], [-44, 8, 2], [46, -8, 3], [-112, 84, 4], [104, -80, 4], [124, 104, 3], [-116, -104, 3], [62, 66, 2], [-60, 54, 3], [150, -30, 3], [-160, 20, 3], [30, 160, 3], [-40, -160, 3]]) crates(x, z, R() * 3, n);
for (let i = 0; i < 34; i++) { const [cx, cz] = [[-25, -10], [27, 11], [-112, 82], [102, -78], [120, 102], [-114, -102], [8, 26]][i % 7]; barrel(cx + (R() - .5) * 9, cz + (R() - .5) * 4); }

container(58, 162, .05, 0x5c7a54); container(66, 163, -.1, 0x4b6b8c); crates(74, 162, .2, 4); for (let i = 0; i < 6; i++) barrel(80 + i * .7, 161.5 + (i % 2) * .7);
for (let x = 56; x < 186; x += 9) box('paint', x, H(x, 177) + .012, 177, 2.2, .012, .16, 0, { ghost: 1, tint: 0xd8d5c8 }); for (const x of [50, 188]) for (let i = -3; i <= 3; i++) box('paint', x, H(x, 177 + i * 2) + .012, 177 + i * 2, 1.6, .012, .4, 0, { ghost: 1, tint: 0xd8d5c8 });
// where vehicles start: kind, x, z, direction
export const VEHICLES = [['jet', 180, 177, PI / 2], ['jet', 158, 163, PI / 2], ['heli', 100, 163, .4], ['heli', -58, -34, 1], ['car', 9.5, 5.2, PI / 2], ['car', -46, -2, -PI / 2], ['car', 2, -70, 0], ['car', 126, 104, .5], ['car', -98, -92, 2.6], ['truck', 88, 162, .1], ['truck', -98, 80, 3], ['truck', 86, 8, PI / 2], ['truck', 3, 68, PI]];
const parked = (x, z, r) => VEHICLES.some(v => Math.hypot(v[1] - x, v[2] - z) < r + (v[0] === 'jet' || v[0] === 'heli' ? 5 : 1));

// ---- countryside -------------------------------------------------------------------------------
const cell = 8, GW = SIZE / cell; let grid = [];
const rad = b => Math.hypot(b.hx, b.hz);
function index() { grid = Array.from({ length: GW * GW }, () => []); for (const b of solids) { const r = rad(b), g = v => clamp(Math.floor((v + HALF) / cell), 0, GW - 1); for (let j = g(b.z - r); j <= g(b.z + r); j++) for (let i = g(b.x - r); i <= g(b.x + r); i++) grid[j * GW + i].push(b); } }
index();
const near = (x, z) => grid[clamp(Math.floor((z + HALF) / cell), 0, GW - 1) * GW + clamp(Math.floor((x + HALF) / cell), 0, GW - 1)];
function clear(x, z, r) { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const s of near(x + a * r, z + b * r)) { const dx = x - s.x, dz = z - s.z, lx = Math.abs(dx * s.c - dz * s.s), lz = Math.abs(dx * s.s + dz * s.c); if (lx < s.hx + r && lz < s.hz + r) return false; } return true; }
for (let n = 0, t = 0; n < 420 && t < 9000; t++) {
  const x = (R() - .5) * 392, z = (R() - .5) * 392, f = fbm(x / 60 + 70, z / 60 + 20, 3); if (R() > (f - .38) * 7 || parked(x, z, 5) || z > 158 && x > 44 || roadDist(x, z) < 3 || !clear(x, z, 3.2)) continue;
  if (trees.some(q => Math.hypot(q.x - x, q.z - z) < 4.2)) continue;
  const s = .8 + R() * .55; trees.push({ x, z, y: H(x, z) - .15, s, r: R() * 6.28, k: fbm(x / 80, z / 80 + 200, 2) > .37 ? 0 : 1, v: R() * 3 | 0, t: R() }); box('bark', x, H(x, z) + 2, z, .24 * s, 2.6, .24 * s, 0, { hidden: 1 }); n++;
}
for (let n = 0; n < 90;) { const x = (R() - .5) * 385, z = (R() - .5) * 385, s = .5 + R() ** 2 * 1.5; if (parked(x, z, 5) || z > 160 && x > 44 || roadDist(x, z) < 2 + s || !clear(x, z, s + 1.5)) continue; const yaw = R() * 6; rocks.push({ x, z, y: H(x, z), s, r: yaw, v: R() * 3 | 0 }); box('concrete', x, H(x, z) + s * .3, z, s * .78, s * .5, s * .68, yaw, { hidden: 1 }); n++; }
for (let i = 0; i < 26; i++) { const c = [[75, 105], [-60, 100], [150, 0], [-150, -30]][i % 4], x = c[0] + (R() - .5) * 50, z = c[1] + (R() - .5) * 44; if (parked(x, z, 4) || z > 160 && x > 44 || roadDist(x, z) < 2.5 || !clear(x, z, 2)) continue; const yaw = R() * 6.28; bales.push({ x, z, y: H(x, z) + .72, yaw }); box('hay', x, H(x, z) + .7, z, .66, .72, .7, yaw, { hidden: 1 }); }
for (let i = 0; i < 260; i++) { const x = (R() - .5) * 390, z = (R() - .5) * 390; if (parked(x, z, 3) || roadDist(x, z) < 1.4 || !clear(x, z, 1.1)) continue; bushes.push({ x, z, y: H(x, z), s: .6 + R() * .8, r: R() * 6 }); }
{ const p = ROADS[0].p; for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 30); for (let k = 0; k < n; k++) { const t = k / n, x = ax + (bx - ax) * t - (bz - az) / L * 5.6, z = az + (bz - az) * t + (bx - ax) / L * 5.6; if (!clear(x, z, .4)) continue; poles.push({ x, z, y: H(x, z), yaw: Math.atan2(-(bz - az), bx - ax) }); box('bark', x, H(x, z) + 3.5, z, .14, 3.6, .14, 0, { hidden: 1 }); } } }
index();

// ---- collisions --------------------------------------------------------------------------------
// push a standing person (circle radius r) out of blocks, returns the ground height under them
export function collide(p, r = .36, tall = 1.75, noLoop = false) {
  for (let it = 0; it < 2; it++) for (const b of near(p.x, p.z)) if (!noLoop || !b.lp) push(p, b, r, tall);
  p.x = clamp(p.x, -197, 197); p.z = clamp(p.z, -197, 197);
  let g = H(p.x, p.z); for (const b of near(p.x, p.z)) { const top = b.y + b.hy; if (top > g && top <= p.y + .46) { const dx = p.x - b.x, dz = p.z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hx + .16 && Math.abs(dx * b.s + dz * b.c) < b.hz + .16) g = top; } } return g;
}
function push(p, b, r, tall) {
  if (b.y + b.hy <= p.y + .45 || b.y - b.hy >= p.y + tall) return;
  const dx = p.x - b.x, dz = p.z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, qx = clamp(lx, -b.hx, b.hx), qz = clamp(lz, -b.hz, b.hz); let ex = lx - qx, ez = lz - qz; const d = Math.hypot(ex, ez); if (d >= r) return;
  if (d > 1e-5) { ex *= (r - d) / d; ez *= (r - d) / d; } else { const px = b.hx - Math.abs(lx), pz = b.hz - Math.abs(lz); if (px < pz) { ex = (px + r) * Math.sign(lx || 1); ez = 0; } else { ez = (pz + r) * Math.sign(lz || 1); ex = 0; } }
  p.x += ex * b.c + ez * b.s; p.z += -ex * b.s + ez * b.c;
}
export function ceiling(p, y) { let c = 1e9; for (const b of near(p.x, p.z)) { const lo = b.y - b.hy; if (lo > y - .3 && lo < c) { const dx = p.x - b.x, dz = p.z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.hx && Math.abs(dx * b.s + dz * b.c) < b.hz) c = lo; } } return c; }
let stamp = 0;
// distance to the first solid thing along a ray; hit gets the normal
export function raycast(ox, oy, oz, dx, dy, dz, max, hit) {
  stamp++; let best = max, bn = null; const step = 4;
  for (let t = 0; t < best; t += step) {
    const x = ox + dx * (t + step / 2), z = oz + dz * (t + step / 2); if (Math.abs(x) > HALF + 4 || Math.abs(z) > HALF + 4) { if (t > 8) break; continue; }
    const gx = Math.floor((x + HALF) / cell), gz = Math.floor((z + HALF) / cell), fx = (x + HALF) / cell - gx, fz = (z + HALF) / cell - gz;
    for (let a = fx < .26 ? -1 : 0; a <= (fx > .74 ? 1 : 0); a++) for (let c = fz < .26 ? -1 : 0; c <= (fz > .74 ? 1 : 0); c++) {
      const i = gx + a, j = gz + c; if (i < 0 || j < 0 || i >= GW || j >= GW) continue;
      for (const b of grid[j * GW + i]) {
        if (b.st === stamp) continue; b.st = stamp; const px = ox - b.x, pz = oz - b.z, lx = px * b.c - pz * b.s, lz = px * b.s + pz * b.c, ly = oy - b.y, vx = dx * b.c - dz * b.s, vz = dx * b.s + dz * b.c;
        let t0 = 0, t1 = best, ax = -1; const slab = (o, v, h, k) => { if (Math.abs(v) < 1e-9) { if (Math.abs(o) > h) t1 = -1; return; } let p = (-h - o) / v, q = (h - o) / v; if (p > q) { const w = p; p = q; q = w; } if (p > t0) { t0 = p; ax = k; } if (q < t1) t1 = q; };
        slab(lx, vx, b.hx, 0); slab(ly, dy, b.hy, 1); slab(lz, vz, b.hz, 2);
        if (t0 < t1 && t0 < best && ax >= 0) { best = t0; if (hit) { const s = -Math.sign([vx, dy, vz][ax]); bn = ax === 1 ? [0, s, 0] : ax === 0 ? [s * b.c, 0, -s * b.s] : [s * b.s, 0, s * b.c]; } }
      }
    }
  }
  let pt = 0; for (let t = 1.5; t < best + 1.5; t += 1.5) { const q = Math.min(t, best); if (oy + dy * q < H(ox + dx * q, oz + dz * q)) { let a = pt, b = q; for (let i = 0; i < 7; i++) { const m = (a + b) / 2; if (oy + dy * m < H(ox + dx * m, oz + dz * m)) b = m; else a = m; } best = b; bn = [0, 1, 0]; break; } pt = q; }
  if (hit) hit.n = bn; return best;
}
export function sees(ax, ay, az, bx, by, bz) { const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz) || 1e-6; return raycast(ax, ay, az, dx / d, dy / d, dz / d, d) >= d - .05; }

// ---- pathfinding on a 1 m grid -----------------------------------------------------------------
export const nav = new Uint8Array(SIZE * SIZE);
function block(list) { for (const b of list) { const r = rad(b) + .4; for (let j = Math.floor(b.z - r + HALF); j <= b.z + r + HALF; j++) for (let i = Math.floor(b.x - r + HALF); i <= b.x + r + HALF; i++) { if (i < 0 || j < 0 || i >= SIZE || j >= SIZE) continue; const dx = i + .5 - HALF - b.x, dz = j + .5 - HALF - b.z, h = H(b.x + dx, b.z + dz); if (b.y + b.hy < h + .45 || b.y - b.hy > h + 1.8) continue; if (Math.abs(dx * b.c - dz * b.s) < b.hx + .4 && Math.abs(dx * b.s + dz * b.c) < b.hz + .4) nav[j * SIZE + i] = 1; } } }
block(solids);
const cellOf = (x, z) => clamp(Math.floor(z + HALF), 0, SIZE - 1) * SIZE + clamp(Math.floor(x + HALF), 0, SIZE - 1);
export const blocked = (x, z) => nav[cellOf(x, z)] === 1;
export function openNear(x, z) { for (let r = 0; r < 14; r++) for (let a = 0; a < 8; a++) { const u = x + Math.cos(a * .785) * r, v = z + Math.sin(a * .785) * r; if (Math.abs(u) < 194 && Math.abs(v) < 194 && !blocked(u, v)) return [u, v]; } return [x, z]; }
function straight(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .4); for (let i = 1; i <= n; i++) if (blocked(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; }
const G = new Float32Array(SIZE * SIZE), from = new Int32Array(SIZE * SIZE), mark = new Uint32Array(SIZE * SIZE), done = new Uint32Array(SIZE * SIZE); let run = 0;
export function path(ax, az, bx, bz, cap = 5000) {
  if (straight(ax, az, bx, bz)) return [[bx, bz]]; run++; const s = cellOf(ax, az), e = cellOf(bx, bz), ex = e % SIZE, ez = e / SIZE | 0, heap = [], F = [];
  const h = c => { const x = Math.abs(c % SIZE - ex), z = Math.abs((c / SIZE | 0) - ez); return (x + z - .586 * Math.min(x, z)) * 1.05; };
  const add = (c, f) => { let i = heap.length; heap.push(c); F.push(f); while (i) { const p = i - 1 >> 1; if (F[p] <= f) break; heap[i] = heap[p]; F[i] = F[p]; i = p; } heap[i] = c; F[i] = f; };
  const pop = () => { const c = heap[0], l = heap.pop(), f = F.pop(), n = heap.length; if (n) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= n) break; if (k + 1 < n && F[k + 1] < F[k]) k++; if (F[k] >= f) break; heap[i] = heap[k]; F[i] = F[k]; i = k; } heap[i] = l; F[i] = f; } return c; };
  G[s] = 0; mark[s] = run; from[s] = -1; add(s, h(s)); let best = s, bh = h(s), n = 0;
  while (heap.length && n++ < cap) {
    const c = pop(); if (done[c] === run) continue; done[c] = run; const hc = h(c); if (hc < bh) { bh = hc; best = c; } if (c === e) break; const x = c % SIZE, z = c / SIZE | 0;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const i = x + a, j = z + b; if (i < 0 || j < 0 || i >= SIZE || j >= SIZE) continue; const q = j * SIZE + i; if (nav[q] || a && b && (nav[z * SIZE + i] || nav[j * SIZE + x])) continue; const g = G[c] + (a && b ? 1.414 : 1); if (mark[q] !== run || g < G[q]) { G[q] = g; mark[q] = run; from[q] = c; add(q, g + h(q)); } }
  }
  const pts = []; for (let c = best; c !== -1; c = from[c]) pts.push([c % SIZE + .5 - HALF, (c / SIZE | 0) + .5 - HALF]); pts.reverse();
  const out = []; let cx = ax, cz = az, i = 0; while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 24); while (j > i + 1 && !straight(cx, cz, pts[j][0], pts[j][1])) j--; out.push(pts[j]); [cx, cz] = pts[j]; i = j; } return out.length ? out : [pts[pts.length - 1]];
}

export const vehicleClear = VEHICLES.map(v => clear(v[1], v[2], v[0] === 'car' ? 1.1 : 1.8));

// ---- the map builder: things a player puts on the map ------------------------------------------
// An item is four whole numbers: [kind, x, z, turn], where one turn is 15 degrees. Forward is -Z, like the vehicles.
export const LOOP = { r: 7, s: 2.6, w: 2.2 };   // radius, sideways shift, half the width of the track
export const loopX = th => { const t = clamp(th / 6.283185, 0, 1); return LOOP.s * (2 * t * t * (3 - 2 * t) - 1); };
export const KIT = [
  { name: 'Garage', hx: 4.9, hz: 4.1, h: 3.6, bump: .5, note: 'Comes with a car. Park inside to fix your car.' },
  { name: 'Loop-de-loop', hx: 6.3, hz: 7.6, h: 14, bump: .5, drive: 1, note: 'Drive in fast, about 70 km/h.' },
  { name: 'Ramp', hx: 2.6, hz: 4.2, h: 2.4, bump: .8, drive: 1, note: 'A jump for cars and trucks.' },
  { name: 'Big jump', hx: 3, hz: 6.2, h: 4.2, bump: .9, drive: 1, note: 'Hold on tight.' },
  { name: 'House', hx: 5, hz: 4, h: 5.5, bump: 1, note: 'Somewhere to hide.' },
  { name: 'Container', hx: 3.2, hz: 1.4, h: 2.7, bump: .7, note: 'A big metal box for cover.' },
  { name: 'Crates', hx: 2.6, hz: .9, h: 1.8, bump: .8, note: 'A stack of wooden boxes.' },
  { name: 'Sandbags', hx: 1.9, hz: .5, h: 1, bump: .7, note: 'Crouch behind them.' },
  { name: 'Barrier', hx: 1.6, hz: .4, h: .9, bump: .5, note: 'A low concrete wall.' },
  { name: 'Arena', hx: 9.2, hz: 9.2, h: 2.6, bump: .5, note: 'A stone ring for sword fights.' }];
export const MAXKIT = 40;
export const cleanKit = l => (Array.isArray(l) ? l : []).filter(o => Array.isArray(o) && o.length === 4 && o.every(Number.isInteger) && KIT[o[0]] && Math.abs(o[1]) <= 186 && Math.abs(o[2]) <= 186 && o[3] >= 0 && o[3] < 24).slice(0, MAXKIT).map(o => [...o]);
const frame = o => { const yaw = o[3] * PI / 12; return { ...KIT[o[0]], k: o[0], x: o[1], z: o[2], yaw, c: Math.cos(yaw), s: Math.sin(yaw), y: H(o[1], o[2]) }; };
export const inFrame = (f, x, z) => { const dx = x - f.x, dz = z - f.z; return [dx * f.c - dz * f.s, dx * f.s + dz * f.c]; };
export const outFrame = (f, x, z) => [f.x + x * f.c + z * f.s, f.z - x * f.s + z * f.c];
export let built = [], ramps = [], loops = [], garages = [], floors = [], arenas = [];
let S0 = solids.length, B0 = boxes.length, F0 = roofs.length, nav0 = nav.slice();
// ---- the second map: a VR city with towers, rooms and floating platforms ------------------------
const LISTS = [solids, boxes, roofs, trees, rocks, barrels, bales, poles, bushes, ROADS], worlds = [], keepWorld = i => worlds[i] = { l: LISTS.map(a => a.slice()), h: heights.slice(), n: nav0 };
function vrLayout() {
  for (const a of LISTS) a.length = 0; for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) heights[j * GN + i] = rawHeight(i * 2 - HALF, j * 2 - HALF); R = rng(404); index();
  const ring = r => Array.from({ length: 33 }, (_, i) => [Math.cos(i * PI / 16) * r, Math.sin(i * PI / 16) * r]);
  ROADS.push({ w: 4, k: 'asphalt', p: [[-196, 0], [196, 0]] }, { w: 4, k: 'asphalt', p: [[0, -196], [0, 196]] }, { w: 3, k: 'asphalt', p: ring(66) }, { w: 3, k: 'asphalt', p: ring(132) }, { w: 8, k: 'asphalt', p: [[48, 177], [190, 177]] });
  const used = [], put = (x, y, z, hx, hy, hz, yaw = 0, o) => box('vr', x, y, z, hx, hy, hz, yaw, o), room = (x, z, r) => !parked(x, z, r + 2) && !(z > 160 - r && x > 40 - r) && roadDist(x, z) > r && used.every(q => Math.hypot(q[0] - x, q[1] - z) > r + q[2]) && Math.hypot(x, z) > 42;
  const place = (n, r, f) => { for (let k = 0, t = 0; k < n && t < 6000; t++) { const x = (R() - .5) * 372, z = (R() - .5) * 372, q = typeof r === 'function' ? r() : r; if (!room(x, z, q)) continue; used.push([x, z, q]); f(x, z, q); k++; } };
  // the middle: four towers, a stage and sky bridges
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = a * 17, z = b * 17; put(x, H(x, z) + 9, z, 3.2, 10, 3.2); put(x, H(x, z) + 21, z, 2, 2, 2, PI / 4); put(a * 17, 13, 0, .9, .2, 13.8); if (a > 0) put(0, 13, b * 17, 13.8, .2, .9); }
  put(0, 24, 0, 6, .3, 6); for (const s of [-1, 1]) { put(s * 5.7, 24.9, 0, .15, .6, 3); put(0, 24.9, s * 5.7, 3, .6, .15); put(s * 9, H(s * 9, 9) + .4, 9, 1.6, .55, .25); put(s * 9, H(s * 9, -9) + .4, -9, 1.6, .55, .25); }
  place(34, 8.5, (x, z) => { const d = 7 + (R() * 2 | 0), w = 8 + (R() * 4 | 0); house(x, z, w, d, (R() * 4 | 0) * PI / 2 + (R() < .3 ? .4 : 0), { flat: 1, floors: R() < .35 ? 2 : 1, mat: 'plaster' }); });
  place(46, () => 3 + R() * 3, (x, z, r) => { const h = 4 + R() ** 2 * 15, w = r * .6, y = H(x, z), a = R() * 1.6; put(x, y + h - 1, z, w, h + 1, w, a); if (h > 9) { put(x, y + h * 2 + 1.5, z, w * .55, 1.5, w * .55, a + .78); } });
  place(36, 5, (x, z) => { const y = H(x, z) + 7 + R() * 14, w = 3.4 + R() * 3, d = 3 + R() * 2.4, a = (R() * 8 | 0) * PI / 8, c = Math.cos(a), s = Math.sin(a); put(x, y, z, w, .25, d, a); for (const q of [-1, 1]) if (R() < .7) put(x + q * (w - .15) * c, y + .8, z - q * (w - .15) * s, .15, .55, d * .6, a); });
  place(90, 2.2, (x, z) => { const y = H(x, z), a = R() * 3; if (R() < .5) put(x, y + .55, z, 1.7, .6, .2, a); else { const s = .55 + R() * .5; put(x, y + s - .05, z, s, s, s, a); if (R() < .4) put(x + .1, y + s * 2.75 - .05, z, s * .7, s * .75, s * .7, a + .5); } });
  place(150, 2.4, (x, z) => { const y = H(x, z), h = 1.6 + R() * 1.6, a = R() * 1.5, s = .8 + R() * .7; box('bark', x, y + h - .3, z, .13, h + .3, .13, a); put(x, y + h * 2 + s * .7, z, s, s, s, a, { ghost: 1 }); put(x + s * .7, y + h * 2 + s * 1.9, z - s * .3, s * .55, s * .55, s * .55, a + .6, { ghost: 1 }); trees.push({ x, z }); });
  nav.fill(0); index(); block(solids); nav0 = nav.slice();
}
export function setWorld(v) { v = !!v; if (v === inVR) return; setBuild([]); worlds[+inVR] || keepWorld(+inVR); inVR = v; const w = worlds[+v]; if (w) { LISTS.forEach((a, i) => { a.length = 0; for (const q of w.l[i]) a.push(q); }); heights.set(w.h); nav0 = w.n; } else vrLayout(); S0 = solids.length; B0 = boxes.length; F0 = roofs.length; setBuild([]); }
export const madeBoxes = () => boxes.slice(B0), madeRoofs = () => roofs.slice(F0);
export function setBuild(list) {
  solids.length = S0; boxes.length = B0; roofs.length = F0; nav.set(nav0); built = cleanKit(list); ramps = []; loops = []; garages = []; floors = []; arenas = []; R = rng(5);
  for (const o of built) {
    const f = frame(o), P = (x, z) => outFrame(f, x, z), put = (m, lx, y, lz, hx, hy, hz, opt) => { const [x, z] = P(lx, lz); return box(m, x, f.y + y, z, hx, hy, hz, f.yaw, opt); };
    if (f.k === 0) { // two bays, open at the back so a car can drive forwards into it
      const W = 4.5, D = 3.6, h = 3.1, br = { tint: 0xf0e4da }; put('concrete', 0, -.42, 0, W + .3, .5, D + .4, { tint: 0xa9a59b }); garages.push(f); floors.push({ ...f, hx: W + .3, hz: D + .4 }); f.top = f.y + .08;
      put('brick', -W, h / 2, 0, .13, h / 2, D, br); put('brick', W, h / 2, 0, .13, h / 2, D, br); put('brick', 0, h / 2, -D, W, h / 2, .13, br); put('brick', 0, h - .22, D, W, .24, .13, br); put('brick', 0, 1.3, D, .22, 1.35, .14, br); for (const s of [-1, 1]) put('brick', s * (W - .2), 1.3, D, .22, 1.35, .14, br);
      for (const s of [-1, 1]) { put('metal', s * 2.2, h - .56, D - .05, 1.95, .14, .16, { ghost: 1, tint: 0xb9c0c4 }); for (const q of [-1, 1]) put('paint', s * 2.2 + q * 1.3, .084, -.2, .05, .006, 2.6, { ghost: 1, tint: 0xe8c33a }); }
      put('concrete', 0, h + .12, 0, W + .35, .13, D + .4, { tint: 0x8d8a83 }); put('paint', 0, h + .12, D + .42, W + .36, .15, .03, { ghost: 1, tint: 0xc8401c });
      put('wood', -.2, .5, -D + .5, 1.1, .42, .32, { tint: 0x8d6b45 }); put('steel', -.2, .95, -D + .5, 1.15, .04, .36, { ghost: 1, tint: 0x7c8288 }); put('metal', W - .55, .6, -D + .6, .35, .55, .3, { tint: 0xb3261a }); put('steel', 1.6, 1.9, -D + .16, .8, .5, .03, { ghost: 1, tint: 0x3d5468 });
    } else if (f.k === 1) {
      loops.push(f); for (const q of [-1, 1]) floors.push({ ...f, ...(([x, z]) => ({ x, z }))(P(-q * LOOP.s, q * 2)), hx: LOOP.w, hz: 5 });
      for (const q of [1, -1]) { // the two low ends of the track: thin steps a person can walk on or bump into
        for (let i = 0; i < 9; i++) { const z = .5 + i * .52, h = LOOP.r - Math.sqrt(LOOP.r ** 2 - z * z), x = loopX(q > 0 ? Math.asin(z / LOOP.r) : 6.283185 - Math.asin(z / LOOP.r)); put('steel', x, h - .1, -q * z, LOOP.w, .1, .27, { hidden: 1, lp: 1 }); }
        put('concrete', -q * LOOP.s, -.2, q * 2, LOOP.w, .24, 2, { ghost: 1, tint: 0x6d6c68 }); for (let i = 0; i < 2; i++) for (const s of [-1, 1]) { const [x, z] = P(-LOOP.s * q + s * .42, q * 2 - (i - .5) * 1.5); box('paint', x, f.y + .046, z, .62, .008, .13, f.yaw + s * -.75, { ghost: 1, tint: 0xf2c230 }); }
        for (const s of [-1, 1]) { put('concrete', s * 5.7, .1, q * 6.4, .45, .5, .45, { tint: 0xb5b0a6 }); put('steel', s * 5.7, 1.7, q * 6.05, .16, 1.6, .3, { hidden: 1 }); }
      }
    } else if (f.k === 2 || f.k === 3) {
      const big = f.k === 3, w = big ? 2.6 : 2.2, L = big ? 6 : 4, h = f.h, [a, b] = P(0, L); f.base = H(a, b) - .02; Object.assign(f, { w, L, slope: h / (2 * L) }); ramps.push(f); floors.push({ ...f, hx: w, hz: L });
      const n = Math.ceil(h / .28); for (let i = 0; i < n; i++) { const top = f.base + h * (i + .5) / n, lo = f.base - 1.2; put('wood', 0, (top + lo) / 2 - f.y, L - 2 * L * (i + .5) / n, w, (top - lo) / 2, L / n, { hidden: 1 }); }
    } else if (f.k === 4) house(f.x, f.z, 9, 7, f.yaw + PI, { mat: ['brick', 'plaster'][(f.x + f.z) & 1], roof: 0x6e4a3a });
    else if (f.k === 5) container(f.x, f.z, f.yaw, [0x4b6b8c, 0x8a3f2c, 0x5c7a54, 0xb0882f][(f.x * 3 + f.z) & 3]); else if (f.k === 6) crates(...P(-1.3, 0), f.yaw, 4); else if (f.k === 7) sandbags(f.x, f.z, f.yaw); else if (f.k === 9) { arenas.push(f); for (const [a, b] of [[8.2, 4.2], [4.2, 8.2], [6.4, 6.4]]) floors.push({ ...f, hx: a, hz: b }); for (let i = 0; i < 24; i++) { if (i % 12 === 0) continue; const a = i / 24 * PI * 2, x = Math.sin(a) * 8.5, z = Math.cos(a) * 8.5, [u, v] = P(x, z); box('concrete', u, f.y + .45, v, 1.12, .72, .22, f.yaw + a, { tint: i % 2 ? 0xb9b1a1 : 0xaaa294 }); if (i % 3 === 1 || i % 3 === 2 && i % 12 === 11) box('concrete', u, f.y + 1, v, .24, 1.3, .3, f.yaw + a, { tint: 0x958e80 }); } } else barrier(f.x, f.z, f.yaw);
  }
  index(); block(solids.slice(S0));
}
// height a car stands on: the ground, a garage floor or a ramp it can climb onto from height y
export const plane = (f, x, z) => f.base + f.slope * (f.L - inFrame(f, x, z)[1]);
export const onRamp = (x, z, y) => ramps.find(f => { const [a, b] = inFrame(f, x, z); return Math.abs(a) < f.w && Math.abs(b) < f.L && plane(f, x, z) < y + 1; });
export const inGarage = (x, z) => garages.find(f => { const [a, b] = inFrame(f, x, z); return Math.abs(a) < 4.6 && Math.abs(b) < 3.8; });
// two turned rectangles: do they touch?
function touchR(a, b) { const dx = b.x - a.x, dz = b.z - a.z; for (const [p, q] of [[a, b], [b, a]]) for (const [ux, uz, h] of [[p.c, -p.s, p.hx], [p.s, p.c, p.hz]]) { const d = Math.abs(dx * ux + dz * uz), r = q.hx * Math.abs(q.c * ux - q.s * uz) + q.hz * Math.abs(q.s * ux + q.c * uz); if (d > h + r) return false; } return true; }
export const itemAt = (x, z) => built.findIndex(o => { const f = frame(o), [a, b] = inFrame(f, x, z); return Math.abs(a) < f.hx + .4 && Math.abs(b) < f.hz + .4; });
// why an item cannot go here, or an empty string when it can
export function whyNot(o, skip = -1) {
  const f = frame(o); if (Math.abs(f.x) > 180 || Math.abs(f.z) > 180) return 'That is too close to the edge of the map.';
  if (built.some((b, i) => i !== skip && touchR(f, frame(b)))) return 'Something you built is already there.';
  for (let i = 0; i < S0; i++) { const b = solids[i]; if (Math.abs(b.x - f.x) < 24 && Math.abs(b.z - f.z) < 24 && touchR(f, b)) return b.mat === 'bark' ? 'A tree or pole is in the way.' : b.mat === 'concrete' && b.hy < .45 * 2 && !boxes.includes(b) ? 'A rock is in the way.' : 'Something is in the way.'; }
  if (VEHICLES.some(v => { const r = v[0] === 'jet' ? 6 : v[0] === 'heli' ? 4.5 : v[0] === 'truck' ? 3.6 : 2.4; return touchR(f, { x: v[1], z: v[2], hx: r * .7, hz: r, c: Math.cos(v[3]), s: Math.sin(v[3]) }); })) return 'A vehicle parks there.';
  let lo = 1e9, hi = -1e9; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const h = H(...outFrame(f, a * f.hx, b * f.hz)); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (hi - lo > f.bump * 1.5) return 'The ground is too bumpy here. Try a flatter spot, like the village or the runway.'; return '';
}
// a straight run-up behind an item, as long as there is room for it
export function runUp(o) { const f = frame(o), lane = f.k === 1 ? -LOOP.s : 0; let best = f.hz + 4; for (let d = f.hz + 4; d <= 62; d += 2) { const [x, z] = outFrame(f, lane, d); if (Math.abs(x) > 188 || Math.abs(z) > 188 || !clear(x, z, 1.7) || Math.abs(H(x, z) - f.y) > 5) break; best = d; } const [x, z] = outFrame(f, lane, best); return { x, z, yaw: f.yaw, room: best - f.hz }; }
