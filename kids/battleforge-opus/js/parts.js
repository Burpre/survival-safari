// Gun parts lying around the map: where they are and how they look.
import * as THREE from 'three';
import { glow } from './vr.js';
import { H, rng, blocked, collide, ceiling, VEHICLES } from './layout.js';
import { PARTS, partGeo, paint, block } from './rifle.js';
const PLAN = { dot: 10, s4: 12, s8: 8, sil: 10, mag: 10, grip: 8, las: 8 }, MAX = 72;
// squares that can be reached on foot from the middle of the map
let open = null; function reach() { if (open) return open; open = new Uint8Array(160000); const q = []; for (let r = 0; r < 20 && !q.length; r++) if (!blocked(r, r)) q.push((200 + r) * 400 + 200 + r); open[q[0]] = 1; while (q.length) { const c = q.pop(), x = c % 400, z = c / 400 | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = x + a, j = z + b, k = j * 400 + i; if (i < 4 || j < 4 || i > 395 || j > 395 || open[k] || blocked(i - 199.5, j - 199.5)) continue; open[k] = 1; q.push(k); } } return open; }
export const mapChanged = () => open = null;
export const reachable = (x, z) => reach()[Math.floor(z + 200) * 400 + Math.floor(x + 200)] === 1;
export class Loot {
  constructor(scene) {
    this.list = []; const M = glow(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .35, emissive: 0xffffff, emissiveIntensity: .08 }), 1);
    const box = paint([{ olive: new THREE.BoxGeometry(.52, .16, .32).translate(0, .08, 0).toNonIndexed(), black: new THREE.BoxGeometry(.54, .025, .34).translate(0, .15, 0).toNonIndexed(), steel: new THREE.BoxGeometry(.05, .05, .345).translate(-.15, .13, 0).toNonIndexed(), brass: new THREE.BoxGeometry(.05, .05, .345).translate(.15, .13, 0).toNonIndexed() }]);
    const inst = (g, m, n) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; i.count = 0; scene.add(i); return i; };
    this.box = inst(box, M, MAX); this.box.castShadow = this.box.receiveShadow = true;
    this.models = Object.fromEntries(PARTS.map(({ id }) => { const g = paint([partGeo[id]]); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), s = g.boundingBox.getSize(new THREE.Vector3()), k = Math.min(5, .62 / Math.max(s.x, s.y, s.z)); g.translate(-c.x, -c.y, -c.z).scale(k, k, k); const m = inst(g, M, MAX); m.castShadow = true; return [id, m]; }));
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 128; const x = cv.getContext('2d'), d = x.createImageData(32, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 32; i++) d.data.set([255, 214, 130, 255 * Math.max(0, 1 - Math.abs(i - 15.5) / 15.5) ** 2 * (j / 127) ** 1.6], (j * 32 + i) * 4); x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    this.beam = inst(new THREE.PlaneGeometry(.8, 2.8).translate(0, 1.45, 0), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .95, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), MAX);
  }
  // me gets three extra parts close to the start, so the first one is never far away
  reset(seed, me) {
    const R = rng(seed ^ 0x5bd1e995), ids = Object.entries(PLAN).flatMap(([k, n]) => Array(n).fill(k)); for (let i = ids.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; } this.list = [];
    const put = (x, z, gap, inside) => { if (Math.abs(x) > 188 || Math.abs(z) > 188 || !reachable(x, z) || VEHICLES.some(v => Math.hypot(v[1] - x, v[2] - z) < 7) || this.list.some(o => Math.hypot(o.x - x, o.z - z) < gap)) return false; const q = { x, z, y: H(x, z) + .1 }, g = collide(q, .4); if (Math.hypot(q.x - x, q.z - z) > .02 || g - H(x, z) > .5 || Math.abs(H(x + .5, z) - H(x - .5, z)) > .35 || Math.abs(H(x, z + .5) - H(x, z - .5)) > .35) return false; const roof = ceiling(q, g + 1) < g + 8; if (inside !== undefined && roof !== inside) return false; this.list.push({ id: ids[this.list.length % ids.length], x, z, y: g, a: R() * 6.28, on: true, roof }); return true; };
    for (let n = 0; n < 60000 && this.list.length < 30; n++) put((R() - .5) * 370, (R() - .5) * 370, 6, true);
    for (let n = 0; n < 6000 && this.list.length < ids.length; n++) put((R() - .5) * 370, (R() - .5) * 370, 20, false);
    if (me) for (const id of ['s4', 'dot', 'mag']) for (let n = 0; n < 400; n++) { const a = R() * 6.28, r = 7 + R() * 9 + n * .03; if (put(me.x + Math.cos(a) * r, me.z + Math.sin(a) * r, 5)) { this.list.at(-1).id = id; break; } }
  }
  near(me, has) { return this.list.find(o => o.on && !has(o.id) && Math.hypot(o.x - me.x, o.z - me.z) < 1.35 && Math.abs(o.y - me.y) < 1.4); }
  update(t, cam, has) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), U = new THREE.Vector3(0, 1, 0), n = {}; let nb = 0, nl = 0;
    for (const o of this.list) { const d = Math.hypot(o.x - cam.x, o.z - cam.z); if (d > 160) continue; this.box.setMatrixAt(nb++, m.compose(p.set(o.x, o.y, o.z), q.setFromAxisAngle(U, o.a), s)); if (!o.on) continue; const g = this.models[o.id]; n[o.id] = n[o.id] || 0; g.setMatrixAt(n[o.id]++, m.compose(p.set(o.x, o.y + .58 + Math.sin(t * 1.8 + o.a) * .03, o.z), q.setFromAxisAngle(U, t * .8 + o.a), s)); if (!has(o.id)) this.beam.setMatrixAt(nl++, m.compose(p.set(o.x, o.y + .06, o.z), q.setFromAxisAngle(U, Math.atan2(cam.x - o.x, cam.z - o.z)), s)); }
    this.box.count = nb; this.beam.count = nl; this.box.instanceMatrix.needsUpdate = this.beam.instanceMatrix.needsUpdate = true; for (const k in this.models) { this.models[k].count = n[k] || 0; this.models[k].instanceMatrix.needsUpdate = true; }
  }
}
