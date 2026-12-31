// Xbox (or any standard) controller. PAD.on is true while the controller is what the player is using.
export const PAD = { on: false };
const $ = id => document.getElementById(id), live = (v, d = .16) => { const a = Math.abs(v); return a < d ? 0 : Math.sign(v) * Math.min(1, (a - d) / (1 - d)); };
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, RT = 7, VIEW = 8, MENU = 9, L3 = 10, R3 = 11, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const use = v => { if (PAD.on === v) return; PAD.on = v; document.body.classList.toggle('pad', v); };
for (const e of ['mousedown', 'touchstart', 'keydown']) addEventListener(e, q => { if (q.isTrusted) use(false); }, { capture: true, passive: true });
// the same hints, with the names of the controller's buttons
const DRIVE = 'Right trigger to drive, left trigger to brake and go back, A for the handbrake, Y to get out';
export const PADTIPS = { car: DRIVE, truck: DRIVE, heli: 'A up, B down, left stick to fly, right stick to turn and aim, Y to jump out', jet: 'Push the left stick forward to take off, then steer with the right stick. Pull it back to slow down, Y to jump out' };
const SWAP = [[/Hold (Space|Jump) to/, 'Hold A to'], [/Press E /, 'Press Y '], [/Press T |Tap Sight /, 'Press right on the D-pad '], [/Press B |Tap Dance /, 'Press down on the D-pad '], [/Left click swings, hold right click to block|Fire swings, Shield blocks/, 'Right trigger swings, hold left trigger to block'], [/Right click: shield/, 'Left trigger: shield'], [/Hold W all/, 'Hold the right trigger all']];
export const words = t => { if (PAD.on) for (const [a, b] of SWAP) t = t.replace(a, b); return t; };
export function rumble(strong, weak, ms) { if (PAD.on) try { PAD.pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch { } }

// ---- menus: the D-pad or left stick moves from button to button -----------------------------------
const BACK = { forge: 'gX', bag: 'bagX', design: 'designX', build: 'bDone', friends: 'fBack', help: 'helpX', pause: 'resume', over: 'home' };
const panel = () => [...document.querySelectorAll('.panel')].find(p => !p.hidden), things = p => [...p.querySelectorAll('button,input,select')].filter(e => !e.disabled && e.offsetParent && e.getClientRects().length);
let last = null, lastIn = null; // where the focus was, for when a list is drawn again
function current(p) { const l = things(p), e = document.activeElement; if (l.includes(e)) { last = e.getBoundingClientRect(); lastIn = p; return e; } if (lastIn === p && last) { const d = q => { const r = q.getBoundingClientRect(); return Math.hypot(r.left - last.left, r.top - last.top); }; return l.sort((a, b) => d(a) - d(b))[0]; } return p.querySelector('button.main:not([disabled])') || l[0]; }
const mark = (e, p) => { if (!e) return; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest' }); last = e.getBoundingClientRect(); lastIn = p; };
function move(p, dx, dy) {
  const e = current(p); if (!e) return; if (document.activeElement !== e) { mark(e, p); return; }
  if (dx && e.type === 'range') { const s = +e.step || .05; e.value = +e.value + dx * s * 2; e.dispatchEvent(new Event('input', { bubbles: true })); return; } if (dx && e.tagName === 'SELECT') { pick(e, dx); return; }
  const r = e.getBoundingClientRect(); let best = null, bd = 1e9; for (const q of things(p)) { if (q === e) continue; const s = q.getBoundingClientRect(), far = dy > 0 ? s.top - r.bottom : dy < 0 ? r.top - s.bottom : dx > 0 ? s.left - r.right : r.left - s.right; if (far < -5) continue; const gap = dy ? Math.max(0, s.left - r.right, r.left - s.right) : Math.max(0, s.top - r.bottom, r.top - s.bottom), mid = dy ? Math.abs(s.left - r.left) : Math.abs(s.top - r.top); if (dx && gap > 0) continue; const d = far + gap * 3 + mid * .12; if (d < bd) { bd = d; best = q; } }
  if (best) mark(best, p); else if (dy) p.scrollBy(0, dy * 160);
}
const pick = (e, d) => { e.selectedIndex = (e.selectedIndex + d + e.options.length) % e.options.length; e.dispatchEvent(new Event('change', { bubbles: true })); };

// ---- called once for every picture ------------------------------------------------------------------
export function makePad(g) {
  let was = [], hold = 0, dir = '', moved = false, onMap = false, hp = 100, shots = 0, gun = -1;
  return dt => {
    let list = []; try { list = [...(navigator.getGamepads?.() || [])].filter(p => p?.connected); } catch { return; } // some pages are not allowed to use controllers
    if (!list.length) { if (PAD.pad) { PAD.pad = null; const w = PAD.on; if (w && g.playing()) { g.stop(); g.pause(true); } use(false); was = []; } return; }
    const busy = p => p.buttons.some(b => b.pressed || b.value > .3) || p.axes.slice(0, 4).some(a => Math.abs(a) > .35), p = list.find(q => q.index === PAD.pad?.index && busy(q)) || list.find(busy) || list.find(q => q.index === PAD.pad?.index) || list[0]; PAD.pad = p; if (busy(p)) use(true);
    const now = p.buttons.map(b => b.pressed || b.value > .35), hit = i => now[i] && !was[i], up = i => !now[i] && was[i], val = i => p.buttons[i]?.value || 0; const lx = live(p.axes[0] || 0), ly = live(p.axes[1] || 0), rx = live(p.axes[2] || 0, .12), ry = live(p.axes[3] || 0, .12), inp = g.inp, me = g.me();
    const stop = () => { if (moved) { inp.jx = inp.jy = 0; inp.sprint = false; moved = false; } };
    if (g.playing()) {
      if (hit(MENU)) { g.stop(); stop(); g.pause(true); was = now; return; }
      if (!me.alive) { stop(); if (hit(A) || hit(RB) || hit(RT)) g.next(); if (hit(B) && !$('watching').hidden) $('stop').click(); was = now; return; }
      if (hit(VIEW)) { g.stop(); stop(); g.bag(); was = now; return; }
      const v = g.ride(), car = v && !v.K.air, tr = car ? val(LT) - val(RT) : 0, jy = Math.abs(tr) > .06 ? tr : car ? 0 : ly;
      if (lx || jy) { moved = true; inp.jx = lx; inp.jy = jy; } else stop(); if (hit(L3)) inp.sprint = !inp.sprint; if (inp.sprint && jy > -.4) inp.sprint = false;
      if (rx || ry) { const k = g.slow() ? .55 : 1, c = q => q * Math.abs(q) ** .6 * dt * k; g.turn(c(rx) * 3.3, c(ry) * 2.2); }
      if (!car) { if (hit(RT)) inp.fire = true; if (hit(LT)) inp.aim = true; } if (up(RT)) inp.fire = false; if (up(LT)) inp.aim = false;
      if (hit(A)) { inp.up = true; if (!v) g.jump(); } if (up(A)) inp.up = false; if (hit(B)) { inp.down = true; g.crouch(); } if (up(B)) inp.down = false;
      if (hit(X)) g.reload(); if (hit(Y)) g.use(); if (hit(LB)) g.gun(-1); if (hit(RB)) g.gun(1); if (hit(R3)) g.blade(); if (hit(UP)) g.view(); if (hit(DOWN)) g.dance(); if (hit(RIGHT)) g.sights(); if (hit(LEFT)) g.own();
      const s = g.shots(), w = g.held(); if (me.hp < hp - 1) rumble(.8, .5, 180); else if (w === gun && s < shots) rumble(.28, .4, 70); hp = me.hp; shots = s; gun = w;
    } else {
      stop(); const q = panel(); if (up(RT)) inp.fire = false; if (up(LT)) inp.aim = false; if (up(A)) inp.up = false; if (up(B)) inp.down = false; $('aimDot').hidden = !(PAD.on && q?.id === 'build');
      if (q && PAD.on) {
        const build = q.id === 'build', d = now[UP] || !build && ly < -.55 ? '0,-1' : now[DOWN] || !build && ly > .55 ? '0,1' : now[LEFT] || !build && lx < -.55 ? '-1,0' : now[RIGHT] || !build && lx > .55 ? '1,0' : ''; if (build && (lx || ly)) onMap = true; if (d) onMap = false; if (!build) onMap = false;
        hold -= dt; if (d && (d !== dir || hold <= 0)) { hold = d !== dir ? .36 : .11; move(q, ...d.split(',').map(Number)); } dir = d;
        if (build) { g.build(lx * dt, ly * dt, ry * dt); if (hit(LB)) g.spin(-1); if (hit(RB)) g.spin(1); if (hit(X)) g.remove(); } else if (q.id === 'design' || q.id === 'forge') g.show(rx * dt * 3); else if (ry) q.scrollBy(0, ry * 900 * dt);
        if ((q.id === 'design' || q.id === 'forge') && ry) q.scrollBy(0, ry * 900 * dt);
        if (hit(A)) { if (onMap) g.put(); else { const e = current(q); if (e) { mark(e, q); if (e.tagName === 'SELECT') pick(e, 1); else if (e.tagName === 'BUTTON') { e.click(); const n = panel(); if (n) { if (n !== q) last = null; mark(current(n), n); } } } } }
        else if (hit(B) || q.id === 'pause' && hit(MENU) || q.id === 'bag' && hit(VIEW)) { if (build && g.drop()) { } else if (BACK[q.id]) { $(BACK[q.id]).click(); last = null; const n = panel(); if (n) mark(current(n), n); } }
      }
    }
    was = now;
  };
}
