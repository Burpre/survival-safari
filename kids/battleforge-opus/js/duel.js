// The computer fighter in a 1v1 sword battle. It steps in, circles, blocks and swings, and leaves gaps to hit.
import { H } from './layout.js';
export const RING = { x: 120, z: 177, r: 7.6 }, ARENA = [[9, RING.x, RING.z, 0]], NAMES = ['Iron Rook', 'Captain Clank', 'Lady Falcon', 'Red Bishop', 'Old Granite', 'Swift Hazel'];
const FOE = { easy: { dmg: 13, gap: 1.7, block: .3, dur: .95, sp: 2.3 }, normal: { dmg: 18, gap: 1.15, block: .5, dur: .78, sp: 2.8 }, hard: { dmg: 24, gap: .75, block: .72, dur: .62, sp: 3.3 } };
export const facing = (a, b, wide = 1.25) => { let d = (Math.atan2(-(b.x - a.x), -(b.z - a.z)) - a.yaw) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return Math.abs(d) < wide; };
export function keepIn(p) { const dx = p.x - RING.x, dz = p.z - RING.z, d = Math.hypot(dx, dz); if (d > RING.r) { p.x = RING.x + dx / d * RING.r; p.z = RING.z + dz / d * RING.r; } }
export function ready(b) { Object.assign(b, { swing: -1, guard: false, stun: 0, tire: 0, cd: 1.2, side: 1, sideT: 0, hold: 0, seen: false, done: false }); }
export function think(b, me, level, dt, act) {
  const L = FOE[level] || FOE.easy, dx = me.x - b.x, dz = me.z - b.z, d = Math.hypot(dx, dz) || .01, want = Math.atan2(-dx, -dz); let e = (want - b.yaw) % 6.28318; if (e > 3.14159) e -= 6.28318; if (e < -3.14159) e += 6.28318; b.yaw += Math.max(-dt * 5, Math.min(dt * 5, e)); b.tire = Math.max(0, b.tire - dt * .35); b.cd -= dt; b.anim = 0;
  const step = (f, s) => { const l = Math.hypot(f, s); b.x += (dx / d * f - dz / d * s) * dt; b.z += (dz / d * f + dx / d * s) * dt; keepIn(b); b.anim = l > .3 ? 1 : 0; b.y = H(b.x, b.z); };
  if (b.stun > 0) { b.stun -= dt; b.guard = false; b.swing = -1; step(-.8, 0); return; }
  if (b.swing >= 0) { b.swing += dt / L.dur; if (d > 1.7 && b.swing < .45) step(2.2, 0); if (b.swing > .45 && !b.done) { b.done = true; if (d < 2.5 && facing(b, me, .8)) act.hit(L.dmg); } if (b.swing >= 1) { b.swing = -1; b.cd = L.gap * (.7 + Math.random() * .8); } return; }
  // one decision for each swing the player makes: block it or not
  if (me.swing >= 0 && !b.seen) { b.seen = true; if (d < 3.4 && Math.random() < L.block) b.hold = .55; } else if (!(me.swing >= 0)) b.seen = false;
  b.hold -= dt; b.guard = b.hold > 0; if ((b.sideT -= dt) < 0) { b.sideT = .8 + Math.random() * 1.6; b.side = [-1, 1, 0][Math.random() * 3 | 0]; if (!b.guard && d < 3 && Math.random() < L.block * .5) b.hold = .7; }
  if (b.cd <= 0 && d < 2.7 && !b.guard) { b.swing = 0; b.done = false; act.swing(); return; } step(b.cd > .4 ? (d < 2.1 ? -1.3 : d > 3 ? L.sp : 0) : d > 1.9 ? L.sp : 0, b.side * 1.2);
}
