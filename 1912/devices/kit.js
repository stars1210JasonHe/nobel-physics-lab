// 1912 lab: shared pieces for the devices (not a device itself).  The physics here is the same equation verify_lab.py checks; the look is
// the episode's film: dark ground, chalk, gold, copper pipes, brass, a black rod and gilded rods in a glass tube, acetylene teal.
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";

export const COL = { CHALK: 0xede6d6, GOLD: 0xe8c15a, BRASS: 0xcfa64e, COPPER: 0xd08a52, TEAL: 0x56d6ea, RED: 0xee5a4a, LIGHT: 0xffe9a0,
  DIM: 0x7d786b, DARK: 0x2c2d33, STEEL: 0x8d939b, GLASS: 0xcfe2ee, FLAME: 0xffd27a, PILOT: 0x8fb8ff, SUN: 0xfff1b8, IR: 0xff5a3a };
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const brassMat = () => std({ color: COL.BRASS, metalness: 0.75, roughness: 0.32 });
export const copperMat = () => std({ color: COL.COPPER, metalness: 0.65, roughness: 0.35 });
export const darkMat = () => std({ color: COL.DARK, roughness: 0.9 });
export const glassMat = (op = 0.13) => std({ color: COL.GLASS, transparent: true, opacity: op, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const fmt = (x, n) => x.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US", { minimumFractionDigits: n, maximumFractionDigits: n });

// ---- physics (verify_lab.py dT() and push()) ----
const K = P.constants, S = P.surfaces, SIG = K.sigma_W_m2_K4;
export const ZC = K.zero_C_K, ALPHA = P.expansion.alpha_steel_per_K, LREF = P.expansion.rod_ref_m;
export const SURF = { black: S.black, plated: S.gold_plated, vapour: S.gold_vapour };
// a G / pi = h x + eps sigma ((T0 + x)^4 - T0^4), solved for the rod's excess x over the air (K) by bisection
export function dT(a, eps, G, h, T0) {
  const q = a * G / Math.PI; if (!(q > 0)) return 0;
  let lo = 0, hi = 2000;
  for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi), f = h * m + eps * SIG * ((T0 + m) ** 4 - T0 ** 4) - q; if (f < 0) lo = m; else hi = m; }
  return 0.5 * (lo + hi);
}
// both rods at sunlight G, air cooling h, air temperature TC (°C), gilding "plated" | "vapour"
export function rods(G, h, TC, gold = "plated") {
  const T0 = TC + ZC, B = S.black, Gd = SURF[gold];
  const b = dT(B.a, B.eps, G, h, T0), g = dT(Gd.a, Gd.eps, G, h, T0);
  const inB = B.a * G / Math.PI, inG = Gd.a * G / Math.PI;
  const radB = B.eps * SIG * ((T0 + b) ** 4 - T0 ** 4), radG = Gd.eps * SIG * ((T0 + g) ** 4 - T0 ** 4);
  return { b, g, inB, inG, radB, radG, airB: h * b, airG: h * g, T0 };
}
// the sun valve: the black rod's push on the plate per 10 cm of steel rod (m), relative to the adjusting temperature Tset
export function push(design, G, Tair, Tset, h = P.valve_model.h_valve_W_m2K) {
  const r = rods(G, h, Tair, "plated");
  const lb = ALPHA * LREF * (Tair - Tset + r.b), lg = ALPHA * LREF * (Tair - Tset + r.g);
  return { p: design === "one" ? lb : lb - lg, lb, lg, r };
}

// ---- drawing ----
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
// a thin rod from a to b (a ray of light, a pipe); set(a, b) moves it
const UP = new THREE.Vector3(0, 1, 0);
export function stick(mat, r = 0.018) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8, 1, true), mat); m.frustumCulled = false;
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), d = new THREE.Vector3();
  m.set = (a, b) => {
    va.fromArray(a); vb.fromArray(b); d.subVectors(vb, va); const L = d.length();
    m.visible = L > 1e-4; if (!m.visible) return m;
    m.position.copy(va).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); return m;
  };
  return m;
}
export const rayMat = (col = COL.LIGHT, op = 0.75) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });
// a flat panel carrying a canvas the device redraws (a chart, a scale); draw(g, w, h)
export function panel(w, h, px = 512) {
  const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.draw = (fn) => { fn(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; };
  m.dispose = () => tex.dispose();
  return m;
}
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// a flame of a few sprites at p, size k (0 = out)
export function flame(scene, n, col = COL.FLAME, seed = 1) {
  const r = rng(seed), F = [...Array(n)].map((_, i) => ({ dx: (r() - 0.5) * 0.1, ph: r(), g: glow(i % 3 ? col : 0xffffff, 0.3, 0) }));
  F.forEach((f) => scene.add(f.g));
  return (x, y, z, k, t) => F.forEach((f) => { const u = ((t * 1.7 + f.ph) % 1 + 1) % 1, s = (0.1 + 0.3 * k) * (1 - 0.5 * u);
    f.g.position.set(x + f.dx * (0.4 + k), y + (0.05 + 0.45 * k) * u, z); f.g.scale.set(s, s * 1.5, 1); f.g.material.opacity = k > 0.01 ? 0.85 * Math.sin(Math.PI * u) * Math.min(1, 2 * k + 0.2) : 0; });
}
