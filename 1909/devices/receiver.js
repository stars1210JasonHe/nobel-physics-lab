// 1909 lab, device "receiver": Braun's receiving end at Strasbourg, summer 1902 (the film's C24; the derivation 5c, end).  The antenna's
// own coil hands the received swing to a second, tuned circuit with the indicator; pulling the two coils apart made the indicator read
// MORE, up to a point.  The reader sets the coupling (on a log scale) and the pair of quality factors.  Numbers: ../physics.js (built
// from ../physics.json, checked by ../verify_lab.py).  Look: the film's C24 (incoming blue fronts, copper coils on a rail, gold indicator).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, darkMat, copperMat, glow, rod, coil, panel, front, css } from "./kit.js";

const RC = P.receiver, QP = RC.Q_pairs;
const QS = { a: QP[0], b: QP[1] };
// power into the indicator (circuit 2), both circuits tuned to f0, L = 1, w0 = 1, EMF 1 in the antenna circuit; x = f / f0
function power(k, Q1, Q2, x = 1) {
  const y = x - 1 / x, r1 = 1 / Q1, r2 = 1 / Q2;
  const re = r1 * r2 - y * y + x * x * k * k, im = y * (r1 + r2);     // (r1 + j y)(r2 + j y) + (x k)^2
  return (x * k) ** 2 / (re * re + im * im) / Q2;
}
function peaks(k, Q1, Q2) {
  const out = []; let p0 = power(k, Q1, Q2, 0.6), p1 = power(k, Q1, Q2, 0.6 + 0.9 / 3000);
  for (let i = 2; i <= 3000; i++) { const x = 0.6 + 0.9 * i / 3000, p2 = power(k, Q1, Q2, x); if (p1 > p0 && p1 > p2) out.push(x - 0.9 / 3000); p0 = p1; p1 = p2; }
  return out;
}
function physics(s) {
  const [Q1, Q2] = QS[s.Q] || QS.a, k = clamp(10 ** (+s.lk || 0), 0.001, 0.5), kc = 1 / Math.sqrt(Q1 * Q2);
  const best = power(kc, Q1, Q2), rel = power(k, Q1, Q2) / best;
  return { Q1, Q2, k, kc, best, rel, pk: peaks(k, Q1, Q2) };
}
const kOf = (lk) => 10 ** lk;

export default {
  id: "1909-receiver",
  title: { zh: "斯特拉斯堡 1902：线圈拉开，反而更响", en: "Strasbourg 1902: pull the coils apart, and it reads more" },
  view: { pos: [0.2, 1.2, 11.5], target: [0.1, 0.05, 0], fov: 32, min: 4.5, max: 22, half: [4.2, 2.45] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <g stroke="#9fd8ff" stroke-width="2"><path d="M20 60 q10 40 0 80"/><path d="M45 60 q10 40 0 80"/><path d="M70 60 q10 40 0 80"/></g>
    <line x1="100" y1="20" x2="100" y2="200" stroke="#8a7a5a" stroke-width="5"/>
    <g stroke="#d08a52"><path d="M140 150 q10 8 0 16 q10 8 0 16 q10 8 0 16"/><path d="M230 150 q10 8 0 16 q10 8 0 16 q10 8 0 16"/></g>
    <line x1="120" y1="205" x2="300" y2="205" stroke="#5f5b53" stroke-width="5"/><path d="M160 175 H215" stroke="#e8c15a" stroke-dasharray="6 5"/>
    <circle cx="330" cy="120" r="34" fill="#2c2d33" stroke="#cfa64e"/><line x1="330" y1="120" x2="352" y2="98" stroke="#e8c15a"/></svg>`,
  controls: [
    { type: "slider", id: "lk", label: { zh: "两个线圈的耦合（往左拉开）", en: "Coupling of the two coils (left is further apart)" }, min: -2.7, max: Math.log10(0.5), step: 0.01, value: Math.log10(0.2),
      fmt: (v) => "k = " + num(kOf(v), kOf(v) < 0.01 ? 4 : 3) },
    { type: "seg", id: "Q", label: { zh: "两个电路的品质因数（假定的）", en: "Quality factors of the two circuits (assumed)" }, value: "a",
      options: [{ v: "a", label: { zh: `天线 ${QP[0][0]}，指示器 ${QP[0][1]}`, en: `antenna ${QP[0][0]}, indicator ${QP[0][1]}` } }, { v: "b", label: { zh: `天线 ${QP[1][0]}，指示器 ${QP[1][1]}`, en: `antenna ${QP[1][0]}, indicator ${QP[1][1]}` } }] },
  ],
  readouts: [
    { id: "rel", label: { zh: "指示器在 f₀ 读到的，比最好的耦合", en: "Indicator at f₀, against the best coupling" }, cls: "gold" },
    { id: "kc", label: { zh: "最好的耦合 k = 1/√(Q₁Q₂)", en: "Best coupling, k = 1/√(Q₁Q₂)" } },
    { id: "pk", label: { zh: "响应曲线的峰", en: "Peaks of the response" } },
    { id: "dir", label: { zh: "再拉开一点会", en: "Pulling a little further apart would" } },
  ],
  read(s) {
    const ph = physics(s), r = ph.rel;
    const pk = ph.pk.length === 1 ? zh(`一个，在 ${num(ph.pk[0], 3)} f₀`, `one, at ${num(ph.pk[0], 3)} f₀`)
      : ph.pk.length === 2 ? zh(`两个，在 ${num(ph.pk[0], 3)} f₀ 和 ${num(ph.pk[1], 3)} f₀`, `two, at ${num(ph.pk[0], 3)} and ${num(ph.pk[1], 3)} f₀`) : String(ph.pk.length);
    const dir = ph.k > ph.kc * 1.02 ? zh("读数变大", "raise the reading") : ph.k < ph.kc / 1.02 ? zh("读数变小", "lower the reading") : zh("几乎不变（在最好的位置）", "hardly change it (at the best)");
    return { rel: num(r, r < 0.1 ? 3 : 2) + zh("（", " (") + num(100 * r, r < 0.1 ? 1 : 0) + " %" + zh("）", ")"), kc: num(ph.kc, 4), pk, dir };
  },
  foot: {
    zh: "实测：布劳恩的诺贝尔演讲（1909）第 234 页：1902 年夏天，在斯特拉斯堡的两座要塞之间，振荡被感应传到第二个线圈，它在一个调好的电路里，电路里有指示器（和一个小电容并联）。不光谐振变尖，而且让人意外的是，两个线圈一拉开，激发的强度就升高。距离越大强度越大，当然过了某个限度又会下降。他没有给出电路的品质因数，这里的两组 Q（10 和 50，20 和 100）是假定的，只用来看方向（示意）。计算：两个电路都调到来波的频率 f₀，来波是天线电路里的电动势。指示器电路的电流 I₂ = −jωM·EMF / (Z₁Z₂ + (ωM)²)，读数是 I₂²R₂。在 f₀ 处 k = 1/√(Q₁Q₂) 时最大，相对值 (2u/(1 + u²))²，u = k√(Q₁Q₂)。用的是稳态，真实的来波是一串衰减的振荡（片子的核对用衰减波得到同一个最好的耦合）。画法：线圈的间距按 log k 画，是示意。指示器的指针和亮度跟着相对读数。右边的曲线是指示器读数随频率的变化，按最好耦合时 f₀ 处的读数归一。",
    en: "Measured: Braun's Nobel lecture (1909), p.234: in the summer of 1902, between two forts at Strasbourg, the oscillations were transferred inductively into a second coil in a tuned circuit containing the indicator (parallel to a small capacitor); not only the sharpness of the resonance but also, to their surprise, the intensity of the excitation rose as soon as the two coils were moved apart; the intensity increased with the distance between the coils, though beyond a certain limit it fell again. He gives no quality factors; the two pairs of Q here (10 and 50, 20 and 100) are assumed, only to show the direction (illustrative). Computed: both circuits tuned to the incoming frequency f₀, the incoming wave an EMF in the antenna circuit; the indicator circuit's current I₂ = −jωM·EMF / (Z₁Z₂ + (ωM)²), the reading I₂²R₂; at f₀ it is greatest at k = 1/√(Q₁Q₂), and relative to that (2u/(1 + u²))², u = k√(Q₁Q₂). Steady state; the real incoming wave was a damped train (the film's check finds the same best coupling with a damped train). Drawn: the coil spacing follows log k as a sketch; the indicator's needle and glow follow the relative reading; the curve on the right is the reading against frequency, scaled to the reading at f₀ with the best coupling.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), dark = darkMat(), copper = copperMat(), wood = std({ color: COL.WOOD, roughness: 0.8 });
    const GY = -1.75, MX = -2.9;
    scene.add(mesh(new THREE.BoxGeometry(5.2, 0.08, 2.0), std({ color: 0x3a3a34, roughness: 0.95 }), -1.6, GY - 0.04, 0));
    const mast = rod(wood, 0.05); mast.set([MX, GY, -0.1], [MX, GY + 3.2, -0.1]); scene.add(mast);
    // rail with the two coils, lying along x
    const rail = mesh(new THREE.BoxGeometry(2.7, 0.06, 0.24), std({ color: COL.WOOD, roughness: 0.8 }), -1.05, GY + 0.33, 0); scene.add(rail);
    const cA = coil(copper, 6, 0.2, 0.62, 0.022), cB = coil(copper, 6, 0.2, 0.62, 0.022); scene.add(cA, cB);
    const coreA = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 16), dark), coreB = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 16), dark);
    coreA.rotation.z = coreB.rotation.z = Math.PI / 2; scene.add(coreA, coreB);
    const XA = -2.1, YC = GY + 0.6; cA.position.set(XA, YC, 0); coreA.position.set(XA, YC, 0);
    const aw = rod(copper, 0.018); aw.set([MX + 0.07, GY + 3.2, 0.02], [XA - 0.31, YC, 0.02]); scene.add(aw);
    const ae = rod(copper, 0.018); ae.set([XA + 0.31, YC, 0.02], [XA + 0.31, GY, 0.02]); scene.add(ae);
    // the indicator: a dial with a needle and a glow (the circuit's small capacitor drawn as two plates)
    const DX = 0.9, DY = GY + 0.9;
    const dial = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 40), dark); dial.rotation.x = Math.PI / 2; dial.position.set(DX, DY, 0); scene.add(dial);
    const rim = mesh(new THREE.TorusGeometry(0.42, 0.025, 8, 48), brass, DX, DY, 0.04); scene.add(rim);
    const needle = rod(new THREE.MeshBasicMaterial({ color: COL.GOLD }), 0.014); scene.add(needle);
    const lamp = glow(COL.GOLD, 0.9, 0); lamp.position.set(DX, DY, 0.12); scene.add(lamp);
    const capA = mesh(new THREE.BoxGeometry(0.03, 0.3, 0.3), brass, DX - 0.07, GY + 0.2, 0), capB = mesh(new THREE.BoxGeometry(0.03, 0.3, 0.3), brass, DX + 0.07, GY + 0.2, 0); scene.add(capA, capB);
    const lw1 = rod(copper, 0.016), lw2 = rod(copper, 0.016); scene.add(lw1, lw2);
    const NF = [5, 7, 9][ctx.tier] ?? 7, fronts = [...Array(NF)].map(() => { const f = front(COL.WAVE, -0.5, 0.5, 20); scene.add(f); return f; });
    const ql = glow(COL.GOLD, 0.35, 0); scene.add(ql);
    // the response chart (reading against f / f0)
    const PW = 2.6, PH = 2.3, CXc = 2.75, CYc = 0.55, chart = panel(PW, PH, 560); chart.position.set(CXc, CYc, -0.1); scene.add(chart);
    let key = "";
    function drawChart(ph) {
      chart.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.85)"; g.fillRect(0, 0, w, h);
        const x0 = 0.06 * w, x1 = 0.97 * w, yb = 0.86 * h, yt = 0.08 * h, X = (x) => x0 + (x1 - x0) * (x - 0.6) / 0.9, Y = (p) => yb - (yb - yt) * clamp(p, 0, 1.1) / 1.1;
        g.strokeStyle = css(COL.DIM); g.lineWidth = 2; g.beginPath(); g.moveTo(x0, yb); g.lineTo(x1, yb); g.stroke();
        g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x0, Y(1)); g.lineTo(x1, Y(1)); g.stroke(); g.setLineDash([]);
        g.strokeStyle = "rgba(237,230,214,0.5)"; g.beginPath(); g.moveTo(X(1), yb); g.lineTo(X(1), yt); g.stroke();
        const curve = (k, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 600; i++) { const x = 0.6 + 0.9 * i / 600, y = Y(power(k, ph.Q1, ph.Q2, x) / ph.best); i ? g.lineTo(X(x), y) : g.moveTo(X(x), y); } g.stroke(); };
        curve(ph.kc, "rgba(232,193,90,0.28)", 2);
        curve(ph.k, css(COL.TEAL), 3);
        g.fillStyle = css(COL.GOLD); g.beginPath(); g.arc(X(1), Y(ph.rel), 7, 0, 2 * Math.PI); g.fill();
        g.fillStyle = css(COL.CHALK); g.font = `${Math.round(h * 0.065)}px Georgia, serif`;
        for (const x of [0.7, 1.0, 1.3]) g.fillText(num(x, 1) + (x === 1 ? " f₀" : ""), X(x) - 14, h * 0.95);
        g.fillText("1", 4, Y(1) + 6);
      });
    }
    return {
      update(dt, t, s) {
        const ph = physics(s), k2 = [ph.k, ph.Q1].join("|");
        if (k2 !== key) { key = k2; drawChart(ph); }
        // coil B on the rail: spacing from log k (DRAWN): k 0.5 nearly touching, k 0.002 at the far end
        const u = clamp((Math.log10(0.5) - Math.log10(ph.k)) / (Math.log10(0.5) + 2.7), 0, 1), xb = XA + 0.7 + 1.55 * u;
        cB.position.set(xb, YC, 0); coreB.position.set(xb, YC, 0);
        lw1.set([xb - 0.31, YC, 0.02], [DX - 0.07, GY + 0.35, 0]); lw2.set([xb + 0.31, YC, 0.02], [DX + 0.07, GY + 0.35, 0]);
        const r = ph.rel, osc = 0.85 + 0.15 * Math.sin(t * 12);
        const ang = Math.PI * (0.85 - 0.7 * clamp(r, 0, 1));
        needle.set([DX, DY, 0.07], [DX + 0.36 * Math.cos(ang), DY + 0.36 * Math.sin(ang), 0.07]);
        lamp.material.opacity = clamp(r, 0, 1) * osc;
        ql.position.set(xb, YC + 0.3, 0.2); ql.material.opacity = 0.8 * clamp(r, 0, 1) * osc;
        fronts.forEach((f, i) => {
          const x = -4.3 + ((t * 0.7 + i / NF * 1.4) % 1.4);
          f.put(x - 1.2, GY + 2.0, 1.2, clamp((x + 4.3) * 3, 0, 1) * clamp((MX - x) * 4, 0, 1) * 0.8);
        });
      },
    };
  },
};
