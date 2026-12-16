// 1907 lab: shared pieces for the devices (not a device itself).  Look as in the episode's clips: dark ground, chalk, gold beams, silvered
// mirrors, brass, the grey stone slab on mercury.
import { THREE, LANG } from "../lab.js";

export const COL = { CHALK: 0xede6d6, GOLD: 0xc9a44c, BRASS: 0xcfa64e, DARK: 0x2c2d33, STONE: 0x8c826c, HG: 0x9fb0c2, IRON: 0x3a3b40,
  BEAM: 0xffd27a, BEAM_E: 0xffb84a, SILVER: 0xdfe6ec, GLASS: 0xcfe2ee, STAR: 0xffb070, DIM: 0x7d786b };
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const brassMat = () => std({ color: COL.BRASS, metalness: 0.75, roughness: 0.35 });
export const darkMat = () => std({ color: COL.DARK, roughness: 0.9 });
export const silverMat = () => std({ color: COL.SILVER, metalness: 0.9, roughness: 0.15, emissive: 0x30363c, emissiveIntensity: 0.4 });
export const glassMat = (op = 0.45) => std({ color: COL.GLASS, transparent: true, opacity: op, metalness: 0.4, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
export const beamMat = (col = COL.BEAM, emi = COL.BEAM_E, op = 0.85) =>
  std({ color: col, emissive: emi, emissiveIntensity: 1.0, roughness: 0.4, transparent: true, opacity: op, depthWrite: false });
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const fmt = (x, n) => x.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US", { minimumFractionDigits: n, maximumFractionDigits: n });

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

// a thin glowing rod from a to b (a light beam); set(a, b) moves it
const UP = new THREE.Vector3(0, 1, 0);
export function rod(mat, r = 0.018) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8, 1, true), mat); m.frustumCulled = false;
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), d = new THREE.Vector3();
  m.set = (a, b) => {
    va.fromArray(a); vb.fromArray(b); d.subVectors(vb, va); const L = d.length();
    m.visible = L > 1e-4; if (!m.visible) return m;
    m.position.copy(va).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); return m;
  };
  return m;
}

// a flat panel carrying a canvas the device redraws (an eyepiece view, a chart); draw(g, w, h) then up()
export function panel(w, h, px = 512) {
  const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  m.draw = (fn) => { fn(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; };
  m.dispose = () => tex.dispose();
  return m;
}

// wavelength (nm) to a display colour (drawn: a screen cannot show a spectral line)
export function nmRGB(nm) {
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = -(nm - 645) / 65; } else { r = 1; }
  return [r, g, b];
}
export const css = (rgb, k = 1) => `rgb(${Math.round(255 * clamp(rgb[0] * k, 0, 1))},${Math.round(255 * clamp(rgb[1] * k, 0, 1))},${Math.round(255 * clamp(rgb[2] * k, 0, 1))})`;

// the light sources the lab offers, from physics.json: the three cadmium lines of 1892-93 (air, 15 C, 760 mm) and the 1887 paper's yellow
export function lines(P) {
  const W = P.cadmium_1895.waves_per_m, Y = P.mm1887.arm_m / P.mm1887.arm_waves;
  return [
    { v: "red", nm: 1e9 / W.red, perM: W.red, label: { zh: "镉的红线", en: "cadmium red" } },
    { v: "green", nm: 1e9 / W.green, perM: W.green, label: { zh: "镉的绿线", en: "cadmium green" } },
    { v: "blue", nm: 1e9 / W.blue, perM: W.blue, label: { zh: "镉的蓝线", en: "cadmium blue" } },
    { v: "yellow", nm: Y * 1e9, perM: 1 / Y, label: { zh: "1887 年论文的黄光", en: "the 1887 paper's yellow" } },
  ];
}
