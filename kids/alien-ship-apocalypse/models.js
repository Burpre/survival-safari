// Models: aliens, weapons in the hand, loot, bases, particles, sound.
const TAU = Math.PI * 2;

// ---------- aliens: rubbery and friendly looking ----------
const eye = (x, y, z, r, look = 0) => [part(sph(r), '#ffffff', [x, y, z]), part(sph(r * .55, 14, 10), '#15101c', [x + look, y, z + r * .58]), part(sph(r * .17, 8, 6), [3, 3, 3], [x + look + r * .2, y + r * .26, z + r * 1.05])];
const smile = (y, z, r, c = '#2a0f22') => part(new T.TorusGeometry(r, r * .17, 8, 18, Math.PI), c, [0, y, z], [.15, 0, Math.PI]);
const ant = (x, y, z, l, t, c, b) => [part(cyl(.025, .04, l, 6).translate(0, l / 2, 0), c, [x, y, z], [0, 0, t]), part(sph(.1, 12, 8), b, [x - Math.sin(t) * l, y + Math.cos(t) * l, z])];
const spots = (c, r, y, n, s = 1) => Array.from({ length: n }, (_, i) => { const a = Math.PI + (i / (n - 1) - .5) * 3, e = (i % 3 - 1) * .45; return part(sph(r * .2, 10, 8), c, [Math.sin(a) * r * .93 * Math.cos(e), y + Math.sin(e) * r * s, Math.cos(a) * r * .93 * Math.cos(e)], [0, 0, 0], [1, 1, 1]); });
const KINDS = {
  grub: { name: 'Gloober', hp: 60, sp: 3.4, dmg: 9, r: .62, cy: .85, score: 10, feet: '#4a9a2c', body: [part(sph(.62), '#74cf3f', [0, .85, 0], [0, 0, 0], [1, 1.1, .95]), part(sph(.4), '#c9f08a', [0, .7, .3], [0, 0, 0], [1, 1, .7]), ...eye(0, 1.22, .42, .24), ...eye(-.36, 1.08, .4, .16), ...eye(.36, 1.08, .4, .16), smile(.82, .56, .17), ...ant(-.2, 1.42, 0, .4, .4, '#4a9a2c', [3, 2.2, .3]), ...ant(.2, 1.42, 0, .4, -.4, '#4a9a2c', [3, 2.2, .3]), ...spots('#4a9a2c', .62, .95, 5)] },
  zip: { name: 'Zipper', hp: 42, sp: 6.2, dmg: 7, r: .48, cy: .8, score: 15, hop: 1, feet: '#1d6fae', body: [part(sph(.42), '#36b4ee', [0, .8, 0], [0, 0, 0], [.9, 1.25, .9]), part(sph(.28), '#c6efff', [0, .65, .2], [0, 0, 0], [1, 1.1, .7]), ...eye(-.17, 1.15, .3, .2, .03), ...eye(.17, 1.15, .3, .2, -.03), smile(.84, .38, .11), part(cyl(0, .16, .5, 10), '#ff8a2a', [0, 1.42, -.08], [-.5, 0, 0]), part(cyl(0, .13, .4, 10), '#ff8a2a', [0, 1.15, -.36], [-1.1, 0, 0]), part(cyl(0, .1, .3, 10), '#ff8a2a', [0, .85, -.42], [-1.5, 0, 0])] },
  spit: { name: 'Sneezer', hp: 72, sp: 2.7, dmg: 8, r: .64, cy: .95, score: 20, shoot: 1, infect: 1, feet: '#6b2f96', body: [part(sph(.6), '#a65ad8', [0, .9, 0], [0, 0, 0], [1.05, 1, 1]), part(sph(.44), '#bd78ea', [0, 1.35, .05]), ...eye(-.23, 1.62, .22, .2), ...eye(.23, 1.62, .22, .2), part(cyl(.2, .13, .4, 16), '#8a42bd', [0, 1.28, .52], [1.45, 0, 0]), part(cyl(.15, .15, .05, 16), [.9, 2.6, .3], [0, 1.31, .72], [1.45, 0, 0]), ...spots([.7, 1.9, .3], .6, .95, 7), part(sph(.2), '#8a42bd', [-.5, .75, .2]), part(sph(.2), '#8a42bd', [.5, .75, .2])] },
  float: { name: 'Jellybob', hp: 56, sp: 3.6, dmg: 9, r: .7, cy: 0, fly: 2.7, score: 20, shoot: 1, body: [part(new T.SphereGeometry(.7, 24, 14, 0, TAU, 0, 1.75), '#ff6fa8', [0, 0, 0], [0, 0, 0], [1, .85, 1]), part(cyl(.68, .55, .14, 24), '#ffc2da', [0, -.12, 0]), ...eye(-.25, .12, .55, .21), ...eye(.25, .12, .55, .21), smile(-.02, .68, .1), ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU; return part(cyl(.07, .02, .9, 7), i % 2 ? '#ffc2da' : '#ff8fbe', [Math.cos(a) * .42, -.6, Math.sin(a) * .42], [Math.sin(a) * .2, 0, -Math.cos(a) * .2]); }), part(sph(.14), [3, 1.6, .5], [0, .66, 0])] },
  tank: { name: 'Big Bump', hp: 270, sp: 2.1, dmg: 20, r: 1.05, cy: 1.35, score: 40, feet: '#a84a16', body: [part(sph(1.05), '#f08a35', [0, 1.35, 0], [0, 0, 0], [1.1, 1, .95]), part(sph(.75), '#ffd29a', [0, 1.1, .45], [0, 0, 0], [1.05, .95, .7]), ...eye(-.3, 1.95, .72, .27, .05), ...eye(.3, 1.95, .72, .27, -.05), smile(1.42, .98, .3), part(cyl(0, .2, .6, 12), '#fff0d0', [-.62, 2.3, .1], [0, 0, .5]), part(cyl(0, .2, .6, 12), '#fff0d0', [.62, 2.3, .1], [0, 0, -.5]), ...spots('#c9601f', 1.05, 1.45, 7), part(box(.15, .17, .06), '#ffffff', [-.12, 1.18, 1.15]), part(box(.15, .17, .06), '#ffffff', [.12, 1.18, 1.15])] }
};
KINDS.boss = { ...KINDS.tank, name: 'King Wobble', hp: 1100, sp: 2.6, dmg: 24, score: 300, shoot: 3, boss: 1, scale: 1.9, r: 2, cy: 2.5, feet: '#7a1f3a', body: [part(sph(1.05), '#e0476a', [0, 1.35, 0], [0, 0, 0], [1.1, 1, .95]), part(sph(.75), '#ffc4a8', [0, 1.1, .45], [0, 0, 0], [1.05, .95, .7]), ...eye(0, 2.05, .75, .32), ...eye(-.52, 1.85, .7, .2), ...eye(.52, 1.85, .7, .2), smile(1.35, 1, .34), part(cyl(.5, .42, .3, 20), '#f0bb2c', [0, 2.52, 0]), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU; return part(cyl(0, .13, .34, 6), '#f0bb2c', [Math.cos(a) * .42, 2.8, Math.sin(a) * .42]); }), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU + .5; return part(sph(.07, 8, 6), [3, .5, .3], [Math.cos(a) * .48, 2.53, Math.sin(a) * .48]); }), ...spots('#a82a4c', 1.05, 1.4, 8)] };
for (const k in KINDS) { const K = KINDS[k]; K.geo = merge(K.body); delete K.body; if (K.feet) { const b = K.boss || k === 'tank' ? 1.7 : 1; K.footG = merge([part(sph(.2 * b, 14, 10), K.feet, [0, .13 * b, .06], [0, 0, 0], [.95, .65, 1.35])]); K.armG = merge([part(cyl(.07 * b, .09 * b, .42 * b, 8).translate(0, -.21 * b, 0), K.feet), part(sph(.13 * b, 12, 8), K.feet, [0, -.46 * b, 0])]); K.b = b; } }
const alienBase = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .38, clearcoat: .6, clearcoatRoughness: .25, emissive: 0x000000 });
function makeAlien(kind) {
  const K = KINDS[kind], g = new T.Group(), m = alienBase.clone(), mesh = (geo) => { const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; return o; };
  const body = mesh(K.geo); g.add(body); const a = { K, kind, g, m, body, feet: [], arms: [] };
  if (K.footG) for (const s of [-1, 1]) { const f = mesh(K.footG); f.position.x = s * .24 * K.b; g.add(f); a.feet.push(f); const w = mesh(K.armG); w.position.set(s * (K.b > 1 ? 1.02 : K.r * .92), K.b > 1 ? 1.5 : .95, .08); g.add(w); a.arms.push(w); }
  g.scale.setScalar(K.scale || 1); scene.add(g); return a;
}

// ---------- weapons in the hand ----------
const woodT = tex(paint((x, y) => { const v = nAt(x >> 2, y * 6) * .7 + nAt(x, y) * .3; return [62 + v * 62, 36 + v * 38, 20 + v * 22]; }), 1), scratch = tex(paint((x, y) => { const v = 70 + nAt(x * 3, y >> 1) * 130; return [255, v, 255]; }));
const WM = {
  steel: new T.MeshStandardMaterial({ vertexColors: true, metalness: .92, roughness: .75, roughnessMap: scratch }), wood: new T.MeshStandardMaterial({ map: woodT, roughness: .48, vertexColors: true }),
  poly: new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), glove: new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, bumpMap: tex(asphB), bumpScale: 1 }), lens: new T.MeshStandardMaterial({ color: 0x4a2a80, metalness: .9, roughness: .05 }), glow: M.glow
};
const D = '#2b2c2e', ST = '#8d9094', W = '#ffffff', GR = '#4c5138';
function hand(x, y, z, r, side) { // closed glove with a sleeve running back to the player
  const q = [part(sph(.05, 14, 10), '#3b342c', [0, 0, 0], [0, 0, 0], [.9, 1, 1.15])];
  for (let i = 0; i < 4; i++) q.push(part(new T.CapsuleGeometry(.0135, .045, 4, 8), '#322c25', [-side * .032, .03 - i * .023, -.028], [1.2, 0, side * .5]));
  q.push(part(new T.CapsuleGeometry(.015, .04, 4, 8), '#322c25', [side * .02, .045, -.02], [1.3, side * .4, 0]), part(cyl(.043, .062, .5, 14).rotateX(-Math.PI / 2).translate(0, 0, .28), '#59603f', [0, -.01, 0], [.35, side * .35, 0]), part(cyl(.05, .05, .05, 14).rotateX(-Math.PI / 2).translate(0, 0, .06), '#2a2620', [0, -.01, 0], [.35, side * .35, 0]));
  const g = merge(q); g.rotateX(r); g.translate(x, y, z); g.userData = {}; return g;
}
function build(parts, muzzle, hands) { const g = new T.Group(); for (const k in parts) if (parts[k].length) g.add(new T.Mesh(merge(parts[k]), WM[k])); for (const h of hands) g.add(new T.Mesh(h, WM.glove)); g.userData.muzzle = muzzle; g.visible = false; wscene.add(g); return g; }
const zc = (r1, r2, l, n = 14) => cyl(r1, r2, l, n).rotateX(Math.PI / 2);
const magC = (() => { const q = []; for (let i = 0; i < 7; i++) q.push(part(box(.03, .036, .062), D, [0, -.075 - i * .029, -.13 - i * i * .0028], [i * .09, 0, 0])); return q; })();
const extr = (pts, d) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }).translate(0, 0, -d / 2).rotateY(Math.PI / 2); };
const VM = {
  ak: build({
    steel: [part(box(.044, .062, .27), D, [0, 0, 0]), part(cyl(.022, .022, .26, 14).rotateX(Math.PI / 2), D, [0, .031, .005], [0, 0, 0], [1, .7, 1]), part(zc(.011, .011, .42), D, [0, .006, -.42]), part(zc(.009, .009, .24), D, [0, .038, -.3]), part(zc(.016, .016, .06), D, [0, .006, -.62]), part(box(.008, .06, .012), D, [0, .04, -.56]), part(zc(.018, .018, .02), D, [0, .066, -.56]), part(box(.02, .018, .05), D, [0, .056, -.13]), part(box(.05, .012, .02), ST, [.03, .015, -.02]), part(box(.012, .005, .06), D, [0, -.062, .06]), ...magC, part(box(.03, .05, .008), D, [0, -.045, .088])],
    wood: [part(box(.046, .042, .17), W, [0, -.002, -.235]), part(box(.036, .026, .14), W, [0, .038, -.23]), part(extr([[-.13, .012], [-.36, -.005], [-.36, -.125], [-.33, -.125], [-.13, -.035]], .03), W, [0, 0, 0], [0, 0, 0]), part(box(.03, .1, .04), W, [0, -.075, .105], [-.35, 0, 0])]
  }, [0, .006, -.68], [hand(.006, -.075, .105, 0, 1), hand(-.012, -.045, -.24, .2, -1)]),
  sniper: build({
    steel: [part(zc(.03, .03, .3), D, [0, .01, 0]), part(zc(.012, .016, .62), D, [0, .014, -.46]), part(zc(.022, .022, .08), D, [0, .014, -.79]), part(zc(.02, .02, .22), D, [0, .085, -.02]), part(zc(.032, .021, .07), D, [0, .085, -.16]), part(zc(.028, .02, .06), D, [0, .085, .11]), part(cyl(.012, .012, .03), D, [0, .112, -.02]), part(box(.014, .045, .02), D, [0, .055, -.08]), part(box(.014, .045, .02), D, [0, .055, .05]), part(zc(.006, .006, .05).rotateY(1.57), ST, [.045, .012, .07]), part(sph(.013, 10, 8), ST, [.072, .004, .07]), part(box(.028, .07, .08), D, [0, -.055, -.06])],
    poly: [part(box(.05, .045, .5), GR, [0, -.018, -.15]), part(extr([[-.08, .0], [-.42, .02], [-.42, -.11], [-.2, -.05], [-.08, -.05]], .034), GR), part(box(.034, .1, .045), GR, [0, -.075, .1], [-.4, 0, 0])],
    lens: [part(zc(.029, .029, .004), W, [0, .085, -.196]), part(zc(.024, .024, .004), W, [0, .085, .141])]
  }, [0, .014, -.84], [hand(.006, -.075, .105, 0, 1), hand(-.012, -.055, -.26, .2, -1)]),
  mg: build({
    steel: [part(box(.066, .085, .34), D, [0, 0, 0]), part(zc(.026, .026, .4), '#3a3b3d', [0, .012, -.36]), ...Array.from({ length: 10 }, (_, i) => part(new T.TorusGeometry(.027, .004, 6, 16), ST, [0, .012, -.2 - i * .035])), part(zc(.013, .013, .6), D, [0, .012, -.46]), part(zc(.024, .015, .07), D, [0, .012, -.78]), part(box(.012, .05, .1), D, [0, .085, -.03]), part(zc(.011, .011, .12), D, [0, .115, -.03]), part(box(.01, .2, .012), ST, [-.035, -.05, -.55], [1.35, 0, 0]), part(box(.01, .2, .012), ST, [.035, -.05, -.55], [1.35, 0, 0]), ...Array.from({ length: 9 }, (_, i) => part(zc(.007, .007, .06, 8), '#e8c46a', [-.04 - i * .011, .02 - i * i * .0022, -.05]))],
    poly: [part(box(.12, .12, .15), GR, [-.09, -.12, -.05]), part(box(.045, .1, .24), D, [0, -.02, .28]), part(box(.036, .1, .045), D, [0, -.09, .11], [-.35, 0, 0]), part(box(.06, .03, .2), D, [0, -.035, -.28])]
  }, [0, .012, -.84], [hand(.006, -.09, .11, 0, 1), hand(-.012, -.075, -.28, .2, -1)])
};
const shaft = l => part(cyl(.017, .02, l, 12), W, [0, l * .12, 0]), blade = pts => { const s = new T.Shape(); s.moveTo(...pts[0]); s.quadraticCurveTo(...pts[1], ...pts[2]); s.quadraticCurveTo(...pts[3], ...pts[4]); s.lineTo(...pts[5]); return new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .012, bevelThickness: .01, bevelSegments: 1 }).translate(0, 0, -.006); };
const axeB = blade([[.02, .05], [.1, .07], [.17, .16], [.23, 0], [.17, -.17], [.02, -.05]]), mh = () => [hand(0, -.16, 0, 0, 1), hand(0, .02, 0, 0, 1)];
Object.assign(VM, {
  axe: build({ wood: [shaft(.75)], steel: [part(axeB, ST, [0, .4, 0]), part(axeB, ST, [0, .4, 0], [0, Math.PI, 0]), part(cyl(.032, .032, .14), D, [0, .4, 0]), part(cyl(0, .02, .08), ST, [0, .5, 0]), part(cyl(.024, .024, .04), D, [0, -.27, 0])], poly: [part(cyl(.022, .022, .2), '#4a2c1c', [0, -.13, 0])] }, null, mh()),
  hammer: build({ wood: [shaft(.8)], steel: [part(box(.3, .13, .13), '#6d7074', [0, .43, 0]), part(box(.03, .15, .15), ST, [.15, .43, 0]), part(box(.03, .15, .15), ST, [-.15, .43, 0])] }, null, mh()),
  katana: build({ steel: [part(box(.034, .74, .007), '#d8dde2', [0, .42, 0]), part(box(.008, .74, .003), '#ffffff', [.02, .42, 0]), part(cyl(.05, .05, .012, 20), '#b08d3a', [0, .05, 0])], poly: [part(cyl(.017, .018, .27), '#5a1f24', [0, -.09, 0])] }, null, [hand(0, -.05, 0, 0, 1), hand(0, -.16, 0, 0, 1)]),
  spear: build({ wood: [shaft(1.1)], steel: [part(cyl(.022, .022, .1), D, [0, .62, 0])], glow: [part(new T.OctahedronGeometry(.07), [.7, 3.6, .9], [0, .76, 0], [0, 0, 0], [.6, 2.2, .3])] }, null, mh())
});
const GUNS = {
  ak: { name: 'AK-47', dmg: 27, rate: .105, mag: 30, rel: 1.7, spread: .014, kick: .5, auto: 1, zoom: 52, pos: [.13, -.145, -.36] },
  sniper: { name: 'Sniper', dmg: 230, rate: 1, mag: 5, rel: 2.1, spread: .001, kick: 1.7, zoom: 16, pierce: 1, pos: [.13, -.155, -.34] },
  mg: { name: 'Machine gun', dmg: 19, rate: .066, mag: 100, rel: 3.2, spread: .03, kick: .34, auto: 1, zoom: 56, slow: .8, pos: [.15, -.17, -.36] }
};
const MELEE = { axe: { name: 'Battle axe', dmg: 95, rate: .55, reach: 3, arc: .75, push: 5 }, hammer: { name: 'Sledgehammer', dmg: 190, rate: .85, reach: 3, arc: .7, push: 12 }, katana: { name: 'Katana', dmg: 110, rate: .34, reach: 3.1, arc: .7, push: 3 }, spear: { name: 'Glow spear', dmg: 160, rate: .5, reach: 4.6, arc: .88, push: 6 } };
const ICON = { ak: '<path d="M2 11h14l3-3h26v-3h3v3h14v3H46v3H34c0 5 2 8 4 11h-7c-3-4-4-8-4-11h-3l-3 7h-5l2-7L2 19z"/>', sniper: '<path d="M2 12l16-1h8V8h-3V4h17v4h-3v3h26v3H40v4H26l-3 6h-5l1-6L2 21z"/>', mg: '<path d="M2 8h12v2h6V5h12v5h28v5H44l4 9h-3l-5-9h-6v11H22V16h-2l-2 6h-5l1-6H2z"/>', axe: '<path d="M4 22l38-14 1 3L5 25zM40 2c8 0 16 3 20 9-7 0-11 2-13 9-7-4-10-11-7-18z"/>', hammer: '<path d="M2 21l40-12 1 4L3 25zM40 1l12-1 6 21-12 3z"/>', katana: '<path d="M2 24l14-5-1-3 3-1 1 3C36 13 50 7 62 1c-9 11-25 17-42 21l1 3-3 1-1-3-14 4z"/>', spear: '<path d="M2 24l42-14 1 3L3 26zM43 7l20-7-13 16z"/>' };
const icon = k => `<svg viewBox="0 0 64 28" aria-hidden="true">${ICON[k]}</svg>`;

// ---------- loot ----------
const beamG = new T.CylinderGeometry(.16, .3, 3, 10, 1, true).translate(0, 1.5, 0), beamM = c => new T.MeshBasicMaterial({ color: new T.Color(...c), transparent: true, opacity: .22, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
const LG = {
  scrap: [merge([part(cyl(.34, .34, .07, 36).rotateX(Math.PI / 2), '#e2ac2a'), part(new T.TorusGeometry(.33, .045, 10, 36), '#ffd75e'), ...[1, -1].flatMap(k => [part(box(.06, .34, .03), '#fff0a8', [-.08 * k, 0, .04 * k]), part(new T.TorusGeometry(.075, .028, 8, 14, Math.PI).rotateZ(-Math.PI / 2 * k), '#fff0a8', [.02 * k, .085, .045 * k]), part(box(.11, .05, .03), '#fff0a8', [-.03 * k, .16, .04 * k]), part(box(.11, .05, .03), '#fff0a8', [-.03 * k, .01, .04 * k]), part(box(.055, .19, .03), '#fff0a8', [.045 * k, -.085, .04 * k], [0, 0, .5 * k])])]), beamM([1.4, .9, .2])],
  med: [merge([part(box(.6, .4, .26), '#f2efe6'), part(box(.3, .09, .28), '#2fae4a'), part(box(.09, .3, .28), '#2fae4a'), part(box(.2, .05, .06), '#555', [0, .23, 0])]), beamM([.3, 1.2, .4])],
  vest: [merge([part(box(.5, .55, .2), '#4d5a3c'), part(box(.12, .24, .2), '#3c4630', [-.18, .36, 0]), part(box(.12, .24, .2), '#3c4630', [.18, .36, 0]), ...[-.15, 0, .15].map(x => part(box(.12, .18, .06), '#3c4630', [x, -.1, .12]))]), beamM([.3, .7, 1.4])],
  helmet: [merge([part(new T.SphereGeometry(.3, 20, 10, 0, TAU, 0, 1.7), '#4d5a3c'), part(box(.36, .04, .16), '#3c4630', [0, .02, .3])]), beamM([.3, .7, 1.4])],
  boots: [merge([-.14, .14].flatMap(x => [part(box(.17, .34, .2), '#4a3626', [x, .1, 0]), part(box(.17, .14, .36), '#4a3626', [x, -.08, .08])])), beamM([.3, .7, 1.4])]
};
LG.green = [LG.scrap[0].clone(), beamM([.3, 1.6, .3])]; { const c = LG.green[0].attributes.color; for (let i = 0; i < c.count; i++) { const v = c.getX(i); c.setXYZ(i, v * .12, v * .95, v * .2); } }
const LOOTM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .35 });
function makeLoot(kind) {
  const g = new T.Group(); let m; if (LG[kind]) { m = new T.Mesh(LG[kind][0], LOOTM); g.add(new T.Mesh(beamG, LG[kind][1])); } else { m = VM[kind].clone(); m.children = m.children.filter(c => c.material !== WM.glove); m.visible = true; m.scale.setScalar(1.4); m.rotation.z = .5; g.add(new T.Mesh(beamG, beamM([1.4, .5, 1.2]))); }
  m.position.y = .7; m.traverse(o => o.castShadow = true); g.add(m); g.userData.m = m; scene.add(g); return g;
}

// ---------- bases ----------
const padM = new T.MeshBasicMaterial({ color: new T.Color(.7, 1.6, .25), transparent: true, opacity: .5, depthWrite: false });
const bagG = new T.CapsuleGeometry(.17, .42, 4, 8).rotateZ(Math.PI / 2);
const BS = 7, BH = 1.3;
function baseMesh(x, z, lv) {
  const g = new T.Group(), q = [], h = BS / 2, m = [], gl = [];
  for (let s = 0; s < 4; s++) for (let row = 0; row < 4; row++) for (let i = 0; i < 10; i++) { const u = -h + .35 + i * .7 + (row % 2) * .16; if (s === 0 && Math.abs(u) < .75 && row < 2) continue; const c = ['#a08a62', '#927d58', '#ab966d'][(i + row + s) % 3], p = s === 0 ? [u, .16 + row * .31, h] : s === 1 ? [u, .16 + row * .31, -h] : s === 2 ? [h, .16 + row * .31, u] : [-h, .16 + row * .31, u]; q.push(part(bagG, c, p, [0, s > 1 ? Math.PI / 2 : 0, 0], [1, .95, 1.25])); }
  gl.push(part(box(1.5, .05, .05), [1, 2.8, .4], [0, .68, h + .24]));
  if (lv > 1) { q.push(part(box(1.8, .35, .8), '#d9d6c8', [-2, .3, -2.4])); m.push(part(cyl(.04, .04, 2.4), ST, [-2.9, 1.2, -2.9])); gl.push(part(box(.5, .12, .13), [.5, 3, .7], [-2.9, 2.2, -2.9]), part(box(.12, .5, .13), [.5, 3, .7], [-2.9, 2.2, -2.9])); }
  if (lv > 2) { m.push(part(cyl(.12, .3, 2.6), D, [2.7, 1.3, -2.7])); for (let i = 0; i < 5; i++) m.push(part(new T.TorusGeometry(.28 - i * .03, .04, 8, 20).rotateX(Math.PI / 2), '#b87333', [2.7, 1 + i * .3, -2.7])); gl.push(part(sph(.22), [1, 2.4, 5], [2.7, 2.75, -2.7])); }
  add(merge(q), M.rough, 1, 1, g); if (m.length) add(merge(m), M.metal, 1, 1, g); add(merge(gl), M.glow, 0, 0, g); g.position.set(x, 0, z); scene.add(g); return g;
}

// ---------- particles ----------
const PN = 700, pp = { p: new Float32Array(PN * 3), c: new Float32Array(PN * 4), s: new Float32Array(PN), v: Array.from({ length: PN }, () => [0, 0, 0, 0, 0, 0]), i: 0 };
const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp.p, 3)); pg.setAttribute('col', new T.BufferAttribute(pp.c, 4)); pg.setAttribute('sz', new T.BufferAttribute(pp.s, 1));
const pMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { H: { value: 800 } }, vertexShader: 'attribute vec4 col;attribute float sz;varying vec4 c;uniform float H;void main(){c=col;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(sz*H/max(.1,-v.z),220.);}', fragmentShader: 'varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.||c.a<.01)discard;gl_FragColor=vec4(c.rgb*(1.15-r*.5),c.a*smoothstep(1.,.55,r));}' });
const pts = new T.Points(pg, pMat); pts.frustumCulled = false; pts.renderOrder = 9; scene.add(pts);
function puff(x, y, z, n, col, sp, size, life, grav = 9, up = 1) { for (let k = 0; k < n; k++) { const i = pp.i = (pp.i + 1) % PN, a = Math.random() * TAU, b = Math.random() * 2 - 1, q = Math.sqrt(1 - b * b) * sp * Math.random(); pp.p.set([x, y, z], i * 3); pp.c.set([...col, 1], i * 4); pp.s[i] = size * rnd(.5, 1.3); pp.v[i] = [Math.cos(a) * q, b * sp * .6 + up * sp * .4, Math.sin(a) * q, life * rnd(.6, 1.2), life, grav]; } }
function stepP(dt) { for (let i = 0; i < PN; i++) { const v = pp.v[i]; if (v[3] <= 0) { pp.c[i * 4 + 3] = 0; continue; } v[3] -= dt; v[1] -= v[5] * dt; pp.p[i * 3] += v[0] * dt; pp.p[i * 3 + 1] = Math.max(.03, pp.p[i * 3 + 1] + v[1] * dt); pp.p[i * 3 + 2] += v[2] * dt; pp.c[i * 4 + 3] = clamp(v[3] / v[4] * 1.6, 0, 1); } pg.attributes.position.needsUpdate = pg.attributes.col.needsUpdate = pg.attributes.sz.needsUpdate = true; }

const tracers = Array.from({ length: 10 }, () => { const m = new T.Mesh(box(.018, .018, 1), new T.MeshBasicMaterial({ color: new T.Color(4, 2.6, 1), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.visible = false; m.userData.t = 0; scene.add(m); return m; }); let trI = 0;
const tracer = (a, b, col = [4, 2.6, 1], th = 1) => { const m = tracers[trI = (trI + 1) % 10]; m.position.copy(a).lerp(b, .5); m.lookAt(b); m.scale.set(th, th, a.distanceTo(b)); m.material.color.setRGB(...col); m.visible = true; m.userData.t = .06 * Math.max(1, th / 3); };

const muzzle = new T.Mesh(new T.PlaneGeometry(.2, .2), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { s: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float s;void main(){float r=length(u)*2.,a=atan(u.y,u.x);float k=max(0.,1.-r)*(.35+.65*pow(abs(cos(a*2.5+s)),3.));gl_FragColor=vec4(vec3(4.,2.2,.7)*k*k*1.4,1.);}' })); muzzle.visible = false; wscene.add(muzzle);

// ---------- sound, all made in code ----------
const snd = { on: true, ctx: null, buf: null, out: null };
function audio() { if (snd.ctx) { snd.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = snd.ctx = new A(); snd.out = c.createGain(); snd.out.gain.value = snd.on ? .5 : 0; const k = c.createDynamicsCompressor(); snd.out.connect(k); k.connect(c.destination); const b = snd.buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const w = c.createBufferSource(); w.buffer = b; w.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; const g = c.createGain(); g.gain.value = .11; w.connect(f); f.connect(g); g.connect(snd.out); w.start(); }
function nz(freq, dur, vol, type = 'lowpass', to = freq * .3) { const c = snd.ctx; if (!c) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = snd.buf; f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(snd.out); s.start(t, Math.random()); s.stop(t + dur); }
function tone(a, b, dur, vol, type = 'sine', dl = 0) { const c = snd.ctx; if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + dl; o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(snd.out); o.start(t); o.stop(t + dur + .02); }
const SFX = {
  ak() { nz(4200, .16, .7); tone(170, 45, .12, .6, 'triangle'); }, mg() { nz(3200, .12, .55); tone(140, 42, .1, .5, 'triangle'); }, sniper() { nz(6000, .55, 1, 'lowpass', 120); tone(210, 32, .35, .9, 'triangle'); },
  swing() { nz(900, .22, .3, 'bandpass', 2400); }, thunk() { nz(700, .1, .6); tone(120, 60, .1, .4); }, pop() { const f = rnd(300, 520); tone(f, f * 2.4, .09, .35); nz(1400, .16, .35, 'bandpass'); tone(f * 2, f * .6, .22, .16, 'triangle', .07); }, squeak() { const f = rnd(500, 900); tone(f, f * 1.5, .1, .1, 'triangle'); tone(f * 1.4, f, .12, .08, 'triangle', .09); },
  hurt() { tone(190, 70, .22, .5, 'sawtooth'); nz(500, .15, .4); }, spit() { tone(240, 620, .16, .18); nz(900, .14, .2, 'bandpass'); }, pick() { tone(660, 660, .07, .18, 'triangle'); tone(990, 990, .12, .18, 'triangle', .07); }, med() { [440, 554, 659].forEach((f, i) => tone(f, f, .16, .2, 'sine', i * .08)); }, click() { nz(3000, .04, .35, 'highpass', 2000); }, reload() { nz(2500, .05, .4, 'highpass', 1500); setTimeout(() => nz(1800, .07, .5, 'highpass', 900), 420); }, small() { tone(900, 220, .35, .25); }, big() { tone(220, 900, .35, .25); }, build() { [0, .12, .24].forEach(d => tone(150, 70, .1, .5, 'triangle', d)); }, wave() { tone(82, 78, 1.1, .45, 'sawtooth'); tone(123, 117, 1.1, .3, 'sawtooth'); }, clear() { [392, 494, 587, 784].forEach((f, i) => tone(f, f, .25, .2, 'triangle', i * .1)); }, zap() { nz(5000, .18, .3, 'bandpass', 900); tone(1200, 90, .15, .2, 'sawtooth'); }, boom() { nz(900, 1.8, 1, 'lowpass', 40); tone(90, 25, 1.3, .9); }, beat() { tone(58, 40, .16, .5); }
};
