// One round: 100 players, the shrinking safe zone, and the computer players' brains.
import { H, ceiling, rng, sees, path, openNear, blocked } from './layout.js';
export const TOTAL = 100, DOWN = 3;            // anim: 0 stand, 1 walk, 2 run, 3 down, 4 crouch
export const LEVELS = { easy: { react: 1.5, aim: .45, dmg: 7 }, normal: { react: .95, aim: .75, dmg: 12 }, hard: { react: .55, aim: 1.1, dmg: 18 } };
const NAMES = 'Falcon Ridge Copper Maple Bishop Tundra Rook Ember Cobalt Hazel Jet Sable Orion Flint Comet Pike Briar Onyx Drift Cedar Echo Granite Marlin Nomad Quill Raven Slate Talon Umber Vesper Willow Yarrow Zephyr Atlas Birch Cinder Dune Ferro Gale Harbor'.split(' ');
const PHASES = [[70, 70, 140], [40, 55, 80], [35, 45, 42], [28, 35, 18], [18, 28, 6], [12, 20, 0]];  // wait, shrink, new radius
// in the VR world two out of three computer players glide up and down as they go; the height follows the round's clock, so friends see the same
export function soar(b, t, dt) { const g = H(b.x, b.z); if (b.veh >= 0) return; let a = b.i % 3 === 2 ? 0 : Math.max(0, Math.sin(t * .11 + b.i * 2.4) * 1.7 - .5) * 6; if (a > 0) a = Math.max(0, Math.min(a, ceiling({ x: b.x, z: b.z }, g + 1.9) - g - 2.3)); b.alt = (b.alt || 0) + (a - (b.alt || 0)) * Math.min(1, dt * 2); b.air = b.alt > .5; b.y = g + b.alt; }
export class Sim {
  constructor(seed, humans = [{ id: 'me', name: 'You' }], level = 'normal') {
    this.seed = seed; this.level = LEVELS[level] || LEVELS.normal; const R = this.R = rng(seed); this.t = 0; this.events = []; this.p = [];
    this.zones = [{ x: 0, z: 0, r: 285 }]; for (const [, , r] of PHASES) { const q = this.zones.at(-1), a = R() * 6.283, d = Math.max(0, Math.min(q.r, 170) - r) * R() * .75; this.zones.push({ x: q.x + Math.cos(a) * d, z: q.z + Math.sin(a) * d, r }); }
    const spots = []; for (let k = 0; spots.length < TOTAL && k < 4000; k++) { const m = k < 2500 ? 23 : 12, [x, z] = openNear((R() - .5) * 384, (R() - .5) * 384); if (spots.every(s => Math.hypot(s[0] - x, s[1] - z) > m)) spots.push([x, z]); }
    for (let i = 0; i < TOTAL; i++) {
      const [x, z] = spots[i], hm = humans[i];
      this.p.push({ i, x, z, y: H(x, z), yaw: R() * 6.283, pitch: 0, alive: true, human: hm ? hm.id : null, name: hm ? hm.name : NAMES[i % NAMES.length] + ' ' + (10 + (i * 37) % 90), hp: 100, w: hm ? 0 : [0, 1, 1, 2, 2, 3, 4, 9][(i * 31 + seed) % 8], veh: -1, anim: 0, downs: 0, skill: .65 + R() * .7, path: [], think: R() * 2, look: R() * .4, target: -1, see: false, seen: 0, fire: 0, burst: 0, out: 0, wait: R() * 3, tx: x, tz: z });
    }
    this.alive = TOTAL; this.zone = { ...this.zones[0], next: this.zones[1], stage: 0, left: PHASES[0][0], moving: false };
  }
  zoneAt(t) {
    for (let i = 0; i < PHASES.length; i++) { const [w, s] = PHASES[i], a = this.zones[i], b = this.zones[i + 1]; if (t < w) return { ...a, next: b, stage: i, left: w - t, moving: false }; t -= w; if (t < s) { const k = t / s; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, r: a.r + (b.r - a.r) * k, next: b, stage: i, left: s - t, moving: true }; } t -= s; }
    const z = this.zones.at(-1); return { ...z, next: z, stage: PHASES.length, left: 0, moving: false };
  }
  down(v, by) { const p = this.p[v]; if (!p.alive) return false; p.alive = false; p.anim = DOWN; p.hp = 0; p.place = this.alive; this.alive--; if (by >= 0 && by !== v) this.p[by].downs++; this.events.push({ k: 'down', v, by }); return true; }
  // zone clock only: used by players who are not running the bots
  tick(dt) { this.t += dt; this.zone = this.zoneAt(this.t); }
  step(dt) {
    this.tick(dt); const z = this.zone; let paths = 0;
    for (const b of this.p) {
      if (!b.alive || b.human) continue;
      const out = Math.hypot(b.x - z.x, b.z - z.z) > z.r; b.out = out ? b.out + dt : Math.max(0, b.out - dt * .3); if (b.out > 20 - z.stage * 2) { this.down(b.i, -1); continue; }
      // look around a few times a second
      if ((b.look -= dt) <= 0) { b.look = .22 + this.R() * .16; this.spot(b); }
      const t = b.target >= 0 ? this.p[b.target] : null;
      if (t && t.alive && b.see) {
        b.seen += dt; const dx = t.x - b.x, dz = t.z - b.z, d = Math.hypot(dx, dz); this.turn(b, Math.atan2(-dx, -dz), dt * 7);
        if (b.seen > this.level.react / b.skill) this.shoot(b, t, d, dt);
        if (out || d > 40 && b.skill > .9) { this.walk(b, dt, out ? 5 : 1.5, paths < 3); if (b.replan) paths++; } else { // sidestep
          if ((b.side = (b.side || 0) - dt) < 0) { b.side = .7 + this.R() * 1.3; b.dir = [0, 1, -1][this.R() * 3 | 0]; }
          if (b.dir) { const s = b.dir * 1.5 * dt / (d || 1), nx = b.x - dz * s, nz = b.z + dx * s; if (!blocked(nx, nz)) { b.x = nx; b.z = nz; b.anim = 1; } else b.dir = 0; } else b.anim = 0;
        }
      } else { b.seen = Math.max(0, b.seen - dt * .5); this.walk(b, dt, 0, paths < 3); if (b.replan) paths++; }
      if (this.vr) soar(b, this.t, dt); else b.y = H(b.x, b.z);
    }
  }
  turn(b, yaw, k) { let d = (yaw - b.yaw) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; b.yaw += Math.max(-k, Math.min(k, d * .35 + Math.sign(d) * k * .1)); if (Math.abs(d) < .02) b.yaw = yaw; }
  spot(b) {
    let best = -1, bd = 78; const fx = -Math.sin(b.yaw), fz = -Math.cos(b.yaw), c = [];
    for (const o of this.p) { if (!o.alive || o === b) continue; const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz); if (d > bd + (o.i === b.target ? 15 : 0)) continue; if (o.hush && d > 45 && o.i !== b.target) continue; if (d > 7 && o.i !== b.target && (dx * fx + dz * fz) / d < .25 && o.loud !== true) continue; c.push([d - (o.i === b.target ? 12 : 0), o]); }
    c.sort((p, q) => p[0] - q[0]);
    for (const [, o] of c.slice(0, 3)) if (sees(b.x, b.y + 1.6, b.z, o.x, o.y + (o.anim === 4 ? .8 : 1.3), o.z)) { best = o.i; break; }
    if (best !== b.target) b.seen = best >= 0 ? Math.min(b.seen, .15) : b.seen; if (best >= 0) b.target = best; b.see = best >= 0;
  }
  shoot(b, t, d, dt) {
    if ((b.fire -= dt) > 0) return; if (b.burst <= 0) b.burst = b.w > 2 ? 1 : 2 + (this.R() * 4 | 0); b.burst--; b.fire = b.burst > 0 ? [.12, .13, .08][b.w] : .8 + this.R() * 1.2;
    const move = t.anim === 2 ? .55 : t.anim === 1 ? .8 : 1, low = t.anim === 4 ? .7 : t.veh >= 0 ? .55 : 1; let hit;
    if (t.human) { hit = this.R() < this.level.aim * b.skill * move * low * Math.min(.75, 9 / (d + 9)); if (hit) this.events.push({ k: 'hurt', v: t.i, by: b.i, dmg: Math.round(this.level.dmg * (.8 + this.R() * .4)) }); }
    else { hit = this.R() < (b.w > 2 ? .0105 : .0042) * (1 + this.zone.stage * .9) * b.skill * move * Math.min(1, 26 / (d + 6)); }
    this.events.push({ k: 'shot', by: b.i, v: t.i, hit }); if (hit && !t.human) this.down(t.i, b.i);
  }
  walk(b, dt, slow, mayPlan) {
    b.replan = false; const z = this.zone;
    if (!b.path.length) {
      b.anim = 0; const danger = Math.hypot(b.x - z.next.x, b.z - z.next.z) > z.next.r * .92 && (z.moving || z.left < 40) || Math.hypot(b.x - z.x, b.z - z.z) > z.r * .95;
      if ((b.wait -= dt * (danger ? 6 : 1)) > 0) { if (this.R() < dt * .5) b.scan = b.yaw + (this.R() - .5) * 2.4; if (b.scan !== undefined) this.turn(b, b.scan, dt * 2.2); return; }
      if (!mayPlan) return; let gx, gz; const r = Math.max(z.next.r * .85, 3);
      if (danger) { const a = this.R() * 6.283, q = r * Math.sqrt(this.R()); gx = z.next.x + Math.cos(a) * q; gz = z.next.z + Math.sin(a) * q; const d = Math.hypot(gx - b.x, gz - b.z); if (d > 55) { gx = b.x + (gx - b.x) * 55 / d; gz = b.z + (gz - b.z) * 55 / d; } }
      else { const a = this.R() * 6.283, q = 12 + this.R() * 30; gx = b.x + Math.cos(a) * q; gz = b.z + Math.sin(a) * q; if (Math.hypot(gx - z.next.x, gz - z.next.z) > r) { gx += (z.next.x - gx) * .35; gz += (z.next.z - gz) * .35; } }
      [gx, gz] = openNear(gx, gz); b.path = path(b.x, b.z, gx, gz); b.run = danger || this.R() < .45; b.wait = danger ? .05 : 1 + this.R() * 5; b.replan = true; return;
    }
    if (b.out > 0) b.run = true; const sp = slow || (b.run ? 5 : 1.7), [gx, gz] = b.path[0], dx = gx - b.x, dz = gz - b.z, d = Math.hypot(dx, dz); if (d < sp * dt + .15) { b.path.shift(); return; }
    b.x += dx / d * sp * dt; b.z += dz / d * sp * dt; b.anim = sp > 3 ? 2 : 1; if (!slow) this.turn(b, Math.atan2(-dx, -dz), dt * 6);
  }
}
// ---- packing for multiplayer: 6 letters a player -------------------------------------------------
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', I = {}; [...A].forEach((c, i) => I[c] = i);
const two = v => { v = Math.max(0, Math.min(4095, Math.round(v))); return A[v >> 6] + A[v & 63]; };
export const pack = sim => sim.p.map(b => two((b.x + 200) * 10.2375) + two((b.z + 200) * 10.2375) + A[Math.round((b.yaw % 6.28318 + 6.28318) % 6.28318 / 6.28318 * 63)] + A[b.anim + (b.alive ? 8 : 0)]).join('');
export function unpack(s) { const o = []; for (let i = 0; i + 6 <= s.length; i += 6) { const v = k => I[s[i + k]] | 0, m = v(5); o.push({ x: (v(0) * 64 + v(1)) / 10.2375 - 200, z: (v(2) * 64 + v(3)) / 10.2375 - 200, yaw: v(4) / 63 * 6.28318, anim: m & 7, alive: !!(m & 8) }); } return o; }
