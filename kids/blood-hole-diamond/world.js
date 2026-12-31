// World: random numbers, terrain, regions, places, chunks and dungeon mazes
'use strict';
const T = THREE;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
function rng(s) { s >>>= 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let SEED = 1;
function h2(x, y, s = 0) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(SEED + s, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function noise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); return lerp(lerp(h2(xi, yi, s), h2(xi + 1, yi, s), fx), lerp(h2(xi, yi + 1, s), h2(xi + 1, yi + 1, s), fx), fy) * 2 - 1; }
function fbm(x, y, s, o) { let a = .5, v = 0; for (let i = 0; i < o; i++) { v += a * noise(x, y, s + i * 7); x *= 2.03; y *= 2.03; a *= .5; } return v; }

const WORLD = 1900, CELL = 3, CH = 60, CQ = CH / CELL;
// The seven regions. h = [base height, bumpiness, ridge height]
const REG = [
  { n: 'Greenhollow Vale', lv: 1, h: [7, 14, 0], g: ['#4c7a2e', '#6d8c3c'], rock: '#8b8d86', sky: ['#3f86d8', '#cfe6ee'], ore: 'Copper', oc: '#e08a4a', map: '#6aa544' },
  { n: 'Amberwood', lv: 5, h: [9, 20, 0], g: ['#94622c', '#ad8238'], rock: '#7c6f63', sky: ['#5f86c4', '#f6dcb4'], ore: 'Iron', oc: '#c9d2dc', map: '#d08a34' },
  { n: 'Sunscar Desert', lv: 10, h: [8, 16, 0], g: ['#e2bd78', '#efd39a'], rock: '#b9774a', sky: ['#4a98dc', '#ffe9bd'], ore: 'Sungold', oc: '#ffd23e', map: '#ecca86' },
  { n: 'Mirefen Swamp', lv: 15, h: [1.6, 7, 0], g: ['#4c5f35', '#66703a'], rock: '#565c4e', sky: ['#5d7f78', '#b9c7a2'], ore: 'Mossjade', oc: '#4fe08c', map: '#56683c' },
  { n: 'Frostfang Peaks', lv: 21, h: [18, 22, 70], g: ['#e9f2f8', '#c9dcea'], rock: '#7d8da0', sky: ['#4f7fc0', '#e4f0fa'], ore: 'Moonsilver', oc: '#a8e4ff', map: '#e6f0f6' },
  { n: 'Shardlight Fields', lv: 27, h: [11, 22, 18], g: ['#5f4a9c', '#8462b8'], rock: '#7a5fb0', sky: ['#4a3a94', '#f0b8e4'], ore: 'Prism glass', oc: '#ff8cf0', map: '#8a68c0' },
  { n: 'Cinderwaste', lv: 34, h: [10, 26, 34], g: ['#3a3136', '#54403c'], rock: '#2a2428', sky: ['#4a1f28', '#e8784a'], ore: 'Emberheart', oc: '#ff5a2a', map: '#4a3a3e' }
];
let CEN = [], POI = [], POIG = new Map(), HC = new Map(), MAPIMG = null;
const col3 = {}; function rgb(h) { return col3[h] || (col3[h] = (() => { const c = new T.Color(h); return [c.r, c.g, c.b]; })()); }

const _w = new Float32Array(7);
function weights(x, z) {
  const wx = x + fbm(x / 210, z / 210, 50, 3) * 190, wz = z + fbm(x / 210, z / 210, 90, 3) * 190;
  let m = 1e9; for (let i = 0; i < 7; i++) { const d = Math.hypot(wx - CEN[i][0], wz - CEN[i][1]); _w[i] = d; if (d < m) m = d; }
  let s = 0; for (let i = 0; i < 7; i++) { const v = Math.max(0, 1 - (_w[i] - m) / 130); _w[i] = v * v; s += _w[i]; }
  for (let i = 0; i < 7; i++) _w[i] /= s; return _w;
}
function regionAt(x, z) { const w = weights(x, z); let b = 0; for (let i = 1; i < 7; i++) if (w[i] > w[b]) b = i; return b; }
function rawH(x, z) {
  const w = weights(x, z), a = fbm(x / 170, z / 170, 3, 4), d = noise(x / 22, z / 22, 30) * .7;
  let r = 0, h = 0, ridgy = w[4] + w[5] + w[6]; if (ridgy > .01) { r = 1 - Math.abs(fbm(x / 240, z / 240, 60, 4)) * 2.6; r = r > 0 ? r * r : 0; }
  for (let i = 0; i < 7; i++) if (w[i] > .001) { const q = REG[i].h; h += w[i] * (q[0] + q[1] * a + q[2] * r); }
  if (w[2] > .05) h += w[2] * Math.abs(noise(x / 34 + z / 90, z / 60, 77)) * 5;
  h += d; const R = Math.hypot(x, z); if (R > WORLD - 180) h = lerp(h, -16, clamp((R - WORLD + 180) / 200, 0, 1)); return h;
}
const gk = (x, z) => (x + 5000) * 10007 + z + 5000;
function poisNear(x, z) { return POIG.get(gk(Math.floor(x / 120), Math.floor(z / 120))) || []; }
function height(x, z) {
  let h = rawH(x, z);
  for (const p of poisNear(x, z)) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.r * 2.2) { const t = clamp((d - p.r) / (p.r * 1.2), 0, 1); h = lerp(p.y, h, t * t * (3 - 2 * t)); } }
  return h;
}
function hL(i, j) { const k = gk(i, j); let v = HC.get(k); if (v === undefined) { if (HC.size > 90000) HC.clear(); v = height(i * CELL, j * CELL); HC.set(k, v); } return v; }
function groundOut(x, z) {
  const u = x / CELL, v = z / CELL, i = Math.floor(u), j = Math.floor(v), fx = u - i, fz = v - j, b = hL(i + 1, j), c = hL(i, j + 1);
  if (fx + fz < 1) { const a = hL(i, j); return a + (b - a) * fx + (c - a) * fz; } const d = hL(i + 1, j + 1); return d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
}
const BOSSN = ['the Bramble King', 'Old Webmother', 'the Sand Pharaoh', 'the Mire Maw', 'the Frostfang Alpha', 'the Prism Titan', 'the Cinder Tyrant'];
const HN1 = ['Whisper', 'Hollow', 'Crooked', 'Sunken', 'Howling', 'Lost', 'Broken', 'Silent', 'Shivering', 'Gilded', 'Forgotten', 'Moonlit', 'Rattling', 'Drowned', 'Twisted'], HN2 = ['Pit', 'Deep', 'Burrow', 'Maw', 'Warren', 'Cavern', 'Delve', 'Den', 'Vault'];
function genWorld(seed) {
  SEED = seed; HC.clear(); POI = []; POIG = new Map(); const r = rng(seed), order = [1, 2, 3, 4, 5, 6];
  for (let i = 5; i > 0; i--) { const j = r() * (i + 1) | 0;[order[i], order[j]] = [order[j], order[i]]; }
  const rot = r() * 6.283; CEN = [[0, 0]]; order.forEach((g, i) => { const a = rot + i * Math.PI / 3 + (r() - .5) * .25, d = 1180 + r() * 90; CEN[g] = [Math.cos(a) * d, Math.sin(a) * d]; });
  const add = (t, x, z, rad, o) => { const p = Object.assign({ id: POI.length, t, x, z, r: rad, y: Math.max(rawH(x, z), 3.5), reg: regionAt(x, z) }, o); POI.push(p); return p; };
  const free = (x, z, m) => POI.every(p => Math.hypot(p.x - x, p.z - z) > m);
  for (let g = 0; g < 7; g++) {
    add('camp', CEN[g][0], CEN[g][1], 20, { reg: g, n: REG[g].n + ' camp' });
    const a = r() * 6.283; add('arena', CEN[g][0] + Math.cos(a) * 260, CEN[g][1] + Math.sin(a) * 260, 26, { reg: g, n: 'Lair of ' + BOSSN[g] });
  }
  const spot = (ok, m) => { let gap = m; for (let k = 0; k < 6000; k++) { if (k % 700 === 699) gap *= .85; const a = r() * 6.283, d = Math.sqrt(r()) * (WORLD - 250), x = Math.cos(a) * d, z = Math.sin(a) * d; if (ok(regionAt(x, z), x, z) && free(x, z, gap)) return [x, z]; } return [r() * 600, r() * 600]; };
  let hi = 0; for (let g = 0; g < 7; g++) for (let k = 0; k < 5; k++) { const [x, z] = spot(b => b === g, 170); add('hole', x, z, 11, { reg: g, k, n: HN1[hi * 7 % 15] + ' ' + HN2[(hi * 4 + k) % 9] }); hi++; }
  const [bx, bz] = spot((b, x, z) => b > 0 && Math.hypot(x, z) > 700, 175); add('blood', bx, bz, 9, { n: 'the Blood Hole' });
  for (let k = 0; k < 12; k++) { const [x, z] = spot(() => true, 130); add('fake', x, z, 9, { n: 'a False Blood Hole' }); }
  for (const p of POI) { const R = p.r * 2.2; for (let i = Math.floor((p.x - R) / 120); i <= Math.floor((p.x + R) / 120); i++) for (let j = Math.floor((p.z - R) / 120); j <= Math.floor((p.z + R) / 120); j++) { const k = gk(i, j); POIG.has(k) || POIG.set(k, []); POIG.get(k).push(p); } }
  // little picture of the whole world for the map
  const N = 160, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const wx = (i / N - .5) * 2 * WORLD, wz = (j / N - .5) * 2 * WORLD, h = rawH(wx, wz), hx = rawH(wx + 24, wz), q = REG[regionAt(wx, wz)].map, sh = clamp(1 + (h - hx) * .03, .7, 1.25), o = (j * N + i) * 4;
    const w = h < 0, m = w ? [44, 104, 138] : [1, 3, 5].map(k => parseInt(q.substr(k, 2), 16));
    for (let k = 0; k < 3; k++) im.data[o + k] = clamp(m[k] * (w ? 1 : sh), 0, 255); im.data[o + 3] = Math.hypot(wx, wz) > WORLD ? 0 : 255;
  }
  x.putImageData(im, 0, 0); MAPIMG = c;
}

const pick2 = (r, a) => a[r() * a.length | 0];
const chunks = new Map();
// ---- Mazes under the holes ----
const DC = 5;
function genFloor(seed, size, last) {
  const r = rng(seed), N = size, g = new Uint8Array(N * N), rooms = [], at = (x, y) => y * N + x, want = 6 + (N - 19) / 2 | 0;
  for (let k = 0; k < 300 && rooms.length < want; k++) { const big = last && rooms.length === 1, w = big ? 7 : 3 + (r() * 3 | 0), h = big ? 7 : 3 + (r() * 3 | 0), x = 1 + (r() * (N - w - 2) | 0), y = 1 + (r() * (N - h - 2) | 0); if (rooms.some(q => x < q.x + q.w + 1 && q.x < x + w + 1 && y < q.y + q.h + 1 && q.y < y + h + 1)) continue; rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) }); for (let j = y; j < y + h; j++)for (let i = x; i < x + w; i++)g[at(i, j)] = 1; }
  const link = (a, b) => { let x = a.cx, y = a.cy, f = r() < .5; while (x !== b.cx || y !== b.cy) { if ((f && x !== b.cx) || y === b.cy) x += Math.sign(b.cx - x); else y += Math.sign(b.cy - y); g[at(x, y)] = g[at(x, y)] || 2; } };
  for (let i = 1; i < rooms.length; i++) link(rooms[i], rooms[i - 1]); for (let i = 0; i < 2; i++) link(pick2(r, rooms), pick2(r, rooms));
  if (rooms.length < 4) return genFloor(seed + 1, size, last);
  const D = { N, g, rooms, r }; const start = last ? rooms.slice(2).concat(rooms[0])[0] : rooms[0], ds = bfs(D, start.cx, start.cy); let ex = last && rooms[1] ? rooms[1] : rooms[0]; if (!last) for (const q of rooms) if (ds[at(q.cx, q.cy)] > ds[at(ex.cx, ex.cy)]) ex = q;
  D.start = start; D.exit = ex; return D;
}
function bfs(D, x, y, out) { const N = D.N, d = out || new Int16Array(N * N); d.fill(-1); if (x < 0 || y < 0 || x >= N || y >= N || !D.g[y * N + x]) return d; const q = [y * N + x]; d[q[0]] = 0; for (let i = 0; i < q.length; i++) { const c = q[i]; for (const o of [1, -1, N, -N]) if (D.g[c + o] && d[c + o] < 0) { d[c + o] = d[c] + 1; q.push(c + o); } } return d; }
