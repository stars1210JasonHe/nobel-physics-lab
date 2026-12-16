// 1910 lab: shared pieces (not a device).  The van der Waals model (the same formulas as ../verify_lab.py, numbers from ../physics.json)
// and the look of the episode's clips: dark ground, glass, brass, chalk, the molecule colours of lib.js.
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";

export const COL = { CHALK: 0xede6d6, GOLD: 0xc9a44c, GOLD2: 0xe8c15a, BRASS: 0xcfa64e, DARK: 0x2c2d33, GLASS: 0xcfe2ee, DIM: 0x7d786b,
  RED: 0xee5a4a, BLUE: 0x7fa8ff, HOT: 0xff8a3a, HG: 0xdfe3ea, LIQ: 0xbfe0ff, VIOLET: 0xb48cff };
// molecule colours: CO2 as in the film's Andrews tube (grey), N2 blue, O2 red, H2 white, water teal, argon gold (1910 lib.js); helium: drawn
export const GCOL = { CO2: 0xa8a69c, N2: 0x9db8e2, O2: 0xee4a3a, H2: 0xf2f2f2, H2O: 0x56d6ea, Ar: 0xc9a44c, He: 0xf7d78a };
export const css = (c) => "#" + c.toString(16).padStart(6, "0");
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const glassMat = (op = 0.13) => new THREE.MeshStandardMaterial({ color: COL.GLASS, transparent: true, opacity: op, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
export const rimMat = (col = COL.GLASS, op = 0.55) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op });
export const brassMat = () => std({ color: COL.BRASS, metalness: 0.7, roughness: 0.35 });
export const darkMat = () => std({ color: COL.DARK, roughness: 0.9 });
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- numbers ----
const K = P.constants;
export const R = K.R_J_per_mol_K, NA = K.N_A_per_mol, ATM = K.atm_Pa, BAR = K.bar_Pa, K0 = K.zero_C_K;
export const GAS = {};
for (const g of ["CO2", "N2", "O2", "Ar", "H2", "He", "H2O"]) {
  const d = P.gases[g], pc = d.pc_bar * BAR;
  const a = 27 * R * R * d.Tc_K * d.Tc_K / (64 * pc), b = R * d.Tc_K / (8 * pc);
  GAS[g] = { ...d, pc, a, b, Vc: 3 * b, d_nm: 1e9 * Math.cbrt(3 * b / (2 * Math.PI * NA)), Zc: pc / (d.rhoc_mol_per_L * 1000 * R * d.Tc_K),
    Tinv: 2 * a / (R * b), Cp: ((g === "He" || g === "Ar" ? P.heat_capacity.degrees_of_freedom.monatomic : P.heat_capacity.degrees_of_freedom.diatomic) / 2 + 1) * R };
}
export const GNAME = {
  CO2: { zh: "二氧化碳", en: "carbon dioxide" }, N2: { zh: "氮", en: "nitrogen" }, O2: { zh: "氧", en: "oxygen" }, Ar: { zh: "氩", en: "argon" },
  H2: { zh: "氢", en: "hydrogen" }, He: { zh: "氦", en: "helium" }, H2O: { zh: "水", en: "water" },
};

// ---- the van der Waals equation in reduced units: p_r = 8 T_r / (3 v - 1) - 3 / v^2 ----
export const pr = (v, T) => 8 * T / (3 * v - 1) - 3 / (v * v);
function bis(f, lo, hi, n = 90) {
  let flo = f(lo);
  for (let i = 0; i < n; i++) { const m = 0.5 * (lo + hi), fm = f(m); if ((fm > 0) === (flo > 0)) { lo = m; flo = fm; } else hi = m; }
  return 0.5 * (lo + hi);
}
function spinodals(T) { const g = (v) => 4 * T * v * v * v - (3 * v - 1) ** 2; return [bis(g, 1 / 3 + 1e-12, 1.0), bis(g, 1.0, 1e4)]; }
function roots(Pp, T, vlo, vhi) {
  const v1 = bis((v) => pr(v, T) - Pp, 1 / 3 + 1e-12, vlo);
  let top = vhi * 2; while (pr(top, T) > Pp) top *= 2;
  return [v1, bis((v) => pr(v, T) - Pp, vhi, top)];
}
const area = (Pp, T, vlo, vhi) => { const [v1, v3] = roots(Pp, T, vlo, vhi); return (8 * T / 3) * Math.log((3 * v3 - 1) / (3 * v1 - 1)) + 3 / v3 - 3 / v1 - Pp * (v3 - v1); };
const CO = new Map();
// equal areas at reduced temperature T (< 1): { p, vl, vg } in reduced units; null at or above the critical temperature
export function coexist(T) {
  if (!(T < 0.9999) || T < 0.3) return null;
  const key = Math.round(T * 1e5); if (CO.has(key)) return CO.get(key);
  const Tk = key / 1e5, [vlo, vhi] = spinodals(Tk);
  const Pp = bis((x) => area(x, Tk, vlo, vhi), Math.max(pr(vlo, Tk), 1e-12), pr(vhi, Tk), 70);
  const [vl, vg] = roots(Pp, Tk, vlo, vhi);
  const out = { p: Pp, vl, vg };
  if (CO.size > 4000) CO.clear(); CO.set(key, out); return out;
}
// the state of one mole of gas g at T (K), V (m3): the equation's pressure (Pa), and where the equal-area line splits it
export function stateOf(g, T, V, useA = true, useB = true) {
  const G = GAS[g], a = useA ? G.a : 0, b = useB ? G.b : 0;
  const pid = R * T / V, pb = b ? R * T / (V - b) : pid, pv = pb - a / (V * V);
  let phase = "gas", xl = 0, pstar = null, Vl = null, Vg = null;
  if (useA && useB) {
    const Tr = T / G.Tc_K;
    if (Tr >= 0.9999) phase = "super";
    else {
      const c = coexist(Tr);
      if (c) { Vl = c.vl * G.Vc; Vg = c.vg * G.Vc; pstar = c.p * G.pc;
        if (V <= Vl) { phase = "liquid"; xl = 1; } else if (V < Vg) { phase = "split"; xl = (Vg - V) / (Vg - Vl); } }
    }
  } else if (useA && !useB && V < 2 * a / (R * T)) phase = "collapse";          // p = RT/V - a/V^2 rises with V below 2a/RT
  return { pid, pb, pv, phase, xl, pstar, Vl, Vg, p: phase === "split" ? pstar : pv };
}
// the equation's boiling point at pressure p (Pa): the temperature where its equal-area pressure equals p; null if p >= p_c
export function boilingT(g, p) {
  const G = GAS[g], target = p / G.pc;
  if (target >= 0.999) return null;
  return G.Tc_K * bis((t) => coexist(t).p - target, 0.31, 0.9998, 40);
}
// the throttle: low-density enthalpy H = Cp T + (b - 2a/RT) p kept across the hole; T in K, p in Pa
export function throttle(g, T1, p1, p2) {
  const G = GAS[g], H = G.Cp * T1 + (G.b - 2 * G.a / (R * T1)) * p1;
  const A = G.Cp, B = G.b * p2 - H, Cc = -2 * G.a * p2 / R;
  return (-B + Math.sqrt(B * B - 4 * A * Cc)) / (2 * A);
}
export const muJT = (g, T) => (2 * GAS[g].a / (R * T) - GAS[g].b) / GAS[g].Cp;      // K per Pa, low pressure

// ---- number formats ----
export const fx = (x, n) => { if (!Number.isFinite(x)) return "–"; const t = x.toFixed(n); return /^-0(\.0*)?$/.test(t) ? t.slice(1) : t.replace(/^-/, "−"); };  // a true minus sign
export const atm = (pPa, n = 1) => (pPa >= 1e5 * ATM ? "≫ 1000 atm" : fx(pPa / ATM, n) + " atm");
export const tC = (TK) => fx(TK - K0, 1) + " °C";

// ---- drawing helpers ----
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
export const dropDisc = () => { DISC = null; };
// a flat panel carrying a canvas the device redraws (a chart, a dial face); draw(fn(g, w, h))
export function panel(w, h, px = 640) {
  const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.draw = (fn) => { fn(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; };
  return m;
}
export const FONT = (px) => `${px}px Georgia, "Songti SC", "Noto Serif SC", "Noto Sans CJK SC", serif`;
// one pool of instanced balls (one molecule = one ball)
export function balls(cap, col, r = 1) {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 14, 10), std({ color: col, roughness: 0.35, emissive: new THREE.Color(col), emissiveIntensity: 0.3 }), cap);
  im.frustumCulled = false; im.count = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  return { obj: im, put(i, x, y, z, sc = 1) { p.set(x, y, z); s.set(sc, sc, sc); m4.compose(p, q, s); im.setMatrixAt(i, m4); },
    flush(n) { im.count = n; im.instanceMatrix.needsUpdate = true; }, color(c) { im.material.color.set(c); im.material.emissive.set(c); } };
}
// a polyline whose points are reset every frame
export function polyline(n, col, op = 0.9) {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); l.frustumCulled = false;
  l.set = (pts) => { const a = g.attributes.position; for (let i = 0; i < n; i++) { const q = pts[Math.min(i, pts.length - 1)]; a.setXYZ(i, q[0], q[1], q[2] || 0); } a.needsUpdate = true; };
  return l;
}
