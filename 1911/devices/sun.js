// 1911 lab, device "sun": taking the sun's temperature with the displacement law, as Wien did in his Nobel lecture (the film's C65, the Manim
// C47a and C20; the stars of C60 / C42r are the same method).  Sunlight goes through a prism onto a screen; the reader sets where the measured
// spectrum is brightest and which value of the constant to divide by.  Numbers: ../physics.js (built from ../physics.json, checked by
// ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, clamp, fmt, mesh, glow, panel, rod, rng, glassMat, C2, XN, B, planck, share, VIS, bbRGB, wlRGB, css, axis } from "./kit.js";

const S = P.sun;
const KOPT = { w1911: S.implied_b_um_K, today: B };
const OBS = [
  { l: S.peaks_um.Very, T: S.T_K_printed.Very, who: { zh: "Very", en: "Very" } },
  { l: S.peaks_um.Abbot_Fowle, T: S.T_K_printed.Abbot_Fowle, who: { zh: "Abbot 和 Fowle", en: "Abbot and Fowle" } },
];
const PXW = 640, SW = 3.7, SH = 2.5, X0 = 0.2, X1 = 1.6;
const AX = axis(PXW, Math.round((PXW * SH) / SW), X0, X1, false, { l: 30, r: 40, t: 16, b: 64 });

export default {
  id: "1911-sun",
  title: { zh: "用位移定律量太阳的温度", en: "Taking the sun's temperature with the displacement law" },
  view: { pos: [-0.4, 1.3, 9.6], target: [-0.3, 0.55, 0], fov: 32, min: 4, max: 20, half: [4.2, 2.1] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2.5">
    <circle cx="60" cy="90" r="34" fill="#ffe8b0" stroke="none"/><circle cx="60" cy="90" r="48" fill="#ffe0a0" opacity="0.15" stroke="none"/>
    <line x1="94" y1="96" x2="150" y2="112" stroke="#fff6e0"/><path d="M150 92 L174 134 L126 134 Z" stroke="#cfe2ee" stroke-opacity="0.8"/>
    <rect x="200" y="40" width="180" height="170" fill="#24262b" stroke="none"/>
    <path d="M210 180 C 240 180 250 70 275 70 C 300 70 330 150 372 172" stroke="#ede6d6"/>
    <line x1="272" y1="70" x2="272" y2="190" stroke="#e8c15a" stroke-dasharray="4 4"/>
    <rect x="214" y="190" width="18" height="10" fill="#6a3aff" stroke="none"/><rect x="232" y="190" width="18" height="10" fill="#16b5e8" stroke="none"/><rect x="250" y="190" width="18" height="10" fill="#3ddc4a" stroke="none"/><rect x="268" y="190" width="18" height="10" fill="#f2e33a" stroke="none"/><rect x="286" y="190" width="18" height="10" fill="#ff8c1a" stroke="none"/><rect x="304" y="190" width="18" height="10" fill="#e8241a" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "lp", label: { zh: "测到的光谱在哪个波长最亮", en: "Where the measured spectrum is brightest" }, min: 0.3, max: 1.2, step: 0.001, value: 0.532, fmt: (v) => fmt(v, 3) + zh(" 微米", " μm") },
    { type: "seg", id: "k", label: { zh: "除以哪个常数", en: "Divide which constant by it" }, value: "w1911",
      options: [{ v: "w1911", label: { zh: "维恩 1911 年：约 2940", en: "Wien in 1911: about 2940" } }, { v: "today", label: { zh: "今天：2897.77", en: "Today: 2897.77" } }] },
  ],
  readouts: [
    { id: "T", label: { zh: "温度 = 常数 ÷ 最亮的波长", en: "Temperature = constant ÷ brightest wavelength" }, cls: "gold" },
    { id: "other", label: { zh: "换另一个常数", en: "With the other constant" } },
    { id: "wien", label: { zh: "维恩演讲里的数（离这个波长近的那个）", en: "Wien's lecture (the observation nearer this wavelength)" } },
    { id: "vis", label: { zh: "这个温度的黑体落在可见光里的份额", en: "Share of a black body at this temperature in visible light" } },
    { id: "nu", label: { zh: "同一条光谱按频率画，峰在", en: "The same spectrum plotted per frequency peaks at" } },
  ],
  read(s) {
    const lp = clamp(s.lp, 0.05, 100), kk = KOPT[s.k] ?? KOPT.w1911, T = kk / lp, ko = s.k === "today" ? KOPT.w1911 : KOPT.today;
    const o = OBS.reduce((a, b) => (Math.abs(b.l - lp) < Math.abs(a.l - lp) ? b : a));
    return {
      T: fmt(T, 0) + " K",
      other: (s.k === "today" ? zh("约 2940：", "about 2940: ") : zh("2897.77：", "2897.77: ")) + fmt(ko / lp, 0) + " K",
      wien: `${o.who[LANG] ?? o.who.en} ${fmt(o.l, 3)}${zh(" 微米", " μm")} → ${fmt(o.T, 0)} K`,
      vis: fmt(100 * share(T, VIS[0], VIS[1]), 1) + " %",
      nu: fmt(C2 / XN / T, 3) + zh(" 微米", " μm"),
    };
  },
  foot: {
    zh: "出处：维恩 1911 年诺贝尔演讲（官网英译全文）：太阳光谱的最大值，按 Very 在 0.532 微米，按 Abbot 和 Fowle 在 0.433 微米，“随所用的数，太阳的温度是 5530 度和 6790 度”。两个数反推出的常数都约是 2940 微米·开（5530 × 0.532 = 2942，6790 × 0.433 = 2940），比今天的 2897.77（NIST）高约 1.5 %。他用的这个值的出处这里没有核。国际天文学联合会 2015 年定的太阳有效温度 5772 开，按波长画峰在 502 纳米，正在两个观测之间（这个 5772 未经核对）。按频率画，同一条光谱的峰在另一个地方（x = 2.821 而不是 4.965），所以“最亮的波长”要说清按什么画。模型：太阳当作黑体，温度 = 常数 ÷ 最亮的波长。可见光取 0.38–0.75 微米（约定）。画出来的：太阳的颜色是黑体色的拟合。棱镜后的光带按图上的直线刻度画，真实棱镜不是这样。屏上的曲线是这个温度的黑体，按自己的峰缩放。金色短线是两个观测，白色短线是 0.502 微米。",
    en: "Source: Wien's 1911 Nobel lecture (official English translation, web text): the maximum of the solar spectrum lies at 0.532 μm according to Very and at 0.433 μm according to Abbot and Fowle; 'Depending on the figure used, the temperature of the sun works out at 5,530° and 6,790°.' Both figures imply a constant of about 2940 μm·K (5530 × 0.532 = 2942, 6790 × 0.433 = 2940), about 1.5 % above today's 2897.77 (NIST); where his value came from is not checked here. The sun's effective temperature fixed by the International Astronomical Union in 2015, 5772 K, peaks at 502 nm per wavelength, between the two observations (this 5772 is not yet checked). Plotted per frequency the same spectrum peaks elsewhere (x = 2.821, not 4.965), so 'brightest wavelength' needs to say how it is plotted. Model: the sun as a black body, temperature = constant ÷ brightest wavelength; visible light taken as 0.38–0.75 μm (a convention). Drawn: the sun's colour is a fit to black-body colours; the band behind the prism is drawn on the chart's linear scale, a real prism does not spread light that way; the curve on the screen is a black body at this temperature, scaled to its own peak; the gold ticks are the two observations, the white tick 0.502 μm.",
  },

  create(ctx) {
    const { scene } = ctx;
    // ---- the sun: a granulated sphere (a sketch), coloured as a black body at the computed temperature ----
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const g = cv.getContext("2d");
    g.fillStyle = "#ececec"; g.fillRect(0, 0, 512, 256); const r = rng(1912);
    for (let i = 0; i < 1400; i++) { const x = r() * 512, y = r() * 256, sz = 1.5 + 3 * r(); g.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * r()})`; g.beginPath(); g.arc(x, y, sz, 0, 7); g.fill(); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const SUN = new THREE.Vector3(-3.4, 1.05, 0), RS = 0.75;
    const sunMat = new THREE.MeshBasicMaterial({ map: tex, color: 0xffffff });
    const sun = mesh(new THREE.SphereGeometry(RS, 48, 32), sunMat, SUN.x, SUN.y, SUN.z); scene.add(sun);
    const halo = glow(0xffffff, 2.8, 0.5); halo.position.copy(SUN); scene.add(halo);
    // ---- beam, prism, fan ----
    const PR = new THREE.Vector3(-1.75, -0.7, 0);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.85, depthWrite: false });
    const beam = rod(beamMat, 0.03); beam.set([SUN.x + RS * 0.95, SUN.y - 0.2, 0], [PR.x - 0.22, PR.y + 0.05, 0]); scene.add(beam);
    const prism = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 3, 1), glassMat(0.25), PR.x, PR.y, PR.z); prism.rotation.x = Math.PI / 2; scene.add(prism);
    prism.add(new THREE.LineSegments(new THREE.EdgesGeometry(prism.geometry), new THREE.LineBasicMaterial({ color: COL.GLASS, transparent: true, opacity: 0.7 })));
    // ---- the screen (canvas): band and curve ----
    const SCX = 1.15, SCY = 0.45;
    const scr = panel(SW, SH, PXW); scr.position.set(SCX, SCY, -0.15); scene.add(scr);
    const sx = (l) => SCX - SW / 2 + (AX.X(l) / PXW) * SW, bandY = SCY - SH / 2 + (SH * 40) / Math.round((PXW * SH) / SW);
    const EXIT = [PR.x + 0.25, PR.y - 0.05, 0];
    const fan = [0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75].map((l) => { const c = wlRGB(l), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]), transparent: true, opacity: 0.6, depthWrite: false });
      const ro = rod(m, 0.012); ro.set(EXIT, [sx(l), bandY, -0.1]); scene.add(ro); return { l, m }; });
    let last = "";
    const draw = (T, lp) => scr.draw((g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = "rgba(36,38,43,0.96)"; g.fillRect(0, 0, w, h);
      const { X, Y } = AX, pk = planck(B / T, T);
      // the band where the light falls: brightness follows the curve
      for (let px = Math.ceil(X(0.38)); px < X(0.78); px++) { const l = AX.inv(px); g.fillStyle = css(wlRGB(l), Math.pow(Math.min(1, planck(l, T) / pk), 0.5)); g.fillRect(px, h - 52, 1.3, 22); }
      g.strokeStyle = "rgba(237,230,214,0.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(X0), Y(0)); g.lineTo(X(X1), Y(0)); g.stroke();
      g.fillStyle = "rgba(237,230,214,0.75)"; g.font = "16px sans-serif"; g.textAlign = "center";
      for (const t of [0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6]) { g.fillRect(X(t) - 0.5, Y(0), 1, 5); g.fillText(String(t), X(t), h - 10); }
      g.textAlign = "right"; g.fillText("μm", w - 4, Y(0) + 5);
      // the observations: gold ticks; today's 0.502: white
      for (const o of OBS) { g.fillStyle = "#e8c15a"; g.fillRect(X(o.l) - 1.5, Y(0) - 14, 3, 14); g.textAlign = o.l < 0.5 ? "right" : "left"; g.fillText(String(o.l), X(o.l) + (o.l < 0.5 ? -3 : 3), Y(0) - 18); }
      const l502 = S.peak_5772_nm_printed / 1000; g.fillStyle = "rgba(237,230,214,0.9)"; g.fillRect(X(l502) - 1, Y(0) - 10, 2, 10);
      // the curve
      g.strokeStyle = "#ede6d6"; g.lineWidth = 3; g.beginPath();
      for (let px = X(X0), first = true; px <= X(X1); px += 2) { const y = Y(planck(AX.inv(px), T) / pk); if (first) { g.moveTo(px, y); first = false; } else g.lineTo(px, y); } g.stroke();
      g.strokeStyle = "#e8c15a"; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(X(lp), Y(0)); g.lineTo(X(lp), Y(1)); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#fff1cf"; g.beginPath(); g.arc(X(lp), Y(1), 6, 0, 7); g.fill();
    });
    return {
      update(dt, t, s) {
        const lp = clamp(s.lp, 0.3, 1.2), T = (KOPT[s.k] ?? KOPT.w1911) / lp;
        const key = lp + "|" + s.k; if (key !== last) { draw(T, lp); last = key; }
        const c = bbRGB(T), col = new THREE.Color(c[0], c[1], c[2]);
        sunMat.color.copy(col); halo.material.color.copy(col); halo.material.opacity = 0.45 + 0.08 * Math.sin(3 * t);
        sun.rotation.y = 0.12 * t;
        beamMat.color.copy(col).lerp(new THREE.Color(0xffffff), 0.4);
        const pk = planck(B / T, T); fan.forEach((f) => { f.m.opacity = 0.15 + 0.6 * Math.min(1, planck(f.l, T) / pk); });
      },
    };
  },
};
