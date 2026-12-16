// 1908 lab, device "rope": a rope tied to a wall and shaken by hand, the film's C03 (the picture Lippmann's standing light waves start
// from).  The reader sets how fast the hand shakes and how hard the rope is pulled; the wave going out and the wave coming back from the
// wall add up to one that stands still in places.  Numbers: ../physics.js (rope: chosen values), checked by ../verify_lab.py.
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, darkMat, glow, clamp, fmt } from "./kit.js";

const R = P.rope, L = R.L_m;
const SX = 1.5, X0 = -3.0, A = 0.06;                                // drawn units per metre; the hand's place; the hand's swing (drawn)
const cx = (re, im) => [re, im];
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const cexp = (z) => { const e = Math.exp(z[0]); return [e * Math.cos(z[1]), e * Math.sin(z[1])]; };
const csin = (z) => [Math.sin(z[0]) * Math.cosh(z[1]), Math.cos(z[0]) * Math.sinh(z[1])];
function setup(s) {
  const f = clamp(s.f, 0.2, 3), T = clamp(s.T, 2, 20), v = Math.sqrt(T / R.mu_kg_per_m), w = 2 * Math.PI * f;
  const k = cx(w / v, -w / v * R.eta / 2), den = csin(cmul(k, cx(L, 0)));
  // the two travelling parts of sin(k (L - x)) / sin(k L): out = e^{ik(L-x)} / (2i sin kL), back = - e^{-ik(L-x)} / (2i sin kL)
  const d2 = cmul(cx(0, 2), den);
  const out = (x) => cdiv(cexp(cmul(cx(0, 1), cmul(k, cx(L - x, 0)))), d2);
  const back = (x) => { const e = cdiv(cexp(cmul(cx(0, -1), cmul(k, cx(L - x, 0)))), d2); return [-e[0], -e[1]]; };
  const S = (x) => { const a = out(x), b = back(x); return [a[0] + b[0], a[1] + b[1]]; };
  let mx = 0; for (let i = 0; i <= 400; i++) { const z = S(i * L / 400); mx = Math.max(mx, Math.hypot(z[0], z[1])); }
  return { f, T, v, w, lam: v / f, S, out, back, mx };
}

export default {
  id: "1908-rope",
  title: { zh: "绳子上的驻波：去的波和从墙上回来的波叠在一起", en: "A standing wave on a rope: the wave going out and the wave back from the wall add up" },
  view: { pos: [1.2, 2.2, 8.2], target: [0.1, 0, 0], fov: 34, min: 4, max: 20, half: [3.9, 1.7] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <rect x="340" y="40" width="30" height="160" fill="#2c2d33" stroke="none"/><circle cx="40" cy="120" r="14" fill="#ede6d6" stroke="none"/>
    <path d="M40 120 C 90 40, 140 40, 190 120 S 290 200, 340 120" stroke="#c9a44c"/><path d="M40 120 C 90 200, 140 200, 190 120 S 290 40, 340 120" stroke="#c9a44c" opacity="0.35"/>
    <circle cx="190" cy="120" r="7" stroke="#ede6d6"/><circle cx="340" cy="120" r="7" stroke="#ede6d6"/></svg>`,
  controls: [
    { type: "slider", id: "f", label: { zh: "手每秒抖几次", en: "Hand shakes per second" }, min: 0.2, max: 3, step: 0.005, value: 1.875, fmt: (v) => v.toFixed(3) + zh(" 次/秒", " Hz") },
    { type: "slider", id: "T", label: { zh: "绳子拉得多紧（张力）", en: "How hard the rope is pulled (tension)" }, min: 2, max: 20, step: 0.1, value: 5, fmt: (v) => v.toFixed(1) + zh(" 牛", " N") },
    { type: "toggle", id: "parts", value: false, label: { zh: "分开画去的波和回来的波", en: "Draw the outgoing and returning waves apart" },
      labelOn: { zh: "上面是去的波，下面是回来的波，中间是两者之和（再点一下收起）", en: "Above: going out; below: coming back; between: their sum (tap: hide)" } },
  ],
  readouts: [
    { id: "amp", label: { zh: "绳子最大摆幅 ÷ 手的摆幅", en: "Widest swing ÷ the hand's swing" }, cls: "gold" },
    { id: "v", label: { zh: "波速 √(T/μ) · 波长", en: "Wave speed √(T/μ) · wavelength" } },
    { id: "still", label: { zh: "不动的点：从墙起每隔半个波长", en: "Still points: from the wall, every half wavelength" } },
    { id: "near", label: { zh: "最近的驻波频率 m·v/(2L)", en: "Nearest standing rate m·v/(2L)" } },
  ],
  read(s) {
    const p = setup(s), half = p.lam / 2, n = Math.floor(L / half + 1e-9) + 1;
    const m = Math.max(1, Math.round(p.f * 2 * L / p.v)), fm = m * p.v / (2 * L);
    return {
      amp: fmt(p.mx, 1) + " ×",
      v: `${fmt(p.v, 2)} ${zh("米/秒", "m/s")} · ${fmt(p.lam, 2)} ${zh("米", "m")}`,
      still: zh(`每 ${fmt(half, 2)} 米一个，绳上共 ${n} 个（含墙）`, `one every ${fmt(half, 2)} m, ${n} on the rope (the wall included)`),
      near: zh(`第 ${m} 个：${fmt(fm, 3)} 次/秒`, `no. ${m}: ${fmt(fm, 3)} Hz`),
    };
  },
  foot: {
    zh: "这是影片开头的比喻，数值是为画图选的：绳长 4 米，每米 0.2 千克，有一点阻尼。计算：波速 v = √(T/μ)。手在一端做简谐振动，墙把另一端固定。稳态 y = Re[A·sin k(L−x)/sin kL·e^(iωt)]，它正是一列去的波加一列在墙上反了号回来的波。离墙 λ/2 的整数倍处几乎不动。L 恰好是半波长的整数倍时摆幅最大，频率 f = m·v/(2L)。李普曼的光也一样：入射光和镜子反射的光在胶层里叠成驻波，不动的面每隔半个波长一个。画出来的：手的摆幅画得夸大，绳子按比例。",
    en: "This is the picture the film opens with; the numbers are a choice for the drawing: a rope 4 m long, 0.2 kg per metre, a little damping. Computed: wave speed v = √(T/μ); the hand moves one end to and fro, the wall holds the other; the steady motion y = Re[A·sin k(L−x)/sin kL·e^(iωt)] is exactly a wave going out plus one coming back with its sign flipped at the wall. Whole numbers of λ/2 from the wall, the rope hardly moves; the swing is largest when L holds a whole number of half waves, at f = m·v/(2L). Lippmann's light does the same: the light going in and the light the mirror sends back add up in the layer to a standing wave, its still planes half a wavelength apart. Drawn: the hand's swing exaggerated, the rope to scale.",
  },

  create(ctx) {
    const { scene, tier } = ctx;
    const NS = [100, 160, 220][tier], NR = tier ? 8 : 6;
    const wall = mesh(new THREE.BoxGeometry(0.4, 3.4, 1.6), std({ color: 0x3a3b42, roughness: 0.9 }), X0 + L * SX + 0.2, 0, 0); scene.add(wall);
    scene.add(mesh(new THREE.BoxGeometry(7.2, 0.06, 1.6), darkMat(), 0.1, -1.6, 0));
    const ring = mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 16), brassMat(), X0 + L * SX + 0.02, 0, 0); ring.rotation.y = Math.PI / 2; scene.add(ring);
    // the rope: a tube whose vertices are moved each frame
    const geo = new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(X0, 0, 0), new THREE.Vector3(X0 + L * SX, 0, 0)), NS, 0.035, NR, false);
    const base = geo.attributes.position.array.slice();
    const rope = new THREE.Mesh(geo, std({ color: COL.GOLD, roughness: 0.6, metalness: 0.1 })); rope.frustumCulled = false; scene.add(rope);
    const hand = mesh(new THREE.SphereGeometry(0.17, 20, 14), std({ color: COL.CHALK, roughness: 0.6 })); scene.add(hand);
    const lineOf = (col) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((NS + 1) * 3), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.9 })); l.frustumCulled = false; scene.add(l); return l; };
    const lOut = lineOf(0xff9a6a), lBack = lineOf(0x7ab8ff);
    const nodes = []; for (let i = 0; i < 40; i++) { const g = glow(COL.CHALK, 0.22, 0.8); g.visible = false; scene.add(g); nodes.push(g); }
    let ph = 0, sep = 0;
    return {
      update(dt, t, s) {
        const p = setup(s);
        ph += dt * p.w; sep += ((s.parts ? 1 : 0) - sep) * Math.min(1, dt * 3);
        const e = [Math.cos(ph), Math.sin(ph)], re = (z) => z[0] * e[0] - z[1] * e[1];
        const pos = geo.attributes.position.array;
        for (let i = 0; i < pos.length; i += 3) { const x = (base[i] - X0) / SX; pos[i + 1] = base[i + 1] + A * re(p.S(clamp(x, 0, L))); }
        geo.attributes.position.needsUpdate = true;
        rope.material.opacity = 1; hand.position.set(X0 - 0.1, A * e[0], 0);
        const set = (l, fn, off) => { const a = l.geometry.attributes.position; for (let i = 0; i <= NS; i++) { const x = i * L / NS; a.setXYZ(i, X0 + x * SX, off + A * re(fn(x)), 0.05); } a.needsUpdate = true; };
        lOut.visible = lBack.visible = sep > 0.02; lOut.material.opacity = lBack.material.opacity = 0.9 * sep;
        if (lOut.visible) { set(lOut, p.out, 0.85 * sep); set(lBack, p.back, -0.85 * sep); }
        const half = p.lam / 2;
        nodes.forEach((g, m) => { const x = L - m * half; g.visible = x >= -1e-9; if (g.visible) g.position.set(X0 + x * SX, 0, 0.06); });
      },
    };
  },
};
