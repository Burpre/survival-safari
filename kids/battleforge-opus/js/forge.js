// Make your own weapon: real pieces are cut out of the other weapons and joined together.
// A recipe is six small numbers, one choice from each list: [body, front, back, magazine, sight, blade]
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WEAPONS, partGeo, block, tube, merged } from './rifle.js';
const n = i => ({ w: i, name: WEAPONS[i].name }), none = name => ({ w: -1, name });
export const FORGE = [
  { name: 'Body', note: 'how fast it fires', list: [0, 1, 2, 3, 4, 7, 8, 9, 10].map(n) }, { name: 'Front', note: 'what it shoots', list: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n) }, { name: 'Back', note: 'keeps it steady', list: [none('Nothing'), ...[0, 1, 2, 3, 4, 9, 5, 6].map(n)] },
  { name: 'Magazine', note: 'how many shots', list: [0, 1, 2, 4, 9].map(n) }, { name: 'Sight', note: 'how you aim', list: [none('Open sights'), { id: 'dot', name: 'Red dot' }, { id: 's4', name: '4x scope' }, { id: 's8', name: '8x scope' }] }, { name: 'Blade', note: 'for close up', list: [none('Nothing'), n(11), n(12)] }];
export const START = [7, 0, 5, 1, 1, 2];
export const cleanForge = l => FORGE.map((k, i) => { const v = Array.isArray(l) ? l[i] : START[i]; return Number.isInteger(v) && v >= 0 && v < k.list.length ? v : START[i]; });
// where each weapon comes apart: front and back cut, the height of the barrel, the top, and where a magazine goes in
const CUT = [{ f: .168, y: .09, b: -.072, by: .088, top: .1255, m: [.107, .02] }, { f: .18, y: .085, b: -.068, by: .068, top: .114, m: [.107, .032] }, { f: .168, y: .09, b: -.078, by: .085, top: .1205, m: [.098, .045] }, { f: .156, y: .09, b: -.07, by: .064, top: .112, m: [.11, .045] }, { f: .18, y: .097, b: -.1, by: .062, top: .122, m: [.11, .035] }, { f: .1, y: .125, b: -.205, by: .125 }, { f: .115, y: .135, b: -.285, by: .135 }, { f: .1, y: .062, b: -.082, by: .06, top: .083, m: [.112, .045] }, { f: .078, y: .078, b: -.079, by: .066, top: .098, m: [.115, .05] }, { f: .2, y: .08, b: -.09, by: .076, top: .1265, m: [.11, .034] }, { f: .13, y: .07, b: -.076, by: .066, top: .1, m: [.1, .042] }];
const STEADY = { [-1]: 1.35, 0: 1, 1: .95, 2: 1.05, 3: .85, 4: .78, 5: .72, 6: .68, 9: .85 };
// keeps the part of a shape where side * (axis value - at) is above zero
function slice(g, axis, at, side) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, op = [], on = [];
  for (let t = 0; t < P.length; t += 9) {
    const v = [0, 3, 6].map(k => ({ p: [P[t + k], P[t + k + 1], P[t + k + 2]], n: [N[t + k], N[t + k + 1], N[t + k + 2]] })), out = []; for (const q of v) q.d = side * (q.p[axis] - at);
    for (let i = 0; i < 3; i++) { const a = v[i], b = v[(i + 1) % 3]; if (a.d >= 0) out.push(a); if (a.d >= 0 !== b.d >= 0) { const u = a.d / (a.d - b.d), m = (x, y) => x.map((e, k) => e + (y[k] - e) * u); out.push({ p: m(a.p, b.p), n: m(a.n, b.n) }); } }
    for (let i = 2; i < out.length; i++) for (const q of [out[0], out[i - 1], out[i]]) { op.push(...q.p); on.push(...q.n); }
  }
  if (!op.length) return null; const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(op, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(on, 3)); return r;
}
const each = (o, f) => { const r = {}; for (const k in o) { const g = f(o[k]); if (g) r[k] = g; } return r; };
const cut = (o, axis, at, side) => each(o, g => slice(g, axis, at, side)), move = (o, f, y) => each(o, g => g.clone().translate(0, y, -f));
const join = (...l) => { const r = {}; for (const o of l) for (const k in o) { let g = o[k]; if (g.index) g = g.toNonIndexed(); if (g.attributes.uv) { g = g.clone(); g.deleteAttribute('uv'); } (r[k] ||= []).push(g); } return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, mergeGeometries(v)])); };
// outline of a piece where it was cut: [half width, low, high]
function face(o, f) { let w = 0, a = 9, b = -9; for (const k in o) { const p = o[k].attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i) + f) < 1e-4) { w = Math.max(w, Math.abs(p.getX(i))); a = Math.min(a, p.getY(i)); b = Math.max(b, p.getY(i)); } } return w ? [w, a, b] : null; }
const collar = (f0, f1, ...l) => { l = l.filter(Boolean); if (!l.length) return {}; const w = Math.max(...l.map(q => q[0])) + .0015, a = Math.min(...l.map(q => q[1])) - .0015, b = Math.max(...l.map(q => q[2])) + .0015; return { metal: block(f0, f1, a, b, w * 2) }; };
export function craft(recipe, name = 'My weapon') {
  const [bo, fr, ba, ma, si, bl] = cleanForge(recipe).map((v, i) => FORGE[i].list[v]), B = WEAPONS[bo.w], F = WEAPONS[fr.w], G = WEAPONS[ma.w], C = CUT[bo.w], D = CUT[fr.w], raw = w => w.geo.raw || w.geo.body;
  let body = cut(cut(raw(B), 2, -C.f, 1), 1, C.top + .012, -1); body = cut(body, 2, -C.b, -1); if (B.hand) body = join(body, B.geo.mag);
  const df = C.f - D.f, dy = C.y - D.y, front = move(cut(cut(raw(F), 2, -D.f, -1), 1, D.y + .052, -1), df, dy), l = [body, front]; if (fr.w !== bo.w) l.push(collar(C.f - .007, C.f + .009, face(body, C.f), face(front, C.f)));
  if (ba.w >= 0) { const E = CUT[ba.w], back = move(cut(raw(WEAPONS[ba.w]), 2, -E.b, 1), C.b - E.b, C.by - E.by); l.push(back); if (ba.w !== bo.w) l.push(collar(C.b - .009, C.b + .007, face(body, C.b), face(back, C.b))); } else l.push(collar(C.b - .004, C.b + .004, face(body, C.b)));
  const M = CUT[ma.w].m, box = move(G.geo.mag, C.m[0] - M[0], C.m[1] - M[1]), own = F.rocket || F.pump, mag = own ? move(F.geo.mag, df, dy) : box; if (own) l.push(box); if (fr.w === 8) l.push(move(cut(F.geo.mag, 2, -.078, -1), df, dy));
  const tip = -F.muzzle.z + df, low = F.rocket ? .075 : F.pump || fr.w === 1 ? .05 : fr.w === 9 ? .062 : .042; if (bl.w >= 0) { const at = Math.max(C.f + .02, (F.rocket ? .5 + df : tip - .1)), K = WEAPONS[bl.w].geo.body, k = cut(K, 2, -.055, -1); l.push(move(k, at - .055, C.y - low), { metal: block(at - .02, at + .012, C.y - low - .012, C.y - .004, .014) }); }
  const w = { name, custom: 1, recipe: cleanForge(recipe), geo: { body: join(...l), mag, opt: si.w < 0 ? join(...[block(-.035, -.022, C.top - .012, C.top + .028, .006, -.0085), block(-.035, -.022, C.top - .012, C.top + .028, .006, .0085), block(-.035, -.022, C.top - .012, C.top + .012, .022), block(C.f - .03, C.f - .02, C.top - .012, C.top + .028, .0035)].map(black => ({ black }))) : {} } };
  // the front decides what comes out, the body how fast, the back how steady, the magazine how many
  const steady = STEADY[ba.w], rate = Math.sqrt(B.rate * F.rate), big = G.mag; Object.assign(w, { rate: F.rocket ? Math.max(.75, rate) : Math.max(.066, rate), hurt: F.hurt, pitch: F.pitch, pellets: F.pellets, plasma: F.plasma, rocket: F.rocket, speed: F.speed, blast: F.blast, kick: (F.kick * .7 + B.kick * .3) * steady, spread: F.pellets ? F.spread : (Math.min(F.spread, .009) * .65 + Math.min(B.spread, .009) * .35) * Math.sqrt(steady), mag: F.rocket ? Math.max(1, Math.min(3, Math.round(big / 15))) : F.pellets ? Math.max(4, Math.round(big / 4)) : big, reload: (B.reload + G.reload) / 2 + (F.rocket ? .8 : 0) });
  w.spare = w.mag * (F.rocket ? 3 : 5); w.pump = F.pump && w.rate > .6 ? 1 : 0; w.stab = bl.w >= 0 ? { reach: bl.w === 11 ? 2.7 : 2.2, cleave: 1, hurt: WEAPONS[bl.w].hurt * 1.2 } : null; w.fix = si.id || null; w.sight = C.top + .026; w.muzzle = new THREE.Vector3(0, C.y, -tip);
  const short = [7, 8, 10].includes(fr.w), at = p => p && [p[0] + df, p[1] + dy, p[2] || 0]; w.hand = B.hand && short ? 1 : 0; w.lh = w.hand ? null : [0, C.y - .09, .168 - C.f + (short ? .085 : 0)]; w.m = { top: C.top, sights: [], sil: at(F.m.sil), grip: at(F.m.grip), las: at(F.m.las), big: own ? 0 : 1 };
  return w;
}
// everything in one coloured shape, for the soldiers
export const whole = w => merged({ geo: { body: w.geo.body, mag: w.geo.mag, opt: w.fix ? move(each(partGeo[w.fix], g => g), 0, w.m.top) : w.geo.opt } });
export const MINE = WEAPONS.length; WEAPONS.push(craft(START));
export const MAXOWN = 6;
// k: which of your own weapons, counted from 0
export function remake(recipe, name, k = 0) { return Object.assign(WEAPONS[MINE + k] ||= {}, craft(recipe, name)); }
// five numbers from 0 to 1 for the bars on the screens
export function rating(w) { const c = v => Math.max(.04, Math.min(1, v)); return w.blade ? [['Power', c(w.hurt / 60)], ['Speed', c(.2 / w.rate)], ['Reach', c(w.reach / 3)]] : [['Power', c(w.rocket ? .8 + w.blast / 45 : w.hurt * (w.pellets || 1) / 135)], ['Speed', c(1 - Math.log(w.rate / .06) / 3.4)], ['Steady', c(1 - w.kick / 4.6)], ['Shots', c(Math.sqrt(w.mag / 42))]]; }
