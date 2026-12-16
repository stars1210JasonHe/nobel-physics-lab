// 1909 lab: shared pieces for the devices (not a device itself).  Look as in the episode's clips: dark ground, chalk, gold charge,
// teal fields, wave blue fronts, sea blue, copper wire, brass, tin.
import { THREE, LANG } from "../lab.js";

export const COL = { CHALK: 0xede6d6, GOLD: 0xe8c15a, TEAL: 0x56d6ea, RED: 0xee5a4a, BLUE: 0x7fa8ff, DIM: 0x5f5b53, SEA: 0x2f6f8f,
  EARTH: 0x3a3a34, COPPER: 0xd08a52, SPARK: 0xbfe2ff, WAVE: 0x9fd8ff, LIGHT: 0xffe9a0, BRASS: 0xcfa64e, TIN: 0xd2d6dc, WOOD: 0x8a7a5a,
  DARK: 0x2c2d33, GLASS: 0xcfe2ee, HOT: 0xff8a3a };
export const css = (c) => "#" + c.toString(16).padStart(6, "0");
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const num = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–");
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const brassMat = () => std({ color: COL.BRASS, metalness: 0.75, roughness: 0.35 });
export const darkMat = () => std({ color: COL.DARK, roughness: 0.9 });
export const tinMat = () => std({ color: COL.TIN, metalness: 0.25, roughness: 0.45, emissive: 0x30343a });
export const woodMat = () => std({ color: COL.WOOD, roughness: 0.8 });
export const copperMat = () => std({ color: COL.COPPER, metalness: 0.6, roughness: 0.4 });
export const glassMat = (op = 0.16) => new THREE.MeshStandardMaterial({ color: COL.GLASS, transparent: true, opacity: op, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });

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

// a thin rod from a to b (a wire, a mast, a ray); set(a, b) moves it
const UP = new THREE.Vector3(0, 1, 0);
export function rod(mat, r = 0.02, seg = 8) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, seg, 1, false), mat); m.frustumCulled = false;
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), d = new THREE.Vector3();
  m.set = (a, b) => {
    va.fromArray(a); vb.fromArray(b); d.subVectors(vb, va); const L = d.length();
    m.visible = L > 1e-4; if (!m.visible) return m;
    m.position.copy(va).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); return m;
  };
  return m;
}

// a polyline with a fixed number of points; set(fn(i) -> [x, y, z]) rewrites it
export function poly(n, col, op = 1) {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); l.frustumCulled = false;
  l.set = (fn, count = n) => { const a = g.attributes.position; for (let i = 0; i < count; i++) { const p = fn(i); a.setXYZ(i, p[0], p[1], p[2]); } g.setDrawRange(0, count); a.needsUpdate = true; return l; };
  return l;
}

// a coil: a tube along a helix about the x axis (turns, radius, length), centred on the origin
export function coil(mat, turns = 6, r = 0.32, len = 0.9, tube = 0.03) {
  const pts = []; const N = turns * 24;
  for (let i = 0; i <= N; i++) { const a = (i / 24) * 2 * Math.PI; pts.push(new THREE.Vector3(-len / 2 + len * i / N, r * Math.cos(a), r * Math.sin(a))); }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, tube, 6, false), mat);
}

// a short text label (numbers and units only, so no font question) on a sprite that faces the camera
export function label(text, col = COL.CHALK, h = 0.26) {
  const c = document.createElement("canvas"); const g = c.getContext("2d"); const px = 64;
  g.font = `${px}px Georgia, 'Times New Roman', serif`; const w = Math.ceil(g.measureText(text).width) + 16;
  c.width = w; c.height = px + 20; g.font = `${px}px Georgia, 'Times New Roman', serif`; g.fillStyle = css(col); g.textBaseline = "middle"; g.fillText(text, 8, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })); sp.renderOrder = 20;
  sp.scale.set(h * c.width / c.height, h, 1); return sp;
}

// a flat panel carrying a canvas the device redraws (a chart); draw(fn(g, w, h)) then the texture updates
export function panel(w, h, px = 512) {
  const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.draw = (fn) => { fn(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; };
  return m;
}

// a wavefront: an arc of a circle (in the x-y plane) of radius r about (cx, cy), from angle a0 to a1; set(cx, cy, r, op)
export function front(col, a0 = -1.2, a1 = 1.2, n = 40) {
  const l = poly(n, col, 0);
  l.put = (cx, cy, r, op, z = 0) => { l.set((i) => { const a = a0 + (a1 - a0) * i / (n - 1); return [cx + r * Math.cos(a), cy + r * Math.sin(a), z]; }); l.material.opacity = clamp(op, 0, 1); l.visible = op > 0.004; };
  return l;
}
