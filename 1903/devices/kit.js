// 1903 lab: shared pieces for the devices (not a device itself).  Look as in the episode's clips: dark ground, chalk, gold, brass,
// nickel, mahogany; orange = positive, blue = negative (the ion colours of the chamber clip).
import { THREE, LANG } from "../lab.js";

export const COL = { BG: 0x101114, CHALK: 0xede6d6, GOLD: 0xc9a44c, POS: 0xffa64d, NEG: 0x7ec8ff, DIM: 0x9a9484,
  BRASS: 0xcfa64e, NICKEL: 0xb8b8c0, WOOD: 0x9c5c32, SALT: 0xd8e27a, ALPHA: 0xffa64d, BETA: 0x7ec8ff, GAMMA: 0xe9e2ff, RN: 0xc792ff };

export const zh = (a, b) => (LANG === "zh" ? a : b);

const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
// 2.3e-11 -> "2.3 × 10⁻¹¹"; numbers between 0.01 and 10000 are written plainly
export function sci(x, d = 2) {
  if (!isFinite(x)) return "–";
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 0.01 && a < 1e4) return String(Number(x.toPrecision(d + 1)));
  let e = Math.floor(Math.log10(a)), m = x / 10 ** e;
  if (Math.abs(+m.toFixed(d)) >= 10) { e += 1; m = x / 10 ** e; }
  return `${m.toFixed(d)} × 10${String(e).split("").map((c) => SUP[c]).join("")}`;
}
export const fix = (x, d) => (isFinite(x) ? x.toFixed(d) : "–");

export function mats() {
  const S = (o) => new THREE.MeshStandardMaterial(o);
  return {
    brass: S({ color: COL.BRASS, metalness: 0.8, roughness: 0.35 }),
    nickel: S({ color: COL.NICKEL, metalness: 0.85, roughness: 0.32 }),
    wood: S({ color: COL.WOOD, metalness: 0.0, roughness: 0.7 }),
    ebonite: S({ color: 0x3a3a42, metalness: 0.2, roughness: 0.6 }),
    dark: S({ color: 0x2a2b31, metalness: 0.1, roughness: 0.9 }),
    chalk: S({ color: COL.CHALK, roughness: 0.8 }),
    glass: S({ color: 0xcfe2ee, transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide }),
    rim: new THREE.MeshBasicMaterial({ color: 0xcfe2ee, transparent: true, opacity: 0.5 }),
  };
}
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cyl = (r1, r2, h, m, x, y, z, seg = 32) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z);

let DISC = null;
function disc() {
  if (DISC && DISC.image) return DISC;
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.35, "rgba(255,255,255,0.8)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); DISC = new THREE.CanvasTexture(c); DISC.colorSpace = THREE.SRGBColorSpace; return DISC;
}
// an additive glow sprite (the light spot, a flash)
export function glow(col, s, op) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc(), color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.scale.setScalar(s); return sp;
}
// a pool of points (one draw call) for particles; set(i, x, y, z) then flush(n)
export function points(n, col, size) {
  const g = new THREE.BufferGeometry(); const p = new Float32Array(3 * n); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color: col, size, map: disc(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const o = new THREE.Points(g, m); o.frustumCulled = false; g.setDrawRange(0, 0);
  return { obj: o, p, set(i, x, y, z) { p[3 * i] = x; p[3 * i + 1] = y; p[3 * i + 2] = z; }, flush(k) { g.setDrawRange(0, k); g.attributes.position.needsUpdate = true; } };
}
// a pool of line segments (one draw call): seg(i, a, b) then flush(n)
export function segments(n, col, op = 0.9) {
  const g = new THREE.BufferGeometry(); const p = new Float32Array(6 * n); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const o = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); o.frustumCulled = false; g.setDrawRange(0, 0);
  return { obj: o, seg(i, ax, ay, az, bx, by, bz) { p.set([ax, ay, az, bx, by, bz], 6 * i); }, flush(k) { g.setDrawRange(0, 2 * k); g.attributes.position.needsUpdate = true; } };
}
// a polyline with a fixed number of points
export function polyline(n, col, op = 0.9) {
  const g = new THREE.BufferGeometry(); const p = new Float32Array(3 * n); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const o = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); o.frustumCulled = false;
  return { obj: o, p, set(i, x, y, z) { p[3 * i] = x; p[3 * i + 1] = y; p[3 * i + 2] = z; }, flush(k = n) { g.setDrawRange(0, k); g.attributes.position.needsUpdate = true; } };
}
export function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
