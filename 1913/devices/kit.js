// 1913 lab: shared pieces for the devices (not a device itself).  Look as in the episode's clips: dark ground, chalk, gold, liquid
// helium pale blue, lead grey, mercury silver, copper, brass, glass; the current as cream dots running along the wire.
import { THREE, LANG } from "../lab.js";

export const COL = { CHALK: 0xede6d6, GOLD: 0xe8c15a, ICE: 0x9fe3ff, HE: 0x7fc8ff, H2: 0xe8f2ff, AIR: 0x9db8e2, CU: 0xd08a52, PB: 0x8a909a,
  SN: 0xc9ccd2, HG: 0xd9dde4, HOT: 0xff7a2a, RED: 0xee5a4a, TEAL: 0x56d6ea, DIM: 0x5f5b53, DOT: 0xfff1cf, BRASS: 0xcfa64e, DARK: 0x2c2d33,
  GLASS: 0xcfe2ee, IRON: 0x6a6f76, WOOD: 0x8a7a5a };
export const css = (c) => "#" + c.toString(16).padStart(6, "0");
export const zh = (a, b) => (LANG === "zh" ? a : b);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const num = (x, d = 0) => (Number.isFinite(x) ? x.toLocaleString(LANG === "zh" ? "zh-CN" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–");
// a number in powers of ten: 3.8 × 10⁻⁸
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
export function sci(x, d = 1) {
  if (!Number.isFinite(x) || x === 0) return String(x);
  const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e;
  if (e >= -2 && e <= 4) return num(x, Math.max(0, d - e));
  return `${m.toFixed(d)} × 10${String(e).split("").map((c) => SUP[c]).join("")}`;
}
// a duration from seconds: µs, ms, s, min, h, days
export function dur(s) {
  if (!Number.isFinite(s)) return "–";
  const u = LANG === "zh" ? { us: " 微秒", ms: " 毫秒", s: " 秒", min: " 分钟", h: " 小时", d: " 天" } : { us: " µs", ms: " ms", s: " s", min: " min", h: " h", d: " days" };
  if (s < 1e-3) return num(s * 1e6, s < 1e-5 ? 1 : 0) + u.us;
  if (s < 1) return num(s * 1e3, s < 1e-2 ? 1 : 0) + u.ms;
  if (s < 120) return num(s, s < 10 ? 1 : 0) + u.s;
  if (s < 7200) return num(s / 60, 0) + u.min;
  if (s < 3 * 86400) return num(s / 3600, s < 36000 ? 1 : 0) + u.h;
  return num(s / 86400, 0) + u.d;
}
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const std = (o) => new THREE.MeshStandardMaterial(o);
export const brassMat = () => std({ color: COL.BRASS, metalness: 0.75, roughness: 0.35 });
export const darkMat = () => std({ color: COL.DARK, roughness: 0.9 });
export const glassMat = (op = 0.13) => new THREE.MeshStandardMaterial({ color: COL.GLASS, transparent: true, opacity: op, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
export const liquidMat = (col, op = 0.3) => new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: op, roughness: 0.05, depthWrite: false,
  emissive: new THREE.Color(col).multiplyScalar(0.25) });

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
// a short text label on a sprite that faces the camera; set(text) redraws it
export function label(text, col = COL.CHALK, h = 0.26) {
  const c = document.createElement("canvas"); const g = c.getContext("2d"); const px = 64;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })); sp.renderOrder = 20;
  let last = null;
  sp.set = (t, cc = col) => {
    if (t === last) return sp; last = t;
    const font = `${px}px Georgia, 'Times New Roman', 'Songti SC', 'SimSun', serif`;
    g.font = font; const w = Math.ceil(g.measureText(t).width) + 16;
    c.width = w; c.height = px + 20; g.font = font; g.fillStyle = css(cc); g.textBaseline = "middle"; g.fillText(t, 8, c.height / 2 + 2);
    tex.dispose(); const nt = new THREE.CanvasTexture(c); nt.colorSpace = THREE.SRGBColorSpace; sp.material.map = nt; sp.material.needsUpdate = true;
    sp.scale.set(h * c.width / c.height, h, 1); return sp;
  };
  return sp.set(text);
}
// a flat panel carrying a canvas the device redraws (a chart); draw(fn(g, w, h)) then the texture updates
export function panel(w, h, px = 512) {
  const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  m.draw = (fn) => { fn(c.getContext("2d"), c.width, c.height); tex.needsUpdate = true; };
  return m;
}
// a thin rod from a to b; set(a, b) moves it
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
// a polyline with a fixed number of points; set(fn(i) -> [x, y, z], count) rewrites it
export function poly(n, col, op = 1) {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * n), 3));
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); l.frustumCulled = false;
  l.set = (fn, count = n) => { const a = g.attributes.position; for (let i = 0; i < count; i++) { const p = fn(i); a.setXYZ(i, p[0], p[1], p[2]); } g.setDrawRange(0, count); a.needsUpdate = true; return l; };
  return l;
}
// a tube along a function f(u) -> [x, y, z], u in [0, 1]
export function tubeAlong(f, rad, mat, seg = 200, closed = false) {
  class FC extends THREE.Curve { getPoint(u, o = new THREE.Vector3()) { return o.fromArray(f(u)); } }
  return new THREE.Mesh(new THREE.TubeGeometry(new FC(), seg, rad, 8, closed), mat);
}
// current dots: n dots along f(u), moved by a phase (fractions of the path); put(phase, op, count)
const SPH = new THREE.SphereGeometry(1, 10, 8);
export function dots(f, n, rad, col = COL.DOT) {
  const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1, depthWrite: false });
  const I = new THREE.InstancedMesh(SPH, m, n); I.frustumCulled = false; I.renderOrder = 6;
  const M4 = new THREE.Matrix4();
  I.put = (phase, op = 1, count = n) => {
    m.opacity = clamp(op, 0, 1); I.visible = op > 0.003; let k = 0;
    for (let i = 0; i < count; i++) { const u = ((i / count + phase) % 1 + 1) % 1; const p = f(u); M4.makeScale(rad, rad, rad); M4.setPosition(p[0], p[1], p[2]); I.setMatrixAt(k++, M4); }
    I.count = k; I.instanceMatrix.needsUpdate = true;
  };
  return I;
}
// a glass dewar (two walls) with a liquid inside: set(level 0..1, col, op)
export function dewar(r, h) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true), glassMat(0.12), 0, h / 2, 0));
  g.add(mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, h * 0.97, 48, 1, true), glassMat(0.1), 0, h / 2 + 0.01, 0));
  g.add(mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), glassMat(0.12), 0, 0.001, 0));
  g.add(mesh(new THREE.TorusGeometry(r, 0.02, 8, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: COL.GLASS, transparent: true, opacity: 0.45 }), 0, h, 0));
  const lm = liquidMat(COL.HE, 0.3);
  const liq = mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 1, 48), lm, 0, 0.5, 0); g.add(liq);
  const surf = mesh(new THREE.CircleGeometry(r * 0.86, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.35, depthWrite: false }), 0, 1, 0);
  g.add(surf);
  g.set = (lv, col = COL.HE, op = 0.3) => { const y = Math.max(0.001, lv * h * 0.95); liq.scale.set(1, y, 1); liq.position.y = y / 2; surf.position.y = y; liq.visible = surf.visible = lv > 0.005;
    lm.color.setHex(col); lm.emissive.setHex(col).multiplyScalar(0.25); lm.opacity = op; };
  return g;
}
// a compass seen from above at an angle: set(angle) turns the needle (0 = along +x)
export function compass(r = 0.42) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r, r, 0.06, 40), darkMat()));
  g.add(mesh(new THREE.TorusGeometry(r, 0.03, 8, 64).rotateX(Math.PI / 2), brassMat(), 0, 0.04, 0));
  const nd = new THREE.Group(); nd.position.y = 0.07; g.add(nd);
  const half = (col, s) => { const sh = new THREE.Shape(); sh.moveTo(0, 0.06); sh.lineTo(s * r * 0.85, 0); sh.lineTo(0, -0.06); sh.lineTo(0, 0.06);
    nd.add(mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }))); };
  half(0xee4a3a, 1); half(0xdfe3ea, -1);
  g.set = (a) => { nd.rotation.y = a; };
  return g;
}
// motes of heat rising from points f(u); put(rate 0..1, t)
export function heat(f, n = 50, col = 0xffa050) {
  let s = 7; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const P = []; for (let i = 0; i < n; i++) P.push([rnd(), rnd(), 0.4 + 0.6 * rnd(), rnd()]);
  const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending });
  const I = new THREE.InstancedMesh(SPH, m, n); I.frustumCulled = false; I.renderOrder = 7;
  const M4 = new THREE.Matrix4();
  I.put = (rate, t) => {
    const vis = Math.round(n * clamp(rate, 0, 1)); let k = 0;
    for (let i = 0; i < vis; i++) { const [u, ph, sp, j] = P[i]; const a = (ph + sp * 0.6 * t) % 1; const b = f(u); const sz = 0.035 * (1 - a) + 0.01;
      M4.makeScale(sz, sz, sz); M4.setPosition(b[0] + 0.15 * Math.sin(6.28 * (j + a)), b[1] + 0.12 + 1.2 * a, b[2]); I.setMatrixAt(k++, M4); }
    I.count = k; I.instanceMatrix.needsUpdate = true;
  };
  return I;
}
