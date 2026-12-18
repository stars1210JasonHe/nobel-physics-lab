// 1913 lab, device "mercury": cool a metal in liquid helium and watch its resistance (the film's C18 U-tube, C20-C22 curves, C28 tin and
// lead wires, C16's 1.15 K).  The reader picks mercury, tin or lead and sets the bath temperature; the page shows what the papers of 1911
// and 1913 printed at that temperature, and nothing in between that they did not print.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py, section 2).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, sci, clamp, mesh, std, brassMat, darkMat, glassMat, panel, poly, tubeAlong, dots, dewar, label } from "./kit.js";

const HG = P.mercury_1911, SL = P.tin_lead_1913, BATH = P.bath_range_K, GAP = P.no_cryostat_K;
const F_MAY = HG.may.bound_ohm / HG.may.R0_solid_ohm;              // 7.6e-8
const METAL = { hg: { col: COL.HG, name: { zh: "汞", en: "mercury" } }, sn: { col: COL.SN, name: { zh: "锡", en: "tin" } }, pb: { col: COL.PB, name: { zh: "铅", en: "lead" } } };
// state: "on" resistance present, "step" falling very fast, "off" gone (below what could be measured), "none" no bath then
function physics(s) {
  const T = clamp(+s.T || 0, BATH[0], 8), m = METAL[s.m] ? s.m : "hg";
  let st, ratio = null, note;
  if (m === "hg") {
    const [hi, lo] = HG.november.step_K;
    if (T > GAP[0]) { st = "none"; }
    else if (T > hi) { st = "on"; ratio = HG.april.ratio[0]; }
    else if (T > lo) { st = "step"; }
    else { st = "off"; ratio = F_MAY; }
  } else if (m === "sn") {
    const [a, b] = SL.tin_K;                                         // 3.78, 3.806: two runs
    if (T > GAP[0]) st = "none"; else if (T > b) st = "on"; else if (T > a) st = "step"; else st = "off";
  } else {
    st = T > SL.lead_highest_K ? "none" : "off";
  }
  return { T, m, st, ratio };
}

export default {
  id: "1913-mercury",
  title: { zh: "把金属泡进液氦：电阻什么时候没了", en: "A metal in liquid helium: when does its resistance go?" },
  view: { pos: [0.5, 1.2, 11], target: [0.3, 0.2, 0], fov: 32, min: 4.5, max: 20, half: [3.9, 2.5] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="40" y="60" width="110" height="160" rx="8" stroke="#cfe2ee" stroke-opacity="0.5"/><rect x="46" y="110" width="98" height="105" fill="#7fc8ff" fill-opacity="0.3" stroke="none"/>
    <path d="M80 70 L80 190 Q95 205 110 190 L110 70" stroke="#d9dde4" stroke-width="6"/>
    <path d="M80 70 L80 40 L230 40 M110 70 L110 50 L230 50" stroke="#d08a52"/>
    <rect x="230" y="30" width="40" height="34" rx="4" fill="#2c2d33" stroke="#cfa64e"/>
    <line x1="210" y1="210" x2="380" y2="210" stroke="#5f5b53"/><line x1="210" y1="90" x2="210" y2="210" stroke="#5f5b53"/>
    <path d="M370 110 L300 110 L298 200 L215 200" stroke="#e8c15a" stroke-width="3"/></svg>`,
  controls: [
    { type: "seg", id: "m", label: { zh: "哪种金属", en: "Which metal" }, value: "hg",
      options: [{ v: "hg", label: { zh: "汞（1911）", en: "mercury (1911)" } }, { v: "sn", label: { zh: "锡（1912）", en: "tin (1912)" } }, { v: "pb", label: { zh: "铅（1912）", en: "lead (1912)" } }] },
    { type: "slider", id: "T", label: { zh: "液氦的温度", en: "Temperature of the helium bath" }, min: 1.15, max: 8, step: 0.01, value: 3.0, fmt: (v) => num(v, 2) + " K" },
  ],
  readouts: [
    { id: "st", label: { zh: "电阻", en: "Resistance" }, cls: "gold" },
    { id: "ratio", label: { zh: "是 0 °C 时的多少（当年印的数）", en: "Against its value at 0 °C (as printed)" } },
    { id: "where", label: { zh: "在哪里消失：当年 · 今天", en: "Where it vanishes: then · today" } },
    { id: "bath", label: { zh: "这时的液氦", en: "The helium bath here" } },
  ],
  read(s) {
    const ph = physics(s);
    const st = { on: zh("还在", "still there"), step: zh("正在急剧下降", "falling very fast"), off: zh("没有了（量不出来）", "gone (too small to measure)"),
      none: zh("当年量不到：4.3 K 到 14 K 之间没有冷浴", "not measured then: no bath between 4.3 and 14 K") }[ph.st];
    let ratio;
    if (ph.m === "hg") {
      ratio = { on: zh("4.3 K 时 0.0013，到 4.21 K 缓慢下降（未印数值）", "0.0013 at 4.3 K; falling gradually to 4.21 K (no values printed)"),
        step: zh("4.21 K 到 4.19 K 之间急剧下降", "dropping very fast between 4.21 and 4.19 K"),
        off: zh(`小于 ${sci(F_MAY, 1)}（3 K 时小于 3 × 10⁻⁶ 欧，0 °C 是 39.7 欧）`, `below ${sci(F_MAY, 1)} (at 3 K below 3 × 10⁻⁶ Ω, against 39.7 Ω at 0 °C)`),
        none: "–" }[ph.st];
    } else ratio = ph.st === "off" ? zh("量不出来", "too small to measure") : zh("这几篇里没印数值", "no value printed in these papers");
    const where = ph.m === "hg" ? zh("4.21 到 4.19 K 之间 · 4.15 K", "between 4.21 and 4.19 K · 4.15 K")
      : ph.m === "sn" ? zh("3.78 K（另一回 3.806 K）· 3.72 K", "3.78 K (another run 3.806 K) · 3.72 K")
      : zh("约 6 K（估计）· 7.20 K", "about 6 K (an estimate) · 7.20 K");
    const bath = ph.T > GAP[0] ? zh("1913 年还没有：要到 14 K 以上才有液氢", "none in 1913: liquid hydrogen starts only at 14 K")
      : ph.T >= 4.22 ? zh("在一个大气压上下沸腾", "boiling at about 1 atm")
      : zh("抽掉它上面的氦气，减压沸腾（最低 1.15 K）", "pumped: boiling under reduced pressure (down to 1.15 K)");
    return { st, ratio, where, bath };
  },
  foot: {
    zh: "汞：Kamerlingh Onnes, Comm. 120b, <i>Proc. KNAW</i> 13 (1911) 第 1275 页（4.3 K 时 0.0013，3 K 时小于 0.0001，都是对 0 °C 时固态汞外推值的比，只做了一次）。Comm. 122b, <i>Proc.</i> 14 第 114 页（3 K 时小于 3 × 10⁻⁶ 欧，即千万分之一）。Comm. 124c, <i>Proc.</i> 14 第 821 页（4.29 到 4.21 K 缓慢下降，4.21 到 4.19 K 急剧下降并消失）。锡、铅：<i>Proc. KNAW</i> 16 (1913) 第 674、675、682 页（锡 1912 年 12 月 3 日，3.78 K 和 3.806 K 两回，铅一放进液氦就已经超导，到 4.29 K 还是，估计约 6 K 消失）。冷浴的范围 4.3 到 1.15 K：颁奖演说，讲稿第 327 页说 1.15 K 是估计。今天的值：汞 4.15 K（Webb 等 2015）。锡 3.72 K、铅 7.20 K（Roberts 1976, <i>J. Phys. Chem. Ref. Data</i> 5 第 588 页）。讲稿第 333 页说“从 1/500 降到百万分之一”，这个 1/500 比 4.3 K 的 0.0013 还大，不是同一个比，页面上不用它。没印数的地方页面不填数。U 形管、导线、电表、曲线的形状都是示意。",
    en: "Mercury: Kamerlingh Onnes, Comm. 120b, <i>Proc. KNAW</i> 13 (1911) p. 1275 (0.0013 at 4.3 K, below 0.0001 at 3 K, both against solid mercury extrapolated to 0 °C; a single experiment); Comm. 122b, <i>Proc.</i> 14 p. 114 (below 3 × 10⁻⁶ Ω at 3 K, one ten-millionth); Comm. 124c, <i>Proc.</i> 14 p. 821 (gradual from 4.29 to 4.21 K, very fast between 4.21 and 4.19 K, then gone). Tin and lead: <i>Proc. KNAW</i> 16 (1913) pp. 674, 675, 682 (tin on 3 Dec 1912, 3.78 K and 3.806 K in two runs; lead already superconducting in boiling helium, still at 4.29 K, estimated to vanish at about 6 K). Bath range 4.3 to 1.15 K: the presentation speech; the lecture (p. 327) calls 1.15 K an estimate. Today: mercury 4.15 K (Webb et al. 2015); tin 3.72 K and lead 7.20 K (Roberts 1976, <i>J. Phys. Chem. Ref. Data</i> 5, p. 588). The lecture (p. 333) says 'from 1/500 ... to a millionth part'; that 1/500 is larger than April's 0.0013 at the warmer 4.3 K, so it is not the same ratio, and the page does not use it. Where the papers print no number, the page shows none. The U-tube, leads, meter and the shapes of the curves are drawn.",
  },

  create(ctx) {
    const { scene } = ctx;
    const DX = -2.1, DY = -2.2;
    const dw = dewar(1.05, 3.7); dw.position.set(DX, DY, 0); scene.add(dw); dw.set(0.75);
    // the specimen: a U of the metal (mercury inside a glass capillary); four leads up out of the dewar to the meter
    const uF = (u) => { const a = u < 0.4 ? [DX - 0.32, DY + 3.0 - 2.5 * (u / 0.4)] : u < 0.6 ? null : [DX + 0.32, DY + 0.5 + 2.5 * ((u - 0.6) / 0.4)];
      if (a) return [a[0], a[1], 0]; const th = Math.PI * (u - 0.4) / 0.2; return [DX - 0.32 * Math.cos(th), DY + 0.5 - 0.32 * Math.sin(th), 0]; };
    const capM = new THREE.MeshStandardMaterial({ color: COL.GLASS, transparent: true, opacity: 0.25, depthWrite: false });
    const cap = tubeAlong(uF, 0.11, capM, 120); scene.add(cap);
    const metM = std({ color: COL.HG, metalness: 0.4, roughness: 0.25, emissive: new THREE.Color(0xff5a20), emissiveIntensity: 0 });
    const met = tubeAlong(uF, 0.065, metM, 120); scene.add(met);
    const cuM = std({ color: COL.CU, metalness: 0.6, roughness: 0.4 });
    const GX = 0.05, GY = 1.9;
    const lead = (x0, z) => { const f = (u) => u < 0.5 ? [x0, DY + 2.9 + 1.4 * (u / 0.5), z] : [x0 + (GX - 0.3 - x0) * ((u - 0.5) / 0.5), DY + 4.3 + (GY - (DY + 4.3)) * ((u - 0.5) / 0.5), z];
      scene.add(tubeAlong(f, 0.022, cuM, 30)); return f; };
    const l1 = lead(DX - 0.32, 0.05), l2 = lead(DX + 0.32, 0.05); lead(DX - 0.25, -0.08); lead(DX + 0.25, -0.08);
    // the meter: a box with a needle
    scene.add(mesh(new THREE.BoxGeometry(0.9, 0.7, 0.3), darkMat(), GX, GY, 0));
    scene.add(mesh(new THREE.BoxGeometry(0.78, 0.04, 0.02), brassMat(), GX, GY - 0.22, 0.16));
    const needle = new THREE.Group(); needle.position.set(GX, GY - 0.22, 0.17); scene.add(needle);
    needle.add(mesh(new THREE.BoxGeometry(0.02, 0.42, 0.01), new THREE.MeshBasicMaterial({ color: COL.RED }), 0, 0.21, 0));
    const NDOT = [10, 16, 24][ctx.tier] ?? 16;
    const flow = dots(uF, NDOT, 0.04); scene.add(flow);
    const f1 = dots(l1, 6, 0.03), f2 = dots(l2, 6, 0.03); scene.add(f1); scene.add(f2);
    // the chart: resistance against temperature, log scale
    const PW = 3.9, PH = 3.0, pnl = panel(PW, PH, 900); pnl.position.set(1.85, -0.75, 0); scene.add(pnl);
    const tLab = label("", COL.GOLD, 0.24); tLab.position.set(DX + 1.62, DY + 3.1, 0); scene.add(tLab);
    let key = "", ang = 0;
    // today's value: a dashed teal line with its number
    function today(g, x, ya, yb, txt) {
      g.save(); g.strokeStyle = g.fillStyle = "#56d6ea"; g.setLineDash([6, 7]); g.lineWidth = 3; g.beginPath(); g.moveTo(x, ya + 44); g.lineTo(x, yb); g.stroke();
      g.font = "28px Georgia, serif"; g.textAlign = "center"; g.fillText(zh("今天 ", "today ") + txt, Math.min(x, g.canvas.width - 100), ya + 32); g.restore();
    }
    function drawChart(ph) {
      pnl.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.85)"; g.fillRect(0, 0, w, h);
        const x0 = 124, x1 = w - 20, y0 = h - 88, y1 = 18, TL = BATH[0], TH = 8, LL = -8, LH = 0;
        const X = (T) => x0 + (x1 - x0) * (T - TL) / (TH - TL), Y = (lg) => y0 + (y1 - y0) * (lg - LL) / (LH - LL);
        g.strokeStyle = "#5f5b53"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
        g.fillStyle = "#ede6d6"; g.font = "32px Georgia, serif"; g.textAlign = "right";
        for (const e of [0, -2, -4, -6, -8]) { g.fillText(e === 0 ? "1" : `10${e === -2 ? "⁻²" : e === -4 ? "⁻⁴" : e === -6 ? "⁻⁶" : "⁻⁸"}`, x0 - 10, Y(e) + 10); }
        g.textAlign = "center"; for (const T of [2, 3, 4, 5, 6, 7, 8]) g.fillText(String(T), X(T), y0 + 36);
        g.fillText(zh("温度（K）", "temperature (K)"), (x0 + x1) / 2, h - 8);
        g.save(); g.translate(32, (y0 + y1) / 2); g.rotate(-Math.PI / 2); g.fillText(zh("电阻 ÷ 0 °C 时", "R ÷ R at 0 °C"), 0, 0); g.restore();
        // no bath between 4.3 and 14 K: hatched
        g.fillStyle = "rgba(95,91,83,0.28)"; g.fillRect(X(GAP[0]), y1, x1 - X(GAP[0]), y0 - y1);
        g.fillStyle = "#8f887b"; g.font = "28px Georgia, serif"; g.textAlign = "left"; g.fillText(zh("当年没有冷浴", "no bath then"), X(GAP[0]) + 10, y0 - 16);
        const gold = "#e8c15a", lw = 4;
        g.strokeStyle = gold; g.fillStyle = gold; g.lineWidth = lw;
        if (ph.m === "hg") {
          const [hi, lo] = HG.november.step_K, yr = Y(Math.log10(HG.april.ratio[0])), yb = Y(Math.log10(F_MAY));
          g.setLineDash([6, 6]); g.beginPath(); g.moveTo(X(GAP[0]), yr); g.lineTo(X(hi), yr); g.stroke(); g.setLineDash([]);
          g.beginPath(); g.arc(X(HG.april.T_K[0]), yr, 6, 0, 7); g.fill();
          g.beginPath(); g.moveTo(X(hi), yr); g.lineTo(X(lo), yb); g.lineTo(X(TL), yb); g.stroke();
          g.fillStyle = "rgba(232,193,90,0.18)"; g.fillRect(X(TL), yb, X(lo) - X(TL), y0 - yb);
          g.fillStyle = gold; g.font = "28px Georgia, serif"; g.textAlign = "left"; g.fillText("0.0013 (4.3 K)", X(TL) + 10, yr + 10);
          g.fillText(zh("3 K 时小于 7.6 × 10⁻⁸", "below 7.6 × 10⁻⁸ at 3 K"), X(TL) + 8, yb - 14);
          today(g, X(HG.modern_Tc_K), y1, y0, num(HG.modern_Tc_K, 2));
        } else {
          const tc = ph.m === "sn" ? SL.tin_K[0] : null, top = Y(-1.2);
          g.fillStyle = "rgba(232,193,90,0.16)";
          if (tc) { g.fillRect(X(SL.tin_K[1]), y1 + 30, X(GAP[0]) - X(SL.tin_K[1]), top - y1 - 30);
            g.fillStyle = gold; g.font = "28px Georgia, serif"; g.textAlign = "left"; g.fillText(zh("有电阻（未印数值）", "resistance (no value)"), X(GAP[0]) + 14, top + 10);
            g.beginPath(); g.moveTo(X(SL.tin_K[1]), top); g.lineTo(X(tc), y0 - 4); g.lineTo(X(TL), y0 - 4); g.stroke(); }
          else { g.beginPath(); g.moveTo(X(TL), y0 - 4); g.lineTo(X(SL.lead_highest_K), y0 - 4); g.stroke();
            g.setLineDash([6, 6]); g.strokeStyle = "#e8c15a"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(SL.lead_estimate_K), y1 + 110); g.lineTo(X(SL.lead_estimate_K), y0); g.stroke();
            g.setLineDash([]); today(g, X(SL.modern_K.Pb), y1, y0, num(SL.modern_K.Pb, 2));
            g.fillStyle = gold; g.font = "28px Georgia, serif"; g.textAlign = "center"; g.fillText(zh("估计 6 K", "est. 6 K"), X(SL.lead_estimate_K), y1 + 96);
          }
          g.fillStyle = gold; g.textAlign = "left"; g.fillText(zh("没有了", "gone"), X(TL) + 8, y0 - 12);
          if (tc) today(g, X(SL.modern_K.Sn), y1, y0, num(SL.modern_K.Sn, 2));
        }
        // the reader's temperature
        g.strokeStyle = "#ede6d6"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(ph.T), y1); g.lineTo(X(ph.T), y0); g.stroke();
      });
    }
    let phase = 0;
    return {
      update(dt, t, s) {
        const ph = physics(s), M = METAL[ph.m];
        const k = `${ph.m}|${ph.T.toFixed(2)}`; if (k !== key) { key = k; drawChart(ph); tLab.set(num(ph.T, 2) + " K"); }
        metM.color.setHex(M.col); capM.opacity = ph.m === "hg" ? 0.25 : 0.0;
        const on = ph.st === "on" ? 1 : ph.st === "step" ? 0.5 : 0;
        metM.emissiveIntensity += (0.5 * on - metM.emissiveIntensity) * Math.min(1, dt * 3);
        dw.set(ph.T > GAP[0] ? 0 : 0.75);
        ang += ((ph.st === "on" ? 0.75 : ph.st === "step" ? 0.35 : ph.st === "none" ? 0.0 : 0) - ang) * Math.min(1, dt * 3);
        needle.visible = ph.st !== "none";                          // not measured then: the meter shows nothing
        pnl.quaternion.copy(ctx.cam.quaternion);
        needle.rotation.z = 0.7 - ang * 1.4 * (1 + 0.02 * Math.sin(7 * t));
        phase += dt * 0.25; flow.put(phase, 1); f1.put(-phase * 2, 0.9); f2.put(phase * 2, 0.9);
      },
    };
  },
};
