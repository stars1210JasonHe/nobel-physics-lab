// 1909 lab, device "braun": Braun's closed jar circuit, coupled to the antenna by induction (the film's C22, C13; the derivation 5c).
// The spark sits in a closed loop of Leyden jars and a coil; a second coil hands the swing to the antenna, which itself has no spark.
// The reader sets how tightly the coils are coupled, how much jar capacity there is, and how the antenna is tuned.  Numbers: ../physics.js
// (built from ../physics.json, checked by ../verify_lab.py).  Look: the film's C22 (glowing jars, copper coils, gold charge, blue fronts).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, darkMat, copperMat, glassMat, glow, rod, coil, panel, front, css } from "./kit.js";

const CP = P.coupled, C2 = CP.C2_pF * 1e-12, WIN = CP.window_cycles, SPC = 200;

// lossless coupled circuits; time in periods of the jar circuit, C1 = 1, V1(0) = 1.  Same equations as verify_lab.py coupled().
const CACHE = new Map();
function simulate(k, r, tune) {
  const key = [k, r, tune].map((v) => v.toFixed(5)).join("|");
  if (CACHE.has(key)) return CACHE.get(key);
  const w1 = 2 * Math.PI, w2 = tune * w1, a = Math.sqrt(r) / tune, den = 1 - k * k, h = 1 / SPC, n = WIN * SPC;
  const f = (q1, q2) => [(-w1 * w1 * q1 + k * a * w2 * w2 * q2) / den, (-w2 * w2 * q2 + (k / a) * w1 * w1 * q1) / den];
  let q1 = 1, q2 = 0, v1 = 0, v2 = 0, vmax = 0;
  const V1 = new Float32Array(n + 1), V2 = new Float32Array(n + 1); V1[0] = 1;
  for (let i = 1; i <= n; i++) {
    const [a1, b1] = f(q1, q2);
    const [a2, b2] = f(q1 + h / 2 * v1, q2 + h / 2 * v2);
    const [a3, b3] = f(q1 + h / 2 * (v1 + h / 2 * a1), q2 + h / 2 * (v2 + h / 2 * b1));
    const [a4, b4] = f(q1 + h * (v1 + h / 2 * a2), q2 + h * (v2 + h / 2 * b2));
    // RK4 on (q, v): the q-stages use the matching v-stages
    const dq1 = h / 6 * (v1 + 2 * (v1 + h / 2 * a1) + 2 * (v1 + h / 2 * a2) + (v1 + h * a3));
    const dq2 = h / 6 * (v2 + 2 * (v2 + h / 2 * b1) + 2 * (v2 + h / 2 * b2) + (v2 + h * b3));
    v1 += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); v2 += h / 6 * (b1 + 2 * b2 + 2 * b3 + b4); q1 += dq1; q2 += dq2;
    V1[i] = q1; V2[i] = r * q2; vmax = Math.max(vmax, Math.abs(V2[i]));
  }
  const out = { V1, V2, vmax };
  if (CACHE.size > 40) CACHE.clear();
  CACHE.set(key, out); return out;
}
function physics(s) {
  const k = clamp(+s.k || 0, 0.001, 0.9), C1n = clamp(+s.C1 || 0, 0.5, 200), tune = clamp(+s.tune || 0, 0.5, 2);
  const r = C1n * 1e-9 / C2, t2 = tune * tune, den = 1 - k * k, disc = Math.sqrt((1 + t2) ** 2 - 4 * den * t2);
  const lo = Math.sqrt(((1 + t2) - disc) / (2 * den)), hi = Math.sqrt(((1 + t2) + disc) / (2 * den));
  return { k, C1n, tune, r, lo, hi, beat: 1 / (hi - lo), sim: simulate(k, r, tune) };
}

const BX = -1.0, GY = -1.75;                 // drawing (DRAWN): the coils meet near x = BX; the jar circuit to the left, the mast to the right

export default {
  id: "1909-braun",
  title: { zh: "布劳恩的闭合电路：火花不在天线上", en: "Braun's closed circuit: the spark leaves the antenna" },
  view: { pos: [0.2, 1.3, 11.5], target: [0.1, 0.05, 0], fov: 32, min: 4.5, max: 22, half: [4.2, 2.45] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <rect x="30" y="130" width="34" height="70" rx="5" fill="#2c2d33" stroke="#d08a52"/><rect x="74" y="130" width="34" height="70" rx="5" fill="#2c2d33" stroke="#d08a52"/>
    <path d="M47 130 V100 H150 M91 200 V215 H150" stroke="#d08a52"/><circle cx="120" cy="100" r="6" fill="#cfa64e" stroke="none"/><circle cx="134" cy="100" r="6" fill="#cfa64e" stroke="none"/>
    <g stroke="#d08a52"><path d="M150 100 q10 10 0 20 q10 10 0 20 q10 10 0 20 q10 10 0 20 q10 10 0 20 q10 10 0 15"/><path d="M180 100 q10 10 0 20 q10 10 0 20 q10 10 0 20 q10 10 0 20 q10 10 0 20 q10 10 0 15"/></g>
    <line x1="185" y1="100" x2="290" y2="30" stroke="#d08a52"/><line x1="290" y1="30" x2="290" y2="215" stroke="#8a7a5a" stroke-width="5"/>
    <g stroke="#9fd8ff" stroke-width="2"><path d="M320 215 A30 30 0 0 0 290 185"/><path d="M345 215 A55 55 0 0 0 290 160"/></g></svg>`,
  controls: [
    { type: "slider", id: "k", label: { zh: "两个线圈的耦合（越近越紧）", en: "Coupling of the two coils (closer is tighter)" }, min: 0.02, max: 0.5, step: 0.01, value: CP.film_table.k[0], fmt: (v) => "k = " + num(v, 2) },
    { type: "slider", id: "C1", label: { zh: "莱顿瓶的电容（天线 500 皮法）", en: "Leyden-jar capacity (antenna 500 pF)" }, min: 2, max: 40, step: 1, value: CP.C1_nF, fmt: (v) => num(v, 0) + " nF" },
    { type: "slider", id: "tune", label: { zh: "天线自己的频率，比瓶子电路", en: "Antenna's own frequency, against the jar circuit's" }, min: 0.8, max: 1.2, step: 0.005, value: 1, fmt: (v) => "× " + num(v, 3) },
  ],
  readouts: [
    { id: "vmax", label: { zh: `前 ${WIN} 个周期里天线上最高的电压，比充电电压`, en: `Highest antenna voltage in the first ${WIN} periods, against the charging voltage` }, cls: "gold" },
    { id: "full", label: { zh: "能量全部交过去时的上限 √(C₁/C₂)", en: "Ceiling if all the energy passes over, √(C₁/C₂)" } },
    { id: "store", label: { zh: "存下的能量，比天线自己打火", en: "Energy stored, against sparking the antenna itself" } },
    { id: "freq", label: { zh: "两个电路一起振的两个频率", en: "The two frequencies the pair rings at" } },
    { id: "beat", label: { zh: "能量来回一趟要几个周期", en: "Periods for the energy to pass over and back" } },
  ],
  read(s) {
    const ph = physics(s);
    return {
      vmax: "× " + num(ph.sim.vmax, 2),
      full: "× " + num(Math.sqrt(ph.r), 2),
      store: "× " + num(ph.r, 1),
      freq: num(ph.lo, 3) + " · " + num(ph.hi, 3) + " f₀",
      beat: num(ph.beat, ph.beat < 10 ? 1 : 0),
    };
  },
  foot: {
    zh: "实测：布劳恩的诺贝尔演讲（1909）第 227 页：要是能从一个电容大的闭合莱顿瓶电路去激发一根不带火花的天线……。第 231 页：奥伯贝克的两个耦合摆，一段时间后能量全部到了第二个摆，再倒回来。第一个摆重、第二个轻，第二个的振幅可以比第一个大。第一个代表莱顿瓶电路，第二个代表发射天线，按电容的比，电压可以升高。1895 年奥伯贝克演示了两个电路里都有两个振荡，一个比固有频率高，一个低，耦合越紧，两个频率离得越远。计算：两个无损电路，互感 M = k√(L₁L₂)，一开始瓶子充到 V₁，天线空着。频率由行列式 (1 − k²)ω⁴ − (ω₁² + ω₂²)ω² + ω₁²ω₂² = 0 给出，调谐时是 f₀/√(1 ± k)。天线上的电压用四阶龙格–库塔一步步算（每周期 200 步，前 60 个周期取最高）。10 纳法和 500 皮法是片子里举的例子，不是布劳恩的数（示意）。没有算火花和辐射的损耗，所以只说能量往哪边走、能走多少。画法：线圈的间距按 k 画，是示意。电荷的亮度跟着算出的电压。下面的曲线是 V₁ 和 V₂ 随时间的变化，V₂ 按 √(C₁/C₂) 缩小画在同一高度。",
    en: "Measured: Braun's Nobel lecture (1909), p.227: 'if a sparkless antenna could be excited from a closed Leyden-jar circuit of large capacity ...'; p.231: Oberbeck's two coupled pendulums: after some time the whole energy is in the second, then it comes back; with the first heavy and the second light, the second swings wider than the first; the first stands for the jar circuit, the second for the antenna, and by the ratio of the capacities the voltage can be raised; in 1895 Oberbeck showed two oscillations in both circuits, one above and one below the natural frequency, further apart the closer the coupling. Computed: two lossless circuits, mutual inductance M = k√(L₁L₂), the jars charged to V₁ at the start and the antenna empty; the frequencies from the determinant (1 − k²)ω⁴ − (ω₁² + ω₂²)ω² + ω₁²ω₂² = 0, f₀/√(1 ± k) when tuned; the antenna voltage step by step (fourth-order Runge–Kutta, 200 steps a period, the highest value in the first 60 periods). 10 nF and 500 pF are the episode's example, not Braun's values (illustrative). Spark and radiation losses are left out, so the lab says where the energy goes and how much can go, not how fast it is lost. Drawn: the coil spacing follows k as a sketch; the glow of the charge follows the computed voltage; the traces below are V₁ and V₂ against time, V₂ shrunk by √(C₁/C₂) to the same height.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), dark = darkMat(), copper = copperMat(), wood = std({ color: COL.WOOD, roughness: 0.8 });
    scene.add(mesh(new THREE.BoxGeometry(8.6, 0.08, 2.0), std({ color: 0x3a3a34, roughness: 0.95 }), 0.2, GY - 0.04, 0));
    // the jar bank: glass jars with copper foil, their charge shown as a glow inside
    const NJ = 4, jars = [];
    for (let i = 0; i < NJ; i++) {
      const x = -3.85 + 0.42 * i, g = new THREE.Group(); g.position.set(x, GY + 0.36, 0.15); scene.add(g);
      g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.7, 24, 1, true), glassMat(0.25)));
      g.add(mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.42, 24, 1, true), copper, 0, -0.12, 0));
      g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), brass, 0, 0.45, 0), mesh(new THREE.SphereGeometry(0.05, 12, 8), brass, 0, 0.6, 0));
      const gl = glow(COL.GOLD, 0.6, 0); gl.position.set(0, 0.0, 0.2); g.add(gl); jars.push(gl);
    }
    const loopMat = copper;
    const w1 = rod(loopMat, 0.02), w2 = rod(loopMat, 0.02), w3 = rod(loopMat, 0.02), w4 = rod(loopMat, 0.02), w5 = rod(loopMat, 0.02); scene.add(w1, w2, w3, w4, w5);
    const sb1 = mesh(new THREE.SphereGeometry(0.07, 16, 12), brass), sb2 = mesh(new THREE.SphereGeometry(0.07, 16, 12), brass); scene.add(sb1, sb2);
    const spk = glow(COL.SPARK, 0.55, 0); scene.add(spk);
    // the two coils, vertical, side by side; the antenna coil moves off as the coupling loosens
    const cA = coil(copper, 7, 0.2, 0.95, 0.022); cA.rotation.z = Math.PI / 2; scene.add(cA);
    const cB = coil(copper, 7, 0.2, 0.95, 0.022); cB.rotation.z = Math.PI / 2; scene.add(cB);
    const cyl = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.95, 16), dark), cyl2 = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.95, 16), dark); scene.add(cyl, cyl2);
    // the antenna: wire up a wooden mast, lead down to an earth plate
    const MX = 2.0, mast = rod(wood, 0.05); scene.add(mast);
    const aw = rod(copper, 0.018), lead = rod(copper, 0.018), lead2 = rod(copper, 0.018); scene.add(aw, lead, lead2);
    scene.add(mesh(new THREE.BoxGeometry(0.5, 0.04, 0.5), dark, MX + 0.6, GY - 0.25, 0));
    const NQ = 8, qs = [...Array(NQ)].map(() => { const g = glow(COL.GOLD, 0.32, 0); scene.add(g); return g; });
    const NF = [5, 8, 10][ctx.tier] ?? 8, fronts = [...Array(NF)].map(() => { const f = front(COL.WAVE, 0.03, Math.PI / 2, 28); scene.add(f); return f; });
    // the trace panel
    const PW = 4.2, PH = 1.55, chart = panel(PW, PH, 720); chart.position.set(-1.7, 1.45, -0.2); scene.add(chart);
    const cursor = rod(new THREE.MeshBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.6 }), 0.008); scene.add(cursor);
    const X0 = 0.07, X1 = 0.98;
    let key = "", emitted = [];
    function drawChart(ph) {
      const { V1, V2 } = ph.sim, n = V1.length, sc = 1 / Math.sqrt(ph.r);
      chart.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.85)"; g.fillRect(0, 0, w, h);
        const x0 = X0 * w, x1 = X1 * w, rows = [[0.23 * h, V1, 1, css(COL.GOLD), "V₁"], [0.64 * h, V2, sc, css(COL.TEAL), "V₂"]];
        g.font = `${Math.round(h * 0.11)}px Georgia, serif`;
        for (const [ym, arr, s, col, nm] of rows) {
          g.strokeStyle = css(COL.DIM); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, ym); g.lineTo(x1, ym); g.stroke();
          g.strokeStyle = col; g.lineWidth = 1.2; g.beginPath();
          const A = 0.17 * h, step = Math.max(1, Math.floor(n / (4 * w)));
          for (let i = 0; i < n; i += step) { const x = x0 + (x1 - x0) * i / (n - 1), y = ym - A * arr[i] * s; i ? g.lineTo(x, y) : g.moveTo(x, y); }
          g.stroke(); g.fillStyle = col; g.fillText(nm, 6, ym + h * 0.04);
        }
        g.fillStyle = css(COL.CHALK);
        for (let c = 0; c <= WIN; c += 20) { const x = x0 + (x1 - x0) * c / WIN, tw = g.measureText(String(c)).width; g.fillRect(x - 1, h * 0.84, 2, 8); g.fillText(String(c), clamp(x - tw / 2, 2, w - tw - 4), h * 0.97); }
      });
    }
    const RATE = 4;                                       // periods of the jar circuit drawn per second (DRAWN), so 60 periods take 15 s
    return {
      update(dt, t, s) {
        const ph = physics(s), k2 = [ph.k, ph.r, ph.tune].join("|");
        if (k2 !== key) { key = k2; drawChart(ph); emitted = []; }
        const { V1, V2 } = ph.sim, N = V1.length - 1, cyc = (t * RATE) % (WIN + 6), i = Math.min(N, Math.round(cyc * SPC));
        const live = cyc <= WIN, v1 = live ? V1[i] : 0, v2 = live ? V2[i] : 0;
        // envelopes over the last period (what the eye can follow)
        let e1 = 0, e2 = 0; for (let j = Math.max(0, i - SPC); j <= i; j++) { e1 = Math.max(e1, Math.abs(V1[j])); e2 = Math.max(e2, Math.abs(V2[j])); }
        if (!live) { e1 = 0; e2 = 0; }
        const gap = 0.36 + 1.1 * (1 - Math.sqrt(clamp((ph.k - 0.02) / 0.48, 0, 1)));   // drawn spacing of the coils from k
        const yC = GY + 0.75, xa = BX - 0.2, xb = BX + gap;
        cA.position.set(xa, yC, 0); cyl.position.set(xa, yC, 0); cB.position.set(xb, yC, 0); cyl2.position.set(xb, yC, 0);
        // jar circuit wires: jar tops -> spark gap -> coil top; jar feet -> coil foot
        const jt = GY + 0.96, gx = -1.95;
        w1.set([-3.85, jt, 0.15], [gx - 0.12, jt, 0.15]); sb1.position.set(gx - 0.08, jt, 0.15); sb2.position.set(gx + 0.08, jt, 0.15);
        w2.set([gx + 0.12, jt, 0.15], [xa, jt, 0.15]); w3.set([xa, jt, 0.15], [xa, yC + 0.48, 0]);
        w4.set([-3.85 + 0.42 * (NJ - 1), GY + 0.05, 0.15], [xa, GY + 0.05, 0.15]); w5.set([xa, GY + 0.05, 0.15], [xa, yC - 0.48, 0]);
        spk.position.set(gx, jt, 0.25); spk.material.opacity = live && cyc < 1.5 ? 0.95 : live ? 0.25 + 0.6 * e1 : 0;
        // antenna lead: coil top -> mast top, coil foot -> earth
        const H = 3.0; mast.set([MX, GY, -0.1], [MX, GY + H, -0.1]);
        aw.set([MX + 0.07, GY + H, 0.02], [MX + 0.07, yC + 0.48, 0.02]); lead.set([xb, yC + 0.48, 0], [MX + 0.07, yC + 0.48, 0.02]);
        lead2.set([xb, yC - 0.48, 0], [MX + 0.6, GY - 0.25, 0]);
        jars.forEach((g) => { g.material.color.setHex(v1 >= 0 ? COL.GOLD : COL.BLUE); g.material.opacity = clamp(e1 * 0.55 + Math.abs(v1) * 0.4, 0, 1); });
        const a2 = e2 / Math.max(Math.sqrt(ph.r), 1e-9);
        qs.forEach((g, j) => { const z = (j + 1) / NQ; g.position.set(MX + 0.14, yC + 0.48 + (GY + H - yC - 0.48) * z, 0.1); g.material.color.setHex(v2 >= 0 ? COL.GOLD : COL.BLUE); g.material.opacity = clamp((Math.abs(v2) / Math.sqrt(ph.r)) * Math.sin(Math.PI / 2 * z) * 1.1, 0, 1); });
        // fronts: one each period of the jar circuit, strength = the antenna's swing when it left
        const pc = Math.floor(cyc); if (live && emitted[emitted.length - 1]?.c !== pc) { emitted.push({ c: pc, a: a2, t }); if (emitted.length > NF) emitted.shift(); }
        if (!live) emitted = emitted.filter((e) => t - e.t < 3);
        fronts.forEach((f, j) => { const e = emitted[j]; if (!e) { f.visible = false; return; } const r = 0.15 + 0.9 * (t - e.t); f.put(MX, GY, r, r > 2.6 ? 0 : e.a * clamp(1.15 - r / 2.6, 0, 1)); });
        const xc = -1.7 - PW / 2 + PW * (X0 + (X1 - X0) * Math.min(cyc, WIN) / WIN);
        cursor.set([xc, 1.45 - PH / 2, -0.19], [xc, 1.45 + PH / 2, -0.19]); cursor.visible = live;
      },
    };
  },
};
