// 1909 lab, device "spark": Marconi's plain antenna, sparked at its foot (the film's C10, C12, C21).  Each spark sets the wire swinging;
// the swing dies in a dozen or so periods.  The reader picks the spark (Bjerknes's minute gap, his 5 mm gap, or for comparison Marconi's
// 1909 disc discharger) and the length of the wire.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
// Look: the film's C21 (mast, brass spark balls, gold charge on the wire, wave-blue fronts, the swing drawn beside it).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, darkMat, copperMat, glow, rod, panel, front, css } from "./kit.js";

const S = P.spark, BJ = S.bjerknes, C0 = P.constants.c_m_per_s, QW = S.quarter_wave;
const GAPS = {
  minute: { d: BJ.minute_gap, label: { zh: "极小的火花隙", en: "a minute spark gap" }, who: { zh: "皮叶克尼斯 1891", en: "Bjerknes 1891" } },
  mm5: { d: BJ.gap_5mm, label: { zh: "5 毫米的火花隙", en: "a 5 mm spark gap" }, who: { zh: "皮叶克尼斯 1891", en: "Bjerknes 1891" } },
  disc: { d: S.disc_1909.decrement, label: { zh: "对照：马可尼 1909 年的圆盘放电器", en: "for comparison: Marconi's 1909 disc discharger" }, who: { zh: "马可尼 1909", en: "Marconi 1909" } },
};
function physics(s) {
  const g = GAPS[s.gap] || GAPS.minute, d = g.d, L = clamp(+s.L || 0, 1, 1e5);
  const lam = QW.lambda_over_length * L;
  return { g, d, L, per: Math.exp(-d), n1: Math.log(100) / d, band: d / Math.PI, lam, f: C0 / lam, share: BJ.minute_gap / d };
}
const fmtF = (f) => (f >= 1e6 ? num(f / 1e6, 2) + " MHz" : num(f / 1e3, 0) + " kHz");
const GY = -1.7, XM = -2.7, TP = 0.18, REP = 5.0, NSHOW = 24;     // drawn: one period 0.18 s, a new spark every 5 s, 24 periods on the chart
const hOf = (L) => 0.9 + 2.5 * Math.log(clamp(L, 10, 300) / 10) / Math.log(30);

export default {
  id: "1909-spark",
  title: { zh: "火花吃掉了波：打一下火，响几下", en: "The spark eats the wave: one spark, a few swings" },
  view: { pos: [0.3, 1.0, 11], target: [0.35, 0.1, 0], fov: 32, min: 4.5, max: 22, half: [4.2, 2.25] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <line x1="20" y1="215" x2="150" y2="215" stroke="#5f5b53"/><line x1="50" y1="40" x2="50" y2="188" stroke="#d08a52"/>
    <circle cx="50" cy="194" r="6" fill="#cfa64e" stroke="none"/><circle cx="50" cy="210" r="6" fill="#cfa64e" stroke="none"/>
    <g stroke="#9fd8ff" stroke-width="2"><path d="M75 215 A25 25 0 0 0 50 190"/><path d="M95 215 A45 45 0 0 0 50 170"/><path d="M115 215 A65 65 0 0 0 50 150" opacity="0.6"/></g>
    <path d="M170 120 q8 -70 16 0 t16 0 q8 -50 16 0 t16 0 q8 -36 16 0 t16 0 q8 -26 16 0 t16 0 q8 -18 16 0 t16 0 q8 -12 16 0 t16 0" stroke="#e8c15a"/>
    <line x1="170" y1="120" x2="380" y2="120" stroke="#5f5b53" stroke-width="1.5"/></svg>`,
  controls: [
    { type: "slider", id: "L", label: { zh: "天线导线的长度", en: "Length of the antenna wire" }, min: 10, max: 300, step: 5, value: 75, fmt: (v) => num(v, 0) + " m" },
    { type: "seg", id: "gap", label: { zh: "火花", en: "The spark" }, value: "minute", options: Object.entries(GAPS).map(([v, g]) => ({ v, label: g.label })) },
  ],
  readouts: [
    { id: "dec", label: { zh: "对数衰减率", en: "Logarithmic decrement" }, cls: "gold" },
    { id: "per", label: { zh: "每振一下，振幅剩下", en: "Each swing leaves of the amplitude" } },
    { id: "n1", label: { zh: "振幅降到 1 % 要几个周期", en: "Periods until 1 % is left" } },
    { id: "band", label: { zh: "频带占频率的", en: "Band, as a share of the frequency" } },
    { id: "lam", label: { zh: "波长（导线的 4 倍）和频率", en: "Wavelength (4 × the wire) and frequency" } },
    { id: "share", label: { zh: "变成电波送出去的一份，和极小火花隙比", en: "Share sent out as waves, against the minute gap" } },
    { id: "field", label: { zh: "1 公里外的电场，按脚下每安培电流", en: "Field 1 km off, per ampere at the foot" } },
  ],
  read(s) {
    const ph = physics(s);
    return {
      dec: num(ph.d, 2) + zh("（", " (") + zh(ph.g.who.zh, ph.g.who.en) + zh("）", ")"),
      per: num(100 * ph.per, 1) + " %",
      n1: num(ph.n1, ph.n1 < 100 ? 1 : 0),
      band: num(100 * ph.band, 1) + " %",
      lam: num(ph.lam, 0) + " m · " + fmtF(ph.f),
      share: s.gap === "disc" ? zh("不是同一套装置", "not the same set") : "× " + num(ph.share, 2),
      field: num(QW.field_ohm, 0) + zh(" 毫伏/米，导线多长都一样", " mV/m, whatever the length"),
    };
  },
  foot: {
    zh: "实测：布劳恩的诺贝尔演讲（1909）第 227 页：皮叶克尼斯 1891 年量出火花隙极小时对数衰减率 0.26，火花隙加到 5 毫米涨到 0.40。火花越长，吃掉的能量越多。马可尼的演讲第 217 页：他最好的圆盘放电器，衰减率可低到 0.02（放在这里只作对照，那是另一套装置）。布劳恩的演讲第 226 页：斯拉比 1897 年用气球挂起 300 米的导线，在陆上到了 21 公里。计算：每振一下振幅乘 e<sup>−δ</sup>，降到 1 % 要 ln 100 / δ 个周期，频带 δ/π。底下打火的直导线是四分之一波长，波长是导线的 4 倍。它在远处的电场 E = 60 I / d，和长度无关。送出去的一份是 δ<sub>辐射</sub>/δ。同一根天线 δ<sub>辐射</sub> 不变，所以 5 毫米比极小少到 0.26/0.40 = 0.65，不管 δ<sub>辐射</sub> 是多少。画法：时间放慢了，一个周期画成 0.18 秒。导线的长度按对数画。波前和导线上的电荷是示意。",
    en: "Measured: Braun's Nobel lecture (1909), p.227: Bjerknes in 1891 found a logarithmic decrement of 0.26 with a minute spark gap, rising to 0.40 with a 5 mm gap; the longer the spark, the more of the energy it consumes. Marconi's lecture p.217: his best disc discharger gave trains with a decrement as low as 0.02 (here for comparison only: it is a different set). Braun's lecture p.226: Slaby in 1897 reached 21 km over land with wires of 300 m hung from balloons. Computed: each swing multiplies the amplitude by e<sup>−δ</sup>; 1 % is left after ln 100 / δ periods; the band is δ/π; a straight wire sparked at its foot is a quarter wave, so the wave is 4 times the wire; its far field E = 60 I / d does not depend on the length. The share sent out is δ<sub>rad</sub>/δ; on the same antenna δ<sub>rad</sub> is the same, so the 5 mm gap sends 0.26/0.40 = 0.65 of what the minute gap sends, whatever δ<sub>rad</sub> is. Drawn: time slowed, one period drawn as 0.18 s; the wire's length on a log scale; the fronts and the charge on the wire are a sketch.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), dark = darkMat(), copper = copperMat();
    scene.add(mesh(new THREE.BoxGeometry(3.4, 0.08, 2.0), std({ color: 0x3a3a34, roughness: 0.95 }), -2.0, GY - 0.04, 0));
    scene.add(mesh(new THREE.BoxGeometry(0.5, 0.04, 0.5), dark, XM, GY - 0.25, 0));
    const wire = rod(copper, 0.022); scene.add(wire);
    const cap = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), std({ color: 0xe8e2d0, roughness: 0.5 })); scene.add(cap);   // insulator at the top
    const ball1 = mesh(new THREE.SphereGeometry(0.075, 16, 12), brass), ball2 = mesh(new THREE.SphereGeometry(0.075, 16, 12), brass); scene.add(ball1, ball2);
    const lead = rod(copper, 0.018); scene.add(lead);
    const disc = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 32), brass); disc.rotation.x = Math.PI / 2; scene.add(disc);
    const pegs = new THREE.Group(); disc.add(pegs); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; pegs.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 8), copper, 0.3 * Math.cos(a), 0, 0.3 * Math.sin(a)).rotateZ(Math.PI / 2 - a)); }
    scene.add(mesh(new THREE.BoxGeometry(0.5, 0.34, 0.4), dark, XM - 0.62, GY + 0.17, 0.2));
    const coilBox = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 16), copper, XM - 0.62, GY + 0.42, 0.2); coilBox.rotation.z = Math.PI / 2; scene.add(coilBox);
    const spk = glow(COL.SPARK, 0.6, 0); scene.add(spk);
    const NQ = 9, qs = [...Array(NQ)].map(() => { const g = glow(COL.GOLD, 0.34, 0); scene.add(g); return g; });
    const NF = [6, 9, 12][ctx.tier] ?? 9, fronts = [...Array(NF)].map(() => { const f = front(COL.WAVE, 0.03, Math.PI / 2, 28); scene.add(f); return f; });
    // the chart: the swing x(n) = e^-delta n cos 2 pi n against the periods n, with its envelope and the 1 % line
    const chart = panel(3.7, 2.7, 640); chart.position.set(2.2, 0.25, 0); scene.add(chart);
    const cursor = rod(new THREE.MeshBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.6 }), 0.008); scene.add(cursor);
    const CX0 = 2.2 - 1.85 + 3.7 * 0.08, CX1 = 2.2 - 1.85 + 3.7 * 0.97;          // the chart's plot area in scene units
    let key = "";
    function drawChart(ph) {
      chart.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.85)"; g.fillRect(0, 0, w, h);
        const x0 = 0.08 * w, x1 = 0.97 * w, ym = 0.47 * h, A = 0.38 * h, X = (n) => x0 + (x1 - x0) * n / NSHOW;
        g.strokeStyle = css(COL.DIM); g.lineWidth = 2; g.beginPath(); g.moveTo(x0, ym); g.lineTo(x1, ym); g.stroke();
        const curve = (d, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 1200; i++) { const n = NSHOW * i / 1200, v = Math.exp(-d * n) * Math.cos(2 * Math.PI * n); i ? g.lineTo(X(n), ym - A * v) : g.moveTo(X(n), ym - A * v); } g.stroke(); };
        if (ph.d !== BJ.minute_gap) curve(BJ.minute_gap, "rgba(232,193,90,0.25)", 2);
        curve(ph.d, css(COL.GOLD), 3);
        g.strokeStyle = "rgba(237,230,214,0.6)"; g.setLineDash([10, 8]); g.lineWidth = 2;
        for (const sgn of [1, -1]) { g.beginPath(); for (let i = 0; i <= 100; i++) { const n = NSHOW * i / 100; const y = ym - sgn * A * Math.exp(-ph.d * n); i ? g.lineTo(X(n), y) : g.moveTo(X(n), y); } g.stroke(); }
        g.setLineDash([]);
        g.fillStyle = css(COL.CHALK); g.font = `${Math.round(h * 0.075)}px Georgia, serif`;
        for (const n of [0, 6, 12, 18, 24]) { const tw = g.measureText(String(n)).width; g.fillText(String(n), clamp(X(n) - tw / 2, 2, w - tw - 4), h * 0.97); g.fillRect(X(n) - 1, ym - 6, 2, 12); }
        g.fillStyle = css(COL.RED);
        if (ph.n1 <= NSHOW) {
          const t1 = "1 %: " + num(ph.n1, 1), tw = g.measureText(t1).width, xl = X(ph.n1);
          g.fillRect(xl - 1.5, h * 0.06, 3, h * 0.8); g.fillText(t1, xl + 10 + tw < w ? xl + 10 : xl - 10 - tw, h * 0.12);
        } else { const t1 = "1 %: " + num(ph.n1, 0) + " →"; g.fillText(t1, w - g.measureText(t1).width - 8, h * 0.12); }
      });
    }
    return {
      update(dt, t, s) {
        const ph = physics(s), k = s.gap + "|" + ph.d;
        if (k !== key) { key = k; drawChart(ph); }
        const H = hOf(ph.L), foot = GY + 0.45, isDisc = s.gap === "disc";
        const gap = isDisc ? 0 : s.gap === "mm5" ? 0.2 : 0.05;
        // spark balls (or the disc), the wire above them, the lead to the earth plate below
        ball1.visible = ball2.visible = !isDisc; disc.visible = isDisc;
        ball1.position.set(XM, foot + gap / 2 + 0.075, 0); ball2.position.set(XM, foot - gap / 2 - 0.075, 0);
        disc.position.set(XM, foot, 0); disc.rotation.z += dt * 6;
        wire.set([XM, foot + gap / 2 + 0.15, 0], [XM, foot + H, 0]); cap.position.set(XM, foot + H + 0.06, 0);
        lead.set([XM, foot - gap / 2 - 0.15, 0], [XM, GY - 0.25, 0]);
        // time: a spark every REP seconds; n = periods since it
        const tt = t % REP, n = tt / TP, env = Math.exp(-ph.d * n), x = env * Math.cos(2 * Math.PI * n);
        spk.position.set(XM, foot, 0.1); spk.material.opacity = n < 1.2 ? 0.95 * (1 - n / 1.2) + 0.05 : 0.15 * env;
        spk.scale.setScalar(0.35 + (s.gap === "mm5" ? 0.5 : 0.25) * (n < 1.2 ? 1 : env));
        // charge on the wire: largest at the top (a quarter wave), its sign swinging with x
        qs.forEach((g, i) => { const z = (i + 1) / NQ; g.position.set(XM + 0.06, foot + gap / 2 + 0.15 + (H - 0.15) * z, 0.08); g.material.color.setHex(x >= 0 ? COL.GOLD : COL.BLUE); g.material.opacity = clamp(Math.abs(x) * Math.sin(Math.PI / 2 * z), 0, 1); });
        // fronts: one per period, each as strong as the swing when it left
        const v = 2.2;
        fronts.forEach((f, i) => {
          const m = Math.floor(n) - i; if (m < 0) { f.visible = false; return; }
          const r = v * (n - m) * TP; const a = Math.exp(-ph.d * m);
          f.put(XM, GY, r + 0.1, r > 2.9 ? 0 : a * clamp(1.2 - r / 3, 0, 1));
        });
        const nc = Math.min(n, NSHOW), xc = CX0 + (CX1 - CX0) * nc / NSHOW;
        cursor.set([xc, 0.25 - 1.25, 0.01], [xc, 0.25 + 1.25, 0.01]); cursor.visible = n <= NSHOW;
      },
    };
  },
};
