// 1910 lab, device "throttle": gas under pressure streams through the small hole in a plug to the low-pressure side (the film's C18),
// the same valve as Dewar's hydrogen run of 10 May 1898 (C21), and what each gas must be cooled to first (C20).  The reader picks the gas,
// the inlet temperature and pressure; the outlet is at 1 atm.  The model is the van der Waals equation at low density: throttling keeps
// H = C_p T + (b - 2a/RT) p, so the gas cools below T_inv = 2a/Rb = 27/4 T_c and warms above it.  Dewar's run is a toggle.
// Numbers: ../physics.js (from ../physics.json, checked by ../verify_lab.py).  Thermometers (log scale), molecules, drops: drawn.
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, GCOL, GAS, GNAME, ATM, K0, zh, clamp, mesh, glassMat, rimMat, brassMat, darkMat, rng, panel, FONT, balls, coexist, boilingT, throttle, muJT, fx, css } from "./kit.js";

const LC = P.lab_choices, DW = P.dewar_1898, POUT = LC.outlet_p_atm * ATM;
const GASES = ["N2", "H2", "He"];
const TB = {}; for (const g of GASES) TB[g] = boilingT(g, POUT);                  // the equation's boiling point at the outlet pressure

function physics(s) {
  const g = s.dewar ? "H2" : s.gas, T1 = s.dewar ? DW.T_C + K0 : s.T, p1 = (s.dewar ? DW.p_atm : s.p) * ATM, G = GAS[g];
  let inletLiquid = false;
  if (T1 < G.Tc_K) { const c = coexist(T1 / G.Tc_K); inletLiquid = !c || p1 >= c.p * G.pc; }
  const T2 = throttle(g, T1, p1, POUT), Tb = TB[g];
  return { g, G, T1, p1, T2, Tb, inletLiquid, boils: Tb != null && T2 <= Tb, mu: muJT(g, T1) * ATM };
}
const KC = (T) => `${fx(T, 1)} K (${fx(T - K0, 0)} °C)`;

export default {
  id: "1910-throttle",
  title: { zh: "穿过小孔：节流、反转温度和杜瓦的液氢", en: "Through a small hole: throttling, the inversion temperature and Dewar's liquid hydrogen" },
  view: { pos: [0.2, 1.8, 14], target: [-0.3, 0.55, 0], fov: 32, min: 6, max: 26, half: [4.75, 2.85] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="30" y="120" width="330" height="56" rx="28" stroke="#cfe2ee" stroke-opacity="0.6"/><rect x="190" y="118" width="12" height="60" fill="#cfa64e"/>
    <rect x="96" y="30" width="10" height="88" stroke="#cfe2ee"/><rect x="98" y="60" width="6" height="58" fill="#ee5a4a"/>
    <rect x="286" y="30" width="10" height="88" stroke="#cfe2ee"/><rect x="288" y="92" width="6" height="26" fill="#ee5a4a"/>
    <g fill="#9db8e2"><circle cx="60" cy="140" r="4"/><circle cx="80" cy="158" r="4"/><circle cx="110" cy="138" r="4"/><circle cx="130" cy="160" r="4"/><circle cx="160" cy="146" r="4"/><circle cx="175" cy="134" r="4"/>
    <circle cx="240" cy="150" r="4"/><circle cx="320" cy="140" r="4"/></g></svg>`,
  controls: [
    { type: "seg", id: "gas", label: { zh: "气体", en: "Gas" }, value: "N2", options: GASES.map((g) => ({ v: g, label: GNAME[g] })) },
    { type: "slider", id: "T", label: { zh: "进口温度", en: "Inlet temperature" }, min: LC.throttle_T_K[0], max: LC.throttle_T_K[1], step: 1, value: 293,
      fmt: (v) => `${v} K (${fx(v - K0, 0)} °C)` },
    { type: "slider", id: "p", label: { zh: "进口压强（出口是 1 atm）", en: "Inlet pressure (the outlet is at 1 atm)" }, min: LC.throttle_p_atm[0], max: LC.throttle_p_atm[1], step: 1, value: 100,
      fmt: (v) => v + " atm" },
    { type: "toggle", id: "dewar", value: false, label: { zh: "杜瓦 1898 年 5 月 10 日：氢，−205 °C，180 atm", en: "Dewar, 10 May 1898: hydrogen, −205 °C, 180 atm" },
      labelOn: { zh: "杜瓦的那一次（滑块暂不起作用，点一下回来）", en: "Dewar's run (the sliders wait; tap to go back)" } },
  ],
  readouts: [
    { id: "out", label: { zh: "出口，1 atm（模型）", en: "Outlet at 1 atm (model)" }, cls: "gold" },
    { id: "mu", label: { zh: "在进口温度，每降 1 atm", en: "At the inlet temperature, per atm of drop" } },
    { id: "inv", label: { zh: "反转温度（模型：临界温度的 27/4 倍）", en: "Inversion temperature (model: 27/4 of the critical temperature)" } },
    { id: "tc", label: { zh: "临界温度 · 1 atm 的沸点（模型）", en: "Critical temperature · boiling point at 1 atm (model)" } },
    { id: "dew", label: { zh: "杜瓦，1898 年 5 月 10 日（实测）", en: "Dewar, 10 May 1898 (measured)" } },
  ],
  read(s) {
    const ph = physics(s), G = ph.G, d = ph.T2 - ph.T1;
    let out;
    if (ph.inletLiquid) out = zh("这个温度和压强下进口已经是液体：这个气体公式不适用", "at this temperature and pressure the inlet is already liquid: the gas formula does not apply");
    else if (ph.boils) out = zh(`降到 1 atm 的沸点 ${fx(ph.Tb, 1)} K：一部分变成液体（公式到这里为止）`, `down to its boiling point at 1 atm, ${fx(ph.Tb, 1)} K: part of it liquefies (the formula stops here)`);
    else out = zh(`${KC(ph.T2)}，${d < 0 ? "降了" : "升了"} ${fx(Math.abs(d), 1)} K${ph.T2 < G.Tc_K ? "，已在临界温度以下" : ""}`,
      `${KC(ph.T2)}: ${d < 0 ? "cools by" : "warms by"} ${fx(Math.abs(d), 1)} K${ph.T2 < G.Tc_K ? ", now below its critical temperature" : ""}`);
    const m = ph.mu;
    return {
      out,
      mu: ph.inletLiquid ? "–" : zh(`${m > 0 ? "降" : "升"} ${fx(Math.abs(m), 3)} K（${ph.T1 < G.Tinv ? "低于" : "高于"}反转温度）`, `${m > 0 ? "cools" : "warms"} ${fx(Math.abs(m), 3)} K (${ph.T1 < G.Tinv ? "below" : "above"} the inversion temperature)`),
      inv: KC(G.Tinv),
      tc: `${G.Tc_K} K · ${ph.Tb != null ? fx(ph.Tb, 1) + " K" : "–"}${ph.g === "H2" ? zh("（杜瓦量的 21 K）", " (Dewar measured 21 K)") : ""}`,
      dew: zh(`${fx(DW.T_C, 0)} °C、${DW.p_atm} atm 的氢从盘管的喷嘴不停冲出，液氢滴进真空瓶。约 ${DW.minutes} 分钟收了 ${DW.collected_cc} 毫升`,
        `hydrogen at ${fx(DW.T_C, 0)} °C and ${DW.p_atm} atm from the nozzle of a coil: liquid hydrogen dripped into a vacuum vessel; ${DW.collected_cc} c.c. in about ${DW.minutes} minutes`),
    };
  },
  foot: {
    zh: `模型：低密度下的范德瓦耳斯方程，节流前后焓 H = C<sub>p</sub>T + (b − 2a/RT)p 不变。吸引 a 让气体变冷，分子体积 b 让它变热，两者相抵在 T<sub>inv</sub> = 2a/Rb = 27/4 T<sub>c</sub>（范德瓦耳斯 1910 年诺贝尔演讲末尾给的也是 27/4）。a 和 b 由今天的 T<sub>c</sub> 和 p<sub>c</sub> 定（NIST Chemistry WebBook）。C<sub>p</sub> 按能量均分：氮、氢 7/2 R，氦 5/2 R。氢在 100 K 以下转动冻结，C<sub>p</sub> 会变小，这里没算。这是气体公式：进口已是液体时不用，出口降到方程给的沸点时停下。实测：J. Dewar, <i>Proc. R. Soc.</i> 63 (1898) 第 256 页，1898 年 5 月 10 日，氢先冷到 −205 °C，加到 180 atm，从盘管喷嘴不停冲出，液氢开始滴下，约五分钟收了 20 毫升。液氢的沸点 21 K（Dewar, <i>Proc. R. Inst.</i> 16, 1899, 第 212–217 页）。模型一次节流只把杜瓦的氢从 68 K 降到约 31 K，还是气体。从 31 K 到滴下液体，这里没有模拟。画出来的：温度计是对数刻度（10 到 1000 K），红线是反转温度，蓝线是临界温度。分子小球和两边的疏密是示意，液滴也是。`,
    en: `Model: the van der Waals equation at low density; throttling keeps the enthalpy H = C<sub>p</sub>T + (b − 2a/RT)p. The attraction a cools the gas, the molecules' volume b warms it; they balance at T<sub>inv</sub> = 2a/Rb = 27/4 T<sub>c</sub> (the 27/4 van der Waals gave at the end of his Nobel lecture, 1910). a and b from today's T<sub>c</sub> and p<sub>c</sub> (NIST Chemistry WebBook). C<sub>p</sub> by equipartition: 7/2 R for nitrogen and hydrogen, 5/2 R for helium; below about 100 K hydrogen's rotation freezes and its C<sub>p</sub> falls, not modelled. It is a gas formula: not used when the inlet is already liquid, stopped when the outlet reaches the equation's boiling point. Measured: J. Dewar, <i>Proc. R. Soc.</i> 63 (1898) p. 256: on 10 May 1898 hydrogen cooled to −205 °C, at 180 atm, escaping from the nozzle of a coil; liquid hydrogen began to drop; 20 c.c. in about five minutes. Liquid hydrogen boils at 21 K (Dewar, <i>Proc. R. Inst.</i> 16, 1899, pp. 212-217). One pass of the model takes Dewar's hydrogen from 68 K to about 31 K, still gas; how it got from there to dripping liquid is not modelled. Drawn: the thermometers are on a logarithmic scale (10 to 1000 K), red line the inversion temperature, blue line the critical temperature; the molecules, how crowded each side looks, and the drops are a sketch.`,
  },

  create(ctx) {
    const { scene } = ctx;
    const TY = 0.0, TR = 0.72, XL = -4.4, XR = 3.4, XIN = -2.4, XOUT = 1.8;
    const brass = brassMat(), glass = glassMat(0.12);
    const tube = mesh(new THREE.CylinderGeometry(TR, TR, XR - XL, 56, 1, true), glass, (XL + XR) / 2, TY, 0); tube.rotation.z = Math.PI / 2; scene.add(tube);
    [XL, XR].forEach((x) => { const r = mesh(new THREE.TorusGeometry(TR, 0.022, 8, 80), rimMat(), x, TY, 0); r.rotation.y = Math.PI / 2; scene.add(r); });
    const plug = mesh(new THREE.CylinderGeometry(TR - 0.01, TR - 0.01, 0.16, 56), brass, 0, TY, 0); plug.rotation.z = Math.PI / 2; scene.add(plug);
    [-1, 1].forEach((sg) => { const h = mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: 0x050506 }), sg * 0.085, TY, 0); h.rotation.y = sg * Math.PI / 2; scene.add(h); });
    const piston = mesh(new THREE.CylinderGeometry(TR - 0.02, TR - 0.02, 0.22, 56), brass, XL + 0.15, TY, 0); piston.rotation.z = Math.PI / 2; scene.add(piston);
    const prod = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 14), brass, XL - 0.2, TY, 0); prod.rotation.z = Math.PI / 2; scene.add(prod);
    const tintM = () => new THREE.MeshBasicMaterial({ color: COL.BLUE, transparent: true, opacity: 0.1, depthWrite: false });
    const tintL = mesh(new THREE.CylinderGeometry(TR - 0.05, TR - 0.05, -XL - 0.4, 40), tintM(), (XL + 0.2) / 2 - 0.05, TY, 0);
    const tintR = mesh(new THREE.CylinderGeometry(TR - 0.05, TR - 0.05, XR - 0.2, 40), tintM(), (XR + 0.1) / 2 + 0.05, TY, 0);
    [tintL, tintR].forEach((m) => { m.rotation.z = Math.PI / 2; scene.add(m); });
    // the outlet: a pipe down from the right end into a silvered vacuum flask (Dewar's), and a stand
    scene.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 10), brass, XR - 0.25, TY - TR - 0.5, 0));
    const FX = XR - 0.25, FY = -2.15;
    const silver = new THREE.MeshStandardMaterial({ color: 0xdfe6ec, metalness: 0.9, roughness: 0.2, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
    scene.add(mesh(new THREE.CylinderGeometry(0.5, 0.45, 1.0, 40, 1, true), silver, FX, FY, 0));
    const lvl = mesh(new THREE.CylinderGeometry(0.43, 0.43, 1, 32), new THREE.MeshStandardMaterial({ color: COL.LIQ, transparent: true, opacity: 0.55, depthWrite: false }), FX, FY - 0.45, 0); scene.add(lvl);
    scene.add(mesh(new THREE.BoxGeometry(8.6, 0.12, 1.8), darkMat(), -0.4, -2.72, 0));
    const drops = [...Array(6)].map(() => { const d = mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: COL.LIQ }), FX, 0, 0); scene.add(d); return d; });
    // two thermometers on the tube with their scales (log, 10 to 1000 K): inlet and outlet
    const TH = { y0: TY + TR + 0.12, h: 2.3, r: 0.1 }, red = new THREE.MeshBasicMaterial({ color: COL.RED });
    const yOf = (T) => TH.y0 + 0.15 + (TH.h - 0.25) * clamp((Math.log10(Math.max(T, 1)) - 1) / 2, 0, 1);
    const thermo = (x) => {
      scene.add(mesh(new THREE.CylinderGeometry(TH.r, TH.r, TH.h, 20, 1, true), glass, x, TH.y0 + TH.h / 2, 0));
      scene.add(mesh(new THREE.SphereGeometry(0.17, 20, 14), red, x, TH.y0, 0));
      const col = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 12), red, x, TH.y0, 0); scene.add(col);
      const sc = panel(1.3, TH.h + 0.4, 256); sc.position.set(x + 0.62, TH.y0 + TH.h / 2, -0.02); scene.add(sc);
      return { set(T) { const y = yOf(T); col.scale.y = Math.max(0.02, y - TH.y0); col.position.y = (y + TH.y0) / 2; }, sc };
    };
    const thIn = thermo(XIN), thOut = thermo(XOUT);
    function drawScale(sc, G) {
      sc.draw((g, w, h) => {
        g.clearRect(0, 0, w, h);
        const Y = (T) => h * (1 - (yOf(T) - (TH.y0 - 0.2)) / (TH.h + 0.4));
        g.strokeStyle = "#ede6d6"; g.fillStyle = "#ede6d6"; g.font = FONT(30); g.textBaseline = "middle"; g.textAlign = "left";
        for (const T of [10, 20, 50, 100, 200, 500, 1000]) { const big = T === 10 || T === 100 || T === 1000; g.lineWidth = big ? 4 : 2; g.beginPath(); g.moveTo(0, Y(T)); g.lineTo(big ? 26 : 14, Y(T)); g.stroke(); if (big) g.fillText(String(T), 32, Y(T)); }
        g.font = FONT(26); g.fillText("K", 32, Y(1000) + 30);
        const mark = (T, col, txt) => { if (T < 10 || T > 1000) return; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(0, Y(T)); g.lineTo(28, Y(T)); g.stroke(); g.font = FONT(28); g.fillText(txt, 128, Y(T)); };
        mark(G.Tinv, css(COL.RED), "Tinv"); mark(G.Tc_K, css(COL.BLUE), "Tc");
      });
    }
    // molecules streaming through the hole: dense and slow on the left, spread on the right; jiggle grows with sqrt(T)
    const CAP = 150, NN = [60, 100, 150];
    const pool = balls(CAP, GCOL.N2, 0.075); scene.add(pool.obj);
    const R0 = rng(1898);
    const mol = [...Array(CAP)].map(() => ({ u0: R0(), r: 0.5 * Math.sqrt(R0()), a: 2 * Math.PI * R0(), ph: [6 * R0(), 6 * R0(), 6 * R0()], w: [5 + 3 * R0(), 5 + 3 * R0(), 5 + 3 * R0()] }));
    const tint = (T) => new THREE.Color(COL.BLUE).lerp(new THREE.Color(COL.HOT), clamp((Math.log10(Math.max(T, 1)) - 1.3) / 1.3, 0, 1));
    let tier = ctx.tier, gNow = "", tIn = 293, tOut = 293, ph0 = 0, lv = 0;
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const ph = physics(s), G = ph.G;
        if (ph.g !== gNow) { gNow = ph.g; pool.color(GCOL[ph.g]); drawScale(thIn.sc, G); drawScale(thOut.sc, G); }
        const T2 = ph.inletLiquid ? ph.T1 : ph.boils ? ph.Tb : ph.T2;
        tIn += (ph.T1 - tIn) * Math.min(1, dt * 3); tOut += (T2 - tOut) * Math.min(1, dt * 2);
        thIn.set(tIn); thOut.set(tOut);
        tintL.material.color.copy(tint(tIn)); tintR.material.color.copy(tint(tOut));
        // flow and crowding (drawn): the share of the loop spent on the left grows with the pressure ratio
        const ULEFT = clamp(0.55 + 0.11 * Math.log10(ph.p1 / POUT), 0.55, 0.82);
        ph0 += dt * 0.06;
        const n = Math.min(CAP, NN[tier]), A1 = 0.04 + 0.1 * Math.sqrt(tIn / 300), A2 = 0.04 + 0.1 * Math.sqrt(tOut / 300);
        for (let i = 0; i < n; i++) {
          const m = mol[i]; const u = ((m.u0 + ph0) % 1 + 1) % 1; let x, y, z, A;
          if (u < ULEFT) { const q = u / ULEFT; x = XL + 0.4 + (-0.12 - XL - 0.4) * q; const k = 1 - clamp((q - 0.82) / 0.18, 0, 1); y = TY + m.r * Math.sin(m.a) * k; z = m.r * Math.cos(m.a) * k; A = A1; }
          else { const q = (u - ULEFT) / (1 - ULEFT); x = 0.12 + (XR - 0.37) * q; const k = clamp(q / 0.25, 0, 1); y = TY + m.r * Math.sin(m.a) * k; z = m.r * Math.cos(m.a) * k; A = A2; }
          const ax = Math.min(A, 0.04 + 0.6 * Math.abs(x));
          pool.put(i, x + ax * Math.sin(m.w[0] * t + m.ph[0]), y + ax * Math.sin(m.w[1] * t + m.ph[1]), z + ax * Math.sin(m.w[2] * t + m.ph[2]), 1);
        }
        pool.flush(n);
        // drops into the flask: where the model reaches the boiling point, and in Dewar's run (measured: liquid dripped)
        const dripping = s.dewar || (ph.boils && !ph.inletLiquid);
        drops.forEach((d, k) => { const f = ((t * 0.9 + k / drops.length) % 1); d.visible = dripping; d.position.set(FX, TY - TR - 1.05 - f * 1.3, 0); });
        lv = dripping ? Math.min(0.85, lv + dt * 0.05) : Math.max(0, lv - dt * 0.2);
        lvl.visible = lv > 0.01; lvl.scale.y = Math.max(0.001, lv); lvl.position.y = FY - 0.48 + lv / 2;
      },
    };
  },
};
