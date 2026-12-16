// 1905 lab: physics and drawing helpers shared by the devices (not a device itself; devices/index.js does not list it).
// Physics: pure functions of the numbers in ../physics.js (built from ../physics.json, recomputed by ../verify_lab.py).
// Look of the 1905 film: dark ground, chalk, blue electrons, glass tube with a metal cap and an aluminium window, green phosphor glow.
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";

export const COL = { BG: 0x101114, CHALK: 0xede6d6, GOLD: 0xc9a44c, ELEC: 0x9fd3ff, GLASS: 0xcfe2ee, METAL: 0xb7c0c8, CAP: 0x8e8a80,
  FOIL: 0xe8ecef, PHOS: 0x6dff7a, PLUS: 0xffa64d, MAG_N: 0xc8463c, MAG_S: 0x3c6ec8, AIR: 0xa8a69c, DARK: 0x2c2d33, UV: 0xb57bff };
export const zh = (a, b) => (LANG === "zh" ? a : b);
const K = P.constants;
export const HC = (K.h_J_s * K.c_m_s) / K.e_C * 1e9;                 // 1239.84 eV nm

// ---- speed from the voltage: eV = (gamma - 1) m c^2 ----
export function speed(kv, mc2_keV = K.me_c2_keV) {
  const g = 1 + kv / mc2_keV, b = Math.sqrt(1 - 1 / (g * g));
  return { gamma: g, beta: b, v: b * K.c_m_s };
}

// ---- absorption (Lenard 1903, Table XXXVI; first approximation) ----
const T36 = P.absorption_1903.table_XXXVI;
const PTS = T36.volt.map((v, i) => [v, T36.air[i]]).filter((p) => p[0] >= 1000);   // 1000, 4000, 30000 V
export const V_MIN = PTS[0][0], V_MAX = PTS[PTS.length - 1][0];
// air, cm^-1 at 1 mm of mercury, as a power of V between the table's voltages (straight on log-log axes: INFERRED)
export function alphaAir1mm(volt) {
  const V = Math.max(V_MIN, Math.min(V_MAX, volt));
  for (let i = 0; i < PTS.length - 1; i++) {
    const [v0, a0] = PTS[i], [v1, a1] = PTS[i + 1];
    if (V <= v1) return a0 * Math.pow(V / v0, Math.log(a1 / a0) / Math.log(v1 / v0));
  }
  return PTS[PTS.length - 1][1];
}
// absorbing power over density for a solid, cm^2/g: 3200 at 30 kV, changing with speed as air does
export const kappa = (volt) => P.absorption_1903.ratio_30kV_cm2_per_g * alphaAir1mm(volt) / alphaAir1mm(V_MAX);

// ---- deflection in the chamber: uniform E (plates, + above) and B (magnet, north pole in front) over the field region ----
// electron: the plates pull it up, the magnet pushes it down; a positive ion the other way.  Relativistic Lorentz force, small steps.
export function track(kv, EkVm, BmT, carrier = "e") {
  const G = P.deflect_geometry, q = carrier === "e" ? -K.e_C : K.e_C;
  const m = carrier === "e" ? K.me_kg : K.e_C * (K.M_H_g_per_mol / 1000) / K.F_C_per_mol;   // the hydrogen ion from electrolysis
  const mc2 = m * K.c_m_s * K.c_m_s / K.e_C / 1000;
  const sp = speed(kv, mc2), E = EkVm * 1000, B = BmT / 1000;
  let x = 0, y = 0, px = sp.gamma * m * sp.v, py = 0;
  const pts = [[0, 0]], N = 1200, x0 = G.field_start_m, x1 = x0 + G.field_len_m;
  const dt = G.field_len_m / sp.v / N;
  let wall = false, back = false;
  // straight to the field
  x = x0; pts.push([x, y]);
  for (let i = 0; i < 6 * N && x < x1; i++) {
    const gm = Math.sqrt(1 + (px * px + py * py) / (m * m * K.c_m_s * K.c_m_s)), vx = px / (gm * m), vy = py / (gm * m);
    // F = q (E + v x B), E = (0, -E, 0) (field points down from the + plate above), B = (0, 0, -B)
    px += q * (vy * -B) * dt; py += q * (-E - vx * -B) * dt;
    x += vx * dt; y += vy * dt;
    if (i % 40 === 0) pts.push([x, y]);
    if (Math.abs(y) > G.plate_gap_m / 2) { wall = true; pts.push([x, y]); break; }
    if (vx <= 0) { back = true; pts.push([x, y]); break; }
  }
  let ys = null;
  if (!wall && !back) {
    pts.push([x, y]);
    const gm = Math.sqrt(1 + (px * px + py * py) / (m * m * K.c_m_s * K.c_m_s)), vx = px / (gm * m), vy = py / (gm * m);
    ys = y + (G.screen_m - x) * vy / vx;
    if (Math.abs(ys) > G.chamber_radius_m) { const xw = x + (Math.sign(ys) * G.chamber_radius_m - y) * vx / vy; pts.push([xw, Math.sign(ys) * G.chamber_radius_m]); wall = true; ys = null; }
    else pts.push([G.screen_m, ys]);
  }
  const r = B > 0 ? sp.gamma * m * sp.v / (Math.abs(q) * B) : Infinity;
  return { ...sp, m, r, ys, wall, back, pts };
}

// ---- formatting ----
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
export const sci = (x, d = 2) => {
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e, ms = m.toFixed(d - 1);
  if (ms.startsWith("10")) return sci(x * 1.0000001, d);
  return `${ms} × 10${String(e).split("").map((c) => SUP[c]).join("")}`;
};
export const pct = (T) => {
  if (T >= 0.9995) return "100 %";
  if (T >= 1e-3) return (100 * T).toPrecision(3) + " %";
  if (T >= 1e-12) return sci(100 * T) + " %";
  return zh("几乎为零（小于 10⁻¹⁰ %）", "practically none (under 10⁻¹⁰ %)");
};
export const len = (cm) => (cm >= 100000 ? sci(cm / 100000, 2) + " km" : cm >= 100 ? (cm / 100).toPrecision(3) + " m" : cm >= 1 ? cm.toPrecision(3) + " cm" : (10 * cm).toPrecision(3) + " mm");

// ---- drawing ----
let discTex = null;
export function disc() {
  if (discTex) return discTex;
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.3, "rgba(255,255,255,0.85)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  discTex = new THREE.CanvasTexture(c); discTex.colorSpace = THREE.SRGBColorSpace; return discTex;
}
export function dropDisc() { discTex = null; }
// glowing dots, per-dot colour (additive: black = invisible)
export function dots(n, size) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  const m = new THREE.PointsMaterial({ size, map: disc(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
}
export function glowSprite(col, s) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc(), color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.scale.set(s, s, 1); return sp;
}
// a text label that faces the camera
export function label(text, h = 0.32, color = "#ede6d6") {
  const c = document.createElement("canvas"), g = c.getContext("2d"), px = 64;
  g.font = `${px}px Georgia, "Songti SC", "Noto Serif SC", serif`;
  const w = Math.ceil(g.measureText(text).width) + 16; c.width = w; c.height = px + 24;
  g.font = `${px}px Georgia, "Songti SC", "Noto Serif SC", serif`; g.fillStyle = color; g.textBaseline = "middle"; g.fillText(text, 8, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(h * c.width / c.height, h, 1); s.userData.tex = t; return s;
}
export function relabel(s, text, h, color) {
  const n = label(text, h, color); s.material.map.dispose(); s.material.map = n.userData.tex; s.scale.copy(n.scale); n.material.dispose();
}
export const mats = () => ({
  glass: new THREE.MeshStandardMaterial({ color: COL.GLASS, transparent: true, opacity: 0.13, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide }),
  rim: new THREE.MeshBasicMaterial({ color: COL.GLASS, transparent: true, opacity: 0.55 }),
  metal: new THREE.MeshStandardMaterial({ color: COL.METAL, metalness: 0.75, roughness: 0.35 }),
  cap: new THREE.MeshStandardMaterial({ color: COL.CAP, metalness: 0.7, roughness: 0.4 }),
  foil: new THREE.MeshStandardMaterial({ color: COL.FOIL, metalness: 0.95, roughness: 0.2, emissive: 0x75797d }),
  dark: new THREE.MeshStandardMaterial({ color: COL.DARK, roughness: 0.9 }),
});
export const meshAt = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };

// the discharge tube with the metal cap and the window (the film's lenard.js, shortened): along +x, the window at x = XW.
// Returns the parts and the cathode glow.  The tube is DRAWN, not to scale with the chamber.
export function windowTube(scene, M, XW, len = 3.2, R = 0.62) {
  const g = new THREE.Group(); scene.add(g);
  const X0 = XW - len;
  const cyl = meshAt(new THREE.CylinderGeometry(R, R, len - 0.25, 40, 1, true), M.glass, X0 + (len - 0.25) / 2, 0, 0); cyl.rotation.z = Math.PI / 2; g.add(cyl);
  const endL = meshAt(new THREE.SphereGeometry(R, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.glass, X0, 0, 0); endL.rotation.z = Math.PI / 2; g.add(endL);
  const cath = meshAt(new THREE.CylinderGeometry(R * 0.68, R * 0.68, 0.06, 32), M.metal, X0 + 0.45, 0, 0); cath.rotation.z = Math.PI / 2; g.add(cath);
  const lead = meshAt(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), M.metal, X0 - 0.1, 0, 0); lead.rotation.z = Math.PI / 2; g.add(lead);
  const anode = meshAt(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), M.metal, X0 + len * 0.55, -R - 0.3, 0); g.add(anode);
  const cap = meshAt(new THREE.CylinderGeometry(R + 0.1, R + 0.1, 0.32, 40), M.cap, XW - 0.16, 0, 0); cap.rotation.z = Math.PI / 2; g.add(cap);
  const foil = meshAt(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 28), M.foil, XW + 0.01, 0, 0); foil.rotation.z = Math.PI / 2; g.add(foil);
  const cg = glowSprite(0x8fb4ff, 1.2); cg.position.set(X0 + 0.5, 0, 0); scene.add(cg);
  return { g, cath, foil, cg, X0, XC: X0 + 0.48 };
}
