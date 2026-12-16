// 1904 lab: shared pieces for the devices added after the globe (not a device itself).  Look as in the episode's clips: dark ground,
// glass, nitrogen blue, argon gold, brass, chalk.
import { THREE, LANG } from "../lab.js";

export const COL = { N2: 0x9db8e2, AR: 0xc9a44c, O2: 0xee4a3a, H2O: 0x56d6ea, NH3: 0x6ee0b0, H2: 0xf2f2f2, CU: 0xff9a4a, CHALK: 0xede6d6,
  BRASS: 0xcfa64e, DIM: 0x7d786b, HOT: 0xff8a3a, DUST: 0xe2c25a };
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const glassMat = (op = 0.13) => new THREE.MeshStandardMaterial({ color: 0xcfe2ee, transparent: true, opacity: op, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
export const rimMat = (col = 0xcfe2ee, op = 0.55) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op });
export const brassMat = () => std({ color: COL.BRASS, metalness: 0.75, roughness: 0.35 });
export const darkMat = () => std({ color: 0x2c2d33, roughness: 0.9 });

let DISC = null;
function disc() {
  if (DISC) return DISC;
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.4, "rgba(255,255,255,0.45)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); DISC = new THREE.CanvasTexture(c); DISC.colorSpace = THREE.SRGBColorSpace; return DISC;
}
export function glow(col, s, op = 1) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc(), color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.scale.setScalar(s); return sp;
}
// a pool of instanced molecules of one kind: two-atom (capsule) or one-atom (ball); put(i, ...) then flush(n)
export function instanced(geo, mat, cap) {
  const im = new THREE.InstancedMesh(geo, mat, cap); im.frustumCulled = false; im.count = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Object3D().rotation;   // an angle triple, XYZ order
  return { obj: im, put(i, x, y, z, rx = 0, ry = 0, rz = 0, sc = 1) { e.set(rx, ry, rz); q.setFromEuler(e); p.set(x, y, z); if (Array.isArray(sc)) s.set(sc[0], sc[1], sc[2]); else s.set(sc, sc, sc); m4.compose(p, q, s); im.setMatrixAt(i, m4); },
    flush(n) { im.count = n; im.instanceMatrix.needsUpdate = true; } };
}
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
