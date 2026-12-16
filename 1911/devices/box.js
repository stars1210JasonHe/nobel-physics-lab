// 1911 lab, device "box": Wien's thought experiment (the film's C56a, C05, C06, C56b-c, C07r, C10r, C13r; the light pressure of C67-C68; the
// first law of C69; the gas against light of C54).  A box with perfect mirrors for walls holds black-body light; the reader sets the starting
// temperature and pushes the walls in slowly; the light gets hotter and every wave shorter, so wavelength x temperature stays the same.
// The toggle fills the box with a one-atom gas instead.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, clamp, fmt, sci, mesh, std, glow, panel, rng, balls, fold, polyline, B, A_RAD, planck, bbRGB, glowK, wlRGB, css, axis } from "./kit.js";

const MB = P.mirror_box, THIRD = MB.pressure_fraction, GG = MB.gas_gamma, NH = MB.standing_half_waves_drawn;
const S0 = 2.4;                                                       // DRAWN: the side of the starting cube (1 m) in scene units
const C = new THREE.Vector3(-1.35, 0.55, 0);                          // the box's centre
const phys = (s) => {
  const T0 = clamp(s.T0, 1, 1e5), f = clamp(s.side, 0.05, 1);
  const T = s.gas ? T0 * Math.pow(f, -3 * (GG - 1)) : T0 / f;        // light: V T^3 const; gas: V T^(3/2) const (V ~ f^3)
  return { T0, f, T, V: f ** 3, u: A_RAD * T ** 4, u0: A_RAD * T0 ** 4, W: A_RAD * T0 ** 4 * (1 / f - 1) };
};
const PXW = 560, CW = 2.9, CH = 1.75, X0 = 0.1, X1 = 30;
const AX = axis(PXW, Math.round((PXW * CH) / CW), X0, X1, true, { l: 30, r: 40, t: 14, b: 30 });
const frac = (v) => { for (const d of [2, 3, 4, 5, 8, 10, 16, 20, 27, 32, 64]) if (Math.abs(v * d - 1) < 0.004) return `1/${d}`; return null; };

export default {
  id: "1911-box",
  title: { zh: "维恩的镜子盒子：把光压小，它就变热", en: "Wien's mirror box: squeeze the light and it gets hotter" },
  view: { pos: [0.6, 2.4, 9.8], target: [0.15, 0.5, 0], fov: 32, min: 4, max: 20, half: [4.3, 2.2] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2.5">
    <rect x="40" y="40" width="160" height="160" stroke="#dfe9f0" stroke-opacity="0.35" stroke-dasharray="6 5"/>
    <rect x="80" y="80" width="80" height="80" stroke="#dfe9f0"/><g fill="#ffe0a0" stroke="none"><circle cx="100" cy="98" r="4"/><circle cx="140" cy="110" r="4"/><circle cx="118" cy="140" r="4"/><circle cx="96" cy="128" r="4"/><circle cx="146" cy="146" r="4"/></g>
    <g stroke="#e8c15a"><line x1="45" y1="120" x2="72" y2="120"/><path d="M64 113 L74 120 L64 127"/><line x1="195" y1="120" x2="168" y2="120"/><path d="M176 113 L166 120 L176 127"/></g>
    <path d="M230 200 C 250 200 262 150 282 150 C 302 150 320 195 380 200" stroke="#ede6d6" stroke-opacity="0.45" stroke-dasharray="5 4"/>
    <path d="M230 200 C 238 200 246 60 262 60 C 280 60 300 190 380 198" stroke="#ede6d6"/></svg>`,
  controls: [
    { type: "slider", id: "T0", label: { zh: "压之前的温度", en: "Temperature before the squeeze" }, min: 300, max: 3000, step: 10, value: 1000, fmt: (v) => fmt(v, 0) + " K" },
    { type: "slider", id: "side", label: { zh: "盒子的边长（开始时 1 米）", en: "Side of the box (1 m at the start)" }, min: 0.25, max: 1, step: 0.01, value: 0.5, fmt: (v) => fmt(v, 2) + zh(" 米", " m") },
    { type: "toggle", id: "gas", value: false, label: { zh: "换成单原子气体", en: "Fill it with a one-atom gas instead" }, labelOn: { zh: "盒里是气体（再点一下换回光）", en: "A gas in the box (tap for light again)" } },
  ],
  readouts: [
    { id: "T", label: { zh: "现在的温度", en: "Temperature now" }, cls: "gold" },
    { id: "V", label: { zh: "体积", en: "Volume" } },
    { id: "LT", label: { zh: "边长 × 温度", en: "Side × temperature" } },
    { id: "pk", label: { zh: "最亮的波长：压之前 → 现在", en: "Brightest wavelength: before → now" } },
    { id: "up", label: { zh: "能量密度 · 光压（能量密度的三分之一）", en: "Energy density · light pressure (a third of it)" } },
    { id: "W", label: { zh: "推墙做的功，等于光增加的能量", en: "Work done pushing the walls = energy the light gained" } },
  ],
  read(s) {
    const p = phys(s), fr = frac(p.V);
    return {
      T: fmt(p.T, 0) + " K" + zh(`（× ${fmt(p.T / p.T0, 3)}）`, ` (× ${fmt(p.T / p.T0, 3)})`),
      V: fmt(p.V, 3) + zh(" 立方米", " m³") + (fr ? zh(`，开始时的 ${fr}`, `, ${fr} of the start`) : ""),
      LT: fmt(p.f * p.T, 0) + zh(" 米·开", " m·K") + (s.gas ? zh("，变大了", ", it grew") : zh("，没变", ", unchanged")),
      pk: s.gas ? zh("气体没有这条光谱", "a gas has no such spectrum") : `${fmt(B / p.T0, 3)} → ${fmt(B / p.T, 3)}` + zh(" 微米", " μm"),
      up: s.gas ? "–" : `${sci(p.u, 3)} ${zh("焦/立方米", "J/m³")} · ${sci(p.u * THIRD, 3)} ${zh("帕", "Pa")}`,
      W: s.gas ? "–" : sci(p.W, 3) + zh(" 焦", " J"),
    };
  },
  foot: {
    zh: "模型：四壁是完美镜子的密封盒子，慢慢压小。光压是能量密度 u 的三分之一（麦克斯韦，玻尔兹曼，《维德曼年鉴》22 (1884) 第 291–294 页），u = aT⁴，a = 4σ/c。压缩做的功全部变成光的能量，dU = −p dV，所以体积 × 温度³ 不变，边长 × 温度不变。每个波长跟边长一起缩短，所以波长 × 温度不变（片子 4b–4f 节，维恩 1911 年诺贝尔演讲讲的就是这个结果）。例子：体积压到八分之一，温度翻倍，波长减半。压到一半，温度 × 1.260。单原子气体：体积 × 温度^(3/2) 不变，压到一半升温 1.587 倍。常数用今天的值（σ：NIST）。画出来的：开始时 1 米的盒子是片子里的选择，换多大的盒子定律都一样。光点的数目在压缩中不变（光子数 ∝ VT³ 不变），颜色是黑体色的拟合。盒里的驻波画 5 个半波，压缩时个数不变。右边的光谱按现在这条曲线的峰缩放，压之前那条（虚线）按同一比例画。蓝绿色箭头是光压，长度按对数画。",
    en: "Model: a sealed box whose walls are perfect mirrors, squeezed slowly. Light pressure is one third of the energy density u (Maxwell; Boltzmann, <i>Wied. Ann.</i> 22 (1884) pp.291–294), u = aT⁴ with a = 4σ/c; all the work of squeezing goes into the light, dU = −p dV, so volume × temperature³ stays the same and side × temperature stays the same; every wavelength shrinks with the side, so wavelength × temperature stays the same (the film's sections 4b–4f; the result Wien gave in his 1911 Nobel lecture). Examples: one eighth of the volume doubles the temperature and halves the waves; half the volume, temperature × 1.260. A one-atom gas: volume × temperature^(3/2) stays the same; half the volume heats it 1.587 times. Constants: today's values (σ: NIST). Drawn: the 1 m starting box is the film's choice; the laws are the same for any size; the number of light dots does not change in the squeeze (the photon number goes as VT³, which stays the same), their colour is a fit to black-body colours; the standing wave in the box is drawn with 5 half waves and keeps that count; on the right the spectrum is scaled to the present curve's peak, the one before the squeeze (dashed) on the same scale; the teal arrows are the light pressure, drawn on a logarithmic length.",
  },

  create(ctx) {
    const { scene } = ctx;
    // ---- the box: six faint mirror faces, twelve bright edges; the starting size as a dashed ghost ----
    const faceMat = std({ color: COL.GLASS, metalness: 0.6, roughness: 0.15, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
    const box = new THREE.Group(); box.position.copy(C); scene.add(box);
    const F = [[[1, 0, 0], [0, Math.PI / 2, 0]], [[-1, 0, 0], [0, Math.PI / 2, 0]], [[0, 1, 0], [Math.PI / 2, 0, 0]], [[0, -1, 0], [Math.PI / 2, 0, 0]], [[0, 0, -1], [0, 0, 0]], [[0, 0, 1], [0, 0, 0]]];
    const faces = F.map(([n, r], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), i === 5 ? faceMat.clone() : faceMat); m.rotation.set(...r); m.userData.n = n; box.add(m); return m; });
    faces[5].material.opacity = 0.035;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: COL.EDGE, transparent: true, opacity: 0.95 })); box.add(edges);
    const ghost = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(S0, S0, S0)), new THREE.LineDashedMaterial({ color: COL.EDGE, dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0.3 }));
    ghost.computeLineDistances(); ghost.position.copy(C); scene.add(ghost);
    // arrows: gold = the push on four walls (outside), teal = the light pressure (inside), drawn length on a log scale
    const arrow = (col) => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 });
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8), m); sh.position.y = 0.5; g.add(sh);
      const hd = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 12), m); g.add(hd); g.userData = { sh, hd, m }; scene.add(g); return g; };
    const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].map((d) => new THREE.Vector3(...d));
    const push = DIRS.map(() => arrow(COL.GOLD)), pres = DIRS.map(() => arrow(COL.TEAL));
    const UP = new THREE.Vector3(0, 1, 0);
    const setArrow = (a, from, dir, len) => { a.visible = len > 0.02; if (!a.visible) return; a.position.copy(from); a.quaternion.setFromUnitVectors(UP, dir);
      a.userData.sh.scale.y = Math.max(0.01, len - 0.14); a.userData.hd.position.y = len - 0.08; };
    // ---- the light: dots on straight paths folded at the walls; the gas: smaller dots, speed ~ sqrt(T) ----
    const NMAX = 140, dots = balls(0.03, NMAX, 0xffffff); box.add(dots.obj);
    const rnd = rng(1893), D = [...Array(NMAX)].map(() => { const d = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); return { d, p: new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1), sp: 0.85 + 0.3 * rnd() }; });
    const halo = glow(0xffffff, 3.0, 0); halo.position.copy(C); scene.add(halo);
    // ---- the standing wave (5 half waves along x, through the centre) ----
    const wave = polyline(0xbfe8ff, 161, 1); box.add(wave);
    // ---- the spectrum: before (dashed) and now (solid), on one scale ----
    const chart = panel(CW, CH, PXW); chart.position.set(2.75, 0.75, -0.4); scene.add(chart);
    const drawChart = (p, gas) => chart.draw((g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.88)"; g.fillRect(0, 0, w, h);
      const { X, Y } = AX, top = planck(B / p.T, p.T);
      g.strokeStyle = "rgba(237,230,214,0.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(X0), Y(0)); g.lineTo(X(X1), Y(0)); g.moveTo(X(X0), Y(0)); g.lineTo(X(X0), Y(1.08)); g.stroke();
      g.fillStyle = "rgba(237,230,214,0.75)"; g.font = "15px sans-serif"; g.textAlign = "center";
      for (const t of [0.1, 0.3, 1, 3, 10, 30]) { g.fillRect(X(t) - 0.5, Y(0), 1, 5); g.fillText(String(t), X(t), Y(0) + 20); }
      g.textAlign = "right"; g.fillText("μm", w - 4, Y(0) + 5);
      for (let px = Math.ceil(X(0.38)); px < X(0.75); px++) { g.fillStyle = css(wlRGB(AX.inv(px)), 1, 0.5); g.fillRect(px, Y(0) - 6, 1.2, 6); }
      if (gas) return;
      const curve = (T, col, dash) => { g.strokeStyle = col; g.lineWidth = 3; g.setLineDash(dash); g.beginPath(); let first = true;
        for (let px = X(X0); px <= X(X1); px += 2) { const l = AX.inv(px), y = Y(planck(l, T) / top); if (first) { g.moveTo(px, y); first = false; } else g.lineTo(px, y); } g.stroke(); g.setLineDash([]); };
      curve(p.T0, "rgba(237,230,214,0.55)", [7, 6]); curve(p.T, "#ede6d6", []);
      for (const [T, a] of [[p.T0, 0.45], [p.T, 0.9]]) { g.strokeStyle = `rgba(232,193,90,${a})`; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(B / T), Y(0)); g.lineTo(X(B / T), Y(planck(B / T, T) / top)); g.stroke(); g.setLineDash([]); }
    });
    let tier = ctx.tier, last = "", ph = 0, wph = 0, hs = S0 / 2;
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const p = phys(s), gas = !!s.gas;
        const key = `${p.T0}|${p.f}|${gas}`; if (key !== last) { drawChart(p, gas); last = key; }
        hs += (p.f * S0 / 2 - hs) * Math.min(1, dt * 4);          // the walls move to the new size over about half a second
        const sz = 2 * hs; faces.forEach((m) => { m.position.set(m.userData.n[0] * hs, m.userData.n[1] * hs, m.userData.n[2] * hs); m.scale.set(sz, sz, 1); });
        edges.scale.setScalar(sz);
        const T = gas ? p.T0 * Math.pow((hs / (S0 / 2)) ** 3, -(GG - 1)) : p.T0 * (S0 / 2) / hs;   // follows the moving walls
        const c = bbRGB(T), k = glowK(T), col = gas ? new THREE.Color(0x9db8e2) : new THREE.Color(c[0], c[1], c[2]);
        // dots: light runs at one speed (more bounces in a smaller box); gas molecules at a speed ~ sqrt(T)
        const n = [50, 90, 140][tier], vv = gas ? 0.5 * Math.sqrt(T / 1000) : 1.6;
        ph += dt * vv;
        const hi = hs - 0.05;
        for (let i = 0; i < n; i++) { const d = D[i], u = (ph * d.sp) / hi; dots.put(i, hi * fold(d.p.x + d.d.x * u, 1), hi * fold(d.p.y + d.d.y * u, 1), hi * fold(d.p.z + d.d.z * u, 1), gas ? 0.9 : 0.8 + 0.4 * k); }
        dots.flush(n); dots.obj.material.color.copy(col);
        halo.material.color.copy(col); halo.material.opacity = gas ? 0 : 0.12 + 0.35 * k; halo.scale.setScalar(2.6 * hs);
        // the standing wave: NH half waves between the x walls, the count fixed; it beats faster as it gets shorter
        wave.visible = !gas; wph += (dt * 6) / (hs / (S0 / 2));
        const pts = []; for (let i = 0; i <= 160; i++) { const x = -hi + (2 * hi * i) / 160; pts.push([x, 0.4 * hs * Math.sin((NH * Math.PI * (x + hi)) / (2 * hi)) * Math.cos(wph), 0]); } wave.set(pts);
        // arrows
        const pressLen = gas ? 0 : clamp(0.25 + 0.06 * Math.log2(Math.max(1, (A_RAD * T ** 4) / (A_RAD * 300 ** 4))), 0.2, 1.1);
        DIRS.forEach((d, i) => {
          setArrow(pres[i], C.clone().addScaledVector(d, Math.max(0.05, hs - pressLen - 0.05)), d, Math.min(pressLen, hs - 0.1));
          const squeezing = p.f < 0.995 ? 0.55 : 0; setArrow(push[i], C.clone().addScaledVector(d, hs + 0.08 + squeezing), d.clone().negate(), squeezing);
        });
      },
    };
  },
};
