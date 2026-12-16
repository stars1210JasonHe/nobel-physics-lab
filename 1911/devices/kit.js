// 1911 lab: shared pieces for the devices (not a device itself).  Look as in the episode's clips: dark ground, chalk, gold, the mirror
// box's pale glass, the black body's ember glow; the physics of heat radiation from ../physics.js (built from ../physics.json).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";

export const COL = { BG: 0x101114, CHALK: 0xede6d6, GOLD: 0xe8c15a, TEAL: 0x56d6ea, RED: 0xee5a4a, BLUE: 0x7fa8ff, DIM: 0x5f5b53,
  COPPER: 0xd08a52, WAVE: 0x9fd8ff, LIGHT: 0xffe9a0, GLASS: 0xcfe2ee, EDGE: 0xdfe9f0, SHELL: 0x3a2018, EMBER: 0xff6a20, DARK: 0x2c2d33,
  BRASS: 0xcfa64e, SILVER: 0xdfe6ec };
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const fmt = (x, n) => x.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US", { minimumFractionDigits: n, maximumFractionDigits: n });
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
// a number to d significant figures, as m × 10ⁿ outside 0.1 to 10000
export const sci = (x, d = 2) => { if (x === 0) return "0"; const a = Math.abs(x); if (a >= 0.1 && a < 1e4) { const n = Math.max(0, d - 1 - Math.floor(Math.log10(a))); return fmt(Number(x.toPrecision(d)), n); }
  const [m, e] = x.toExponential(d - 1).split("e"); return m + " × 10" + String(Number(e)).split("").map((ch) => SUP[ch] ?? ch).join(""); };
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const darkMat = () => std({ color: COL.DARK, roughness: 0.9 });
export const brassMat = () => std({ color: COL.BRASS, metalness: 0.75, roughness: 0.35 });
export const silverMat = () => std({ color: COL.SILVER, metalness: 0.9, roughness: 0.15, emissive: 0x30363c, emissiveIntensity: 0.4 });
export const glassMat = (op = 0.18) => std({ color: COL.GLASS, transparent: true, opacity: op, metalness: 0.3, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });

// ---------------------------------------------------------------------------------------------------------------------------- physics
const K = P.constants;
export const C2 = (K.h_J_s * K.c_m_per_s) / K.k_J_per_K * 1e6;               // um K, h c / k
const solve = (n) => { let x = n; for (let i = 0; i < 200; i++) x = n * (1 - Math.exp(-x)); return x; };
export const XL = solve(5), XN = solve(3);                                     // peaks per wavelength and per frequency
export const B = C2 / XL;                                                       // um K, 2897.77
export const SIG = (2 * Math.PI ** 5 * K.k_J_per_K ** 4) / (15 * K.h_J_s ** 3 * K.c_m_per_s ** 2);
export const A_RAD = (4 * SIG) / K.c_m_per_s;                                   // J m^-3 K^-4
export const planck = (l, T) => Math.pow(l, -5) / Math.expm1(Math.min(C2 / (l * T), 700));   // per wavelength, l in um, relative units
export const wien = (l, T) => Math.pow(l, -5) * Math.exp(-Math.min(C2 / (l * T), 700));
// integral from x to infinity of u^3 / (e^u - 1) du (its series); the share of sigma T^4 between a and b um
function tail(x) { let s = 0; for (let n = 1; n < 200; n++) { const e = Math.exp(-n * x); if (e === 0) break; s += e * (x ** 3 / n + 3 * x ** 2 / n ** 2 + 6 * x / n ** 3 + 6 / n ** 4); } return s; }
export const share = (T, a, b) => ((tail(C2 / (b * T)) - tail(C2 / (a * T))) * 15) / Math.PI ** 4;
export const VIS = P.visible_band_um.band;

// --------------------------------------------------------------------------------------------------------------------------- colours
// DRAWN: the colour of a black body at T (Tanner Helland's fit to the black-body colours, as the film's C02); a screen cannot show it exactly
export function bbRGB(T) {
  const t = T / 100; let r, g, b;
  r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  return [clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255];
}
// DRAWN: how bright a glowing body looks at T (T^4, squeezed so that a dark-red 800 K body and a white 6000 K one both show)
export const glowK = (T) => clamp(Math.pow(Math.max(0, T - 700) / 2300, 0.9), 0, 1);
// DRAWN: a display colour for a wavelength in um (violet to red; outside the visible a dim red or violet)
export function wlRGB(l) {
  const n = l * 1000; let r = 0, g = 0, b = 0;
  if (n < 440) { r = (440 - n) / 60; b = 1; } else if (n < 490) { g = (n - 440) / 50; b = 1; } else if (n < 510) { g = 1; b = (510 - n) / 20; }
  else if (n < 580) { r = (n - 510) / 70; g = 1; } else if (n < 645) { r = 1; g = (645 - n) / 65; } else { r = 1; }
  const f = n < 380 ? 0.35 : n < 420 ? 0.35 + (0.65 * (n - 380)) / 40 : n > 780 ? 0.35 : n > 700 ? 0.35 + (0.65 * (780 - n)) / 80 : 1;
  return [clamp(r, 0, 1) * f, clamp(g, 0, 1) * f, clamp(b, 0, 1) * f];
}
export const css = (rgb, k = 1, a = 1) => `rgba(${Math.round(255 * clamp(rgb[0] * k, 0, 1))},${Math.round(255 * clamp(rgb[1] * k, 0, 1))},${Math.round(255 * clamp(rgb[2] * k, 0, 1))},${a})`;

// --------------------------------------------------------------------------------------------------------------------------- objects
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
// a flat panel carrying a canvas the device redraws (a chart); draw(fn) with fn(g, w, h)
export function panel(w, h, px = 640) {
  const c = document.createElement("canvas"); c.width = px; c.height = Math.round((px * h) / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.draw = (fn) => { fn(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; };
  return m;
}
// a polyline that can be re-set every frame (n points at most)
export function polyline(col, n, op = 1) {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * n), 3)); g.setDrawRange(0, 0);
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); l.frustumCulled = false;
  l.set = (pts) => { const a = g.attributes.position; const m = Math.min(n, pts.length); for (let i = 0; i < m; i++) a.setXYZ(i, pts[i][0], pts[i][1], pts[i][2]); a.needsUpdate = true; g.setDrawRange(0, m); return l; };
  return l;
}
// a thin rod from a to b (a beam); set(a, b) moves it
const UP = new THREE.Vector3(0, 1, 0);
export function rod(mat, r = 0.02) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8, 1, true), mat); m.frustumCulled = false;
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), d = new THREE.Vector3();
  m.set = (a, b) => { va.fromArray(a); vb.fromArray(b); d.subVectors(vb, va); const L = d.length(); m.visible = L > 1e-4; if (!m.visible) return m;
    m.position.copy(va).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); return m; };
  return m;
}
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// a pool of small glowing balls (instanced); put(i, x, y, z, scale) then flush(n)
export function balls(r, cap, col) {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: col }), cap); im.frustumCulled = false; im.count = 0;
  const m4 = new THREE.Matrix4();
  return { obj: im, put(i, x, y, z, s = 1) { m4.makeScale(s, s, s); m4.setPosition(x, y, z); im.setMatrixAt(i, m4); }, flush(n) { im.count = n; im.instanceMatrix.needsUpdate = true; } };
}
// fold a coordinate into [-h, h] by a triangle wave: a straight path folded this way IS a mirror reflection
export const fold = (u, h) => { const p = (((u + h) / (2 * h)) % 2 + 2) % 2; return -h + 2 * h * (p <= 1 ? p : 2 - p); };

// a chart axis helper on a canvas: log or linear x in um
export function axis(w, h, x0, x1, log, pad = { l: 36, r: 14, t: 14, b: 30 }) {
  const X = (l) => pad.l + (w - pad.l - pad.r) * (log ? Math.log(l / x0) / Math.log(x1 / x0) : (l - x0) / (x1 - x0));
  const Y = (v) => h - pad.b - (h - pad.t - pad.b) * v;
  return { X, Y, pad, inv: (px) => (log ? x0 * Math.pow(x1 / x0, (px - pad.l) / (w - pad.l - pad.r)) : x0 + ((x1 - x0) * (px - pad.l)) / (w - pad.l - pad.r)) };
}
