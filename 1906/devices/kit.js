// 1906 lab: shared pieces for the devices (not a device itself).  Look as in the episode's clips: dark ground, glass, electrons light
// blue, positive charge warm orange, plates gold, coils copper, the struck glass apple green.
import { THREE, LANG } from "../lab.js";

export const COL = { EL: 0x9fd3ff, POS: 0xffa64d, GLASS: 0xcfe2ee, METAL: 0xb7c0c8, PLATE: 0xc9a44c, COIL: 0xb06a3a, PHOS: 0x6dff7a,
  SPOT: 0xa8ff9a, CHALK: 0xede6d6, GOLD: 0xc9a44c, DIM: 0x7d786b, XRAY: 0xb48cff, WATER: 0xdfeefa, HOT: 0xff8a3a, AIR: 0xa8a69c };
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const glassMat = (op = 0.13) => new THREE.MeshStandardMaterial({ color: COL.GLASS, transparent: true, opacity: op, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
export const rimMat = (col = COL.GLASS, op = 0.55) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op });
export const metalMat = () => std({ color: COL.METAL, metalness: 0.75, roughness: 0.35 });
export const darkMat = () => std({ color: 0x2c2d33, roughness: 0.9 });
export const glowMat = (col, k = 0.9) => std({ color: col, emissive: new THREE.Color(col), emissiveIntensity: k, roughness: 0.5 });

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
// a pool of instanced objects: put(i, x, y, z, sc) then flush(n)
export function instanced(geo, mat, cap) {
  const im = new THREE.InstancedMesh(geo, mat, cap); im.frustumCulled = false; im.count = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  return { obj: im, put(i, x, y, z, sc = 1) { p.set(x, y, z); if (Array.isArray(sc)) s.set(sc[0], sc[1], sc[2]); else s.set(sc, sc, sc); m4.compose(p, q, s); im.setMatrixAt(i, m4); },
    flush(n) { im.count = n; im.instanceMatrix.needsUpdate = true; } };
}
// a thin line whose points are rewritten every frame
export function polyline(n, col, op = 0.8) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(3 * n); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const ln = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); ln.frustumCulled = false;
  return { obj: ln, set(pts) { const m = Math.min(n, pts.length); for (let i = 0; i < m; i++) { pos[3 * i] = pts[i][0]; pos[3 * i + 1] = pts[i][1]; pos[3 * i + 2] = pts[i][2] || 0; }
    geo.setDrawRange(0, m); geo.attributes.position.needsUpdate = true; } };
}
// a flat dial (face, ticks, needle) facing the camera's side of the scene; needle(f) with f in 0..1
export function dial(scene, x, y, z, r, col = COL.CHALK) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const body = mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.08, 0.08, 40), darkMat(), 0, 0, -0.05); body.rotation.x = Math.PI / 2; g.add(body);
  const face = mesh(new THREE.CircleGeometry(r, 40, Math.PI * 0.05, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color: 0x1c1d22 })); g.add(face);
  for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.95 - 0.9 * i / 10); const t = mesh(new THREE.BoxGeometry(0.02, r * (i % 5 ? 0.12 : 0.2), 0.01), new THREE.MeshBasicMaterial({ color: col }), 0.86 * r * Math.cos(a), 0.86 * r * Math.sin(a), 0.01); t.rotation.z = a - Math.PI / 2; g.add(t); }
  const nd = new THREE.Group(); g.add(nd); nd.add(mesh(new THREE.BoxGeometry(0.03, r * 0.85, 0.02), new THREE.MeshBasicMaterial({ color: 0xff6a4a }), 0, r * 0.42, 0.03));
  g.add(mesh(new THREE.CircleGeometry(0.05 * r / 0.5, 16), new THREE.MeshBasicMaterial({ color: col }), 0, 0, 0.04));
  return { g, needle(f) { nd.rotation.z = Math.PI * 0.45 - Math.PI * 0.9 * Math.min(1, Math.max(0, f)); } };
}
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const frac = (x) => x - Math.floor(x);                       // in [0, 1) also for x < 0 (the first frame's dt can be negative)
// numbers: 2.8e7 -> "2.8×10⁷"
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
export function sci(v, d = 2) {
  if (!isFinite(v)) return "∞";
  if (v === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(v))); let m = v / 10 ** e; let ee = e;
  if (+Math.abs(m).toFixed(d - 1) >= 10) { m /= 10; ee += 1; }
  return `${m.toFixed(d - 1)}×10${String(ee).split("").map((c) => SUP[c]).join("")}`;
}
