// Every weapon, built from side profiles. Forward is -Z and the origin is the hand on the grip.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const side = (pts, w, bev = .003, holes = []) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); const g = new THREE.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -(w - bev * 2) / 2); return g.rotateY(Math.PI / 2); };
export const block = (f0, f1, y0, y1, w, x = 0) => new THREE.BoxGeometry(w, y1 - y0, f1 - f0).translate(x, (y0 + y1) / 2, -(f0 + f1) / 2);
export const tube = (f0, f1, y, r0, r1 = r0, n = 20, x = 0) => new THREE.CylinderGeometry(r1, r0, f1 - f0, n).rotateX(-Math.PI / 2).translate(x, y, -(f0 + f1) / 2);
const add = (o, k, ...g) => (o[k] ||= []).push(...g.map(q => { q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); return q; }));
const fin = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, mergeGeometries(v)]));
export const COLORS = { metal: 0x2b2d30, black: 0x191a1b, dark: 0x050506, steel: 0x8d9094, wood: 0x6a3a1b, olive: 0x4b5433, brass: 0xb08a3e, shell: 0x5d676c, glow: 0x7feaff, red: 0xd8341c, cloth: 0x8c1d18, edge: 0xc3c9ce };
const GRIP = [[-.045, .036], [.012, .036], [.006, .008], [-.012, -.05], [-.018, -.09], [-.062, -.082], [-.052, -.03]];
const trigger = p => { add(p, 'dark', block(0, .02, .012, .034, .006)); add(p, 'metal', block(-.022, .055, -.002, .003, .012), block(.05, .056, -.002, .025, .012)); };
const rail = (p, a, b, y) => { for (let f = a; f < b - .01; f += .0205) add(p, 'black', block(f, f + .011, y, y + .0085, .021)); add(p, 'black', block(a - .005, b, y - .004, y + .002, .017)); };
function dot(p, y = 0) { // red dot sight, window centre 0.172 above the grip
  add(p, 'black', block(.01, .09, .125 + y, .137 + y, .03), block(.015, .085, .134 + y, .142 + y, .036)); const o = [[-.021, .14], [-.021, .184], [-.014, .193], [.014, .193], [.021, .184], [.021, .14]], h = [[-.0165, .149], [.0165, .149], [.0165, .183], [.0115, .189], [-.0115, .189], [-.0165, .183]], s = new THREE.Shape(o.map(q => new THREE.Vector2(...q))); s.holes.push(new THREE.Path(h.map(q => new THREE.Vector2(...q)))); add(p, 'black', new THREE.ExtrudeGeometry(s, { depth: .042, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 1 }).translate(0, y, -.074)); add(p, 'metal', new THREE.CylinderGeometry(.007, .007, .01, 12).rotateZ(Math.PI / 2).translate(.026, .155 + y, -.05));
}
function carbine() {
  const p = {}, mag = {};
  add(p, 'metal', side([[-.075, .068], [-.075, .108], [-.06, .117], [.165, .117], [.172, .11], [.172, .068]], .042), side([[-.07, .07], [-.07, .045], [-.03, .03], [.03, .03], [.06, .022], [.066, -.002], [.148, .004], [.15, .07]], .036), tube(-.17, -.07, .088, .0145), tube(.44, .575, .09, .0085), tube(.415, .435, .09, .013), side([[.52, .083], [.54, .083], [.54, .108], [.522, .108]], .014, .002), block(-.078, -.062, .108, .1165, .05), block(-.005, .012, .062, .07, .044), tube(-.03, -.015, .098, .007, .007, 10, .024));
  add(p, 'black', side(GRIP, .031, .007), side([[-.135, .108], [-.31, .112], [-.316, .1], [-.316, -.022], [-.306, -.03], [-.285, -.02], [-.21, .055], [-.135, .066]], .036, .006, [[[-.2, .088], [-.27, .09], [-.29, .02], [-.225, .068]]]), block(-.322, -.312, -.03, .108, .04), tube(.17, .47, .09, .0275, .0275, 8), tube(.575, .65, .09, .0135, .0135, 16));
  rail(p, -.06, .468, .117); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) add(p, 'dark', block(.2 + i * .052, .235 + i * .052, .083, .097, .004, s * .0262)); for (let i = 0; i < 3; i++) add(p, 'dark', block(.592 + i * .017, .601 + i * .017, .084, .096, .0285));
  add(p, 'dark', block(.04, .1, .078, .1, .003, .0215)); add(p, 'steel', block(.045, .095, .081, .097, .003, .0222), tube(.03, .034, .06, .004, .004, 8, .019)); trigger(p); const opt = {}; dot(opt);
  add(mag, 'black', side([[.074, .02], [.14, .02], [.146, -.05], [.163, -.118], [.17, -.135], [.103, -.158], [.09, -.12], [.078, -.055]], .024)); for (let i = 0; i < 4; i++) add(mag, 'dark', block(.09 + i * .006, .15 + i * .005, -.045 - i * .024, -.041 - i * .024, .0262));
  return { p, mag, opt, sight: .172, muzzle: .65, dot: 1 };
}
const curve = (cx, cy, r0, r1, a0, a1, n = 9) => { const o = [], q = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]); q.unshift([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); } return o.concat(q); };
function ak() {
  const p = {}, mag = {};
  add(p, 'metal', side([[-.075, .03], [-.075, .098], [-.055, .112], [.12, .114], [.15, .1], [.18, .098], [.18, .03]], .036, .004), tube(.17, .4, .108, .0095), tube(.17, .6, .082, .0085), tube(.375, .405, .09, .018, .018, 10), tube(.6, .645, .082, .012, .0105, 12), block(.535, .556, .078, .14, .012), block(.13, .175, .11, .124, .018));
  add(p, 'metal', block(.542, .549, .135, .158, .0025), block(.538, .553, .137, .156, .003, -.009), block(.538, .553, .137, .156, .003, .009), block(.135, .15, .12, .15, .005, -.0085), block(.135, .15, .12, .15, .005, .0085), block(.135, .15, .12, .1425, .02));
  for (let i = 0; i < 9; i++) add(p, 'dark', block(-.05 + i * .018, -.044 + i * .018, .1125, .1155, .024));
  add(p, 'wood', side([[.18, .06], [.19, .1], [.365, .1], [.37, .066], [.36, .056], [.22, .05]], .044, .008), side([[.2, .104], [.36, .104], [.36, .122], [.35, .126], [.21, .126]], .03, .006), side([[-.07, .085], [-.3, .062], [-.32, .055], [-.325, -.055], [-.31, -.06], [-.19, .012], [-.07, .04]], .036, .008), side(GRIP, .03, .008));
  add(p, 'black', block(-.33, -.322, -.056, .056, .036)); add(p, 'steel', block(.02, .1, .088, .1, .003, .0185), tube(.035, .042, .092, .005, .005, 8, .03), block(.034, .043, .088, .096, .02, .026)); add(p, 'metal', block(-.02, .06, .06, .066, .004, .0195)); trigger(p);
  add(mag, 'metal', side(curve(.4, .02, .325, .262, Math.PI * .99, Math.PI * 1.24), .025, .003)); for (let i = 1; i < 5; i++) add(mag, 'dark', side(curve(.4, .02, .318 - i * .011, .314 - i * .011, Math.PI * 1.0, Math.PI * 1.22), .027, .0005));
  return { p, mag, sight: .1525, muzzle: .65 };
}
function smg() {
  const p = {}, mag = {};
  add(p, 'metal', tube(-.08, .19, .09, .021, .021, 18), side([[-.08, .035], [-.08, .092], [.19, .092], [.19, .06], [.13, .05], [.125, .012], [.075, .012], [.07, .035]], .034), tube(.3, .36, .09, .0085), tube(.36, .405, .09, .012, .012, 14), tube(.12, .25, .118, .008, .008, 12), block(-.3, -.08, .098, .106, .006, -.016), block(-.3, -.08, .098, .106, .006, .016));
  add(p, 'black', side(GRIP, .031, .007), side([[.165, .055], [.175, .112], [.3, .112], [.3, .062], [.28, .048], [.19, .044]], .046, .008), side([[-.3, .115], [-.318, .112], [-.32, -.015], [-.3, -.01]], .036, .004), tube(.355, .362, .09, .02)); for (let i = 0; i < 5; i++) add(p, 'dark', block(.195 + i * .019, .203 + i * .019, .066, .096, .0475));
  add(p, 'steel', block(.03, .085, .088, .1, .004, .0195)); rail(p, -.05, .11, .112); trigger(p); const opt = {}; dot(opt, -.006);
  add(mag, 'black', side(curve(.42, .03, .34, .303, Math.PI * .985, Math.PI * 1.17), .022, .003)); return { p, mag, opt, sight: .166, muzzle: .405, dot: 1 };
}
function shotgun() {
  const p = {}, mag = {};
  add(p, 'metal', side([[-.075, .03], [-.08, .095], [-.05, .112], [.15, .112], [.16, .1], [.16, .035], [.1, .025]], .038, .005), tube(.15, .66, .097, .0125, .0115), tube(.15, .56, .066, .0125), block(.545, .562, .06, .098, .012), block(.13, .66, .1085, .112, .006)); add(p, 'brass', new THREE.SphereGeometry(.0045, 10, 8).translate(0, .1165, -.648));
  add(p, 'wood', side([[-.07, .09], [-.2, .066], [-.325, .062], [-.335, .055], [-.34, -.05], [-.325, -.056], [-.18, .012], [-.07, .034]], .038, .009), side(GRIP, .032, .009)); add(p, 'black', block(-.346, -.336, -.052, .058, .038)); add(p, 'dark', block(.03, .11, .076, .098, .004, .019)); trigger(p);
  add(mag, 'wood', tube(.17, .3, .067, .0245, .0245, 14)); for (let i = 0; i < 7; i++) add(mag, 'dark', tube(.18 + i * .017, .184 + i * .017, .067, .0251, .0251, 14)); return { p, mag, sight: .134, muzzle: .66 };
}
function sniper() {
  const p = {}, mag = {}, sc = {};
  add(p, 'olive', side([[-.3, .085], [-.33, .08], [-.335, -.04], [-.3, -.045], [-.2, .0], [-.08, .035], [.06, .03], [.2, .034], [.42, .05], [.43, .075], [.42, .086], [-.07, .086], [-.12, .075]], .044, .009, [[[-.13, .055], [-.25, .055], [-.27, .005], [-.19, .02]]]), side(GRIP, .034, .008)); add(p, 'black', block(-.345, -.334, -.045, .082, .042), block(-.27, -.13, .084, .1, .03));
  add(p, 'metal', tube(-.09, .18, .097, .019, .019, 16), tube(.18, .74, .097, .0135, .0105), tube(.74, .82, .097, .0165, .0165, 14), tube(-.115, -.085, .097, .012), block(-.03, .15, .114, .122, .016)); for (let i = 0; i < 3; i++) add(p, 'dark', block(.755 + i * .02, .765 + i * .02, .09, .104, .034)); add(p, 'steel', new THREE.CylinderGeometry(.0045, .0045, .05, 10).rotateZ(1.2).translate(.038, .088, .05), new THREE.SphereGeometry(.0095, 12, 10).translate(.062, .079, .05));
  add(sc, 'black', tube(-.06, .17, .157, .0135), tube(.17, .25, .157, .015, .025), tube(.25, .29, .157, .025), tube(-.13, -.06, .157, .019, .0165), block(-.005, .02, .118, .148, .02), block(.105, .13, .118, .148, .02), new THREE.CylinderGeometry(.01, .01, .02, 14).translate(0, .176, -.055)); add(sc, 'dark', tube(.2901, .291, .157, .022), tube(-.1311, -.13, .157, .016)); for (const s of [-1, 1]) add(p, 'metal', new THREE.CylinderGeometry(.005, .005, .2, 8).rotateX(-1.45).translate(s * .02, .045, -.33)); trigger(p);
  add(mag, 'black', block(.075, .145, -.045, .035, .026)); return { p, mag, sc, sight: .157, muzzle: .82, scope: 1 };
}
function rpg() {
  const p = {}, mag = {}, Y = .125;
  add(p, 'metal', tube(-.36, .46, Y, .023, .023, 20), tube(-.42, -.36, Y, .034, .023), tube(-.5, -.42, Y, .058, .034, 24), tube(.44, .465, Y, .027), block(-.02, .03, .03, .11, .02), block(.2, .24, .05, .11, .018), block(.03, .045, .145, .205, .004, 0), block(.33, .34, .145, .2, .004)); add(p, 'dark', tube(-.501, -.5, Y, .05));
  add(p, 'wood', tube(-.2, .06, Y, .035, .035, 20), tube(.1, .19, Y, .032, .032, 20), side(GRIP, .032, .008), side([[.2, .06], [.245, .06], [.24, -.03], [.205, -.03]], .03, .008)); add(p, 'black', tube(-.05, .08, .185, .014, .014, 14, -.055), tube(.08, .1, .185, .014, .02, 14, -.055), block(0, .03, .14, .18, .03, -.04)); trigger(p);
  add(mag, 'olive', tube(.46, .53, Y, .016, .024), tube(.53, .6, Y, .024, .043, 22), tube(.6, .7, Y, .043, .034, 22), tube(.7, .8, Y, .034, .009, 22)); add(mag, 'steel', tube(.8, .83, Y, .008, .004)); return { p, mag, sight: .2, muzzle: .85, rocket: 1 };
}
function bazooka() {
  const p = {}, mag = {}, Y = .135;
  add(p, 'olive', tube(-.5, .62, Y, .043, .043, 26), tube(.6, .66, Y, .044, .056, 26), tube(-.55, -.5, Y, .054, .044, 26), block(.13, .16, .05, .1, .02), side([[-.28, .1], [-.13, .1], [-.13, .045], [-.17, .03], [-.24, .03], [-.28, .055]], .04, .008), side([[.2, .098], [.25, .098], [.245, -.02], [.208, -.02]], .032, .008)); for (const f of [-.4, -.05, .16, .42]) add(p, 'metal', tube(f, f + .018, Y, .046, .046, 26));
  add(p, 'black', side(GRIP, .032, .007), block(-.03, .05, .03, .095, .024), block(.02, .1, .17, .232, .03, -.052), block(0, .035, .18, .212, .012, -.03)); add(p, 'metal', block(.03, .042, .175, .236, .004), block(.4, .41, .175, .23, .004)); add(p, 'dark', tube(.661, .662, Y, .05), tube(-.552, -.551, Y, .048)); trigger(p);
  add(mag, 'steel', tube(.6, .665, Y, .035, .02)); add(mag, 'brass', tube(.665, .69, Y, .02, .006)); return { p, mag, sight: .226, muzzle: .7, rocket: 1 };
}
const ring = (f, y, r, t) => new THREE.TorusGeometry(r, t, 8, 24).translate(0, y, -f);
function pistol() {
  const p = {}, mag = {};
  add(p, 'black', side(GRIP, .029, .007), side([[-.055, .03], [-.055, .046], [.15, .046], [.152, .032], [.06, .026], [.01, .026]], .025, .003)); trigger(p);
  add(p, 'metal', side([[-.062, .046], [-.067, .076], [-.06, .083], [.155, .083], [.162, .075], [.162, .046]], .028, .004), tube(.16, .17, .066, .0075), block(-.056, -.044, .083, .0905, .006, -.0085), block(-.056, -.044, .083, .0905, .006, .0085), block(.142, .152, .083, .0905, .0035), side([[-.075, .05], [-.066, .05], [-.068, .074], [-.08, .078]], .008, .001));
  for (let i = 0; i < 7; i++) add(p, 'dark', block(-.054 + i * .0065, -.051 + i * .0065, .05, .077, .0288)); add(p, 'steel', block(.02, .07, .068, .0825, .003, .0135)); add(p, 'dark', tube(.1701, .1705, .066, .0055));
  add(mag, 'black', side([[-.068, -.088], [-.016, -.096], [-.016, -.106], [-.07, -.098]], .031, .003), side([[-.04, 0], [-.01, 0], [-.024, -.094], [-.058, -.086]], .02, .002)); return { p, mag, sight: .0905, muzzle: .17 };
}
function revolver() {
  const p = {}, mag = {}, Y = .078;
  add(p, 'wood', side([[-.05, .036], [.004, .03], [-.006, -.03], [-.014, -.094], [-.066, -.086], [-.052, -.02]], .032, .009)); trigger(p);
  add(p, 'steel', side([[-.055, .034], [-.058, .07], [-.04, .096], [.075, .098], [.08, .09], [.08, .03], [.01, .026]], .024, .003, [[[.012, .042], [.066, .042], [.066, .09], [.012, .09]]]), tube(.075, .25, Y, .0105, .0105, 20), side([[.078, .084], [.25, .084], [.25, .094], [.078, .098]], .011, .002), side([[.078, .05], [.2, .054], [.206, .066], [.078, .068]], .015, .003), side([[-.07, .07], [-.05, .066], [-.05, .09], [-.078, .098]], .009, .002), block(-.036, -.026, .096, .1035, .005, -.007), block(-.036, -.026, .096, .1035, .005, .007)); add(p, 'red', side([[.225, .094], [.246, .094], [.244, .1035], [.236, .1035]], .004, .0005)); add(p, 'dark', tube(.2501, .2505, Y, .007));
  add(mag, 'steel', tube(.014, .064, .066, .0215, .0215, 24)); for (let i = 0; i < 6; i++) { const a = i * 1.047, c = new THREE.CylinderGeometry(.0055, .0055, .036, 8).rotateX(Math.PI / 2).translate(Math.cos(a) * .0215, .066 + Math.sin(a) * .0215, -.044); add(mag, 'dark', c); } return { p, mag, sight: .1035, muzzle: .25 };
}
function plasma() {
  const p = {}, mag = {}, opt = {}, Y = .08;
  add(p, 'shell', side([[-.3, .112], [-.32, .1], [-.32, -.02], [-.3, -.035], [-.27, -.025], [-.17, .03], [-.07, .032], [.02, .034], [.06, .03], [.3, .034], [.35, .055], [.355, .1], [.33, .118], [-.1, .118], [-.16, .11]], .05, .009, [[[-.19, .085], [-.27, .085], [-.285, .02], [-.2, .055]]])); add(p, 'black', side(GRIP, .031, .007), block(-.33, -.318, -.03, .108, .044), side([[.17, .03], [.33, .034], [.33, .05], [.17, .05]], .056, .006)); trigger(p); rail(p, -.06, .3, .118);
  for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * 2.094; add(p, 'metal', new THREE.CylinderGeometry(.006, .0075, .27, 10).rotateX(-Math.PI / 2).translate(Math.cos(a) * .029, Y + Math.sin(a) * .029, -.475)); } for (const f of [.375, .44, .505, .57]) add(p, 'metal', ring(f, Y, .029, .0055)); add(p, 'metal', tube(.33, .37, Y, .034, .034, 24), tube(.6, .625, Y, .036, .031, 24));
  add(p, 'glow', tube(.36, .6, Y, .011, .011, 16), tube(.625, .626, Y, .02), block(.05, .28, .078, .086, .003, .0255), block(.05, .28, .078, .086, .003, -.0255)); for (let i = 0; i < 4; i++) add(p, 'dark', block(-.05 + i * .02, -.04 + i * .02, .06, .1, .0515)); dot(opt, .0015);
  add(mag, 'black', side([[.075, .034], [.145, .034], [.15, -.075], [.085, -.085]], .036, .005)); add(mag, 'glow', block(.095, .13, -.06, .015, .003, .0185), block(.095, .13, -.06, .015, .003, -.0185)); return { p, mag, opt, sight: .1735, muzzle: .63, dot: 1 };
}
function plasmaPistol() {
  const p = {}, mag = {}, Y = .07;
  add(p, 'black', side(GRIP, .031, .008)); trigger(p); add(p, 'shell', side([[-.07, .034], [-.075, .085], [-.055, .1], [.09, .1], [.13, .09], [.135, .045], [.06, .028]], .04, .007)); add(p, 'metal', tube(.13, .15, Y, .024, .024, 20), ring(.17, Y, .019, .0045), ring(.195, Y, .019, .0045), block(.14, .22, Y + .016, Y + .024, .012), block(.14, .22, Y - .024, Y - .016, .012), tube(.215, .23, Y, .025, .022, 20), block(-.05, -.04, .1, .1085, .005, -.0085), block(-.05, -.04, .1, .1085, .005, .0085), block(.105, .114, .094, .1085, .0035));
  add(p, 'glow', tube(.14, .215, Y, .009, .009, 14), tube(.23, .231, Y, .014), block(-.02, .1, .072, .08, .003, .0205), block(-.02, .1, .072, .08, .003, -.0205)); add(mag, 'black', side([[-.068, -.088], [-.014, -.096], [-.014, -.112], [-.07, -.104]], .034, .003), side([[-.04, 0], [-.01, 0], [-.024, -.094], [-.058, -.086]], .02, .002)); add(mag, 'glow', block(-.055, -.028, -.105, -.1, .0355)); return { p, mag, sight: .1085, muzzle: .235 };
}
// ---- blades: the hand is at the origin and the blade points forward
function sword() {
  const p = {}; add(p, 'wood', tube(-.075, .055, 0, .0135, .0125, 12)); for (let i = 0; i < 6; i++) add(p, 'dark', ring(-.06 + i * .02, 0, .0132, .0016)); add(p, 'brass', new THREE.SphereGeometry(.022, 16, 12).translate(0, 0, .092), side([[.055, -.098], [.075, -.1], [.082, -.03], [.082, .03], [.075, .1], [.055, .098], [.06, .02], [.06, -.02]], .022, .004));
  const v = [], q = (a, b, c) => v.push(...a, ...b, ...c), W = f => f < .72 ? .026 - f * .008 : Math.max(.0002, .0202 * (1 - (f - .72) / .13)), E = [.08, .3, .55, .72, .79, .85]; for (let i = 0; i < E.length - 1; i++) { const a = E[i], b = E[i + 1], A = W(a), B = W(b); for (const s of [-1, 1]) for (const t of [-1, 1]) { const m0 = [s * .0045, 0, -a], m1 = [s * .0045 * (b > .8 ? .1 : 1), 0, -b], e0 = [0, t * A, -a], e1 = [0, t * B, -b]; if (s * t > 0) { q(m0, e0, e1); q(m0, e1, m1); } else { q(m0, e1, e0); q(m0, m1, e1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); add(p, 'edge', g); add(p, 'steel', block(.08, .6, -.004, .004, .0105)); return { p, mag: {}, sight: .1, muzzle: .85 };
}
function dagger() {
  const p = {}; add(p, 'black', tube(-.055, .045, 0, .0135, .012, 12)); for (let i = 0; i < 4; i++) add(p, 'brass', ring(-.04 + i * .024, 0, .0135, .0014)); add(p, 'steel', new THREE.SphereGeometry(.017, 14, 10).translate(0, 0, .066), block(.045, .058, -.045, .045, .02)); add(p, 'edge', side([[.058, -.019], [.2, -.017], [.31, .002], [.2, .017], [.058, .019]], .009, .0035)); add(p, 'steel', block(.06, .2, -.004, .004, .0115)); return { p, mag: {}, sight: .1, muzzle: .31 };
}
// round shield: the front faces forward, the handle is at the origin
export const shieldGeo = (() => { const p = {}, R = .3, k = .62, dome = (a, b, d = 0) => new THREE.SphereGeometry(k + d, 40, 8, 0, Math.PI * 2, a, b).rotateX(-Math.PI / 2).translate(0, 0, k - .11); add(p, 'cloth', dome(0, .5)); add(p, 'brass', dome(.24, .035, .004)); add(p, 'steel', new THREE.TorusGeometry(R, .013, 10, 44).translate(0, 0, k - .11 - k * Math.cos(.5)), new THREE.SphereGeometry(.062, 20, 10, 0, Math.PI * 2, 0, 1.5).scale(1, .75, 1).rotateX(-Math.PI / 2).translate(0, 0, -.1)); for (let i = 0; i < 8; i++) { const a = i * .7854 + .39; add(p, 'brass', new THREE.SphereGeometry(.012, 10, 8).translate(Math.cos(a) * .255, Math.sin(a) * .255, -.056)); }
  add(p, 'wood', new THREE.CylinderGeometry(R - .006, R - .006, .008, 40).rotateX(Math.PI / 2).translate(0, 0, -.03)); add(p, 'black', new THREE.CylinderGeometry(.012, .012, .15, 10), new THREE.BoxGeometry(.03, .02, .04).translate(0, .078, -.015), new THREE.BoxGeometry(.03, .02, .04).translate(0, -.078, -.015)); return fin(p); })();
// ---- parts to find on the map. The scopes and the dot stand on y = 0, the rest hang from their mounting point
export const PARTS = [['dot', 'Red dot sight'], ['s4', '4x scope'], ['s8', '8x scope'], ['sil', 'Silencer'], ['mag', 'Big magazine'], ['grip', 'Front grip'], ['las', 'Laser sight']].map(([id, name]) => ({ id, name }));
export const ZOOM = { s4: 21.3, s8: 10.8 };
const PB = {
  dot(p) { dot(p, -.125); },
  s4(p) { const y = .042; add(p, 'black', tube(-.04, .075, y, .0145), tube(.075, .11, y, .015, .0215), tube(.11, .14, y, .0215), tube(-.085, -.04, y, .0195, .0165), block(-.02, .01, 0, .036, .02), block(.05, .075, 0, .036, .02), block(-.03, .085, 0, .007, .024), new THREE.CylinderGeometry(.009, .009, .018, 14).translate(0, y + .02, -.02), new THREE.CylinderGeometry(.009, .009, .018, 14).rotateZ(Math.PI / 2).translate(.02, y, -.02)); add(p, 'dark', tube(.1401, .141, y, .018), tube(-.0861, -.085, y, .016)); },
  s8(p) { const y = .046; add(p, 'black', tube(-.05, .14, y, .015), tube(.14, .21, y, .0155, .0275), tube(.21, .275, y, .0275), tube(-.115, -.05, y, .021, .0175), block(-.02, .015, 0, .04, .022), block(.09, .12, 0, .04, .022), block(-.03, .13, 0, .007, .024), new THREE.CylinderGeometry(.011, .011, .026, 16).translate(0, y + .024, -.04), new THREE.CylinderGeometry(.011, .011, .026, 16).rotateZ(Math.PI / 2).translate(.024, y, -.04)); add(p, 'brass', tube(.262, .266, y, .0279), tube(-.06, -.056, y, .0182)); add(p, 'dark', tube(.2751, .276, y, .024), tube(-.1161, -.115, y, .017)); },
  sil(p) { add(p, 'black', tube(-.012, .175, 0, .0185, .0185, 22)); add(p, 'metal', tube(.175, .182, 0, .0185, .015, 22), tube(-.02, -.012, 0, .015, .0185, 22)); add(p, 'dark', tube(.1821, .1826, 0, .0065), ring(.02, 0, .0184, .001), ring(.15, 0, .0184, .001)); },
  mag(p) { add(p, 'black', side(curve(.4, .1, .325, .262, Math.PI * .99, Math.PI * 1.26).map(([a, b]) => [a - .12, b]), .025, .003)); add(p, 'brass', tube(-.02, .03, .1, .006, .003, 10)); },
  grip(p) { add(p, 'black', side([[-.02, 0], [.024, 0], [.018, -.02], [.014, -.085], [-.014, -.085], [-.014, -.02]], .028, .006)); for (let i = 0; i < 5; i++) add(p, 'dark', block(-.0155, .0165, -.032 - i * .011, -.029 - i * .011, .0285)); },
  las(p) { add(p, 'black', block(-.03, .03, -.011, .011, .018), block(-.02, .02, -.006, .006, .024)); add(p, 'red', tube(.03, .0315, 0, .005)); }
};
export const partGeo = {}; for (const { id } of PARTS) { const o = {}; PB[id](o); partGeo[id] = fin(o); }
// auto: keeps firing, rate: seconds between shots, hurt: damage to another human player
export const WEAPONS = [
  { name: 'Rifle', build: carbine, rate: .1, mag: 30, spare: 150, reload: 2.1, auto: 1, spread: .0035, kick: 1, hurt: 34 }, { name: 'AK-47', build: ak, rate: .108, mag: 30, spare: 150, reload: 2.3, auto: 1, spread: .0048, kick: 1.4, hurt: 40, pitch: .82 },
  { name: 'SMG', build: smg, rate: .066, mag: 35, spare: 210, reload: 1.7, auto: 1, spread: .0085, kick: .62, hurt: 22, pitch: 1.35 }, { name: 'Shotgun', build: shotgun, rate: .85, mag: 8, spare: 40, reload: 2.8, spread: .042, pellets: 9, kick: 3.4, hurt: 15, pitch: .66, pump: 1 },
  { name: 'Sniper', build: sniper, rate: 1.25, mag: 5, spare: 30, reload: 2.9, spread: .02, kick: 3.6, hurt: 90, pitch: .58 }, { name: 'RPG', build: rpg, rate: 1, mag: 1, spare: 7, reload: 2.7, spread: .003, kick: 3, speed: 62, blast: 6.5, rocket: 1 }, { name: 'Bazooka', build: bazooka, rate: 1, mag: 1, spare: 5, reload: 3.4, spread: .002, kick: 3.6, speed: 88, blast: 9, rocket: 1 },
  { name: 'Pistol', build: pistol, rate: .19, mag: 15, spare: 90, reload: 1.35, spread: .0055, kick: 1.1, hurt: 30, pitch: 1.2, hand: 1 }, { name: 'Revolver', build: revolver, rate: .42, mag: 6, spare: 48, reload: 2, spread: .004, kick: 3, hurt: 70, pitch: .72, hand: 1 },
  { name: 'Plasma rifle', build: plasma, rate: .15, mag: 40, spare: 200, reload: 1.9, auto: 1, spread: .003, kick: .7, hurt: 36, pitch: 1, plasma: 150 }, { name: 'Plasma pistol', build: plasmaPistol, rate: .27, mag: 12, spare: 84, reload: 1.4, spread: .004, kick: 1, hurt: 42, pitch: 1.35, plasma: 120, hand: 1 },
  // dur: seconds for one swing, reach in metres, cleave: how many people one swing can hit
  { name: 'Sword', build: sword, blade: 1, rate: .52, dur: .46, reach: 2.55, cleave: 2, hurt: 40, mag: 1, spare: 0, reload: 1, spread: 0, kick: 0 }, { name: 'Dagger', build: dagger, blade: 1, rate: .29, dur: .27, reach: 1.95, cleave: 1, hurt: 24, mag: 1, spare: 0, reload: 1, spread: 0, kick: 0 }];
// where the parts go: [forward, up, side]. A gun without a place for a part cannot take it
const MOUNT = [{ top: .1255, sights: ['s4', 's8'], sil: [.65, .09], grip: [.435, .064], las: [.43, .092, .035], big: 1 }, { top: .114, sights: ['dot', 's4', 's8'], sil: [.645, .082], grip: [.345, .056], las: [.35, .084, .031], big: 1 }, { top: .1205, sights: ['s4', 's8'], sil: [.405, .09], grip: [.28, .05], las: [.27, .085, .032], big: 1 }, { top: .112, sights: ['dot', 's4'], las: [.45, .083, .022] }, { top: 0, sights: ['s8'], sil: [.82, .097], las: [.33, .068, .031], big: 1 }, {}, {},
  { top: .083, sights: ['dot'], sil: [.17, .066], las: [.115, .02, 0], big: 1 }, { top: .098, sights: ['dot'], las: [.15, .04, 0] }, { top: .1265, sights: ['s4', 's8'], grip: [.3, .032], las: [.31, .07, .036], big: 1 }, { top: .1, sights: ['dot'], las: [.11, .024, 0], big: 1 }]; WEAPONS.forEach((w, i) => { w.m = { sights: [], ...MOUNT[i] }; });
export const fits = (w, id) => ['dot', 's4', 's8'].includes(id) ? w.m.sights.includes(id) : id === 'mag' ? !!w.m.big : !!w.m[id];
for (const w of WEAPONS) { const g = w.build(); if (g.sc) { const r = fin(g.p); for (const k in g.sc) (g.p[k] ||= []).push(...g.sc[k]); w.raw = r; } w.geo = { body: fin(g.p), raw: w.raw, mag: fin(g.mag), opt: fin(g.opt || {}) }; w.sight = g.sight; w.muzzle = new THREE.Vector3(0, w.rocket ? .13 : w.hand ? .068 : .09, -g.muzzle); w.dot = g.dot; w.scope = g.scope; }
export function merged(w) { return paint([w.geo.body, w.geo.mag, w.geo.opt]); }
export function paint(l) { return mergeGeometries(l.flatMap(o => Object.entries(o)).map(([k, g]) => { const c = new THREE.Color(COLORS[k]), q = g.clone(), n = q.attributes.position.count; q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).map((_, i) => [c.r, c.g, c.b][i % 3]), 3)); return q; })); }
