// 1911 lab, device "cavity": the black body as Wien and Lummer built it (the film's C03r hollow sphere with a small hole, C02's glowing iron,
// C29 / C31 Lummer, Pringsheim and Kurlbaum's furnaces with the bolometer, C46 "the constant was not constant", C22 the 3000 K filament, C18
// one curve for every temperature, C32 Wien's formula against Planck's).  The reader sets the temperature of the cavity's walls and where on
// the spectrum the bolometer stands.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, clamp, fmt, mesh, std, glow, panel, rod, rng, balls, fold, glassMat, darkMat, brassMat, C2, B, SIG, planck, wien, share, VIS, bbRGB, glowK, wlRGB, css, axis, sci } from "./kit.js";

const LP = P.lummer_pringsheim_1899;
const X0 = 0.2, X1 = 20;                                                  // the chart's wavelength axis, um, logarithmic
const capp = (l, T) => C2 / (1 - Math.exp(-C2 / (l * T)));                // the c that Wien's formula needs to follow Planck's curve here
const pct = (f) => { const p = 100 * f; return p >= 1 ? fmt(p, 1) + " %" : p >= 1e-3 ? Number(p.toPrecision(2)) + " %" : zh("几乎为零（", "almost none (") + sci(p, 2) + zh(" %）", " %)"); };
const nearestLP = (l) => { let j = 0; LP.lambda_um.forEach((x, i) => { if (Math.abs(Math.log(x / l)) < Math.abs(Math.log(LP.lambda_um[j] / l))) j = i; }); return j; };

const CW = 3.8, CH = 1.9, CX = 0.0, CY = 1.35, SY = -0.3, PXW = 640;   // chart panel (world), spectrum strip below it
const AX = axis(PXW, Math.round((PXW * CH) / CW), X0, X1, true, { l: 36, r: 40, t: 14, b: 30 });
const wx = (l) => CX + (AX.X(l) / PXW) * CW;                              // world x of a wavelength on chart and strip
const RAYS = [0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 1, 1.5, 2, 3, 5, 8, 12, 18];

export default {
  id: "1911-cavity",
  title: { zh: "空腔上的小孔：黑体的光随温度怎么变", en: "A small hole in a hot cavity: how black-body light changes with temperature" },
  view: { pos: [-0.6, 1.9, 9.6], target: [0.2, 0.55, 0], fov: 32, min: 4, max: 20, half: [4.7, 2.3] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2.5">
    <circle cx="80" cy="120" r="52" fill="#3a2018" stroke="#ff8a3a" stroke-opacity="0.7"/><circle cx="80" cy="120" r="34" fill="#ff9a4a" opacity="0.55" stroke="none"/>
    <circle cx="132" cy="112" r="6" fill="#ffe0a0" stroke="none"/><line x1="138" y1="112" x2="190" y2="122" stroke="#fff1cf"/>
    <path d="M190 100 L214 140 L166 140 Z" stroke="#cfe2ee" stroke-opacity="0.8"/>
    <path d="M220 200 C 245 200 255 70 280 70 C 305 70 325 170 380 195" stroke="#ede6d6"/>
    <path d="M220 200 C 245 200 255 80 280 82 C 305 84 325 185 380 205" stroke="#e8c15a" stroke-dasharray="6 5"/>
    <line x1="215" y1="210" x2="385" y2="210" stroke="#7d786b"/><rect x="236" y="212" width="22" height="7" fill="#6aa0ff" stroke="none"/><rect x="258" y="212" width="18" height="7" fill="#e8c15a" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "T", label: { zh: "空腔四壁的温度", en: "Temperature of the cavity walls" }, min: 300, max: 3500, step: 10, value: 1500, fmt: (v) => fmt(v, 0) + " K" },
    { type: "slider", id: "lb", label: { zh: "测热计放在哪个波长", en: "Wavelength at the bolometer" }, min: 0.5, max: 18, step: 0.01, value: 4.96, fmt: (v) => fmt(v, 2) + zh(" 微米", " μm") },
  ],
  readouts: [
    { id: "pk", label: { zh: "最亮的波长（2897.77 ÷ 温度）", en: "Brightest wavelength (2897.77 ÷ temperature)" }, cls: "gold" },
    { id: "flux", label: { zh: "小孔每平方厘米发出（σT⁴）", en: "Out of the hole per square centimetre (σT⁴)" } },
    { id: "vis", label: { zh: "落在可见光里的份额（0.38–0.75 微米）", en: "Share in visible light (0.38–0.75 μm)" } },
    { id: "wp", label: { zh: "测热计处：维恩公式 ÷ 普朗克公式", en: "At the bolometer: Wien's formula ÷ Planck's" } },
    { id: "cfit", label: { zh: "维恩公式在这里要用的常数 c · 卢默和普林斯海姆 1899 年的表", en: "The c Wien's formula needs here · Lummer and Pringsheim's 1899 table" } },
  ],
  read(s) {
    const T = clamp(s.T, 1, 1e5), lb = clamp(s.lb, 0.05, 1000), x = C2 / (lb * T), j = nearestLP(lb);
    return {
      pk: fmt(B / T, 3) + zh(" 微米", " μm") + (B / T > VIS[1] ? zh("，在红外", ", infrared") : B / T < VIS[0] ? zh("，在紫外", ", ultraviolet") : zh("，在可见光里", ", visible")),
      flux: fmt((SIG * T ** 4) / 1e4, T < 1000 ? 3 : 1) + zh(" 瓦", " W"),
      vis: pct(share(T, VIS[0], VIS[1])),
      wp: fmt(1 - Math.exp(-x), 3) + zh(`（波长 × 温度 = ${fmt(lb * T, 0)} 微米·开）`, ` (λT = ${fmt(lb * T, 0)} μm·K)`),
      cfit: `${fmt(capp(lb, T), 0)} · ` + zh(`${fmt(LP.lambda_um[j], 2)} 微米处 ${fmt(LP.c_um_K[j], 0)}`, `${fmt(LP.c_um_K[j], 0)} at ${fmt(LP.lambda_um[j], 2)} μm`),
    };
  },
  foot: {
    zh: "模型：普朗克的黑体公式，用今天的常数 h，c 和 k（2019 年国际单位制的定值）。峰值 2897.77 微米·开，σ = 5.670374 × 10<sup>−8</sup> 瓦/(米²·开⁴)（NIST）。可见光取 0.38–0.75 微米，这是约定，不是测量（取 0.40–0.70 微米，3000 开时是 8.1 %，不是 10.9 %）。虚线是维恩 1896 年的公式，比普朗克的少分母里的“减一”。两条曲线都按普朗克曲线自己的峰缩放，只看形状。实测：卢默和普林斯海姆，《德国物理学会会刊》1 (1899) 第 35–36 页，表 II 用维恩公式从测量算出的 c 随波长从 13510 升到 16510。第 35 页由位移定律定的 c = 5A = 14395 微米·开。右边的“模型”是普朗克曲线在这里的斜率换成的 c，随所设温度变。他们的表来自一组温度上的直线，那组温度这里没有用。表中 1.96，2.20 和 3.68 微米这三列未经核对。画出来的：空腔的颜色和亮度（黑体色的拟合，亮度压缩过）。棱镜把光散开的位置按图上的对数刻度画，真实棱镜不是这样。里面的光点只是示意。",
    en: "Model: Planck's black-body formula with today's constants h, c, k (exact in the 2019 SI); the peak constant 2897.77 μm·K, σ = 5.670374 × 10<sup>−8</sup> W/(m²·K⁴) (NIST). Visible light is taken as 0.38–0.75 μm, a convention, not a measurement (with 0.40–0.70 μm a 3000 K body has 8.1 %, not 10.9 %). The dashed curve is Wien's formula of 1896, Planck's without the \"minus one\" in the denominator. Both curves are scaled to the Planck curve's own peak: the shape, not the size. Measured: Lummer and Pringsheim, <i>Verh. Dtsch. Phys. Ges.</i> 1 (1899) pp.35–36: their Table II, c worked out with Wien's formula, rises with the wavelength from 13510 to 16510; on p.35 the displacement law gave c = 5A = 14395 μm·K. The \"model\" value is the slope of Planck's curve here, turned into a c; it depends on the temperature set; their table came from straight lines through a range of temperatures not used here. The table's columns at 1.96, 2.20 and 3.68 μm are not yet checked. Drawn: the colour and brightness of the cavity (a fit to black-body colours, brightness squeezed); the prism spreads the light on the chart's logarithmic scale, a real prism does not; the dots inside are a sketch.",
  },

  create(ctx) {
    const { scene } = ctx;
    // ---- the cavity: a hollow sphere, cut open toward the viewer, a small hole on its right ----
    const SC = new THREE.Vector3(-3.1, 0.5, 0), R = 1.0;
    const shellMat = std({ color: COL.SHELL, roughness: 0.75, emissive: new THREE.Color(0), emissiveIntensity: 1, side: THREE.DoubleSide });
    const shell = mesh(new THREE.SphereGeometry(R, 48, 32, Math.PI * 0.75, Math.PI * 1.5), shellMat, SC.x, SC.y, SC.z); scene.add(shell);
    const innerMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide });
    const inner = mesh(new THREE.SphereGeometry(R * 0.93, 40, 28, Math.PI * 0.75, Math.PI * 1.5), innerMat, SC.x, SC.y, SC.z); scene.add(inner);
    const cut = [0.75, 0.75 + 1.5].map((f) => { const m = mesh(new THREE.RingGeometry(R * 0.93, R, 40, 1, -Math.PI / 2, Math.PI), std({ color: 0x4a2a1c, roughness: 0.9, side: THREE.DoubleSide }), SC.x, SC.y, SC.z); m.rotation.y = Math.PI * f + Math.PI; scene.add(m); return m; });
    // heating coil (copper wire round the outside) and a stand
    const coilMat = std({ color: COL.COPPER, metalness: 0.7, roughness: 0.35, emissive: new THREE.Color(0), emissiveIntensity: 1 });
    for (let i = -2; i <= 2; i++) { const y = i * 0.32, r = Math.sqrt(R * R - y * y) + 0.03; const t = mesh(new THREE.TorusGeometry(r, 0.025, 6, 64, Math.PI * 1.44), coilMat, SC.x, SC.y + y, SC.z); t.rotation.x = Math.PI / 2; t.rotation.z = Math.PI * 0.75 + 0.03; scene.add(t); }
    scene.add(mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.4, 12), brassMat(), SC.x, SC.y - R - 0.6, SC.z));
    scene.add(mesh(new THREE.BoxGeometry(1.6, 0.12, 1.0), darkMat(), SC.x, SC.y - R - 1.3, SC.z));
    const HOLE = new THREE.Vector3(SC.x + R * 0.985, SC.y + 0.12, 0);
    const mouth = glow(0xffffff, 0.45, 0); mouth.position.copy(HOLE); scene.add(mouth);
    const halo = glow(0xffffff, 3.6, 0); halo.position.copy(SC); scene.add(halo);
    // light inside: dots running straight and reflecting (drawn)
    const NMAX = 90, dots = balls(0.035, NMAX, 0xffffff); scene.add(dots.obj);
    const rnd = rng(1911), D = [...Array(NMAX)].map(() => { const d = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); return { d, p: new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1), v: 0.5 + 0.3 * rnd() }; });
    // ---- the beam out of the hole, a prism, the fan onto the strip ----
    const PR = new THREE.Vector3(-1.05, 0.05, 0);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false });
    const beam = rod(beamMat, 0.028); beam.set(HOLE.toArray(), [PR.x - 0.2, PR.y + 0.05, 0]); scene.add(beam);
    const prism = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.7, 3, 1), glassMat(0.25), PR.x, PR.y, PR.z); prism.rotation.x = Math.PI / 2; scene.add(prism);
    prism.add(new THREE.LineSegments(new THREE.EdgesGeometry(prism.geometry), new THREE.LineBasicMaterial({ color: COL.GLASS, transparent: true, opacity: 0.7 })));
    const EXIT = [PR.x + 0.25, PR.y - 0.05, 0];
    const fan = RAYS.map((l) => { const c = wlRGB(l); const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]), transparent: true, opacity: 0.5, depthWrite: false });
      const r = rod(m, 0.012); r.set(EXIT, [wx(l), SY + 0.02, -0.12]); scene.add(r); return { l, r, m }; });
    // ---- the chart and the strip (canvas panels) ----
    const chart = panel(CW, CH, PXW); chart.position.set(CX + CW / 2, CY, -0.2); scene.add(chart);
    const strip = panel(CW, 0.32, PXW); strip.position.set(CX + CW / 2, SY, -0.2); scene.add(strip);
    // the strip: where each wavelength lands; its brightness follows the curve (DRAWN: infrared shown as a dull red the eye cannot see)
    const drawStrip = (T) => strip.draw((g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = "rgba(36,38,43,0.95)"; g.fillRect(AX.pad.l - 4, 0, w - AX.pad.l - AX.pad.r + 8, h);
      const pk = planck(B / T, T), kk = 0.25 + 0.75 * glowK(T);
      for (let px = AX.pad.l; px < w - AX.pad.r; px++) { const l = AX.inv(px), v = kk * Math.min(1, planck(l, T) / pk);
        g.fillStyle = l > 0.78 ? css([0.55, 0.12, 0.08], v) : css(wlRGB(l), Math.pow(v, 0.6)); g.fillRect(px, 6, 1.5, h - 12); }
      g.strokeStyle = "rgba(237,230,214,0.25)"; g.strokeRect(AX.pad.l - 4, 1, w - AX.pad.l - AX.pad.r + 8, h - 2);
    });
    // the bolometer: a dark case with a gold strip, standing in front of the spectrum
    const bolo = new THREE.Group(); scene.add(bolo);
    bolo.add(mesh(new THREE.BoxGeometry(0.16, 0.5, 0.18), darkMat(), 0, 0, 0));
    bolo.add(mesh(new THREE.BoxGeometry(0.04, 0.3, 0.02), std({ color: COL.GOLD, metalness: 0.6, roughness: 0.3, emissive: new THREE.Color(COL.GOLD), emissiveIntensity: 0.3 }), 0, 0.02, -0.1));
    bolo.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), brassMat(), 0, -0.45, 0));
    let tier = ctx.tier, last = "";
    function drawChart(T, lb) {
      chart.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.88)"; g.fillRect(0, 0, w, h);
        const { X, Y } = AX, pk = planck(B / T, T);
        // visible band under the curve
        g.globalAlpha = 0.28; for (let px = Math.ceil(X(VIS[0])); px < X(VIS[1]); px++) { const l = AX.inv(px); g.fillStyle = css(wlRGB(l)); g.fillRect(px, Y(planck(l, T) / pk), 1.2, Y(0) - Y(planck(l, T) / pk)); } g.globalAlpha = 1;
        // axes and ticks
        g.strokeStyle = "rgba(237,230,214,0.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(X0), Y(0)); g.lineTo(X(X1), Y(0)); g.moveTo(X(X0), Y(0)); g.lineTo(X(X0), Y(1.08)); g.stroke();
        g.fillStyle = "rgba(237,230,214,0.75)"; g.font = "15px sans-serif"; g.textAlign = "center";
        for (const t of [0.2, 0.5, 1, 2, 5, 10, 20]) { g.fillRect(X(t) - 0.5, Y(0), 1, 5); g.fillText(String(t), X(t), Y(0) + 20); }
        g.textAlign = "right"; g.fillText("μm", w - 4, Y(0) + 5);
        // Planck (chalk), Wien (gold dashed), both scaled to the Planck peak
        const curve = (f, col, dash) => { g.strokeStyle = col; g.lineWidth = 3; g.setLineDash(dash); g.beginPath(); let first = true;
          for (let px = X(X0); px <= X(X1); px += 2) { const l = AX.inv(px), v = f(l, T) / pk; const y = Y(Math.min(v, 1.1)); if (first) { g.moveTo(px, y); first = false; } else g.lineTo(px, y); } g.stroke(); g.setLineDash([]); };
        curve(planck, "#ede6d6", []); curve(wien, "#e8c15a", [9, 7]);
        // the peak and the bolometer
        g.strokeStyle = "rgba(255,241,207,0.8)"; g.lineWidth = 1.5; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(B / T), Y(0)); g.lineTo(X(B / T), Y(1)); g.stroke(); g.setLineDash([]);
        if (lb >= X0 && lb <= X1) { g.strokeStyle = "#56d6ea"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(lb), Y(0)); g.lineTo(X(lb), Y(Math.min(1.08, planck(lb, T) / pk))); g.stroke();
          g.fillStyle = "#56d6ea"; g.beginPath(); g.arc(X(lb), Y(Math.min(1.08, planck(lb, T) / pk)), 5, 0, 7); g.fill(); g.beginPath(); g.arc(X(lb), Y(Math.min(1.08, wien(lb, T) / pk)), 4, 0, 7); g.fillStyle = "#e8c15a"; g.fill(); }
      });
    }
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const T = clamp(s.T, 300, 3500), lb = clamp(s.lb, 0.5, 18), c = bbRGB(T), k = glowK(T), col = new THREE.Color(c[0], c[1], c[2]);
        const key = T + "|" + lb; if (key !== last) { drawChart(T, lb); drawStrip(T); last = key; }
        shellMat.emissive.copy(col).multiplyScalar(0.18 * k); coilMat.emissive.copy(col).multiplyScalar(0.45 * k);
        innerMat.color.copy(col).multiplyScalar(0.03 + 0.97 * Math.pow(Math.min(1, 1.6 * k), 1.5));
        cut.forEach((m) => { m.material.emissive.copy(col).multiplyScalar(0.25 * k); });
        halo.material.color.copy(col); halo.material.opacity = 0.45 * k;
        mouth.material.color.copy(col); mouth.material.opacity = 0.15 + 0.85 * k; mouth.scale.setScalar(0.3 + 0.35 * k);
        beamMat.color.copy(col); beamMat.opacity = 0.12 + 0.7 * k;
        const pk = planck(B / T, T);
        fan.forEach((f) => { f.m.opacity = (0.06 + 0.8 * Math.min(1, planck(f.l, T) / pk)) * (0.2 + 0.8 * k); });
        bolo.position.set(wx(lb), SY + 0.05, 0.08);
        // the dots inside: straight paths folded into the sphere's box (a sketch); count by tier
        const n = [30, 55, 90][tier]; const Ri = R * 0.5;
        for (let i = 0; i < n; i++) { const d = D[i], u = d.v * t; dots.put(i, SC.x + fold(d.p.x + d.d.x * u, Ri), SC.y + fold(d.p.y + d.d.y * u, Ri), SC.z + fold(d.p.z + d.d.z * u, Ri) * 0.6, 0.6 + 0.6 * k); }
        dots.flush(k > 0.02 ? n : 0); dots.obj.material.color.copy(col);
      },
    };
  },
};
