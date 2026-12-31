// Game rules, controls, HUD.
const $ = id => document.getElementById(id), LEVELS = 40, SAVE = 'alien-ship-apocalypse-2', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fresh = () => ({ phase: 1, level: 1, diff: 1, hp: 100, armor: 0, med: 2, scrap: 1000, rand: 1, seen: {}, melee: 'axe', gun: 'ak', kills: 0, time: 0, kos: 0, ship: Math.floor(Math.random() * 4), bases: {}, vaults: [], home: false, items: {}, found: [], rest: 20 });
const BREAK = 600, own = k => !!S.items[k], magOf = k => Math.round(GUNS[k].mag * (own('mags') ? 1.5 : 1));
let S = fresh(), set = { sens: 1, qual: -1, snd: true }, mode = 'menu'; // menu, play, pause, dead, end, won
const store = () => { try { localStorage.setItem(SAVE, JSON.stringify({ S, set })); } catch (e) { } };
try { const d = JSON.parse(localStorage.getItem(SAVE)); if (d) { S = { ...fresh(), ...d.S }; if (!d.S.rand) S.scrap = Math.max(1000, S.scrap * 25); Object.assign(set, d.set); } } catch (e) { }

const P = { pos: new V3(0, 0, 9), yaw: 0, pitch: 0, small: false, sk: 0, inf: 0, w: 'ak', ammo: { ak: 30, sniper: 5, mg: 100 }, cd: 0, rel: 0, aim: false, ak: 0, bob: 0, kick: 0, swing: 0, hurt: 0, reveal: 0, inBase: null, shake: 0, vis: 0 };
const inp = { mx: 0, my: 0, fire: false, keys: {} };
let aliens = [], loot = [], balls = [], bases = {}, wave = null, ending = null, gt = 0, flowT = 0, lastKnown = new V3(), hidden = false, spawnT = 0, inShip = false, cityT = 0, padMeshes = [], bossRef = null, beatT = 0;
const DM = () => [.55, 1, 1.5][S.diff], pH = () => P.small ? .45 : 1.75;
const eyeY = () => lerp(1.65, .3, P.sk) + (P.pos.f || 0); P.pos.f = 0; let lift = null;
function ride(n) { lift = { to: n * FH }; P.pos.x = FX + LX; P.pos.z = FZ + LZ; SFX.zap(); }

// ---------- messages ----------
let toastT = 0; function toast(big, sub = '', t = 2.6) { $('toast').innerHTML = (big ? `<b>${big}</b>` : '') + sub; $('toast').style.opacity = 1; toastT = t; }

// ---------- loot ----------
const NAMES = { scrap: 'Gold', med: 'Med kit', vest: 'Armor vest', helmet: 'Helmet', boots: 'Armored boots' };
const ARM = { vest: 50, helmet: 30, boots: 20 };
function drop(kind, x, z, life = 0) { const g = makeLoot(kind); g.position.set(x, 0, z); loot.push({ kind, g, life, t: Math.random() * 6 }); }
function take(l) {
  const k = l.kind;
  if (ARM[k]) { if (S.armor >= 100) return false; S.armor = Math.min(100, S.armor + ARM[k]); toast('', `${NAMES[k]}: armor ${Math.round(S.armor)}`); }
  else if (k === 'med') { if (S.med >= 6) return false; S.med++; toast('', 'Med kit found'); }
  else if (k === 'green') toast('', '+' + R(earn(10000)));
  else if (k === 'scrap') { toast('', '+' + R(earn(500))); }
  else { if (S.melee === k) return false; const old = S.melee; S.melee = k; if (P.w === old) equip(k); drawWp(); toast(MELEE[k].name, k === 'spear' ? 'Tap Throw and it flies back to you' : 'New weapon in your axe slot'); }
  SFX.pick(); return true;
}
const earn = n => { n *= own('gold') ? 2 : 1; S.scrap += n; return n; };
function stockVaults() { vaults.forEach(([x, z], i) => { if (S.vaults.includes(i)) return; drop(['hammer', 'katana', 'spear'][i % 3], x, z - 1); drop('med', x - 1.5, z); drop('vest', x + 1.5, z); }); }

function scatter(max = 999) { const gone = COINS.map((c, i) => i).filter(i => !loot.some(l => l.coin === i)).sort(() => Math.random() - .5).slice(0, max); gone.forEach(i => { const [x, z] = COINS[i]; drop('scrap', x, z); loot[loot.length - 1].coin = i; }); }

// five green coins in a ring around you, each time you enter the game
function greenRing() { for (let i = 0; i < 5; i++) { const t = i / 5 * TAU - P.yaw, p = new V3(); for (const d of [2.6, 3.2, 2.1, 3.8]) { p.set(P.pos.x + Math.sin(t) * d, 0, P.pos.z - Math.cos(t) * d); if (!cols.some(c => p.x > c.x0 - .4 && p.x < c.x1 + .4 && p.z > c.z0 - .4 && p.z < c.z1 + .4)) break; } drop('green', p.x, p.z); } }

// ---------- bases ----------
function placeBase(i, lv, hp) {
  const [x, z] = pads[i], h = BS / 2, b = bases[i]; if (b) { scene.remove(b.mesh); rmCols(b.cols); }
  const o = { base: i }, c = [addCol(x, z - h, BS + .4, .45, BH, 0, o), addCol(x - h, z, .45, BS + .4, BH, 0, o), addCol(x + h, z, .45, BS + .4, BH, 0, o), addCol(x - 2.15, z + h, 2.8, .45, BH, 0, o), addCol(x + 2.15, z + h, 2.8, .45, BH, 0, o), addCol(x, z + h, 1.5, .45, BH, .6, o)];
  const max = lv * 220; bases[i] = { i, x, z, lv, max, hp: hp || max, cols: c, mesh: baseMesh(x, z, lv), zap: 0 }; S.bases[i] = lv; padMeshes[i].visible = false; return bases[i];
}
function hitBase(b, d) { b.hp -= d; puff(b.x + rnd(-3, 3), 1, b.z + rnd(-3, 3), 4, [.5, .42, .28], 3, .14, .5); SFX.thunk(); if (b.hp <= 0) { rmCols(b.cols); scene.remove(b.mesh); delete bases[b.i]; delete S.bases[b.i]; padMeshes[b.i].visible = true; puff(b.x, 1, b.z, 50, [.5, .42, .28], 7, .3, 1); toast('Base broken!', 'You can build it again'); } }
pads.forEach(([x, z]) => { const m = new T.Mesh(new T.RingGeometry(3.1, 3.4, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), padM); m.scale.setScalar(1.45); m.position.set(x, .1, z); scene.add(m); padMeshes.push(m); });

// ---------- what the action button does right now ----------
let act = null;
const COST = [1000, 2000, 3000];
function findAct() {
  act = null; if (mode !== 'play') return;
  if (inShip) { if (Math.hypot(P.pos.x - SX, P.pos.z + 62) < 3.6) act = aliens.length || wave.q.length ? ['Beat every alien to unlock the button'] : P.small ? ['Get big to reach the button'] : ['Press the big red button', pressRed]; return; }
  if (S.phase === 2 && Math.hypot(P.pos.x - saucer.position.x, P.pos.z - saucer.position.z) < 5.5) { act = ['Beam into the ship', enterShip]; return; }
  if (P.home && Math.hypot(P.pos.x - FX - LX, P.pos.z - FZ - LZ) < 1.25) { const n = Math.round(P.pos.f / FH); if (!lift) act = n < HM.F - 1 ? [`Lift up to floor ${n + 2}`, () => ride(n + 1), n ? `Down to floor ${n}` : 0, () => ride(n - 1)] : ['Lift down to the ground', () => ride(0), `Down to floor ${n}`, () => ride(n - 1)]; return; }
  if (P.pos.f) return;
  if (own('tele')) { if (Math.hypot(P.pos.x - TP[0], P.pos.z - TP[1]) < 1.8) { act = ['Teleport to your base', () => hopTo(FX + 5.4, FZ + 4.4)]; return; } if (Math.hypot(P.pos.x - FX - 5.4, P.pos.z - FZ - 5.6) < 2) { act = ['Teleport to the plaza', () => hopTo(...TP)]; return; } }
  for (let i = 0; i < pads.length; i++) {
    const [x, z] = pads[i], dx = Math.abs(P.pos.x - x), dz = Math.abs(P.pos.z - z), b = bases[i]; if (dx > 3 || dz > 3) continue;
    if (!b) act = [`Build a small base (${R(COST[0])})`, () => pay(COST[0], () => { placeBase(i, 1); toast('Base built', 'Crawl out of the hole when you are small. Aliens cannot fit.', 4); })];
    else if (b.hp < b.max * .7) act = ['Repair base (R500)', () => pay(500, () => { b.hp = b.max; })];
    else if (b.lv < 3) act = [`${b.lv === 1 ? 'Add a healing bed' : 'Add an alien zapper'} (${R(COST[b.lv])})`, () => pay(COST[b.lv], () => { placeBase(i, b.lv + 1); toast(b.lv === 1 ? 'Healing bed' : 'Alien zapper', b.lv === 1 ? 'You heal faster in this base' : 'It shocks aliens that come close'); })];
    return;
  }
}
function pay(n, f) { if (S.scrap < n) { toast('', `You need ${R(n)}. Beat aliens and grab gold.`); return; } S.scrap -= n; f(); SFX.build(); }

function hopTo(x, z) { P.pos.set(x, 0, z); P.pos.f = 0; flowT = 0; SFX.zap(); puff(x, 1, z, 40, [.5, 2, 2.6], 5, .12, .7, 0); gradeU.white.value = .8; }

// ---------- the forest base ----------
let onPad = null, droneT = 0, homeZap = 0, homeGrow = 1;
function loadHome() { buildHome(S.home); for (const it of ITEMS) showItem(it, S.home && own(it.id)); ring.visible = own('tele'); drone.visible = own('drone'); drone.position.set(P.pos.x, 2, P.pos.z); homeGrow = 1; home.scale.y = 1; }
function zapNear(o, r, d) { let t = null, b = r; for (const a of aliens) { if (a.hide) continue; const q = Math.hypot(a.pos.x - o.x, a.pos.z - o.z); if (q < b) { b = q; t = a; } } if (!t) return false; tracer(o, center(t).clone(), [1, 2.4, 5], 3); SFX.zap(); hurtAlien(t, d / (P.small ? .6 : 1), 0, _a); return true; }
function growHome(d) { homeGrow = Math.min(1, homeGrow + d); home.scale.y = Math.max(.01, 1 - Math.pow(1 - homeGrow, 3)); }
function updHome(dt) {
  growHome(dt * .8); P.home = S.home && !inShip && inHome(P.pos.x, P.pos.z); { const r = !!THEMES[theme].rain; rain.visible = r && !P.home; ash.visible = !r && !P.home && theme !== 'clear' && theme !== 'ship'; }
  if (!S.home && !inShip) { if (Math.hypot(P.pos.x - FX, P.pos.z - FZ) < 1.5) { S.home = true; loadHome(); homeGrow = 0; SFX.build(); SFX.clear(); puff(FX, 1, FZ, 80, [1.6, 2.6, .8], 9, .2, 1.2); toast('Your base!', 'Aliens cannot come in. Step on green pads to buy things with alien money.', 6); store(); scene1('home'); } }
  else if (P.home) {
    S.hp = Math.min(100, S.hp + dt * (own('heal') ? 25 : 4)); if (own('heal') && P.inf) { P.inf = 0; toast('Cured'); } if (own('armor')) S.armor = Math.min(100, S.armor + dt * 20);
    let on = null; for (const it of ITEMS) if (!own(it.id) && Math.hypot(P.pos.x - FX - it.px, P.pos.z - FZ - it.pz) < 1.15) on = it; if (P.pos.f) on = null; liftPad.position.y = .18 + P.pos.f - (P.pos.f ? .12 : 0);
    if (on && on !== onPad) { if (S.scrap >= on.cost) { S.scrap -= on.cost; S.items[on.id] = 1; showItem(on, true); ring.visible = own('tele'); drone.visible = own('drone'); drone.position.set(P.pos.x, 2, P.pos.z); SFX.build(); SFX.clear(); puff(FX + on.x, 1.4, FZ + on.z, 50, [2, 2.6, .8], 6, .13, .9); toast(on.name, on.info, 4); store(); drawWp(); } else { toast(R(on.cost), `${on.name}. You need ${R(on.cost - S.scrap)} more. Beat aliens and grab gold.`); SFX.click(); } } onPad = on;
  }
  if (own('zap') && S.home && !inShip && (homeZap -= dt) <= 0) homeZap = zapNear(new V3(FX, HM.F * FH + 1, FZ), 22, 70) ? .9 : .3;
  if (own('drone')) { const tx = P.pos.x + Math.cos(P.yaw) * .9 - Math.sin(P.yaw) * 1.4, tz = P.pos.z - Math.sin(P.yaw) * .9 - Math.cos(P.yaw) * 1.4, k = 1 - Math.exp(-dt * 4); drone.position.x = lerp(drone.position.x, tx, k); drone.position.z = lerp(drone.position.z, tz, k); drone.position.y = lerp(drone.position.y, eyeY() + .45 + Math.sin(gt * 2.4) * .08, k); drone.rotation.y = P.yaw + Math.PI; if ((droneT -= dt) <= 0) droneT = zapNear(drone.position.clone(), 15, 45) ? 1.7 : .3; }
}

// ---------- aliens in hiding ----------
let hideT = 0;
function updHides(dt) {
  if ((hideT -= dt) > 0 || inShip) return; hideT = .4;
  HIDES.forEach(([x, z, k], i) => { if (S.found.includes(i)) return; const d = Math.hypot(P.pos.x - x, P.pos.z - z), a = aliens.find(e => e.hid === i); if (!a && d < 48) { const b = spawn(k, x, z, true); b.hid = i; b.hide = true; const m = new T.Mesh(bushG, bushM); m.castShadow = true; m.scale.setScalar(b.K.r * 1.5); b.g.add(m); b.bush = m; } else if (a && a.hide && d > 62) { aliens.splice(aliens.indexOf(a), 1); scene.remove(a.g); a.m.dispose(); } });
  const h = aliens.find(a => a.hide && a.pos.distanceTo(P.pos) < 18); if (h && Math.random() < .16) SFX.squeak();
}
function reveal(a) { a.hide = false; a.born = 1; a.g.remove(a.bush); puff(a.pos.x, .7, a.pos.z, 24, [.25, .5, .12], 5, .16, .7); SFX.squeak(); toast('Found one!', 'Beat it for a R1 500 bonus'); }

// ---------- waves ----------
function pickKind(L) { const r = Math.random(), o = [['snail', 14, .1], ['split', 11, .15], ['flap', 8, .15], ['shroom', 5, .17], ['roll', 3, .22]]; let a = 0; for (const [k, l, p] of o) if (L >= l && r < (a += p)) return k; return 'boxy'; }
function startWave() {
  const L = S.level, n = Math.round(5 + L * .55), q = Array.from({ length: n }, () => pickKind(L)); if (L % 10 === 0) q.splice(3, 0, 'boss'); S.rest = 0;
  wave = { q, total: q.length, rest: 0 }; setTheme(L <= 10 ? 'dusk' : L <= 20 ? 'storm' : L <= 30 ? 'night' : 'red'); toast('Level ' + L, L % 10 === 0 ? 'Captain Tangle is coming!' : L === 1 ? 'Here come the cousins!' : L === 3 ? 'New alien: Rollo. It rolls at you fast.' : L === 5 ? 'New alien: Puffcap. Its spores infect you.' : L === 8 ? 'New alien: Flapper. Look up.' : L === 11 ? 'New alien: Doubloo. Pop it and it splits in two.' : L === 14 ? 'New alien: Snailor. Bullets bounce off when it hides in its shell.' : `${n} aliens`, 3.2); SFX.wave();
}
const rest = t => { wave = { q: [], total: 0, rest: t }; S.rest = t; };
function clearWave() {
  scatter(40);
  S.level++; SFX.clear(); const a = Math.random() * 6; const p = spotNear(P.pos, 3, 7); if (own('medm')) S.med = Math.min(6, S.med + 2);
  if (S.level % 2) drop('med', p.x, p.z); else drop(['vest', 'helmet', 'boots'][S.level / 2 % 3], p.x, p.z);
  const q = spotNear(P.pos, 3, 7); drop('scrap', q.x, q.z); S.hp = Math.min(100, S.hp + 20);
  if (S.level > LEVELS) { S.phase = 2; S.level = LEVELS; startHunt(true); } else { rest(BREAK); toast('Level clear', 'The next attack is in 10 minutes. Explore, or start it yourself.', 4); }
  if (S.home) { const f0 = HM.F, f = P.pos.f; loadHome(); puff(FX, 3, FZ - 10, 50, [1.6, 2.6, .8], 12, .2, 1.2); if (S.phase === 1) toast('Level clear', HM.F > f0 ? `Your lodge got wider and now has ${HM.F} stories! Next round in 10 minutes.` : 'Your lodge got wider! Next round in 10 minutes, or start it yourself.', 4.5); }
  store();
}
function spotNear(c, a, b) { const o = new V3(); for (let i = 0; i < 40; i++) { const t = Math.random() * TAU, r = rnd(a, b); o.set(c.x + Math.cos(t) * r, 0, c.z + Math.sin(t) * r); const k = cell(o.x, o.z); if (k >= 0 && !(a > 10 && inHome(o.x, o.z, 3)) && !blocked[k] && flow[k] >= 0 && !Object.values(bases).some(e => Math.abs(e.x - o.x) < 5 && Math.abs(e.z - o.z) < 5)) return o; } return o.set(c.x, 0, c.z + 2); }
function spawn(kind, x, z, quiet) {
  const a = makeAlien(kind), K = a.K, L = S.phase === 1 ? S.level : 26; a.hp = a.max = K.hp * (1 + L * .02) * [.8, 1, 1.2][S.diff] * (K.boss && S.phase === 1 ? .7 + L * .012 : 1);
  Object.assign(a, { pos: new V3(x, 0, z), vel: new V3(), yaw: Math.random() * 6, t: Math.random() * 9, atk: 0, shot: rnd(1.5, 3), born: 0, flash: 0, see: false, seeT: Math.random() * .3, dir: new V3(0, 0, 1), sp: K.sp * .84 * rnd(.88, 1.12) * [.85, 1, 1.12][S.diff], lost: 0, sq: 0 });
  a.g.position.copy(a.pos); aliens.push(a); if (quiet) { a.born = 1; return a; } puff(x, .4, z, 14, [.5, 2, .3], 4, .22, .7, 1); tracer(new V3(x, 26, z), new V3(x, 0, z), [.6, 2.4, .35], 24); if (K.boss) { bossRef = a; if (!inShip) scene1('boss', a); } if (Math.random() < .5) SFX.squeak(); return a;
}
function kill(a) {
  const i = aliens.indexOf(a); if (i < 0) return; aliens.splice(i, 1); scene.remove(a.g); a.m.dispose(); if (a === bossRef) bossRef = null; S.kills++; SFX.pop(); const c = a.K.col, y = a.pos.y + a.K.cy;
  puff(a.pos.x, y, a.pos.z, a.K.boss ? 90 : 26, c, a.K.boss ? 12 : 7, .26, .8); puff(a.pos.x, y, a.pos.z, 8, [3, 2.4, .8], 6, .1, .7);
  if (a.hid !== undefined) { S.found.push(a.hid); const n = S.found.length; earn(1500); if (n === HIDES.length) { earn(25000); toast('You found them all!', 'Every hidden alien beaten. R25 000 bonus.', 5); } else toast('', `Hidden aliens found: ${n} of ${HIDES.length}`); store(); }
  earn(a.K.score * 25); if (a.K.split) for (const k of [-1, 1]) { const m = spawn('mini', a.pos.x + k * .5, a.pos.z, true); m.born = .4; m.vel.set(k * 6, 0, 0); } if (inShip || a.kind === 'mini') return; const r = Math.random(); if (a.K.boss) { drop('scrap', a.pos.x, a.pos.z, 40); drop('scrap', a.pos.x + 1, a.pos.z, 40); drop('med', a.pos.x - 1, a.pos.z, 40); drop('vest', a.pos.x, a.pos.z + 1, 40); } else if (r < .42) drop('scrap', a.pos.x, a.pos.z, 30); else if (r < .5) drop('med', a.pos.x, a.pos.z, 30); else if (r < .54) drop(['helmet', 'boots'][Math.random() * 2 | 0], a.pos.x, a.pos.z, 30);
}
let hitT = 0;
let quiet = 0; // seconds since anyone in this round was hit
function hurtAlien(a, d, push, dir) { if (a.hid === undefined) quiet = 0; if (a.hide) reveal(a); if (a.K.shell) { if (a.tuck > 0) { d *= .35; SFX.click(); } else if ((a.soak += d) > 90) { a.soak = 0; a.tuck = 1.8; } } a.hp -= d * (P.small ? .6 : 1) * (own('bench') ? 1.25 : 1); a.flash = 1; a.sq = 1; a.lost = 0; P.reveal = 3; hitT = .12; if (push && !a.K.boss) { a.vel.x += dir.x * push / a.K.r; a.vel.z += dir.z * push / a.K.r; } if (a.hp <= 0) kill(a); }

// ---------- phase 2 ----------
function startHunt(say) {
  wave = null; setTheme('hunt'); const [x, z] = shipSpots[S.ship]; saucer.position.set(x, 6, z); saucer.visible = true; bossRef = null; if (!loot.length) stockVaults();
  for (const [a, b] of lootSpots) drop(['scrap', 'med', 'scrap', 'helmet', 'vest', 'boots', 'scrap'][Math.random() * 7 | 0], a, b);
  toast('Find the ship', 'It is hiding in a corner of the city. Follow the ship signal.', 5); scene1('hunt');
}
function enterShip() {
  clearField(); inShip = true; city.visible = false; saucer.visible = false; inside.visible = true; Object.values(bases).forEach(b => b.mesh.visible = false); padMeshes.forEach(m => m.visible = false); home.visible = startPad.visible = ring.visible = false; setTheme('ship'); P.pos.set(SX, 0, -1); P.pos.f = 0; lift = null; P.yaw = 0; P.pitch = 0; dome.visible = true; dome.position.y = 1;
  wave = { q: ['boss', 'boxy', 'shroom', 'flap', 'roll', 'roll', 'snail', 'split', 'flap', 'shroom'], total: 16, rest: 0 }; for (const [k, x, z] of [['boxy', -1, -16], ['boxy', 2, -20], ['roll', 0, -25], ['shroom', -6, -38], ['snail', 4, -42], ['flap', 0, -46]]) spawn(k, SX + x, z); toast('Inside the ship', 'Beat every alien, then press the big red button', 4); SFX.wave(); store(); scene1('ship');
}
function pressRed() {
  redBtn.position.y = 1.02; SFX.click(); SFX.boom(); mode = 'end'; ending = { t: 0 }; inp.fire = false; if (document.pointerLockElement) document.exitPointerLock();
}
function leaveShip() { inShip = false; inside.visible = false; city.visible = true; Object.values(bases).forEach(b => b.mesh.visible = true); padMeshes.forEach((m, i) => m.visible = !bases[i]); redBtn.position.y = 1.12; loadHome(); }
function clearField() { for (const a of aliens) { scene.remove(a.g); a.m.dispose(); } aliens = []; for (const l of loot) scene.remove(l.g); loot = []; for (const b of balls) scene.remove(b.m); balls = []; bossRef = null; dropThrown(); }

// ---------- start, death, win ----------
function begin() {
  clearField(); leaveShip(); for (const i in bases) { scene.remove(bases[i].mesh); rmCols(bases[i].cols); } bases = {}; padMeshes.forEach(m => m.visible = true); for (const i in S.bases) placeBase(+i, S.bases[i]);
  saucer.visible = false; P.pos.set(0, 0, 9); P.pos.f = 0; lift = null; P.yaw = -1.75; P.pitch = 0; P.small = false; $('small').textContent = 'Get small'; P.sk = 0; P.inf = 0; P.hurt = 0; P.rel = 0; P.cd = 0; P.aim = false; P.ammo = { ak: 30, sniper: 5, mg: 100 }; S.hp = 100; gradeU.white.value = 0; ending = null;
  equip(S.gun); computeFlow(0, 9, 0); if (S.phase === 1) { stockVaults(); lootSpots.forEach(([a, b], i) => drop(i % 5 === 2 ? 'med' : i % 7 === 3 ? 'helmet' : 'scrap', a, b)); rest(S.rest || 20); setTheme(S.level <= 10 ? 'dusk' : S.level <= 20 ? 'storm' : S.level <= 30 ? 'night' : 'red'); toast('Level ' + S.level, S.home ? 'Get ready' : 'Aliens hide all over the city. Follow the FOREST sign to find your base.', 6); } else startHunt(true); scatter(); show(null); mode = 'play'; drawWp(); if (S.phase === 1 && S.level === 1 && !S.seen.intro) scene1('intro');
}
function damage(d, goo) { if (mode !== 'play' || P.home) return; quiet = 0; d *= DM(); const s = Math.min(S.armor, d * .65); S.armor -= s; S.hp -= d - s; P.hurt = 1; P.shake = .5; SFX.hurt(); if (goo && !P.inf) { P.inf = .01; toast('Infected!', 'Use a med kit before it gets worse'); } if (S.hp <= 0) die(); }
function die() { mode = 'dead'; S.kos++; if (S.phase === 1) S.rest = 60; S.med = Math.max(S.med, 2); store(); inp.fire = false; if (document.pointerLockElement) document.exitPointerLock(); $('deadT').textContent = S.phase === 1 ? `You wake up at the start of level ${S.level} with everything you had.` : 'You wake up in the plaza. The ship is still out there.'; setTimeout(() => show('dead'), 700); }
function win() { mode = 'won'; $('score').innerHTML = [['Aliens beaten', S.kills], ['Time', `${Math.floor(S.time / 60)} min`], ['Knocked out', S.kos + (S.kos === 1 ? ' time' : ' times')], ['Hidden aliens', `${S.found.length} of ${HIDES.length}`], ['Difficulty', ['Easy', 'Normal', 'Hard'][S.diff]]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(''); show('won'); const d = S.diff, g = S.gun; S = fresh(); S.diff = d; S.gun = g; store(); }
function show(id) { for (const k of ['menu', 'stop', 'dead', 'won', 'cut']) $(k).hidden = k !== id; $('hud').hidden = !!id; }

// ---------- weapons ----------
function equip(k) { P.w = k; P.rel = 0; P.aim = false; P.sw = 0; P.cd = .25; if (GUNS[k]) S.gun = k; for (const n in VM) VM[n].visible = n === k; SFX.click(); drawWp(); }
function reload() { const g = GUNS[P.w]; if (!g || P.rel > 0 || P.ammo[P.w] >= magOf(P.w)) return; P.rel = g.rel; P.aim = false; SFX.reload(); }
const _a = new V3(), _b = new V3(), _e = new V3(), fwd = (o = new V3()) => o.set(-Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(P.yaw) * Math.cos(P.pitch));
const center = a => _b.set(a.pos.x, a.pos.y + a.K.cy, a.pos.z);
function fire() {
  if (P.cd > 0 || P.rel > 0) return; const g = GUNS[P.w];
  if (!g) { if (thrown && P.w === 'spear') return; const m = MELEE[P.w]; P.cd = m.rate; P.swing = 1; P.hit = false; SFX.swing(); return; }
  if (P.ammo[P.w] <= 0) { reload(); return; } P.ammo[P.w]--; P.cd = g.rate; P.kick = Math.min(1.6, P.kick + g.kick); P.reveal = 3; SFX[P.w](); flash.intensity = lerp(45, 6, P.sk); muzzle.visible = true; muzzle.userData.t = .045; muzzle.material.uniforms.s.value = Math.random() * 6;
  const o = camera.position.clone(), d = fwd(), sp = g.spread * (P.aim ? .35 : 1) * (P.mv ? 1.5 : 1);
  if (touch) { let best = P.aim && P.w === 'sniper' ? .035 : .085, bd = null; for (const a of aliens) { if (a.hide) continue; const c = center(a).clone().sub(o), l = c.length(), an = Math.acos(clamp(c.dot(d) / l, -1, 1)) - a.K.r * .6 / l; if (an < best && l < 90 && los(o, center(a).clone())) { best = an; bd = c.normalize(); } } if (bd) d.copy(bd); }
  d.x += rnd(-sp, sp); d.y += rnd(-sp, sp); d.z += rnd(-sp, sp); d.normalize();
  const max = rayWorld(o, d, 160), hits = []; for (const a of aliens) { const c = center(a).clone().sub(o), t = c.dot(d), q = c.lengthSq() - t * t, r = a.K.r * 1.12; if (t > 0 && q < r * r && t - r < max) hits.push([t - Math.sqrt(r * r - q), a]); } hits.sort((x, y) => x[0] - y[0]);
  let end = max; for (const [t, a] of g.pierce ? hits : hits.slice(0, 1)) { const p = o.clone().addScaledVector(d, t); puff(p.x, p.y, p.z, 6, [.7, 1.5, .3], 4, .11, .4); hurtAlien(a, g.dmg, P.w === 'sniper' ? 6 : 1.2, d); if (!g.pierce) end = t; }
  const e = o.clone().addScaledVector(d, end); if (!hits.length && max < 160) { puff(e.x, e.y, e.z, 5, [.55, .5, .44], 3, .13, .5); puff(e.x, e.y, e.z, 3, [4, 2.4, .8], 5, .05, .25); }
  const rt = _e.set(Math.cos(P.yaw), 0, -Math.sin(P.yaw)), k = lerp(1, .3, P.sk); tracer(o.clone().addScaledVector(rt, .13 * k * (1 - P.ak)).addScaledVector(d, .9 * k).setY(o.y - .12 * k + d.y * .9 * k), e);
  P.pitch = clamp(P.pitch + g.kick * .012, -1.45, 1.45); P.yaw += rnd(-1, 1) * g.kick * .006; if (P.ammo[P.w] <= 0) setTimeout(reload, 150);
}
function swingHit() { const m = MELEE[P.w]; if (!m) return; const o = camera.position, d = fwd(); let any = false; for (const a of [...aliens]) { const c = center(a).clone().sub(o), l = c.length(); if (l - a.K.r < m.reach && c.normalize().dot(d) > m.arc - a.K.r / l * .3) { hurtAlien(a, m.dmg, m.push, c); puff(o.x + c.x * l, o.y + c.y * l, o.z + c.z * l, 12, [.8, 1.6, .4], 6, .14, .5); any = true; } } if (any) { SFX.thunk(); P.shake = .3; } else if (rayWorld(o, d, m.reach) < m.reach) { SFX.click(); const t = rayWorld(o, d, m.reach); puff(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t, 6, [4, 2.5, .8], 4, .05, .3); } }
// ---------- throwing the glow spear: it hits everything in its path, sticks, then flies back ----------
let thrown = null; const UP = new V3(0, 1, 0);
function throwSpear() {
  if (P.w !== 'spear' || thrown || P.cd > 0) return; const o = camera.position.clone(), d = fwd();
  let best = touch ? .11 : .03, bd = null; for (const a of aliens) { if (a.hide) continue; const c = center(a).clone().sub(o), l = c.length(), an = Math.acos(clamp(c.dot(d) / l, -1, 1)) - a.K.r * .6 / l; if (an < best && l < 60 && los(o, center(a).clone())) { best = an; bd = c.normalize(); } } if (bd) d.copy(bd);
  const m = VM.spear.clone(); for (const c of [...m.children]) if (c.material === WM.glove) m.remove(c); m.visible = true; m.scale.setScalar(P.small ? .6 : 1.5); m.position.copy(o).addScaledVector(d, .6); m.position.y -= P.small ? .03 : .15; m.quaternion.setFromUnitVectors(UP, d); m.traverse(c => c.castShadow = true); scene.add(m);
  thrown = { m, v: d.multiplyScalar(36), s: 'out', t: 0, hit: new Set() }; P.cd = .3; P.swing = 0; P.shake = .15; SFX.swing();
}
function dropThrown() { if (thrown) scene.remove(thrown.m); thrown = null; }
function updThrown(dt) {
  const h = thrown; if (!h) return; const p = h.m.position; h.t += dt;
  if (h.s === 'out') {
    h.v.y -= 2.5 * dt; const d = h.v.clone().normalize(), st = h.v.length() * dt, w = rayWorld(p, d, st + .5);
    for (const a of [...aliens]) { if (h.hit.has(a)) continue; const c = center(a).clone().sub(p), k = clamp(c.dot(d), 0, Math.min(st, w)), q = c.addScaledVector(d, -k).length(); if (q < a.K.r * 1.15 + .15) { h.hit.add(a); puff(a.pos.x, a.pos.y + a.K.cy, a.pos.z, 18, [.7, 2.8, .7], 7, .14, .5); SFX.thunk(); hurtAlien(a, 280, 7, d); } }
    h.m.quaternion.setFromUnitVectors(UP, d); if (h.t > .1) puff(p.x, p.y, p.z, 1, [.4, 1.8, .5], .4, .07, .35, 0, 0);
    if (w < st + .5) { p.addScaledVector(d, Math.max(0, w - .5)); h.s = 'stuck'; h.t = 0; SFX.thunk(); puff(p.x + d.x, p.y + d.y, p.z + d.z, 10, [.6, .55, .45], 4, .13, .5); } else { p.addScaledVector(h.v, dt); if (h.t > 1.4) { h.s = 'back'; h.t = 0; } }
  } else if (h.s === 'stuck') { if (h.t > .6) { h.s = 'back'; h.t = 0; } }
  else { const to = _e.set(P.pos.x, eyeY() - .2, P.pos.z).clone().sub(p), l = to.length(), st = (30 + h.t * 40) * dt; if (l < st + .7) { dropThrown(); SFX.pick(); P.sw = 0; return; } p.addScaledVector(to.divideScalar(l), st); h.m.rotateZ(dt * 22); puff(p.x, p.y, p.z, 1, [.5, 2.4, .6], .5, .1, .3, 0, 0); }
}
function useMed() { if (S.med < 1) { toast('', 'No med kits left'); return; } if (S.hp >= 100 && !P.inf) { toast('', 'You are healthy. Save it.'); return; } S.med--; S.hp = Math.min(100, S.hp + 60); if (P.inf) toast('Cured'); P.inf = 0; SFX.med(); }
function shrink() { if (P.small) { for (const c of cols) if (c.y0 > .1 && c.y0 < 1.75 && P.pos.x > c.x0 - .35 && P.pos.x < c.x1 + .35 && P.pos.z > c.z0 - .35 && P.pos.z < c.z1 + .35) { toast('', 'No room to grow here'); return; } P.small = false; SFX.big(); } else { P.small = true; P.aim = false; SFX.small(); puff(P.pos.x, .8, P.pos.z, 12, [.8, 2, .3], 2, .1, .5, 0); if (!P.told) { P.told = 1; toast('Tiny!', 'Aliens cannot see you now, but you can see and hit them', 3.4); } } $('small').textContent = P.small ? 'Get big' : 'Get small'; }

// ---------- updates ----------
function bound(p) { if (p.z > 143 && p.x > -41 && p.x < 81) { p.z = Math.min(p.z, 262); if (p.z > 145) p.x = clamp(p.x, -40, 80); } else { p.x = clamp(p.x, -143, 143); p.z = clamp(p.z, -143, 143); } }
function updPlayer(dt) {
  const k = inp.keys; let mx = inp.mx + (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), my = inp.my + (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } P.mv = l > .1;
  const sp = 5.4 * lerp(1, .72, P.sk) * (P.aim ? .55 : 1) * (GUNS[P.w]?.slow || 1) * (own('shoes') ? 1.22 : 1), s = Math.sin(P.yaw), c = Math.cos(P.yaw); P.pos.x += (c * mx - s * my) * sp * dt; P.pos.z += (-s * mx - c * my) * sp * dt;
  if (lift) { P.pos.x = FX + LX; P.pos.z = FZ + LZ; const g = lift.to - P.pos.f, m = dt * 5; if (Math.abs(g) <= m) { P.pos.f = lift.to; lift = null; SFX.click(); } else P.pos.f += Math.sign(g) * m; } else collide(P.pos, P.small ? .16 : .38, pH()); if (!inShip) bound(P.pos);
  P.sk = clamp(P.sk + (P.small ? 1 : -1) * dt * 3.5, 0, 1); if (P.mv) P.bob += dt * (P.small ? 15 : 10.5);
  P.inBase = null; for (const i in bases) { const b = bases[i]; if (Math.abs(P.pos.x - b.x) < BS / 2 && Math.abs(P.pos.z - b.z) < BS / 2) P.inBase = b; }
  if (P.inBase) S.hp = Math.min(100, S.hp + dt * (P.inBase.lv > 1 ? 6 : 1.5));
  if (P.inf) { P.inf = Math.min(1, P.inf + dt * .022); if (P.inBase?.lv > 1) { P.inf -= dt * .2; if (P.inf <= 0) { P.inf = 0; toast('Cured', 'The healing bed did it'); } } S.hp -= dt * (.5 + P.inf * 2.6) * DM(); if (S.hp <= 0) return die(); }
  P.cd -= dt; P.reveal -= dt; P.hurt = Math.max(0, P.hurt - dt * 1.8); P.shake = Math.max(0, P.shake - dt * 2); P.kick *= Math.exp(-dt * 11);
  if (P.rel > 0) { P.rel -= dt; if (P.rel <= 0) { P.ammo[P.w] = magOf(P.w); SFX.click(); } }
  if (P.swing > 0) { const b = P.swing; P.swing = Math.max(0, P.swing - dt / (MELEE[P.w]?.rate || .5)); if (b > .6 && P.swing <= .6) swingHit(); }
  if (inp.fire) { fire(); if (GUNS[P.w] && !GUNS[P.w].auto) inp.fire = false; }
  hidden = P.small; if (!hidden) lastKnown.copy(P.pos);
  for (let i = loot.length - 1; i >= 0; i--) { const o = loot[i]; o.t += dt; o.g.visible = Math.abs(o.g.position.x - P.pos.x) + Math.abs(o.g.position.z - P.pos.z) < 75; o.g.userData.m.rotation.y = o.t * 1.6; o.g.userData.m.position.y = .7 + Math.sin(o.t * 2.4) * .1; let gone = false; if (o.life && (o.life -= dt) <= 0) gone = true; else if (Math.hypot(o.g.position.x - P.pos.x, o.g.position.z - P.pos.z) < 1.35 && take(o)) { gone = true; vaults.forEach(([x, z], j) => { if (MELEE[o.kind] && Math.hypot(x - o.g.position.x, z - o.g.position.z) < 3) S.vaults.push(j); }); } if (gone) { scene.remove(o.g); loot.splice(i, 1); } }
}
function shootBall(a, n) { SFX.spit(); const K = a.K; for (let i = 0; i < n; i++) { const o = new V3(a.pos.x + Math.sin(a.yaw) * K.r, a.pos.y + K.cy + (K.fly ? 0 : .3), a.pos.z + Math.cos(a.yaw) * K.r), t = new V3(P.pos.x, eyeY() * .75, P.pos.z), d = t.sub(o), L = d.length(); d.normalize(); const q = (i - (n - 1) / 2) * .16, c = Math.cos(q), s = Math.sin(q); d.set(d.x * c - d.z * s, d.y, d.x * s + d.z * c); const m = new T.Mesh(ballG, K.fly ? ballP : K.infect ? ballS : ballB); m.position.copy(o); scene.add(m); balls.push({ m, v: d.multiplyScalar(K.fly ? 11 : 9.5), g: K.fly ? 0 : 3, life: 4, dmg: K.dmg * (K.boss ? .6 : 1), goo: !!K.infect, c: K.fly ? [2, .6, 1.2] : K.infect ? [.8, 1.8, .3] : [2, .5, .8] }); if (!K.fly) balls[balls.length - 1].v.y += 1.5 * L / 9.5; } }
const ballG = sph(.17, 14, 10), bm = c => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.3, roughness: .2 }), ballS = bm(0x86d628), ballP = bm(0xff4f9a), ballB = bm(0xe83a63);
function updAliens(dt) {
  const goal = hidden ? lastKnown : P.pos; for (let n = 0; n < aliens.length; n++) {
    const a = aliens[n], K = a.K; if (a.hide) { a.t += dt; const d = a.pos.distanceTo(P.pos), up = d < 14 ? .5 + .5 * Math.sin(a.t * 1.3) : .15; a.yaw = Math.atan2(P.pos.x - a.pos.x, P.pos.z - a.pos.z); a.g.rotation.y = a.yaw; a.body.position.y = (K.lift || 0) + (up * .5 - .55) * K.r; limbs(a, dt); a.arms.forEach(f => f.position.y = a.body.position.y + (K.b > 1 ? 1.5 : .95)); a.g.scale.setScalar(1); if (d < 5 && !hidden && los(_a.set(a.pos.x, K.cy + .2, a.pos.z), _e.set(P.pos.x, eyeY(), P.pos.z))) reveal(a); continue; } a.t += dt; a.born = Math.min(1, a.born + dt * 2.2); a.atk -= dt; a.shot -= dt; a.seeT -= dt;
    const dx = goal.x - a.pos.x, dz = goal.z - a.pos.z, dist = Math.hypot(dx, dz), base = P.inBase;
    if (a.seeT <= 0) { a.seeT = .3; a.see = !hidden && dist < 45 && los(_a.set(a.pos.x, a.pos.y + K.cy + .2, a.pos.z), _e.set(P.pos.x, eyeY(), P.pos.z)); }
    let go = 1; if (K.shoot && a.see && dist < (K.boss ? 7 : 11)) go = K.boss ? .7 : dist < 6 ? -.6 : 0; if (hidden && dist < 3) go = 0; if (a.tuck > 0) { go = 0; a.atk = Math.max(a.atk, .4); } if (K.roll) go *= .55 + .75 * Math.max(0, Math.sin(a.t * 1.4)); if (K.boss && (a.call -= dt) <= 0) { a.call = 11; if (a.see && aliens.length < 12) { for (const k of [-1, 1]) spawn('mini', clamp(a.pos.x + k * 2.6, inShip ? SX - 16 : -140, inShip ? SX + 16 : 140), a.pos.z + 1); toast('', 'Captain Tangle calls for help!'); } }
    const reach = K.r + .75; if (dist < reach && !K.shoot || K.boss && dist < reach) go = 0;
    if (inShip || (a.see && dist < 16) || !flowDir(a.pos.x, a.pos.z, a.dir)) a.dir.set(dx / (dist || 1), 0, dz / (dist || 1));
    if (hidden && dist < 4) { a.dir.set(Math.sin(a.t * .8), 0, Math.cos(a.t * .6)); go = .4; }
    const sp = a.sp * go * a.born * (K.hop ? .5 + Math.max(0, Math.sin(a.t * 9)) : 1); a.vel.x = lerp(a.vel.x, a.dir.x * sp, 1 - Math.exp(-dt * 6)); a.vel.z = lerp(a.vel.z, a.dir.z * sp, 1 - Math.exp(-dt * 6));
    for (let j = 0; j < n; j++) { const b = aliens[j]; if (!!b.K.fly !== !!K.fly) continue; const ex = a.pos.x - b.pos.x, ez = a.pos.z - b.pos.z, q = Math.hypot(ex, ez), m = K.r + b.K.r; if (q < m && q > .001) { const s = (m - q) * .5 / q; a.pos.x += ex * s; a.pos.z += ez * s; b.pos.x -= ex * s; b.pos.z -= ez * s; } }
    const ox = a.pos.x, oz = a.pos.z; a.pos.x += a.vel.x * dt; a.pos.z += a.vel.z * dt; const hit = collide(a.pos, Math.min(K.r, .9), K.fly ? 1.2 : 1, true); if (hit && hit.base !== undefined && bases[hit.base] && a.atk <= 0) { a.atk = 1.7; a.sq = 1; hitBase(bases[hit.base], K.dmg * 1.1); }
    if (!inShip) bound(a.pos);
    if (K.fly) a.pos.y = K.fly + Math.sin(a.t * 1.7) * .4;
    // touch the player
    const near = Math.hypot(P.pos.x - a.pos.x, P.pos.z - a.pos.z); if (near < K.r + (P.small ? .3 : .38) && !K.fly) { const s = (K.r + .38 - near) / (near || 1); P.pos.x += (P.pos.x - a.pos.x) * s * .5; P.pos.z += (P.pos.z - a.pos.z) * s * .5; }
    if (near < reach && a.atk <= 0 && !hidden && !base && a.born >= 1 && !K.fly) { a.atk = K.boss ? 2.1 : 1.6; a.sq = 1; a.lunge = 1; damage(K.dmg, false); }
    if (K.shoot && a.see && a.shot <= 0 && dist < 32) { a.shot = rnd(3, 4.8) / (S.diff === 2 ? 1.35 : 1); a.sq = 1; shootBall(a, K.shoot); }
    // stragglers that get stuck come back near the player
    a.lost = Math.hypot(a.pos.x - ox, a.pos.z - oz) < dt * .5 && dist > 14 && !a.see ? a.lost + dt : Math.max(0, a.lost - dt); if ((a.lost > 5 || dist > 85) && !inShip) { a.lost = 0; if ((S.phase === 2 || a.hid !== undefined) && dist > 85) { scene.remove(a.g); aliens.splice(n--, 1); continue; } const p = spotNear(P.pos, 18, 30); a.pos.x = p.x; a.pos.z = p.z; a.born = 0; }
    // body language
    a.yaw += Math.atan2(Math.sin(Math.atan2(goal.x - a.pos.x, goal.z - a.pos.z) - a.yaw), Math.cos(Math.atan2(goal.x - a.pos.x, goal.z - a.pos.z) - a.yaw)) * Math.min(1, dt * 7);
    const v = Math.hypot(a.vel.x, a.vel.z), w = a.t * (K.hop ? 9 : 4 + v * 1.6), mv = Math.min(1, v / 1.5); a.sq = Math.max(0, a.sq - dt * 4); a.lunge = Math.max(0, (a.lunge || 0) - dt * 3); a.flash = Math.max(0, a.flash - dt * 6);
    const hop = K.hop ? Math.max(0, Math.sin(w)) * .55 * mv : Math.abs(Math.sin(w)) * .1 * mv, br = Math.sin(a.t * 2.6) * .025, st = K.hop ? Math.sin(w) * .1 * mv : 0, sc = (K.scale || 1) * (a.born < 1 ? a.born * (1.6 - a.born * .6) : 1);
    a.g.position.set(a.pos.x, a.pos.y, a.pos.z); a.g.rotation.y = a.yaw; a.g.scale.setScalar(Math.max(.01, sc)); limbs(a, dt); a.body.position.y = (K.lift || 0) + hop; a.body.scale.set(1 - br - st + a.sq * .12, 1 + br + st - a.sq * .16, 1 - br - st + a.sq * .12); a.body.rotation.z = Math.sin(w) * .07 * mv; a.body.rotation.x = v * .025 + a.lunge * .35; if (K.roll) { if (v > 1.2) a.spin += v * dt / .56; else a.spin = lerp(a.spin, Math.round(a.spin / TAU) * TAU, 1 - Math.exp(-dt * 7)); a.body.rotation.x = a.spin; a.body.scale.setScalar(1); }
    a.feet.forEach((f, i) => { const q = w + i * Math.PI; f.position.z = K.hop ? 0 : Math.sin(q) * .24 * mv; f.position.y = (K.hop ? hop * .8 : Math.max(0, Math.cos(q)) * .16 * mv); }); a.arms.forEach((f, i) => { f.position.y = (K.b > 1 ? 1.5 : .95) + hop; f.rotation.x = Math.sin(w + i * Math.PI) * .6 * mv - a.lunge * 2 - (a.see ? .5 : 0); f.rotation.z = (i ? 1 : -1) * (.35 + Math.sin(a.t * 3) * .08); }); a.m.emissive.setScalar(a.flash * .8);
  }
}
function updBalls(dt) { for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i], p = b.m.position, d = b.v.clone().normalize(), st = b.v.length() * dt; b.life -= dt; const h = rayWorld(p, d, st + .1) < st + .1; b.v.y -= b.g * dt; p.addScaledVector(b.v, dt); if (Math.random() < .5) puff(p.x, p.y, p.z, 1, b.c, .4, .13, .35, 2, 0); const hitP = Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < (P.small ? .3 : .5) && p.y < eyeY() + .25; if (hitP) damage(b.dmg, b.goo); if (hitP || h || b.life <= 0) { puff(p.x, p.y, p.z, 12, b.c, 4, .17, .5); scene.remove(b.m); balls.splice(i, 1); } } }
function updWorld(dt) {
  flowT -= dt; if (flowT <= 0 && !inShip) { flowT = .4; const g = hidden ? lastKnown : P.pos; computeFlow(g.x, g.z, 0); }
  if (wave) { if (wave.rest > 0) { if (wave.rest <= 10 && Math.ceil(wave.rest) !== Math.ceil(wave.rest - dt)) SFX.click(); wave.rest -= dt; S.rest = Math.max(1, wave.rest); if (wave.rest <= 0) startWave(); } else { spawnT -= dt; const live = aliens.filter(a => a.hid === undefined).length, cap = inShip ? 9 : 5 + Math.floor(S.level / 5); if (wave.q.length && live < cap && spawnT <= 0) { spawnT = inShip ? 1.4 : 1.5; if (inShip) { if (P.pos.z < -24 || aliens.length < 2) { const s = [[-14, -36], [14, -36], [-14, -62], [14, -62], [0, -50]][Math.random() * 5 | 0]; spawn(wave.q.shift(), SX + s[0], s[1]); } } else { const p = spotNear(P.pos, 20, 42); spawn(wave.q.shift(), p.x, p.z); } } if (live && !hidden) quiet += dt; else if (!live) quiet = 0; if (quiet > 35 && !inShip) { quiet = 0; for (const a of aliens) if (a.hid === undefined) { const p = spotNear(P.pos, 14, 24); a.pos.x = p.x; a.pos.z = p.z; a.born = 0; a.lost = 0; beam(p.x, p.z); } } if (!wave.q.length && !live && !inShip) clearWave(); } }
  if (inShip) { const open = !aliens.length && !wave.q.length; if (open && dome.visible) { dome.position.y += dt * 1.4; if (dome.position.y > 3.4) { dome.visible = false; toast('The button is unlocked', 'Press it!'); SFX.clear(); } } }
  else if (S.phase === 2) { cityT -= dt; saucer.rotation.y += dt * .25; saucer.position.y = 6 + Math.sin(gt) * .25; const near = P.pos.distanceTo(saucer.position) < 45; if (cityT <= 0 && aliens.length < (near ? 11 : 7)) { cityT = near ? 1.6 : 3; const p = spotNear(P.pos, 22, 46); spawn(pickKind(30), p.x, p.z); } }
  updHome(dt); updHides(dt); if (gradeU.white.value > 0) gradeU.white.value = Math.max(0, gradeU.white.value - dt * 1.6);
  for (const i in bases) { const b = bases[i]; if (b.lv < 3) continue; b.zap -= dt; if (b.zap <= 0) { let t = null, d = 9; for (const a of aliens) { if (a.hide) continue; const q = Math.hypot(a.pos.x - b.x, a.pos.z - b.z); if (q < d) { d = q; t = a; } } if (t) { b.zap = 1.3; tracer(new V3(b.x + 2.7, 2.75, b.z - 2.7), center(t).clone(), [1, 2.4, 5], 3); SFX.zap(); const r = P.reveal; hurtAlien(t, 55, 0, _a); P.reveal = r; } else b.zap = .2; } }
  beatT -= dt; if (beatT <= 0 && aliens.some(a => !a.hide)) { beatT = S.hp < 35 ? .5 : .95; SFX.beat(); }
}
function updCam(dt) {
  const g = GUNS[P.w]; P.ak = clamp(P.ak + (P.aim && P.rel <= 0 ? 1 : -1) * dt * 6, 0, 1); const by = calm ? 0 : Math.sin(P.bob) * .035 * (P.mv ? 1 : 0) * lerp(1, .3, P.sk), sh = calm ? 0 : P.shake * .02;
  camera.position.set(P.pos.x, eyeY() + by, P.pos.z); camera.rotation.set(P.pitch + rnd(-sh, sh), P.yaw + rnd(-sh, sh), 0); const land = innerWidth > innerHeight, f = lerp(land ? 66 : 80, g ? g.zoom : 66, P.ak) + (calm ? 0 : Math.sin(P.sk * Math.PI) * 14); if (Math.abs(f - camera.fov) > .05) { camera.fov = f; camera.updateProjectionMatrix(); } pMat.uniforms.H.value = rt.height / (2 * Math.tan(f * .00873));
  wcam.fov = land ? 46 : 62; wcam.updateProjectionMatrix();
  const v = VM[P.w], sc = g && P.w === 'sniper' && P.ak > .6, sx = Math.sin(P.bob * .5) * .006 * (P.mv ? 1 : .2), sy = -Math.abs(Math.cos(P.bob * .5)) * .007 * (P.mv ? 1 : .2); v.visible = !sc && !(thrown && P.w === 'spear'); $('scope').hidden = !sc; $('x').style.visibility = sc || (g && P.ak > .7 && P.w !== 'sniper') ? 'hidden' : 'visible';
  P.sw = Math.min(1, (P.sw || 0) + dt * 5); const dn = (1 - P.sw) * .25;
  if (g) { const [x, y, z0] = g.pos, z = z0 - .1, r = P.rel > 0 ? Math.sin(clamp(1 - P.rel / g.rel, 0, 1) * Math.PI) : 0, a = P.ak, sight = P.w === 'ak' ? -.078 : P.w === 'mg' ? -.117 : -.085; v.position.set(lerp(x + .03, 0, a) + sx * (1 - a), lerp(y, sight, a) + sy * (1 - a) - dn - r * .1, z + P.kick * .035); v.rotation.set(P.kick * .035 * (1 - a * .6) - r * .5 - dn, lerp(.04, 0, a) + r * .25, r * .55); if (muzzle.visible) { muzzle.position.set(...v.userData.muzzle).applyEuler(v.rotation).add(v.position); } }
  else { const s = P.swing, q = s > 0 ? Math.sin((1 - s) * Math.PI) : 0, w = s > 0 ? Math.sin(Math.min(1, (1 - s) * 1.9) * Math.PI) : 0; if (P.w === 'spear') { v.position.set(.2 + sx, -.2 + sy - dn, -.42 - q * .5); v.rotation.set(-1.25 - q * .15, .12, 0); } else { v.position.set(.25 - w * .3 + sx, -.23 + w * .1 + sy - dn, -.55 - w * .14); v.rotation.set(-.35 - w * 1.35 + (s > .85 ? .3 : 0), .5 - w * .3, -.28 + w * 1.05); } }
  if (muzzle.visible && (muzzle.userData.t -= dt) <= 0) muzzle.visible = false; flash.intensity *= Math.exp(-dt * 28); flash.position.copy(camera.position).addScaledVector(fwd(_a), 1.2);
  wsun.position.copy(skyU.sunD.value).applyQuaternion(camera.quaternion.clone().invert()).multiplyScalar(5);
}
function sunAt(p) { const s = 76 / sun.shadow.mapSize.x * 4; sun.target.position.set(Math.round(p.x / s) * s, 0, Math.round(p.z / s) * s); sun.position.copy(sun.target.position).addScaledVector(skyU.sunD.value, 85); }

// ---------- HUD ----------
const rc = $('rad').getContext('2d'); let hudT = 0;
function drawWp() { $('wp').innerHTML = [S.melee, 'ak', 'sniper', 'mg'].map((k, i) => `<button data-w="${k}" class="${P.w === k ? 'on' : ''}" aria-label="${(GUNS[k] || MELEE[k]).name}">${icon(k)}<span>${GUNS[k] ? P.ammo[k] : ['axe', 'hammer', 'katana', 'spear'].includes(k) ? MELEE[k].name.split(' ').pop() : ''}</span></button>`).join(''); }
function hud(dt) {
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').style.opacity = 0; hitT -= dt; $('x').className = hitT > 0 ? 'hit' : ''; hudT -= dt; if (hudT > 0) return; hudT = .08;
  const bar = (id, v) => $(id).firstChild.style.transform = `scaleX(${clamp(v, 0, 1)})`; bar('hpB', S.hp / 100); bar('arB', S.armor / 100); bar('inB', P.inf); $('hpT').textContent = 'Health ' + Math.max(0, Math.ceil(S.hp)); $('arT').textContent = 'Armor ' + Math.round(S.armor); $('inf').hidden = !P.inf; $('scr').textContent = R(S.scrap) + (P.inBase ? `, base ${Math.ceil(P.inBase.hp / P.inBase.max * 100)}%` : '');
  $('med').textContent = 'Med ' + S.med; $('rel').textContent = P.rel > 0 ? 'Loading' : 'Reload'; $('rel').hidden = !GUNS[P.w]; $('aim').hidden = !GUNS[P.w] && P.w !== 'spear'; $('aim').textContent = P.w === 'spear' ? 'Throw' : 'Aim'; $('fire').textContent = GUNS[P.w] ? 'Fire' : 'Swing';
  const sh = S.phase === 2 && !inShip, sd = sh ? Math.hypot(P.pos.x - saucer.position.x, P.pos.z - saucer.position.z) : 0; $('lv').textContent = inShip ? 'The ship' : sh ? 'Find it' : 'Level ' + S.level; $('left').textContent = sh ? `Ship signal ${clamp(Math.round(100 - sd * .33), 1, 99)}%` : wave?.rest > 0 ? 'until the next round' : wave ? `${aliens.filter(a => a.hid === undefined).length + wave.q.length} aliens left` : '';
  $('boss').hidden = !bossRef; if (bossRef) { $('bossN').textContent = bossRef.K.name; $('boss').lastElementChild.firstChild.style.transform = `scaleX(${clamp(bossRef.hp / bossRef.max, 0, 1)})`; }
  $('now').hidden = !(wave?.rest > 0) || inShip; $('hid').textContent = `Hidden aliens ${S.found.length}/${HIDES.length}`;
  { const q = Math.ceil(wave?.rest || 0), on = q > 0 && !inShip; $('tm').hidden = !on; $('lv').hidden = on; if (on) { $('tm').textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; $('tm').classList.toggle('soon', q <= 10); } }
  findAct(); $('act').hidden = !act; if (act && $('act').textContent !== act[0]) $('act').textContent = act[0]; $('act2').hidden = !act?.[2]; if (act?.[2]) $('act2').textContent = act[2];
  const w = $('wp').children; if (w.length) ['ak', 'sniper', 'mg'].forEach((k, i) => { const s = w[i + 1].lastElementChild; if (s.textContent != P.ammo[k]) s.textContent = P.ammo[k]; });
  rc.clearRect(0, 0, 192, 192); rc.fillStyle = '#0009'; rc.beginPath(); rc.arc(96, 96, 94, 0, 7); rc.fill(); rc.strokeStyle = '#fff5'; rc.lineWidth = 3; rc.stroke(); rc.beginPath(); rc.arc(96, 96, 46, 0, 7); rc.lineWidth = 1; rc.stroke();
  const c = Math.cos(P.yaw), s = Math.sin(P.yaw), dot = (x, z, col, r, pin) => { let dx = x - P.pos.x, dz = z - P.pos.z, a = (dx * c - dz * s) * 2, b = (dx * s + dz * c) * 2; const l = Math.hypot(a, b); if (l > 84) { if (!pin) return; a *= 84 / l; b *= 84 / l; } rc.fillStyle = col; rc.beginPath(); rc.arc(96 + a, 96 + b, r, 0, 7); rc.fill(); };
  if (!inShip) pads.forEach(([x, z], i) => dot(x, z, bases[i] ? '#fff' : '#a6f04b88', 7)); for (const l of loot) dot(l.g.position.x, l.g.position.z, l.kind === 'green' ? '#7dff4a' : l.kind === 'scrap' ? '#ffc52e' : '#5fb4ff', 4); if (!inShip) dot(FX, FZ, '#4fd43a', 11, 1); for (const a of aliens) if (!a.hide) dot(a.pos.x, a.pos.z, '#ff5a48', a.K.boss ? 9 : 6, a.hid === undefined); if (own('radar') && !inShip) HIDES.forEach(([x, z], i) => { if (!S.found.includes(i)) dot(x, z, '#ffd23c', 6); }); if (sh) dot(saucer.position.x, saucer.position.z, '#a6f04b', 10, sd < 90); if (inShip) dot(SX, -62, '#ff2010', 10, 1); rc.fillStyle = '#fff'; rc.beginPath(); rc.moveTo(96, 84); rc.lineTo(104, 104); rc.lineTo(88, 104); rc.fill();
}

// ---------- story scenes, played with the real city and aliens ----------
let cut = null, cast = [];
const actor = (k, x, z, face, fn) => { const a = spawn(k, x, z, true); aliens.splice(aliens.indexOf(a), 1); if (bossRef === a) bossRef = null; a.yaw = face; a.fn = fn; a.pos.y = a.K.fly || 0; cast.push(a); return a; };
function playCast(dt) { for (const a of cast) { a.t += dt; a.fn?.(a, dt); const w = a.t * 7, m = a.fn ? 1 : 0; a.g.position.set(a.pos.x, a.pos.y + (a.K.fly ? Math.sin(a.t * 2) * .2 : 0), a.pos.z); a.g.rotation.y = a.yaw; a.body.position.y = (a.K.lift || 0) + (a.sink || Math.abs(Math.sin(a.t * 3.5)) * .12); limbs(a, dt); if (a.K.roll && a.fn) a.body.rotation.x += dt * 2; a.body.scale.y = 1 + Math.sin(a.t * 7) * .04; a.feet.forEach((f, i) => f.position.z = Math.sin(w + i * Math.PI) * .22 * m); a.arms.forEach((f, i) => { f.position.y = (a.K.b > 1 ? 1.5 : .95) + a.body.position.y; f.rotation.z = (i ? 1 : -1) * (m ? .4 : 1.6 + Math.sin(a.t * 8 + i) * .5); }); } }
const clearCast = () => { for (const a of cast) { scene.remove(a.g); a.m.dispose(); } cast = []; }, walk = (vx, vz) => (a, dt) => { a.pos.x += vx * dt; a.pos.z += vz * dt; };
const beam = (x, z) => tracer(new V3(x, 26, z), new V3(x, 0, z), [.6, 2.4, .35], 24);
function peekAt(i) { const [x, z] = HIDES[i]; for (let k = 0; k < 40; k++) { const t = k * .4, a = x + Math.cos(t) * 6, b = z + Math.sin(t) * 6; if (!blocked[cell(a, b)] && los(new V3(a, 1.5, b), new V3(x, .8, z))) return [a, b]; } return [x + 4, z + 4]; }
const SCENES = {
  intro: () => { const [px, pz] = peekAt(3), [hx, hz] = HIDES[3]; return [
    { t: 5, c: 'You saved the last city. The aliens went home and told their cousins.', a: [20, 26, 70], b: [20, 11, 38], la: [14, 10, 0], lb: [10, 8, -20] },
    { t: 5, c: 'Now the cousins are here, in a bigger ship, over another city.', a: [20, 1.8, 36], b: [20, 2.6, 30], la: [20, 22, -30], lb: [20, 24, 6], on() { saucer.visible = true; SFX.wave(); }, up(dt, k) { saucer.position.set(20, 24, -95 + k * 115); saucer.rotation.y += dt; } },
    { t: 5.5, c: 'These ones roll, fly, split in two and hide in shells. Beat 40 rounds of them.', a: [20, 1.5, 15], b: [20, 1.2, 9], la: [20, 1.6, 0], lb: [20, 1.4, 0], on() { saucer.visible = false; [['boxy', 17.6, 1], ['roll', 19.2, 3], ['shroom', 21, 1.6], ['snail', 23, -1], ['flap', 19.6, -2], ['split', 16.4, -2]].forEach(([k, x, z]) => { actor(k, x, z, 0); beam(x, z); puff(x, .5, z, 14, [.5, 2, .3], 4, .22, .7); }); SFX.zap(); } },
    { t: 5, c: 'Tap Get small and they cannot see you. You can still hit them.', a: [20.6, .32, 8], b: [20, .3, 3], la: [20.4, .9, 0], lb: [20.2, .8, -9], on() { SFX.small(); actor('boxy', 18.4, -1, .3, walk(.2, 1)); actor('snail', 22.6, -4, -.2, walk(-.1, 1)); actor('roll', 21.4, 1, 1.2, walk(.7, .3)); actor('shroom', 17.6, -5, .8, walk(.6, .5)); } },
    { t: 5, c: 'Some hide around the city. Find them for big money.', a: [px, 1.5, pz], b: [lerp(px, hx, .35), 1.2, lerp(pz, hz, .35)], la: [hx, .8, hz], lb: [hx, .8, hz], on() { const a = actor(HIDES[3][2], hx, hz, Math.atan2(px - hx, pz - hz)), m = new T.Mesh(bushG, bushM); m.scale.setScalar(a.K.r * 1.5); a.g.add(m); a.sink = -.5; SFX.squeak(); }, up(dt, k) { cast[0].sink = -.55 + .4 * Math.sin(k * 9); } },
    { t: 4.5, c: 'Every piece of gold is R500. Pick it all up.', a: [2.6, 1.1, 13.6], b: [1.2, .9, 12.4], la: [0, .8, 11], lb: [0, .8, 11], on() { cut.props = [[0, 11], [-1, 10.3], [1.1, 10.2]].map(([x, z]) => { const g = makeLoot('scrap'); g.position.set(x, 0, z); return g; }); SFX.pick(); }, up(dt) { cut.props.forEach((g, i) => g.userData.m.rotation.y += dt * 2); } },
    { t: 6, c: 'Follow the FOREST sign. Step on the green pad there to get your log lodge.', a: [20, 1.8, 168], b: [20, 2.2, 192], la: [20, 2, 205], lb: [20, 1.4, 205] },
    { t: 5, c: 'After round 40, find the ship and press the big red button. Good luck!', a: [2, 1.65, 12], b: [0, 1.65, 9], la: [14, 3, 2], lb: [14, 4, 4] }]; },
  boss: b => [{ t: 4.5, c: 'Captain Tangle! Eight arms, lots of goo, and little helpers. Keep moving.', a: [b.pos.x + 7, 1.2, b.pos.z + 7], b: [b.pos.x + 4.4, 1.7, b.pos.z + 4.8], la: [b.pos.x, 2.6, b.pos.z], lb: [b.pos.x, 3.3, b.pos.z], on() { b.g.visible = false; const k = actor('boss', b.pos.x, b.pos.z, .78); k.sink = 0; SFX.wave(); }, off() { b.g.visible = true; } }],
  home: () => [
    { t: 4, c: 'Your own log lodge, five stories high. It grows after every round.', a: [31, 2, 181], b: [26, 3, 180], la: [20, 5, 200], lb: [20, 10, 200], on() { homeGrow = 0; }, up(dt) { growHome(dt * .4); } },
    { t: 5.5, c: 'Aliens cannot come in. Step on green pads to buy things, and take the lift to bowling, bunk beds, a music room and the pool.', a: [20, 2.4, 197.4], b: [20, 2, 199.5], la: [13, 1.4, 208], lb: [28, 1.4, 208], on() { growHome(1); } }],
  hunt: () => { const { x, z } = saucer.position; return [{ t: 5.5, c: 'The ship is hiding in a corner of the city. Follow the ship signal to find it.', a: [x - Math.sign(x) * 26, 9, z - Math.sign(z) * 26], b: [x - Math.sign(x) * 17, 3, z - Math.sign(z) * 20], la: [x, 6, z], lb: [x, 6, z], up(dt) { saucer.rotation.y += dt * .4; } }]; },
  ship: () => [
    { t: 4, c: 'You are inside the ship. Fight your way through.', a: [SX, 3, -3], b: [SX, 2.4, -30], la: [SX, 1.5, -40], lb: [SX, 1.4, -62] },
    { t: 4.5, c: 'Beat every alien to open the glass. Then press the big red button.', a: [SX + 3.4, 2.4, -56.5], b: [SX + 1.8, 2, -59], la: [SX, 1.1, -62], lb: [SX, 1.1, -62] }]
};
function scene1(id, arg, then, again) { // plays once per game, unless asked for
  if (S.seen[id] && !again) return; S.seen[id] = 1; const from = mode, theme0 = theme; inp.fire = false; inp.mx = inp.my = 0; inp.keys = {}; for (const k in ptr) delete ptr[k]; $('stick').style.cssText = ''; $('stick').firstChild.style.transform = '';
  mode = 'cut'; if (document.pointerLockElement) document.exitPointerLock(); cut = { shots: SCENES[id](arg), i: -1, t: 0, look: new V3(), then, theme0, props: null, sau: saucer.visible, sp: saucer.position.clone() }; $('scope').hidden = true; camera.fov = innerWidth > innerHeight ? 55 : 72; camera.updateProjectionMatrix(); pMat.uniforms.H.value = rt.height; show('cut'); nextShot();
}
function shotOff() { const s = cut.shots[cut.i]; s?.off?.(); clearCast(); if (cut.props) { cut.props.forEach(g => scene.remove(g)); cut.props = null; } }
function nextShot() { shotOff(); cut.i++; cut.t = 0; const s = cut.shots[cut.i]; if (!s) return endCut(); $('cap').textContent = s.c; s.on?.(); }
function endCut() { shotOff(); saucer.visible = cut.sau; saucer.position.copy(cut.sp); homeGrow = 1; home.scale.y = 1; const t = cut.then; cut.i = 99; mode = 'play'; last = performance.now(); if (t) t(); else { show(null); store(); } }
const _la = new V3(), _lb = new V3();
function updCut(dt) {
  const s = cut.shots[cut.i]; cut.t += dt; const k = clamp(cut.t / s.t, 0, 1), e = calm ? .8 : k * k * (3 - 2 * k); s.up?.(dt, k); playCast(dt); camera.position.set(lerp(s.a[0], s.b[0], e), lerp(s.a[1], s.b[1], e), lerp(s.a[2], s.b[2], e)); cut.look.copy(_la.set(...s.la)).lerp(_lb.set(...s.lb), e); camera.up.set(0, 1, 0); camera.lookAt(cut.look);
  gradeU.white.value = calm ? 0 : Math.max(0, .25 - cut.t) * 1.2; if (cut.t >= s.t) nextShot();
}

// ---------- the end ----------
function updEnd(dt) {
  const e = ending; e.t += dt; if (e.t < 1.6) { gradeU.white.value = clamp(e.t - .5, 0, 1); P.shake = .6; updCam(dt); return; }
  if (!e.out) { e.out = 1; show('cut'); $('cap').textContent = 'You did it. The ship lets go of the city.'; clearField(); leaveShip(); setTheme('clear'); P.pos.set(0, 0, 12); P.yaw = 0; P.pitch = .3; P.small = false; P.sk = 0; saucer.visible = true; saucer.position.set(0, 16, -40); for (const n in VM) VM[n].visible = false; }
  gradeU.white.value = Math.max(0, gradeU.white.value - dt * .7); const t = e.t - 1.6; saucer.position.y = 16 + t * t * 2.2; saucer.rotation.y += dt * 2; P.pitch = Math.min(1.1, .3 + t * .13); camera.position.set(0, 1.65, 12); camera.rotation.set(P.pitch, 0, 0); if (camera.fov !== 72) { camera.fov = 72; camera.updateProjectionMatrix(); }
  if (t > 3.6 && !e.bang) { e.bang = 1; $('cap').textContent = 'The aliens are gone. The city is safe.'; SFX.boom(); saucer.visible = false; for (let i = 0; i < 9; i++) puff(rnd(-9, 9), saucer.position.y + rnd(-4, 4), -40 + rnd(-6, 6), 60, [[4, 1.6, .3], [.6, 3, .8], [1, 1.6, 4], [4, .8, 1.6]][i % 4], 26, .9, 2.4, 5); } if (t > 6.2) { win(); }
}

// ---------- loop ----------
let last = 0, slow = 0, frames = 0, acc = 0;
function tick(now) {
  requestAnimationFrame(tick); const raw = Math.min(.25, (now - last) / 1000 || .016), dt = Math.min(.05, raw); last = now; if (document.hidden) return; frame(dt);
  if (set.qual < 0 && mode === 'play') { acc += raw; if (++frames >= 45) { const f = frames / acc; frames = acc = 0; if (f < 32) { if (++slow >= 2 && quality > 0) { slow = 0; setQuality(quality - 1); } } else slow = 0; } }
}
function frame(dt) {
  if (mode !== 'pause') { gt += dt; skyU.t.value = gt; }
  if (mode === 'play') { S.time += dt; updPlayer(dt); if (mode === 'play') { updAliens(dt); updBalls(dt); updThrown(dt); updWorld(dt); } updCam(dt); stepP(dt); hud(dt); }
  else if (mode === 'cut') { updCut(dt); stepP(dt); }
  else if (mode === 'end') { updEnd(dt); stepP(dt); }
  else if (mode === 'dead') { camera.position.y = Math.max(.25, camera.position.y - dt * 2.2); camera.rotation.z = Math.min(.5, camera.rotation.z + dt); updBalls(dt); stepP(dt); }
  else if (mode === 'menu') { const a = calm ? .5 : gt * .02 + .5; camera.position.set(20 + Math.sin(a) * 1.2, 2.1, 15); camera.rotation.set(.13, .06 + Math.sin(gt * .1) * .1, 0); }
  else if (mode === 'won') stepP(dt);
  for (const t of tracers) if (t.visible && (t.userData.t -= dt) <= 0) t.visible = false; P.vis = mode === 'play' || mode === 'pause' || (mode === 'end' && !ending.out);
  sunAt(mode === 'cut' ? cut.look : mode === 'menu' || ending?.out ? camera.position : P.pos); gradeU.t.value = gt % 10; gradeU.hurt.value = Math.max(P.hurt, S.hp < 30 && mode === 'play' ? .35 : 0) * (mode === 'play' || mode === 'dead' ? 1 : 0); gradeU.goo.value = mode === 'play' && P.inf ? .4 + P.inf * .6 : 0; present(P.vis);
}

// ---------- controls ----------
let touch = matchMedia('(pointer:coarse)').matches; const ptr = {};
const setTouch = v => { touch = v; $('hud').classList.toggle('mouse', !v); $('keys').hidden = v; }; setTouch(touch);
const lookBy = (dx, dy) => { const k = .0052 * set.sens * camera.fov / 72; P.yaw -= dx * k; P.pitch = clamp(P.pitch - dy * k, -1.45, 1.45); };
canvas.addEventListener('pointerdown', e => {
  if (mode !== 'play') return; e.preventDefault(); if (e.pointerType === 'mouse') { setTouch(false); if (document.pointerLockElement !== canvas) { try { const r = canvas.requestPointerLock(); r?.catch?.(() => { }); } catch (x) { } } if (e.button === 2) { if (P.w === 'spear') throwSpear(); P.aim = !!GUNS[P.w]; } else inp.fire = true; ptr[e.pointerId] = { k: 'mouse', x: e.clientX, y: e.clientY }; return; }
  setTouch(true); const st = e.clientX < innerWidth * .45 && e.clientY > innerHeight * .35 && !Object.values(ptr).some(p => p.k === 'move'); ptr[e.pointerId] = { k: st ? 'move' : 'look', x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY }; if (st) { const s = $('stick').style; s.left = clamp(e.clientX - 58, 4, innerWidth) + 'px'; s.bottom = 'auto'; s.top = clamp(e.clientY - 58, 0, innerHeight - 120) + 'px'; }
});
addEventListener('pointermove', e => {
  if (mode !== 'play') return; if (document.pointerLockElement === canvas) { lookBy(e.movementX * .42, e.movementY * .42); return; } const p = ptr[e.pointerId]; if (!p) return;
  if (p.k === 'move') { let x = e.clientX - p.ox, y = e.clientY - p.oy; const l = Math.hypot(x, y), m = 46; if (l > m) { x *= m / l; y *= m / l; } inp.mx = x / m; inp.my = -y / m; $('stick').firstChild.style.transform = `translate(${x}px,${y}px)`; } else { lookBy(e.clientX - p.x, e.clientY - p.y); p.x = e.clientX; p.y = e.clientY; }
});
const up = e => { const p = ptr[e.pointerId]; if (e.pointerType === 'mouse') { if (e.button === 2) P.aim = false; else inp.fire = false; } if (!p) return; delete ptr[e.pointerId]; if (p.k === 'move') { inp.mx = inp.my = 0; const s = $('stick'); s.firstChild.style.transform = ''; s.style.cssText = ''; } if (p.k === 'fire') inp.fire = false; };
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['touchmove', 'gesturestart', 'dblclick']) document.addEventListener(n, e => { if (mode === 'play') e.preventDefault(); }, { passive: false });
const press = (id, f) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (mode === 'play') f(e); });
press('fire', e => { ptr[e.pointerId] = { k: 'fire', x: e.clientX, y: e.clientY }; $('fire').releasePointerCapture?.(e.pointerId); inp.fire = true; }); press('small', shrink); press('rel', reload); press('med', useMed); press('aim', e => { if (P.w === 'spear') throwSpear(); else P.aim = !P.aim; ptr[e.pointerId] = { k: 'look', x: e.clientX, y: e.clientY }; }); press('act', () => act?.[1]?.()); press('act2', () => act?.[2] && act[3]()); press('wp', e => { const b = e.target.closest('button'); if (b) equip(b.dataset.w); }); press('pause', () => pause()); press('now', () => { if (wave?.rest > 0) wave.rest = .01; });
function pause() { if (mode !== 'play') return; mode = 'pause'; inp.fire = false; inp.mx = inp.my = 0; inp.keys = {}; for (const k in ptr) delete ptr[k]; $('stick').style.cssText = ''; $('stick').firstChild.style.transform = ''; if (document.pointerLockElement) document.exitPointerLock(); store(); show('stop'); }
addEventListener('keydown', e => { if (mode === 'cut' && ['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); endCut(); return; } if (mode !== 'play' || e.repeat) return; setTouch(false); inp.keys[e.code] = 1; const f = { KeyC: shrink, ShiftLeft: shrink, KeyR: reload, KeyG: throwSpear, KeyH: useMed, KeyE: () => act?.[1]?.(), KeyQ: () => act?.[2] && act[3](), KeyP: pause, KeyN: () => { if (wave?.rest > 0) wave.rest = .01; }, Digit1: () => equip(S.melee), Digit2: () => equip('ak'), Digit3: () => equip('sniper'), Digit4: () => equip('mg'), Space: () => inp.fire = true }[e.code]; if (f) { e.preventDefault(); f(); } });
addEventListener('keyup', e => { delete inp.keys[e.code]; if (e.code === 'Space') inp.fire = false; });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && !touch && mode === 'play') pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// ---------- menus ----------
const mark = () => { document.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('on', b.dataset.g === pickW)); document.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', +b.dataset.d === S.diff)); document.querySelectorAll('[data-q]').forEach(b => b.classList.toggle('on', +b.dataset.q === set.qual)); $('snd').textContent = set.snd ? 'Sound on' : 'Sound off'; $('sens').value = set.sens; };
let pickW = S.gun; $('guns').innerHTML = ['axe', 'ak', 'sniper', 'mg'].map(k => `<button data-g="${k}">${icon(k)}${(GUNS[k] || MELEE[k]).name}</button>`).join('');
$('menu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g) pickW = b.dataset.g; if (b.dataset.d) S.diff = +b.dataset.d; mark(); });
const started = () => S.level > 1 || S.phase > 1;
function menu() { mode = 'menu'; clearField(); leaveShip(); ending = null; gradeU.white.value = 0; saucer.visible = false; camera.fov = 72; camera.updateProjectionMatrix(); setTheme(S.phase === 2 ? 'hunt' : 'dusk'); show('menu'); $('play').disabled = false; $('play').textContent = S.phase === 2 ? 'Keep hunting for the ship' : started() ? `Continue at level ${S.level}` : 'Start fighting'; $('fresh').hidden = !started(); mark(); }
function launch() { audio(); snd.on = set.snd; if (snd.out) snd.out.gain.value = set.snd ? .5 : 0; begin(); greenRing(); if (pickW === 'axe') equip(S.melee); else equip(pickW); }
$('play').onclick = launch; $('story').onclick = () => { audio(); snd.on = set.snd; if (snd.out) snd.out.gain.value = set.snd ? .5 : 0; scene1('intro', null, menu, true); }; $('skip').onclick = () => { if (mode === 'cut') endCut(); else if (mode === 'end') win(); };
$('fresh').onclick = () => { const d = S.diff; S = fresh(); S.diff = d; store(); launch(); }; $('again').onclick = begin; $('restart').onclick = () => { pickW = S.gun; menu(); }; $('resume').onclick = () => { show(null); mode = 'play'; }; $('quit').onclick = menu;
$('sens').oninput = e => { set.sens = +e.target.value; store(); }; $('snd').onclick = () => { set.snd = snd.on = !set.snd; if (snd.out) snd.out.gain.value = set.snd ? .5 : 0; mark(); store(); }; $('qual').onclick = e => { const b = e.target.closest('button'); if (b) { set.qual = +b.dataset.q; setQuality(set.qual < 0 ? 2 : set.qual); mark(); store(); } };
window.claude?.hot?.snapshot?.(() => ({ S, set }));

setTheme('dusk'); setQuality(set.qual < 0 ? 2 : set.qual); menu(); requestAnimationFrame(tick);
