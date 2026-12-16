// 1901 lab: small helpers shared by the three devices (not a device itself; devices/index.js does not list it).
// Look of the 1901 film: dark ground, chalk, gold photons, blue electrons, green glass glow, yellow-green screen.
import { THREE } from "../lab.js";

export const COL = { BG: 0x101114, CHALK: 0xede6d6, GOLD: 0xc9a44c, ELEC: 0x9fd3ff, GLASS_GLOW: 0x78eb8c, SCREEN_GLOW: 0xcdf578,
  FLESH: 0xd9a58c, BONE: 0xede6d6, DARK: 0x3a3a40 };

const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
export const sci = (x, d = 2) => {                                  // 2.4 × 10⁻¹¹
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e;
  const ms = m.toFixed(d - 1);
  if (ms.startsWith("10")) return sci(x * 1.0000001, d);
  return `${ms} × 10${String(e).split("").map((c) => SUP[c]).join("")}`;
};
// a fraction as a percentage with three significant figures; very small ones in powers of ten
export const pct = (T) => {
  if (T >= 0.9995) return (100 * T).toFixed(1) + " %";
  if (T >= 1e-3) return (100 * T).toPrecision(3) + " %";
  if (T >= 1e-5) return (100 * T).toPrecision(2) + " %";
  return sci(100 * T) + " %";
};
export const clampI = (v, n) => Math.max(0, Math.min(n - 1, Math.round(+v || 0)));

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

// a cloud of glowing dots; per-dot brightness through the colour attribute (additive: black = invisible)
export function dots(n, size) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  const m = new THREE.PointsMaterial({ size, map: disc(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
}

// a text label that always faces the camera
export function label(text, h = 0.32, color = "#ede6d6") {
  const c = document.createElement("canvas"), g = c.getContext("2d"), px = 64;
  g.font = `${px}px Georgia, "Songti SC", "Noto Serif SC", serif`;
  const w = Math.ceil(g.measureText(text).width) + 16; c.width = w; c.height = px + 24;
  g.font = `${px}px Georgia, "Songti SC", "Noto Serif SC", serif`; g.fillStyle = color; g.textBaseline = "middle"; g.fillText(text, 8, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(h * c.width / c.height, h, 1); s.userData.tex = t; return s;
}

// the 1895 discharge tube: the outline measured on the film's reference photograph (1 unit = 100 px there), scaled by k.
// Returns radius(x) for x from 0 (neck tip) to LEN; the cathode disc sits at XC, the side arm with the anode at XS.
export function tubeProfile(k) {
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const r = (x) => {
    const px = 235 + 100 * x / k;
    if (px < 235) return 0;
    if (px < 290) { const u = (px - 235) / 55; return k * 0.67 * Math.sqrt(1 - (1 - u) * (1 - u)); }
    if (px < 430) return k * 0.67;
    if (px < 600) return k * (67 + 98 * smooth(430, 600, px)) / 100;
    if (px < 1740) return k * (165 + 54 * (px - 600) / 1140) / 100;
    if (px < 1850) { const u = (px - 1740) / 110; return k * 2.19 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.5)), 1 / 2.5); }
    return 0;
  };
  return { r, LEN: k * 16.15, XC: k * 1.65, XS: k * 9.25 };
}
export function tubeMesh(k, glassMat) {
  const T = tubeProfile(k), prof = [];
  for (let x = 0; x <= T.LEN + 1e-6; x += T.LEN / 160) prof.push(new THREE.Vector2(Math.max(T.r(x), 0.001), x));
  prof.push(new THREE.Vector2(0.001, T.LEN));
  const g = new THREE.LatheGeometry(prof, 64); g.rotateZ(-Math.PI / 2);   // the axis along +x
  return { mesh: new THREE.Mesh(g, glassMat), ...T };
}
