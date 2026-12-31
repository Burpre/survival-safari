// Forest extras: the modern home base, the things its green pads buy, light shafts, aliens in hiding.
const FH = 4.3, HM = { W: 22, D: 18, H: 4, F: 5 }, inHome = (x, z, m = 0) => Math.abs(x - FX) < HM.W / 2 + m && Math.abs(z - FZ) < HM.D / 2 + m;
const cleanM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .45 }), glassM = new T.MeshStandardMaterial({ color: 0xbfe6ee, transparent: true, opacity: .22, roughness: .04, metalness: .5, depthWrite: false }), floorM = new T.MeshStandardMaterial({ map: (() => { const t = tex(paint((x, y) => { const b = y >> 6, v = nAt((x >> 2) + b * 91, y * 5) * .6 + nAt(x + b * 57, y) * .4, e = y % 64 < 2 ? .55 : 1; return [(176 + v * 60) * e, (132 + v * 54) * e, (84 + v * 44) * e]; }), 1); t.repeat.set(6, 5); return t; })(), roughness: .32 });
const lawn = add(new T.CircleGeometry(23, 56).rotateX(-Math.PI / 2), (() => { const m = M.dirt.clone(); m.map = tex(paint((x, y) => { const n = nAt(x * 6, y * 6), b = nAt(x, y); return [62 + n * 40 + b * 10, 118 + n * 58 + b * 20, 34 + n * 24]; }), 1, 3); return m; })(), 0); lawn.position.set(FX, .1, FZ);

const label = (a, b, ok) => { const c = document.createElement('canvas'); c.width = 512; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#17210aee'; g.beginPath(); g.roundRect(4, 4, 504, 192, 26); g.fill(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '700 50px Saira,sans-serif'; g.fillText(a, 256, 78, 480); g.fillStyle = '#a6f04b'; g.font = '700 72px Saira,sans-serif'; g.fillText(b, 256, 160, 480); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, fog: false })); s.scale.set(1.9, .74, 1); return s; };
const padG = new T.CylinderGeometry(1.05, 1.15, .1, 40), padMat = new T.MeshStandardMaterial({ color: 0x4fae1c, emissive: 0x6fe02a, emissiveIntensity: .9, roughness: .4 });
const greenPad = (x, z, a, b) => { const g = new T.Group(); add(padG, padMat, 0, 1, g).position.y = .16; const r = add(new T.CylinderGeometry(1, 1, 1.5, 40, 1, true), new T.MeshBasicMaterial({ color: new T.Color(.35, 1.3, .15), transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), 0, 0, g); r.position.y = .9; const l = label(a, b); l.position.y = 2.1; g.add(l); g.position.set(x, 0, z); return g; };
const startPad = greenPad(FX, FZ, 'Your base', 'Step here'); startPad.scale.setScalar(1.25); scene.add(startPad);

const R = n => 'R' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
// what the pads buy: [id, name, price, x, z (relative), what it does, model]
const W_ = '#f3f4f2', G_ = '#33383d', GO = '#e9b93a', AQ = [.4, 2, 2.6], LM = [.9, 2.8, .5];
const ITEMS = [
  ['heal', 'Healing bed', 1000, -9.4, -5, 'Heals you fast and cures infection', { c: [part(box(1.6, .5, 3), W_, [0, .4, 0]), part(box(1.4, .2, 2.7), '#8fd0c6', [0, .72, 0]), part(box(1.1, .16, .6), W_, [0, .88, -1])], g: [part(box(.06, .08, 2.9), LM, [.82, .4, 0])] }],
  ['medm', 'Med kit maker', 2000, -9.4, 0, 'Makes 2 free med kits after every level', { c: [part(box(1.3, 2, 1.6), W_, [0, 1, 0]), part(box(.5, .3, .8), G_, [.5, .6, 0])], g: [part(box(.05, .5, .16), [.4, 2.6, .7], [.67, 1.5, 0]), part(box(.05, .16, .5), [.4, 2.6, .7], [.67, 1.5, 0])] }],
  ['armor', 'Armor stand', 3000, -9.4, 5, 'Refills your armor while you are home', { c: [part(cyl(.5, .6, .15, 24), G_, [0, .2, 0]), part(cyl(.05, .05, 1.1), G_, [0, .75, 0]), part(box(.35, .75, .8), '#5b7488', [0, 1.45, 0]), part(sph(.27), '#5b7488', [0, 2.12, 0]), part(box(.36, .2, .4), '#46596a', [0, 1.95, .5]), part(box(.36, .2, .4), '#46596a', [0, 1.95, -.5])], g: [part(box(.1, .06, .3), AQ, [.24, 2.12, 0])] }],
  ['bench', 'Weapon bench', 4000, 9.4, -5, 'All your weapons hit 25% harder', { c: [part(box(1.2, .12, 3), '#b98a54', [0, 1, 0]), part(box(1, .9, .15), G_, [0, .5, 1.3]), part(box(1, .9, .15), G_, [0, .5, -1.3]), part(box(.1, 1.3, 3), W_, [.55, 1.8, 0]), part(box(.5, .3, .5), '#c0392b', [0, 1.2, .8]), part(box(.12, .12, 1), G_, [.42, 2, -.3]), part(box(.12, .12, 1.3), G_, [.42, 1.6, .2])], g: [part(box(.06, .05, 2.6), [2.6, 2.4, 2], [.45, 2.4, 0])] }],
  ['mags', 'Bigger magazines', 5000, 9.4, 0, 'Half as many reloads', { c: [part(box(1.1, .7, 1.4), '#56663f', [0, .5, .5]), part(box(1.1, .7, 1.2), '#4a5836', [0, .5, -.9]), part(box(1, .6, 1.2), '#61724a', [0, 1.15, 0])], g: [part(box(.04, .1, .8), LM, [-.53, 1.15, 0])] }],
  ['shoes', 'Running machine', 6000, 9.4, 5, 'You run faster everywhere', { c: [part(box(1, .25, 2.4), G_, [0, .28, 0]), part(box(.8, .04, 2.1), '#15171a', [0, .43, 0]), part(box(.08, 1.3, .08), W_, [.4, .95, 1.1]), part(box(.08, 1.3, .08), W_, [-.4, .95, 1.1]), part(box(1, .4, .1), G_, [0, 1.6, 1.1])], g: [part(box(.7, .25, .04), AQ, [0, 1.62, 1.03])] }],
  ['radar', 'Alien finder', 7500, -5.4, 7.6, 'Hidden aliens show on your radar', { c: [part(box(2.2, 1, .8), W_, [0, .6, 0]), part(new T.SphereGeometry(.7, 24, 10, 0, TAU, 0, 1), G_, [0, 2.1, 0], [2.4, 0, 0]), part(cyl(.06, .1, .9), G_, [0, 1.5, 0])], g: [part(box(1.8, .5, .04), LM, [0, .7, -.42])] }],
  ['zap', 'Force field', 10000, -1.8, 7.6, 'Zaps aliens that come near your base', { c: [part(cyl(.7, .8, .4, 24), G_, [0, .3, 0]), ...[0, 1, 2].map(i => part(new T.TorusGeometry(.6 - i * .1, .07, 8, 28).rotateX(Math.PI / 2), '#c77b3a', [0, .9 + i * .45, 0]))], g: [part(sph(.36), AQ, [0, 2.4, 0]), part(cyl(.1, .1, 1.7), AQ, [0, 1.3, 0])] }],
  ['drone', 'Helper drone', 12500, 1.8, 7.6, 'It follows you and zaps aliens', { c: [part(cyl(.6, .7, .6, 24), W_, [0, .4, 0]), part(cyl(.45, .45, .1, 24), G_, [0, .74, 0])], g: [part(new T.TorusGeometry(.5, .04, 8, 28).rotateX(Math.PI / 2), AQ, [0, .8, 0])] }],
  ['tele', 'Teleporter', 15000, 5.4, 7.6, 'Jump between your base and the plaza', { c: [part(cyl(1, 1.1, .2, 32), G_, [0, .2, 0]), part(new T.TorusGeometry(1.25, .13, 10, 36), W_, [0, 1.5, .3])], g: [part(new T.TorusGeometry(1.1, .05, 8, 36), AQ, [0, 1.5, .3])] }],
  ['gold', 'Golden Gloober', 25000, 0, .4, 'All alien money is doubled', { c: [part(cyl(1.1, 1.3, .6, 32), W_, [0, .4, 0])], g: [] }]
].map(([id, name, cost, x, z, info, m]) => ({ id, name, cost, x, z, info, m, px: Math.abs(x) > 9 ? x - Math.sign(x) * 2.5 : x, pz: z > 7 ? z - 2.7 : z < 1 && x === 0 ? z - 3 : z }));

const home = new T.Group(); home.position.set(FX, 0, FZ); scene.add(home); let homeCols = [], homeCells = [], shell = null;
const LX = 4.2, LZ = -6.4; // the lift
const furn = { // what is on each floor above the ground: [boxes], [colliders x z w d h]
  lounge: [[part(box(4.6, .5, 1.3), '#3f6f7a', [-4, .4, 5]), part(box(4.6, .8, .35), '#3f6f7a', [-4, .8, 5.6]), part(box(1.3, .5, 3), '#3f6f7a', [-6.4, .4, 3]), part(box(1.8, .12, 1), '#a9743f', [-3.4, .5, 2.6]), part(cyl(2.6, 2.6, .03, 36), '#e8d9b8', [-3.6, .06, 3]), part(box(3.4, 1.9, .1), '#101317', [5, 1.7, 8.6]), part(box(3.6, .5, .6), '#d9d4c8', [5, .35, 8.4])], [[-4, 5.2, 4.6, 1.8, 1.2], [-6.4, 3, 1.3, 3, .7], [5, 8.4, 3.6, .6, .6]], [part(box(3.1, 1.6, .04), [.3, .9, 1.4], [5, 1.7, 8.53])]],
  games: [[0, 1, 2, 3].flatMap(i => [part(box(.9, 1.9, .8), ['#c0392b', '#2c6fbb', '#e0a52e', '#4b9b48'][i], [-7 + i * 1.5, 1, 8]), part(box(.9, .1, .5), '#15171a', [-7 + i * 1.5, 1, 7.4])]).concat([part(box(3.2, .2, 1.8), '#1f7a4c', [4, .95, 3.6]), part(box(3.4, .3, .15), '#6b4226', [4, .95, 4.55]), part(box(3.4, .3, .15), '#6b4226', [4, .95, 2.65]), part(box(.25, .9, .25), '#6b4226', [2.7, .45, 3.6]), part(box(.25, .9, .25), '#6b4226', [5.3, .45, 3.6])]), [[-4.75, 8, 6, 1, 1.9], [4, 3.6, 3.4, 2, 1.1]], [0, 1, 2, 3].map(i => part(box(.7, .5, .03), [[2, .7, .5], [.4, 1.2, 2.4], [2, 1.6, .4], [.5, 2, .6]][i], [-7 + i * 1.5, 1.5, 7.58]))],
  bedroom: [[-6, 0, 6].flatMap(x => [part(box(2.2, .5, 3.2), W_, [x, .4, 7]), part(box(2.1, .16, 2.2), ['#b8475a', '#3f7fb0', '#5a9a52'][x / 6 + 1], [x, .72, 6.5]), part(box(1.5, .2, .6), '#ffffff', [x, .78, 8.1]), part(box(2.4, 1.3, .15), '#a9743f', [x, .7, 8.7])]), [[-6, 7, 2.2, 3.2, .9], [0, 7, 2.2, 3.2, .9], [6, 7, 2.2, 3.2, .9]], [-6, 0, 6].map(x => part(sph(.14), [2.8, 2.2, 1.3], [x + 1.5, 1.2, 8.3]))],
  trophy: [[-6, -2, 2, 6].flatMap((x, i) => [part(box(1.1, 1, 1.1), W_, [x, .5, 6.5]), part(cyl(.3, .12, .5, 20), GO, [x, 1.45, 6.5]), part(cyl(.2, .24, .16, 20), GO, [x, 1.08, 6.5]), part(sph(.17), GO, [x, 1.78, 6.5])]), [-6, -2, 2, 6].map(x => [x, 6.5, 1.1, 1.1, 1.8]), [part(box(14, .06, .06), [2.8, 2.2, 1.2], [0, 3.2, 8.6])]],
  lookout: [[part(cyl(.05, .3, 1.3, 10), G_, [-5, .7, -6]), part(cyl(.13, .17, 1.2, 16), W_, [-5, 1.5, -6], [1.35, 0, 0]), part(box(5, .7, 4), '#a9743f', [-3, .4, 5]), part(box(4.4, .06, 3.4), '#2e8fb8', [-3, .75, 5]), ...[3.5, 6].flatMap(x => [part(box(.8, .15, 2.2), W_, [x, .4, 4.6]), part(box(.8, .15, 1), W_, [x, .7, 6], [-.7, 0, 0])])], [[-5, -6, .6, .6, 1.4], [-3, 5, 5, 4, .85]], [part(box(4.6, .05, .05), AQ, [-3, .8, 3.05])]]
}, FURN = ['lounge', 'games', 'bedroom', 'trophy'];
function makeShell() { // rebuilt after every round, because the house grows
  if (shell) { home.remove(shell); shell.traverse(o => o.geometry?.dispose()); } shell = new T.Group(); home.add(shell);
  const w = HM.W / 2, d = HM.D / 2, H = HM.H, F = HM.F, q = [], gl = [], gs = [], fl = [], wood = '#a9743f', dark = '#2c3136';
  for (let n = 0; n < F; n++) {
    const y = n * FH, top = n === F - 1;
    q.push(part(box(w * 2 + .3, FH, .3), W_, [0, y + FH / 2, d]));
    for (const s of [-1, 1]) {
      q.push(part(box(.3, .7, HM.D), W_, [s * w, y + .45, 0]), part(box(.3, .5, HM.D), W_, [s * w, y + H - .1, 0])); for (const z of [-d, -3, 3, d]) q.push(part(box(.34, FH, .25), dark, [s * w, y + FH / 2, z])); gs.push(part(box(.08, H - 1, HM.D), '#fff', [s * w, y + H / 2 + .2, 0]));
      gl.push(part(box(.1, .05, 14), [2.8, 2.4, 1.9], [s * (w - 5), y + H - .06, 0]));
      if (!n) { q.push(part(box(.5, H, .3), wood, [s * 2.3, H / 2 + .1, -d])); for (let x = 6.6; x < w; x += 4.3) q.push(part(box(.3, H, .3), dark, [s * x, H / 2 + .1, -d])); gs.push(part(box(w - 2.4, H, .08), '#fff', [s * (w + 2.4) / 2, H / 2 + .1, -d])); gl.push(part(box(.08, H - .4, .08), LM, [s * 1.98, H / 2, -d - .16])); }
    }
    if (n) { // open balcony at the front, floor with a hole for the lift
      const f = y - .15, a = LX - 1, b = LX + 1, c = LZ - 1, e = LZ + 1; for (const [x0, x1, z0, z1] of [[-w, a, -d - .4, d], [b, w, -d - .4, d], [a, b, -d - .4, c], [a, b, e, d]]) { q.push(part(box(x1 - x0, .24, z1 - z0), W_, [(x0 + x1) / 2, f - .03, (z0 + z1) / 2])); const g = part(box(x1 - x0, .06, z1 - z0), '#fff', [(x0 + x1) / 2, y - .02, (z0 + z1) / 2]), P0 = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, P0.getX(i) / HM.W, P0.getZ(i) / HM.D); fl.push(g); }
      gs.push(part(box(w * 2, 1, .06), '#fff', [0, y + .55, -d])); q.push(part(box(w * 2, .08, .14), wood, [0, y + 1.1, -d]), part(box(w * 2 + .6, .34, .12), dark, [0, y - .13, -d - .44])); gl.push(part(box(w * 2, .04, .04), [2.2, 1.7, 1], [0, y - .32, -d - .46]));
      const [bx, , g2] = furn[top ? 'lookout' : FURN[(n - 1) % 4]]; for (const p of bx) q.push(p.clone().translate(0, y, 0)); for (const p of g2) gl.push(p.clone().translate(0, y, 0));
      for (const z of [-4, 1]) for (const s of [-1, 1]) if (s * w < 0 || w > 12) { q.push(part(cyl(.35, .26, .6, 14), W_, [s * (w - 1), y + .3, z]), part(sph(.55, 12, 8), '#4d8f35', [s * (w - 1), y + 1.05, z], [0, 0, 0], [1, 1.2, 1])); }
    }
  }
  for (const p of q.concat(gl)) if (!p.userData.c) p.userData.c = [1, 1, 1];
  const Y = F * FH, sw = 3.8; for (const s of [-1, 1]) q.push(part(box(w + 1.3 - sw, .35, HM.D + 3), W_, [s * (w + 1.3 + sw) / 2, Y, -.6]), part(box(.25, .5, HM.D + 3.2), dark, [s * (w + 1.35), Y, -.6])); q.push(part(box(sw * 2, .35, 6), W_, [0, Y, -7.1]), part(box(sw * 2, .35, 5.6), W_, [0, Y, 6.1]), part(box(w * 2 + 2.9, .5, .25), dark, [0, Y, -12.1])); gs.push(part(box(sw * 2, .08, 7.4), '#fff', [0, Y, -.4]));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) q.push(part(box(2, .06, 3), '#16294a', [s * (w - .4 - i * 2.2), Y + .6, 3], [.3, 0, 0])); q.push(part(cyl(.05, .08, 5), dark, [w - 2, Y + 2.5, 6])); gl.push(part(sph(.16), [4, .4, .2], [w - 2, Y + 5.1, 6]));
  for (let i = 0; i < 12; i++) q.push(part(box(.12, H - .3, .1), wood, [-10.4 + i * .55 + (i > 5 ? 14.7 : 0), H / 2, d - .22])); q.push(part(box(5, .14, 3.4), '#cfd3cf', [0, .05, -d - 1.7]));
  for (const s of [-1, 1]) q.push(part(box(1.2, .7, 1.2), W_, [s * 3.8, .4, -d - 1]), part(sph(.75, 14, 10), '#4d8f35', [s * 3.8, 1.2, -d - 1], [0, 0, 0], [1, .9, 1]));
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.push(part(box(.08, Y - .4, .08), '#c9ced2', [LX + a, Y / 2, LZ + b])); gs.push(part(box(.05, Y - .4, 2), '#fff', [LX + 1, Y / 2, LZ]));
  add(merge(q), cleanM, 1, 1, shell); add(merge(gl), M.glow, 0, 0, shell); const g = add(merge(gs), glassM, 0, 0, shell); g.renderOrder = 4; if (fl.length) add(merge(fl), upperM, 0, 1, shell);
  const f0 = add(box(HM.W, .12, HM.D), floorM, 0, 1, shell); f0.position.y = .1;
  add(new T.PlaneGeometry(4, 3.9), doorM, 0, 0, shell).position.set(0, 2, -d); // aliens cannot pass this door
}
const upperM = floorM.clone(), doorM = new T.MeshBasicMaterial({ color: new T.Color(.25, 1.1, .3), transparent: true, opacity: .13, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
const liftPad = add(new T.CylinderGeometry(.95, .95, .1, 32), new T.MeshStandardMaterial({ color: 0x2b7fae, emissive: 0x39b8ff, emissiveIntensity: .8, roughness: .3 }), 0, 1, home); liftPad.position.set(LX, .18, LZ);
function sizeHome(rounds) { HM.W = 22 + Math.min(39, rounds) * .46; HM.F = 5 + Math.min(5, Math.floor(rounds / 5)); makeShell(); for (const it of ITEMS) { if (Math.abs(it.x) > 7) { const s = Math.sign(it.x); it.x = s * (HM.W / 2 - 1.6); it.px = it.x - s * 2.5; } it.g.position.x = it.x; it.pad.position.x = it.px; } }
for (const it of ITEMS) {
  it.g = new T.Group(); add(merge(it.m.c), cleanM, 1, 1, it.g); if (it.m.g.length) add(merge(it.m.g), M.glow, 0, 0, it.g); if (it.id === 'gold') { const s = add(KINDS.grub.geo, new T.MeshStandardMaterial({ color: 0xf0b52a, metalness: 1, roughness: .22 }), 1, 1, it.g); s.scale.setScalar(1.35); s.position.y = .45; s.rotation.y = Math.PI; }
  it.g.position.set(it.x, 0, it.z); it.pad = greenPad(it.px, it.pz, it.name, R(it.cost)); home.add(it.g, it.pad);
}
function buildHome(on) { // walls stop everyone, the door only stops aliens
  sizeHome(S.level - 1 + (S.phase > 1 ? 1 : 0)); rmCols(homeCols); homeCols = []; for (const c of homeCells) blocked[c] = 0; homeCells = []; home.visible = on; startPad.visible = !on; if (!on) return;
  const w = HM.W / 2, d = HM.D / 2, C = (x, z, a, b, o) => homeCols.push(addCol(FX + x, FZ + z, a, b, HM.F * FH, 0, o)), L = (x, z, a, b, y0, y1) => homeCols.push(addCol(FX + x, FZ + z, a, b, y1, y0)), G = (w - 2) / 1; C(0, d, HM.W, .4); C(-w, 0, .4, HM.D); C(w, 0, .4, HM.D); for (const s of [-1, 1]) L(s * (w + 2) / 2, -d, G, .4, 0, FH - .3); C(0, -d, 4, .6, { al: 1 });
  for (let n = 1; n <= HM.F; n++) { const y = n * FH; L(0, 0, HM.W, HM.D, y - .28, y); if (n === HM.F) break; L(0, -d, HM.W, .4, y + .01, y + 1.1); for (const [x, z, a, b, h] of furn[n === HM.F - 1 ? 'lookout' : FURN[(n - 1) % 4]][1]) L(x, z, a, b, y + .01, y + h); }
  for (const c of homeCols) if (!c.al && c.y0 === 0) for (let x = c.x0; x <= c.x1 + 1; x += 1) for (let z = c.z0; z <= c.z1 + 1; z += 1) { const k = cell(Math.min(x, c.x1), Math.min(z, c.z1)); if (!blocked[k]) { blocked[k] = 1; homeCells.push(k); } }
}
function showItem(it, own) { it.g.visible = own; it.pad.visible = !own; if (own) homeCols.push(addCol(FX + it.x, FZ + it.z, 1.2, it.x === 0 ? 1.6 : 1.4, 2.4)); }

// helper drone and teleport ring
const drone = new T.Group(); add(merge([part(sph(.2), W_), part(sph(.13), '#15181b', [0, 0, .12]), ...[-1, 1].map(s => part(new T.TorusGeometry(.13, .02, 6, 18).rotateX(Math.PI / 2), G_, [s * .3, .06, 0]))]), cleanM, 1, 1, drone); add(merge([part(sph(.05), AQ, [0, 0, .24])]), M.glow, 0, 0, drone); drone.visible = false; scene.add(drone);
const TP = [-10, 1], ring = add(new T.TorusGeometry(1.1, .06, 8, 36).rotateX(Math.PI / 2), M.glow.clone(), 0, 0, scene); ring.material.vertexColors = false; ring.material.color.setRGB(...AQ); ring.position.set(TP[0], .15, TP[1]); ring.visible = false;

// a wooden sign in the plaza that points to the forest
{ const [c, g] = mk(256); g.fillStyle = '#7a5532'; g.fillRect(0, 0, 256, 256); g.drawImage(fine, 0, 0, 256, 256); g.fillStyle = '#fff3e4'; g.textAlign = 'center'; g.font = '700 74px Saira,sans-serif'; g.fillText('FOREST', 128, 112, 216); g.beginPath(); g.moveTo(40, 170); g.lineTo(170, 170); g.lineTo(170, 145); g.lineTo(222, 182); g.lineTo(170, 219); g.lineTo(170, 194); g.lineTo(40, 194); g.fill(); const m = add(box(2, 1.2, .1), new T.MeshStandardMaterial({ map: tex(c, 1), roughness: .9 }), 1, 1); m.position.set(4, 1.7, 11.5); m.rotation.y = -Math.PI / 2; const p = add(merge([part(cyl(.07, .08, 1.8), '#4a3626')]), M.rough, 1, 1); p.position.set(4.1, .8, 11.5); addCol(4, 11.5, .3, 1.8, 2.2); }

// light shafts between the trees
const shaftM = new T.MeshBasicMaterial({ transparent: true, opacity: .07, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false, map: (() => { const [c, g] = mk(128), a = g.createLinearGradient(0, 0, 128, 0); a.addColorStop(0, '#000'); a.addColorStop(.5, '#fff'); a.addColorStop(1, '#000'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); const b = g.createLinearGradient(0, 0, 0, 128); b.addColorStop(0, '#000'); b.addColorStop(.3, '#0000'); b.addColorStop(.6, '#0000'); b.addColorStop(1, '#000'); g.fillStyle = b; g.fillRect(0, 0, 128, 128); return tex(c, 1); })() });
for (let i = 0; i < 18; i++) { const s = add(new T.PlaneGeometry(rr(2, 5), 18), shaftM, 0, 0); s.position.set(FX + rr(-45, 45), 7, rr(158, 255)); s.rotation.set(0, rr(-.5, .5), .45); s.renderOrder = 7; }

// ---------- hiding places: nooks beside walls, wrecks and trees ----------
const HIDES = [], COINS = []; {
  const seen = new Uint8Array(GN * GN), st = [cell(0, 9)]; seen[st[0]] = 1; while (st.length) { const c = st.pop(); for (const n of [c - 1, c + 1, c - GN, c + GN]) if (n >= 0 && n < GN * GN && !seen[n] && !blocked[n]) { seen[n] = 1; st.push(n); } }
  let n = 0; while (HIDES.length < 30 && n++ < 9000) { const wood = HIDES.length >= 23, x = wood ? rr(-34, 74) : rr(-136, 136), z = wood ? rr(156, 256) : rr(-136, 136), c = cell(x, z); if (!seen[c]) continue; let b = 0; for (const k of [1, -1, GN, -GN]) b += blocked[c + k]; if (b < (wood ? 1 : 2) || Math.hypot(x - FX, z - FZ) < 26 || Math.hypot(x, z) < 22) continue; if (HIDES.some(h => Math.hypot(h[0] - x, h[1] - z) < (wood ? 16 : 24)) || pads.some(p => Math.hypot(p[0] - x, p[1] - z) < 7)) continue; HIDES.push([x, z, ['grub', 'zip', 'spit', 'grub', 'zip', 'tank'][HIDES.length % 6]]); }
  // gold lying around: 130 in the city, 30 in the forest
  n = 0; while (COINS.length < 160 && n++ < 20000) { const wood = COINS.length >= 130, x = wood ? rr(-38, 78) : rr(-140, 140), z = wood ? rr(148, 258) : rr(-140, 140); if (!seen[cell(x, z)] || Math.hypot(x - FX, z - FZ) < 25 || Math.hypot(x, z - 9) < 5 || COINS.some(c => Math.hypot(c[0] - x, c[1] - z) < 8)) continue; COINS.push([x, z]); }
}
const bushM = new T.MeshStandardMaterial({ map: fernT, alphaTest: .4, side: T.DoubleSide, roughness: .7 }), bushG = merge(Array.from({ length: 6 }, (_, i) => part(new T.PlaneGeometry(1.5, 1.2), '#fff', [Math.sin(i * 1.05) * .5, .5, Math.cos(i * 1.05) * .5], [-.25, i * 1.05, 0])));
