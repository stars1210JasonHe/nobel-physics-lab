// 1908 lab: shared pieces for the devices (not a device itself).  Look as in the episode's clips: dark ground, chalk text, brass stands,
// glass, mercury, light drawn in its own colour (one wavelength-to-colour map for every device, the film's).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";

export const COL = { CHALK: 0xede6d6, GOLD: 0xc9a44c, BRASS: 0xcfa64e, DARK: 0x2c2d33, GLASS: 0xcfe2ee, HG: 0xc4ccd6, SILVER: 0xdfe6ec,
  ACID: 0x9fd8c8, LAMP: 0xfff2d8, DIM: 0x7d786b, BEAM: 0xffd27a };
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const brassMat = () => std({ color: COL.BRASS, metalness: 0.7, roughness: 0.35 });
export const darkMat = () => std({ color: COL.DARK, roughness: 0.85 });
export const glassMat = (op = 0.16) => std({ color: COL.GLASS, transparent: true, opacity: op, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
export const hgMat = () => std({ color: COL.HG, metalness: 0.35, roughness: 0.22, emissive: 0x5a626c, emissiveIntensity: 0.55 });
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const fmt = (x, n) => x.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US", { minimumFractionDigits: n, maximumFractionDigits: n });
export const NG = P.gelatin.n;
export const VIS = P.visible_nm.range;

// the name of a wavelength (physics.json colour_names: a choice made for the readouts)
const NAME_ZH = { ultraviolet: "紫外", violet: "紫", blue: "蓝", cyan: "青", green: "绿", yellow: "黄", orange: "橙", red: "红", infrared: "红外，看不见" };
const NAME_EN = { ultraviolet: "ultraviolet", violet: "violet", blue: "blue", cyan: "cyan", green: "green", yellow: "yellow", orange: "orange", red: "red", infrared: "infrared, invisible" };
export function nameKey(nm) { let k = "ultraviolet"; for (const [lo, n] of P.colour_names.from_nm) if (nm >= lo) k = n; return k; }
export const nameOf = (nm) => (LANG === "zh" ? NAME_ZH : NAME_EN)[nameKey(nm)];

// wavelength (nm) to a display colour: the film's map (piecewise, gamma 0.8, fading at both ends; dark outside 380-750).  DRAWN: a screen
// cannot show a spectral colour.
export function nmRGB(w) {
  if (w < 380 || w > 750) return [0, 0, 0];
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = -(w - 440) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = -(w - 510) / 20; }
  else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = -(w - 645) / 65; } else { r = 1; }
  const f = w < 420 ? 0.3 + 0.7 * (w - 380) / 40 : w > 700 ? 0.3 + 0.7 * (750 - w) / 50 : 1;
  return [r, g, b].map((v) => Math.pow(Math.max(0, v * f), 0.8));
}
export const css = (rgb, k = 1) => `rgb(${Math.round(255 * clamp(rgb[0] * k, 0, 1))},${Math.round(255 * clamp(rgb[1] * k, 0, 1))},${Math.round(255 * clamp(rgb[2] * k, 0, 1))})`;
// the same map in GLSL (wl(nm) -> rgb)
export const GLSL_WL = `vec3 wl(float w){ float r=0.0,g=0.0,b=0.0;
  if(w<440.0){r=-(w-440.0)/60.0;b=1.0;} else if(w<490.0){g=(w-440.0)/50.0;b=1.0;} else if(w<510.0){g=1.0;b=-(w-510.0)/20.0;}
  else if(w<580.0){r=(w-510.0)/70.0;g=1.0;} else if(w<645.0){r=1.0;g=-(w-645.0)/65.0;} else {r=1.0;}
  float f = w<420.0 ? 0.3+0.7*(w-380.0)/40.0 : (w>700.0 ? 0.3+0.7*(750.0-w)/50.0 : 1.0);
  f *= step(380.0, w) * (1.0 - step(750.0, w));
  return pow(max(vec3(r,g,b)*f, 0.0), vec3(0.8)); }`;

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
export function disposeDisc() { if (DISC) { DISC.dispose(); DISC = null; } }

// a thin glowing rod from a to b (a light beam); set(a, b) moves it
const UP = new THREE.Vector3(0, 1, 0);
export function rod(mat, r = 0.02) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8, 1, true), mat); m.frustumCulled = false;
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), d = new THREE.Vector3();
  m.set = (a, b) => {
    va.fromArray(a); vb.fromArray(b); d.subVectors(vb, va); const L = d.length();
    m.visible = L > 1e-4; if (!m.visible) return m;
    m.position.copy(va).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); return m;
  };
  return m;
}
export const beamMat = (col = COL.BEAM, op = 0.85) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });

// a flat panel carrying a canvas the device redraws (a chart, a view through a lens); draw(fn) then the texture updates
export function panel(w, h, px = 512) {
  const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  m.draw = (fn) => { fn(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; };
  m.disposeTex = () => tex.dispose();
  return m;
}
export const FONT = (px) => `${px}px system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`;
