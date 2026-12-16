// 1910 lab, device "andrews": Andrews' compression tube (the film's C04): carbon dioxide shut in a glass capillary standing in a water
// bath; mercury pushed up from below squeezes it.  The reader sets the bath's temperature and how far the mercury is pushed; the tube,
// the gauge and the p-V chart beside it follow the van der Waals equation for CO2, with the equal-area line below the critical
// temperature (C12a-c).  Andrews' own numbers (13.1 C: surface at 48.89 atm, two thirds condensed at 49.15, all liquid at 50.4; critical point 30.92 C) are shown next
// to the model's, not mixed into it.  Numbers: ../physics.js (from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, GCOL, GAS, R, ATM, K0, zh, clamp, mesh, glassMat, rimMat, brassMat, darkMat, rng, panel, FONT, balls, stateOf, coexist, fx, css } from "./kit.js";

const LC = P.lab_choices, A = P.andrews_1869, G = GAS.CO2;
const VMIN = LC.tube_V_cm3_per_mol[0], VMAX = LC.tube_V_cm3_per_mol[1];
const Vof = (s) => VMAX * Math.pow(VMIN / VMAX, s / 100);                      // cm3 per mole; the slider squeezes (right = smaller)
const TcC = G.Tc_K - K0;
const pct = (x) => (100 * x).toFixed(x < 0.1 ? 1 : 0) + " %";

function physics(s) {
  const T = s.T + K0, V = Vof(s.sq), Vm = V * 1e-6;
  if (s.ideal) { const p = R * T / Vm; return { T, V, ideal: true, st: { pid: p, pv: p, p, phase: "gas", xl: 0, pstar: null, Vl: null, Vg: null } }; }
  return { T, V, ideal: false, st: stateOf("CO2", T, Vm) };
}
const atm2 = (p) => (p > 1000 * ATM ? "> 1000 atm" : fx(p / ATM, 2) + " atm");

export default {
  id: "1910-andrews",
  title: { zh: "安德鲁斯的压缩管：二氧化碳从气体到液体", en: "Andrews' compression tube: carbon dioxide from gas to liquid" },
  view: { pos: [0.8, 1.0, 14], target: [0.8, 0.35, 0], fov: 32, min: 6, max: 26, half: [5.1, 2.9] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="70" y="20" width="80" height="200" rx="10" stroke="#7fb6d8" stroke-opacity="0.5"/>
    <rect x="100" y="30" width="20" height="185" stroke="#cfe2ee" stroke-opacity="0.7"/>
    <rect x="101" y="150" width="18" height="64" fill="#dfe3ea" stroke="none"/><rect x="101" y="128" width="18" height="22" fill="#bfe0ff" fill-opacity="0.6" stroke="none"/>
    <g fill="#a8a69c"><circle cx="110" cy="50" r="3"/><circle cx="106" cy="78" r="3"/><circle cx="114" cy="104" r="3"/></g>
    <path d="M200 30 V210 H380" stroke="#ede6d6"/>
    <path d="M215 40 C 240 160, 250 110, 270 120 S 300 100, 370 190" stroke="#ede6d6"/><line x1="232" y1="118" x2="312" y2="118" stroke="#e8c15a" stroke-width="3"/></svg>`,
  controls: [
    { type: "slider", id: "T", label: { zh: "水浴的温度", en: "Temperature of the water bath" }, min: LC.tube_T_C[0], max: LC.tube_T_C[1], step: 0.1, value: 13.1,
      fmt: (v) => v.toFixed(1) + " °C" },
    { type: "slider", id: "sq", label: { zh: "推进水银：一摩尔二氧化碳的体积", en: "Push the mercury in: volume of one mole of CO₂" }, min: 0, max: 100, step: 0.5, value: 60,
      fmt: (v) => Vof(v).toFixed(0) + " cm³" },
    { type: "toggle", id: "ideal", value: false, label: { zh: "对照：换成理想气体", en: "Compare: an ideal gas instead" },
      labelOn: { zh: "现在是理想气体（点一下回到范德瓦耳斯）", en: "Ideal gas now (tap for van der Waals)" } },
  ],
  readouts: [
    { id: "p", label: { zh: "压强（模型）", en: "Pressure (model)" }, cls: "gold" },
    { id: "st", label: { zh: "管里", en: "In the tube" } },
    { id: "star", label: { zh: "这个温度下，方程的那条水平线", en: "The equation's flat line at this temperature" } },
    { id: "and", label: { zh: "安德鲁斯量的（1869）", en: "Andrews measured (1869)" } },
    { id: "tc", label: { zh: "临界温度：安德鲁斯 · 模型（今天的值）", en: "Critical temperature: Andrews · model (today's value)" } },
  ],
  read(s) {
    const ph = physics(s), st = ph.st;
    let txt;
    if (ph.ideal) txt = zh("理想气体：只有气体，越压压强越高，永远没有液面", "ideal gas: only gas; the pressure keeps rising, never a surface");
    else if (st.phase === "split") txt = zh(`下面液体，上面气体。液体占 ${pct(st.xl)}（按质量），占管里体积 ${pct(st.xl * st.Vl / (ph.V * 1e-6))}`,
      `liquid below, gas above; liquid ${pct(st.xl)} by mass, ${pct(st.xl * st.Vl / (ph.V * 1e-6))} of the tube's volume`);
    else if (st.phase === "liquid") txt = zh("全是液体", "all liquid");
    else if (st.phase === "super") txt = zh("高于临界温度：只有一种流体，压多紧也没有液面", "above the critical temperature: one fluid, no surface however hard you squeeze");
    else txt = zh("气体", "gas");
    const c = !ph.ideal && ph.T < G.Tc_K ? coexist(ph.T / G.Tc_K) : null;
    return {
      p: atm2(st.p),
      st: txt,
      star: ph.ideal ? zh("理想气体没有", "an ideal gas has none") : c
        ? zh(`${atm2(c.p * G.pc)}。液体 ${fx(c.vl * G.Vc * 1e6, 1)}、气体 ${fx(c.vg * G.Vc * 1e6, 1)} cm³/mol`, `${atm2(c.p * G.pc)}; liquid ${fx(c.vl * G.Vc * 1e6, 1)}, gas ${fx(c.vg * G.Vc * 1e6, 1)} cm³/mol`)
        : zh(`没有：${fx(TcC, 2)} °C 以上没有平段`, `none: no flat stretch above ${fx(TcC, 2)} °C`),
      and: zh(`${A.T_C} °C：${A.p_surface_atm} atm 出现液面，${A.p_two_thirds_atm} atm 凝结三分之二，${A.p_all_liquid_atm} atm 全成液体`, `${A.T_C} °C: surface at ${A.p_surface_atm} atm, two thirds liquid at ${A.p_two_thirds_atm}, all liquid at ${A.p_all_liquid_atm}`),
      tc: `${A.Tc_C} °C · ${fx(TcC, 2)} °C`,
    };
  },
  foot: {
    zh: `实测：T. Andrews, <i>Phil. Trans.</i> 159 (1869)：第 581–582 页，13.1 °C 时 48.89 atm 出现液面，凝结三分之二时压强涨到 49.15 atm，到 50.4 atm 全部变成液体。安德鲁斯认为压强上升是气体里混了约五百分之一的空气，气体纯的话这一段是平的。第 583 页，三次测定，临界温度 30.92 °C。第 576 页，高于这个温度，压到三四百个大气压也不液化。第 578 页，每根毛细管外面套一个通水的黄铜水套。模型：范德瓦耳斯方程，二氧化碳的 a 和 b 由今天的 T<sub>c</sub> = 304.2 K 和 p<sub>c</sub> = 73.8 bar 定（NIST Chemistry WebBook），所以模型的临界温度是今天的 31.05 °C。临界温度以下，液体和气体共存在等面积的水平线上（麦克斯韦 1875）。13.1 °C 时方程的水平线在 56.85 atm，比安德鲁斯量的高 16 %：方程的数不准，这正是片子讲的。液体的份额按质量，液柱的高度按体积。画出来的：管子的长短（体积 60 到 600 cm³ 对应管里 0.4 到 4 个单位），分子小球和压力表也是。安德鲁斯量的不是一摩尔，他记的是管里气体的体积。`,
    en: `Measured: T. Andrews, <i>Phil. Trans.</i> 159 (1869): pp. 581-582, at 13.1 °C a surface appears at 48.89 atm and the pressure rises to 49.15 atm with two thirds condensed and to 50.4 atm when all is liquid; Andrews puts the rise down to about 1/500 of air in the gas, and says that pure gas would give a straight line; p. 583, three trials fix the critical temperature at 30.92 °C; p. 576, above it no liquefaction even at 300 or 400 atmospheres; p. 578, each capillary sits in a brass case with a stream of water. Model: the van der Waals equation, with CO₂'s a and b from today's T<sub>c</sub> = 304.2 K and p<sub>c</sub> = 73.8 bar (NIST Chemistry WebBook), so the model's critical temperature is today's 31.05 °C; below it liquid and gas coexist on the equal-area line (Maxwell 1875). At 13.1 °C the equation's flat line is at 56.85 atm, 16 % above Andrews' reading: the equation's numbers are off, which is the film's point. The liquid's share is by mass, the height of the liquid by volume. Drawn: the tube's length (60 to 600 cm³ map to 0.4 to 4 units of column), the molecules, the gauge; Andrews did not fill one mole, he recorded the volume of the gas in his tube.`,
  },

  create(ctx) {
    const { scene } = ctx;
    const XT = -1.2, RI = 0.3, YB = -2.0, YT = 2.6, TOP = YT - 0.08, LMAX = 4.0;
    const brass = brassMat();
    // the capillary (glass, sealed at the top), the water bath round it, its rims
    scene.add(mesh(new THREE.CylinderGeometry(RI + 0.1, RI + 0.1, YT - YB, 40, 1, true), glassMat(0.16), XT, (YT + YB) / 2, 0));
    scene.add(mesh(new THREE.SphereGeometry(RI + 0.1, 28, 10, 0, 2 * Math.PI, 0, Math.PI / 2), glassMat(0.16), XT, YT, 0));
    const bath = mesh(new THREE.CylinderGeometry(1.2, 1.2, 5.2, 56, 1, true), new THREE.MeshStandardMaterial({ color: 0x7fb6d8, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }), XT, 0.4, 0);
    scene.add(bath);
    [-2.2, 3.0].forEach((y) => { const r = mesh(new THREE.TorusGeometry(1.2, 0.02, 8, 80), rimMat(), XT, y, 0); r.rotation.x = Math.PI / 2; scene.add(r); });
    scene.add(mesh(new THREE.BoxGeometry(3.0, 0.14, 1.6), darkMat(), XT, -2.32, 0));
    const merc = mesh(new THREE.CylinderGeometry(RI - 0.005, RI - 0.005, 1, 32), new THREE.MeshStandardMaterial({ color: COL.HG, metalness: 0.55, roughness: 0.25, emissive: new THREE.Color(0x30343a), emissiveIntensity: 0.6 }), XT, 0, 0);
    scene.add(merc);
    const liq = mesh(new THREE.CylinderGeometry(RI - 0.015, RI - 0.015, 1, 32), new THREE.MeshStandardMaterial({ color: COL.LIQ, transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false }), XT, 0, 0);
    scene.add(liq);
    const surf = mesh(new THREE.TorusGeometry(RI - 0.02, 0.012, 6, 40), new THREE.MeshBasicMaterial({ color: 0xeaf6ff }), XT, 0, 0); surf.rotation.x = Math.PI / 2; scene.add(surf);
    // the thermometer in the bath (0 to 50 C)
    const TX = XT + 0.75, TY0 = -1.5, TH = 3.6;
    scene.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, TH, 14, 1, true), glassMat(0.3), TX, TY0 + TH / 2, 0.35));
    scene.add(mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshBasicMaterial({ color: COL.RED }), TX, TY0, 0.35));
    const tcol = mesh(new THREE.CylinderGeometry(0.032, 0.032, 1, 10), new THREE.MeshBasicMaterial({ color: COL.RED }), TX, 0, 0.35); scene.add(tcol);
    const tAt = (C) => TY0 + 0.1 + (TH - 0.2) * clamp(C / 50, 0, 1);
    [[A.Tc_C, COL.GOLD2], [A.T_C, COL.CHALK]].forEach(([C, col]) => scene.add(mesh(new THREE.BoxGeometry(0.24, 0.025, 0.02), new THREE.MeshBasicMaterial({ color: col }), TX, tAt(C), 0.36)));
    // the gauge on the left (0 to 150 atm), a pipe from it to the foot of the tube
    const GC = new THREE.Vector3(XT - 1.95, 1.25, 0), GR = 0.72, PMAX = 150;
    const face = panel(2 * GR + 0.4, 2 * GR + 0.4, 384); face.position.copy(GC); scene.add(face);
    const gang = (p) => Math.PI * 1.25 - clamp(p / ATM / PMAX, 0, 1) * Math.PI * 1.5;
    face.draw((g, w, h) => {
      const cx = w / 2, cy = h / 2, r = w * GR / (2 * GR + 0.4);
      g.clearRect(0, 0, w, h); g.fillStyle = "#1b1c21"; g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.fill();
      g.strokeStyle = "#ede6d6"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.stroke();
      g.fillStyle = "#ede6d6"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = FONT(34);
      for (let p = 0; p <= PMAX; p += 10) { const a = gang(p * ATM), big = p % 50 === 0; g.lineWidth = big ? 4 : 2;
        g.beginPath(); g.moveTo(cx + (big ? 0.74 : 0.84) * r * Math.cos(a), cy - (big ? 0.74 : 0.84) * r * Math.sin(a)); g.lineTo(cx + 0.95 * r * Math.cos(a), cy - 0.95 * r * Math.sin(a)); g.stroke();
        if (big) g.fillText(String(p), cx + 0.52 * r * Math.cos(a), cy - 0.52 * r * Math.sin(a)); }
      g.strokeStyle = css(COL.RED); g.lineWidth = 5; const a = gang(A.p_surface_atm * ATM);
      g.beginPath(); g.moveTo(cx + 0.95 * r * Math.cos(a), cy - 0.95 * r * Math.sin(a)); g.lineTo(cx + 1.0 * r * Math.cos(a), cy - 1.0 * r * Math.sin(a)); g.stroke();
      g.font = FONT(30); g.fillText("atm", cx, cy + 0.45 * r);
    });
    const nd = new THREE.Group(); nd.position.set(GC.x, GC.y, 0.03); nd.add(mesh(new THREE.BoxGeometry(GR * 0.85, 0.045, 0.02), new THREE.MeshBasicMaterial({ color: COL.RED }), GR * 0.42, 0, 0)); scene.add(nd);
    scene.add(mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ color: COL.RED }), GC.x, GC.y, 0.05));
    const pipeMat = brass;
    const seg = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), m = mesh(new THREE.CylinderGeometry(0.04, 0.04, L, 8), pipeMat, (x0 + x1) / 2, (y0 + y1) / 2, 0); m.rotation.z = Math.atan2(x0 - x1, y1 - y0); scene.add(m); };
    seg(GC.x, GC.y - GR, GC.x, YB - 0.35); seg(GC.x, YB - 0.35, XT, YB - 0.35); seg(XT, YB - 0.35, XT, YB);
    // the p-V chart (drawn on a canvas): the isotherm, the equal-area line, the dome where liquid and gas coexist, the state
    const CW = 5.0, CH = 3.9, chart = panel(CW, CH, 640); chart.position.set(XT + 1.85 + CW / 2, 0.35, 0); scene.add(chart);
    const XV = [40, 620], YP = [0, 130];
    const dome = []; for (let i = 0; i <= 60; i++) { const Tr = 0.6 + (0.9998 - 0.6) * (1 - Math.pow(1 - i / 60, 2)); const c = coexist(Tr); if (c) dome.push([c.vl * G.Vc * 1e6, c.vg * G.Vc * 1e6, c.p * G.pc / ATM]); }
    let key = "";
    function drawChart(ph) {
      chart.draw((g, w, h) => {
        const ml = 92, mr = 18, mt = 22, mb = 78, pw = w - ml - mr, phh = h - mt - mb;
        const X = (V) => ml + pw * (V - XV[0]) / (XV[1] - XV[0]), Y = (p) => mt + phh * (1 - (p - YP[0]) / (YP[1] - YP[0]));
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.92)"; g.fillRect(0, 0, w, h);
        g.save(); g.beginPath(); g.rect(ml, mt, pw, phh); g.clip();
        // the dome
        g.beginPath(); dome.forEach((d, i) => (i ? g.lineTo(X(d[0]), Y(d[2])) : g.moveTo(X(d[0]), Y(d[2])))); for (let i = dome.length - 1; i >= 0; i--) g.lineTo(X(dome[i][1]), Y(dome[i][2]));
        g.fillStyle = "rgba(127,168,255,0.10)"; g.fill(); g.strokeStyle = "rgba(127,168,255,0.45)"; g.lineWidth = 2; g.setLineDash([8, 6]); g.stroke(); g.setLineDash([]);
        // the ideal gas at this temperature (dashed)
        const Tk = ph.T; g.beginPath(); for (let V = XV[0]; V <= XV[1]; V += 4) { const p = R * Tk / (V * 1e-6) / ATM; V === XV[0] ? g.moveTo(X(V), Y(p)) : g.lineTo(X(V), Y(p)); }
        g.strokeStyle = "rgba(237,230,214,0.45)"; g.lineWidth = 2.5; g.setLineDash([10, 8]); g.stroke(); g.setLineDash([]);
        // the equation's isotherm
        const pv = (V) => (R * Tk / (V * 1e-6 - G.b) - G.a / (V * 1e-6) ** 2) / ATM;
        const c = Tk < G.Tc_K ? coexist(Tk / G.Tc_K) : null;
        if (!ph.ideal && c) {
          const vl = c.vl * G.Vc * 1e6, vg = c.vg * G.Vc * 1e6, ps = c.p * G.pc / ATM;
          for (const [clipTop, col] of [[true, "rgba(232,193,90,0.30)"], [false, "rgba(127,168,255,0.30)"]]) {
            g.save(); g.beginPath(); clipTop ? g.rect(0, 0, w, Y(ps)) : g.rect(0, Y(ps), w, h); g.clip();
            g.beginPath(); g.moveTo(X(vl), Y(ps)); for (let V = vl; V <= vg; V += 1) g.lineTo(X(V), Y(pv(V))); g.lineTo(X(vg), Y(ps)); g.closePath(); g.fillStyle = col; g.fill(); g.restore();
          }
          g.strokeStyle = css(COL.GOLD2); g.lineWidth = 5; g.beginPath(); g.moveTo(X(vl), Y(ps)); g.lineTo(X(vg), Y(ps)); g.stroke();
        }
        g.beginPath(); let first = true;
        for (let V = Math.max(XV[0], G.b * 1e6 * 1.05); V <= XV[1]; V += 1.5) { const p = clamp(pv(V), -20, 400); first ? g.moveTo(X(V), Y(p)) : g.lineTo(X(V), Y(p)); first = false; }
        g.strokeStyle = ph.ideal ? "rgba(237,230,214,0.35)" : "#ede6d6"; g.lineWidth = 3.5; g.stroke();
        // the critical point
        g.fillStyle = "#ede6d6"; g.beginPath(); g.arc(X(G.Vc * 1e6), Y(G.pc / ATM), 6, 0, 2 * Math.PI); g.fill();
        // Andrews at 13.1 C: surface 48.89, two thirds 49.15, all liquid 50.4 atm, as marks on the pressure axis
        g.strokeStyle = css(COL.RED); g.lineWidth = 3; [A.p_surface_atm, A.p_two_thirds_atm, A.p_all_liquid_atm].forEach((p) => { g.beginPath(); g.moveTo(ml, Y(p)); g.lineTo(ml + 26, Y(p)); g.stroke(); });
        // the state
        const pS = ph.st.p / ATM;
        g.fillStyle = css(COL.GOLD2); g.beginPath(); g.arc(X(clamp(ph.V, XV[0], XV[1])), Y(clamp(pS, YP[0], YP[1])), 11, 0, 2 * Math.PI); g.fill();
        g.restore();
        // axes and words
        g.strokeStyle = "#ede6d6"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ml, mt); g.lineTo(ml, mt + phh); g.lineTo(ml + pw, mt + phh); g.stroke();
        g.fillStyle = "#ede6d6"; g.font = FONT(30); g.textAlign = "right"; g.textBaseline = "middle";
        [0, 50, 100].forEach((p) => { g.fillText(String(p), ml - 10, Y(p)); g.beginPath(); g.moveTo(ml - 6, Y(p)); g.lineTo(ml, Y(p)); g.stroke(); });
        g.textAlign = "center"; g.textBaseline = "top";
        [100, 300, 500].forEach((V) => { g.fillText(String(V), X(V), mt + phh + 8); g.beginPath(); g.moveTo(X(V), mt + phh); g.lineTo(X(V), mt + phh + 6); g.stroke(); });
        g.font = FONT(30); g.textAlign = "right"; g.fillText(zh("体积 cm³/mol", "V, cm³/mol"), ml + pw, mt + phh + 42);
        g.save(); g.translate(26, mt + phh / 2); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(zh("压强 atm", "p, atm"), 0, 0); g.restore();
        // legend, top right (the curves stay low there): the temperature, the dashed ideal gas, Andrews' marks
        g.textAlign = "right"; g.textBaseline = "top"; g.font = FONT(30); g.fillStyle = "#ede6d6"; g.fillText(`${(Tk - K0).toFixed(1)} °C`, ml + pw - 6, mt + 6);
        g.font = FONT(26); const lx = ml + pw - 6;
        g.fillStyle = "rgba(16,17,20,0.85)"; g.fillRect(lx - Math.max(g.measureText(zh("红色刻度：安德鲁斯 13.1 °C 量的", "red ticks: Andrews at 13.1 °C")).width, g.measureText(zh("虚线：理想气体", "dashed: ideal gas")).width) - 10, mt + 40, 10000, 74);
        g.fillStyle = "rgba(237,230,214,0.7)"; g.fillText(zh("虚线：理想气体", "dashed: ideal gas"), lx, mt + 46);
        g.fillStyle = css(COL.RED); g.fillText(zh("红色刻度：安德鲁斯 13.1 °C 量的", "red ticks: Andrews at 13.1 °C"), lx, mt + 80);
      });
    }
    // molecules
    const CAP = 100, N = [36, 60, 90], r = 0.055;
    const pool = balls(CAP, GCOL.CO2, 1); scene.add(pool.obj);
    const R0 = rng(1869);
    const mol = [...Array(CAP)].map(() => { const th = 2 * Math.PI * R0(), c = 2 * R0() - 1, sn = Math.sqrt(1 - c * c), rr = (RI - 0.07) * Math.sqrt(R0()), aa = 2 * Math.PI * R0();
      return { x: rr * Math.cos(aa), y: TOP - 4 * R0(), z: rr * Math.sin(aa), vx: sn * Math.cos(th), vy: c, vz: sn * Math.sin(th), w: 0, ph: 6.3 * R0() }; });
    let tier = ctx.tier, Lc = LMAX * Vof(ctx.state.sq) / VMAX, hl = 0;
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const ph = physics(s), st = ph.st;
        const k = `${s.T}|${s.sq}|${s.ideal}|${LANG}`; if (k !== key) { key = k; drawChart(ph); }
        Lc += (LMAX * ph.V / VMAX - Lc) * Math.min(1, dt * 3);
        const ym = TOP - Lc;
        const hlW = st.phase === "liquid" ? Lc : st.phase === "split" ? Lc * st.xl * st.Vl / (ph.V * 1e-6) : 0;
        hl += (hlW - hl) * Math.min(1, dt * 3);
        merc.scale.y = ym - YB; merc.position.y = (ym + YB) / 2;
        liq.visible = hl > 0.006; liq.scale.y = Math.max(0.001, hl); liq.position.y = ym + hl / 2;
        surf.visible = hl > 0.006 && hl < Lc - 0.01; surf.position.y = ym + hl;
        tcol.scale.y = tAt(s.T) - TY0; tcol.position.y = (tAt(s.T) + TY0) / 2;
        nd.rotation.z = gang(Math.min(st.p, 200 * ATM));
        // molecules: gas flies in the column above the liquid; liquid sits packed on the mercury, jiggling
        const n = Math.min(CAP, N[tier]), nl = Math.round(st.xl * n), sp = 1.4 * Math.sqrt(ph.T / 286);
        const y0 = ym + hl, yt = TOP, RR = RI - 0.07;
        const sC = Math.cbrt(Math.PI * RR * RR * Math.max(hl, 0.02) / Math.max(1, nl)), per = Math.max(1, Math.round(Math.PI * RR * RR / (sC * sC)));
        for (let i = 0; i < n; i++) {
          const m = mol[i];
          m.x += m.vx * sp * dt; m.y += m.vy * sp * dt; m.z += m.vz * sp * dt;
          const rq = Math.hypot(m.x, m.z); if (rq > RR) { const nx = m.x / rq, nz = m.z / rq, d = m.vx * nx + m.vz * nz; if (d > 0) { m.vx -= 2 * d * nx; m.vz -= 2 * d * nz; } m.x = nx * RR; m.z = nz * RR; }
          if (m.y < y0 + r) { m.y = y0 + r; m.vy = Math.abs(m.vy); } if (m.y > yt - r) { m.y = yt - r; m.vy = -Math.abs(m.vy); }
          m.w += ((i < nl ? 1 : 0) - m.w) * Math.min(1, dt * 2.5);
          let x = m.x, y = m.y, z = m.z;
          if (m.w > 0.002) {
            const layer = Math.floor(i / per), j = i % per, a = 2.39996 * i, rad = RR * Math.sqrt((j + 0.5) / per);
            const lx = rad * Math.cos(a) + 0.015 * Math.sin(9 * t + m.ph), lz = rad * Math.sin(a) + 0.015 * Math.cos(8 * t + m.ph), ly = ym + r + (layer + 0.5) * Math.min(sC, Math.max(hl, 0.02)) + 0.012 * Math.sin(7 * t + m.ph);
            x += (lx - x) * m.w; y += (Math.min(ly, ym + Math.max(hl, 0.02)) - y) * m.w; z += (lz - z) * m.w;
          }
          pool.put(i, XT + x, y, z, r);
        }
        pool.flush(n);
      },
    };
  },
};
