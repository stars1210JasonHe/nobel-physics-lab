// 1913 lab, device "ring": a current left to run in a closed lead circuit with no battery (the film's C30 ring with its compass, C31-C32
// the decay, C33 and C41 the 1914 lead ring).  The reader picks the 1914 lead coil (Comm. 140b/140c) or the lead ring (Comm. 141b), room
// temperature or liquid helium, and how long to wait; the current falls as I0 exp(-t / tau), tau = L / R.  In helium R is the largest the
// observation allows, so tau is the shortest it can be and the current shown is the least it can be.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py, sections 3 and 4).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, sci, dur, clamp, mesh, std, brassMat, darkMat, panel, poly, tubeAlong, dots, dewar, compass, label } from "./kit.js";

const CO = P.coil_1914, MR = CO.may_run, RG = P.ring_1914, MU0 = P.constants.mu0_H_per_m;
// the coil: printed L and room R; in helium the bound of 140c (< 4 % in 3 h, 'probable')
const L_COIL = CO.L_mH * 1e-3, TAU_COIL_HE = MR.bound_hours * 3600 / -Math.log(1 - MR.bound_fall);
// lead's resistivity implied by the coil's own numbers (mean turn on a 19 mm diameter), used for the ring at room temperature
const R1 = CO.tube_diameter_mm / 2e3, R2 = R1 + CO.layer_thick_mm / 1e3;
const RHO_PB = CO.R_room_ohm * (CO.wire_mm2[0] / CO.wire_mm2[1]) * 1e-6 / (CO.turns * Math.PI * (R1 + R2));
// the ring: L from its printed size (Rosa-Grover, rectangular section); in helium the bound of 141b (constant to 1 % for half an hour)
const H = RG.thick_cm / 100, W = RG.width_cm / 100, AM = RG.r_in_cm / 100 + H / 2;
const L_RING = MU0 * AM * (Math.log(8 * AM / (0.2235 * (H + W))) - 2);
const R_RING_ROOM = RHO_PB * 2 * Math.PI * AM / (H * W);
const TAU_RING_HE = RG.hours * 3600 / -Math.log(1 - RG.constant_to);
const CIRC = {
  coil: { I0: MR.I0_A, L: L_COIL, Rroom: CO.R_room_ohm, tauHe: TAU_COIL_HE, name: { zh: "1914 年的铅线圈", en: "the 1914 lead coil" } },
  ring: { I0: RG.I_A, L: L_RING, Rroom: R_RING_ROOM, tauHe: TAU_RING_HE, name: { zh: "1914 年的铅环", en: "the 1914 lead ring" } },
};
function physics(s) {
  const c = CIRC[s.c] || CIRC.coil, he = s.st !== "room", t = 10 ** clamp(+s.lt || 0, -8, 60);
  const tau = he ? c.tauHe : c.L / c.Rroom, R = c.L / tau;
  const f = Math.exp(-t / tau);
  return { c, he, t, tau, R, f, I: c.I0 * f, ratio: c.Rroom / (c.L / c.tauHe) };
}
const TL0 = -6, TL1 = 6;

export default {
  id: "1913-ring",
  title: { zh: "没有电池的电流：等多久才会变小", en: "A current with no battery: how long until it fades" },
  view: { pos: [0.8, 1.9, 11], target: [0.6, 0.0, 0], fov: 32, min: 4.5, max: 22, half: [4.3, 2.5] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="40" y="40" width="150" height="180" rx="8" stroke="#cfe2ee" stroke-opacity="0.5"/><rect x="46" y="100" width="138" height="115" fill="#7fc8ff" fill-opacity="0.28" stroke="none"/>
    <ellipse cx="115" cy="150" rx="50" ry="16" stroke="#8a909a" stroke-width="8"/>
    <g fill="#fff1cf"><circle cx="70" cy="146" r="4"/><circle cx="105" cy="166" r="4"/><circle cx="150" cy="160" r="4"/><circle cx="140" cy="136" r="4"/></g>
    <line x1="230" y1="200" x2="380" y2="200" stroke="#5f5b53"/><line x1="230" y1="80" x2="230" y2="200" stroke="#5f5b53"/>
    <path d="M230 90 L380 90" stroke="#e8c15a" stroke-width="3"/><path d="M230 90 C240 90 244 200 252 200 L380 200" stroke="#d08a52" stroke-width="2" stroke-dasharray="5 4"/></svg>`,
  controls: [
    { type: "slider", id: "lt", label: { zh: "拿走电源以后等多久", en: "How long after the source is taken away" }, min: TL0, max: 5.5, step: 0.01, value: Math.log10(3 * 3600),
      fmt: (v) => dur(10 ** v) },
    { type: "seg", id: "c", label: { zh: "哪个闭合的铅电路", en: "Which closed lead circuit" }, value: "coil",
      options: [{ v: "coil", label: { zh: "线圈（0.4 安）", en: "coil (0.4 A)" } }, { v: "ring", label: { zh: "铅环（320 安）", en: "ring (320 A)" } }] },
    { type: "seg", id: "st", label: { zh: "放在哪里", en: "Where it sits" }, value: "he",
      options: [{ v: "room", label: { zh: "常温", en: "room temperature" } }, { v: "he", label: { zh: "液氦里（超导）", en: "in liquid helium" } }] },
  ],
  readouts: [
    { id: "I", label: { zh: "这时的电流", en: "The current now" }, cls: "gold" },
    { id: "tau", label: { zh: "降到三分之一多一点（1/e）要多久", en: "Time to fall to a little over a third (1/e)" } },
    { id: "R", label: { zh: "电阻", en: "Resistance" } },
    { id: "ratio", label: { zh: "常温电阻是液氦里的多少倍", en: "Room resistance over the one in helium" } },
    { id: "seen", label: { zh: "当年看到的", en: "What was seen" } },
  ],
  read(s) {
    const ph = physics(s), c = ph.c, coil = c === CIRC.coil;
    const amp = (x) => (x >= 10 ? num(x, 0) : x >= 0.01 ? num(x, 3) : sci(x, 1)) + " A";
    const left = ph.f > 0.9999 ? zh("（看不出变化）", " (no change to see)") : zh(`（剩 ${ph.f > 1e-3 ? num(100 * ph.f, 1) : sci(100 * ph.f, 1)} %）`, ` (${ph.f > 1e-3 ? num(100 * ph.f, 1) : sci(100 * ph.f, 1)} % left)`);
    return {
      I: (ph.he ? zh("至少 ", "at least ") : "") + (ph.f < 1e-300 ? "0 A" : amp(ph.I)) + left,
      tau: (ph.he ? zh("至少 ", "at least ") : "") + dur(ph.tau) + (!ph.he && coil ? zh("（论文：约 1/70000 秒）", " (the paper: about 1/70000 s)") : ""),
      R: ph.he ? zh(`小于 ${sci(ph.R, 1)} 欧`, `below ${sci(ph.R, 1)} Ω`) : coil ? "734 Ω" : zh(`${num(ph.R * 1e3, 2)} 毫欧（算的）`, `${num(ph.R * 1e3, 2)} mΩ (computed)`),
      ratio: zh(`${sci(ph.ratio, 1)} 倍以上`, `more than ${sci(ph.ratio, 1)}`) + (coil ? zh("，1911 年只能说千万分之一", "; in 1911 only 1 in 10⁷ could be said") : ""),
      seen: coil ? zh("0.4 安，2.5 小时不变，补液氦时掉到 0.36 安，又 1.5 小时不变：三小时里变化很可能不到 4 %", "0.4 A, no change in 2½ h; at a helium refill it fell to 0.36 A, then no change in 1½ h: probably under 4 % in 3 h")
        : zh("320 安，半小时里变化不到 1 %", "320 A, constant to 1 % for half an hour"),
    };
  },
  foot: {
    zh: "线圈：Kamerlingh Onnes, Comm. 140b, <i>Proc. KNAW</i> 17 (1914) 第 13 页（1000 匝铅线，常温 734 欧，电感 10 毫亨，弛豫时间约 1/70000 秒）。Comm. 140c 第 278–279 页（1.7 K，约 0.4 安，2.5 小时不变，补液氦时升到 4.25 K，电流降到约 0.36 安，又 1.5 小时不变，“很可能”三小时不到 4 %）。铅环：Comm. 141b 第 519 页（内半径 1.2 厘米，厚 0.3 厘米，宽 0.35 厘米，320 安，半小时内变化不到 1 %）。模型：电流按 I₀ e<sup>−t/τ</sup> 变小，τ = L/R。液氦里的 R 是观测允许的最大值，所以 τ 和电流都是“至少”。铅环的电感由尺寸算（矩形截面圆环公式），常温电阻用线圈自己的数推出的铅电阻率（1.76 × 10⁻⁷ 欧·米）算，这两个都是算的，不是量的。补液氦那一下掉的 10 % 论文算作扰动，不算衰减。页面不画它。环、线圈、罗盘偏角和曲线都是示意。",
    en: "The coil: Kamerlingh Onnes, Comm. 140b, <i>Proc. KNAW</i> 17 (1914) p. 13 (1000 turns of lead wire, 734 Ω at room temperature, 10 mH, relaxation time about 1/70000 s); Comm. 140c pp. 278–279 (1.7 K, about 0.4 A, no change in 2½ h; at a helium refill the temperature rose to 4.25 K and the current settled at about 0.36 A, then no change in 1½ h; 'probable' that it changes by less than 4 % in 3 h). The ring: Comm. 141b p. 519 (internal radius 1.2 cm, thickness 0.3 cm, width 0.35 cm; 320 A constant to 1 % for half an hour). Model: the current falls as I₀ e<sup>−t/τ</sup>, τ = L/R. In helium R is the largest the observation allows, so τ and the current are 'at least'. The ring's inductance is computed from its size (ring of rectangular section); its room resistance from lead's resistivity implied by the coil's own numbers (1.76 × 10⁻⁷ Ω m): both computed, not measured. The 10 % step at the helium refill the paper counts as a disturbance, not decay; the page does not draw it. Ring, coil, compass angle and curves are drawn.",
  },

  create(ctx) {
    const { scene } = ctx;
    const DX = -1.9, DY = -2.2;
    const dw = dewar(1.25, 3.4); dw.position.set(DX, DY, 0); scene.add(dw);
    const pb = std({ color: COL.PB, metalness: 0.6, roughness: 0.4 });
    // the ring (tilted toward the reader) and the coil (a short helix), one shown at a time
    const RR = 0.8, TILT = 0.45, RY = DY + 1.3;
    const ringF = (u) => { const a = 2 * Math.PI * u; return [DX + RR * Math.cos(a), RY + RR * Math.sin(a) * Math.sin(TILT), RR * Math.sin(a) * Math.cos(TILT)]; };
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RR, 0.12, 16, 96), pb); ring.position.set(DX, RY, 0); ring.rotation.x = Math.PI / 2 - TILT; scene.add(ring);
    const NT = 8, CR = 0.42, CL = 1.2;
    const coilF = (u) => [DX - CL / 2 + CL * u, RY + CR * Math.cos(2 * Math.PI * NT * u), CR * Math.sin(2 * Math.PI * NT * u)];
    const coil = tubeAlong(coilF, 0.045, pb, 400); scene.add(coil);
    const tubeB = mesh(new THREE.CylinderGeometry(0.26, 0.26, CL + 0.15, 24).rotateZ(Math.PI / 2), brassMat(), DX, RY, 0); scene.add(tubeB);
    const ND = [18, 28, 40][ctx.tier] ?? 28;
    const dR = dots(ringF, ND, 0.07), dC = dots(coilF, ND, 0.06); scene.add(dR); scene.add(dC);
    // the compass outside the dewar, its needle turned by the current's field
    const cp = compass(0.42); cp.position.set(DX + 1.9, DY + 1.25, 0.2); cp.rotation.x = 0.5; scene.add(cp);
    scene.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.25, 12), darkMat(), DX + 1.9, DY + 0.6, 0.2));
    // the chart: current against time (log), room and helium
    const PW = 3.8, PH = 2.9, pnl = panel(PW, PH, 900); pnl.position.set(2.75, -0.45, 0); scene.add(pnl);
    const tLab = label("", COL.GOLD, 0.24); tLab.position.set(DX, DY + 3.75, 0); scene.add(tLab);
    let key = "", phase = 0, ang = 0;
    function drawChart(ph) {
      pnl.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.85)"; g.fillRect(0, 0, w, h);
        const x0 = 108, x1 = w - 46, y0 = h - 90, y1 = 70;
        const X = (lt) => x0 + (x1 - x0) * (lt - TL0) / (TL1 - TL0), Y = (f) => y0 + (y1 - y0) * f;
        g.strokeStyle = "#5f5b53"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
        g.fillStyle = "#ede6d6"; g.font = "30px Georgia, serif"; g.textAlign = "center";
        const ticks = [[-6, zh("1 微秒", "1 µs")], [-3, zh("1 毫秒", "1 ms")], [0, zh("1 秒", "1 s")], [Math.log10(3600), zh("1 小时", "1 h")], [Math.log10(86400 * 10), zh("10 天", "10 d")]];
        for (const [lt, tx] of ticks) { g.fillText(tx, X(lt), y0 + 38); g.fillRect(X(lt) - 1, y0, 2, 6); }
        g.fillText(zh("等了多久（对数）", "time waited (log)"), (x0 + x1) / 2, h - 10);
        g.textAlign = "right"; g.fillText("100 %", x0 - 6, Y(1) + 10); g.fillText("37 %", x0 - 6, Y(Math.exp(-1)) + 10); g.fillText("0", x0 - 6, Y(0) + 8);
        g.setLineDash([3, 5]); g.strokeStyle = "#5f5b53"; g.beginPath(); g.moveTo(x0, Y(Math.exp(-1))); g.lineTo(x1, Y(Math.exp(-1))); g.stroke(); g.setLineDash([]);
        const curve = (tau, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
          for (let i = 0; i <= 240; i++) { const lt = TL0 + (TL1 - TL0) * i / 240, f = Math.exp(-(10 ** lt) / tau); const x = X(lt), y = Y(f); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
        const c = ph.c;
        curve(c.L / c.Rroom, ph.he ? "rgba(208,138,82,0.45)" : "#d08a52", ph.he ? 2 : 4);
        curve(c.tauHe, ph.he ? "#e8c15a" : "rgba(232,193,90,0.45)", ph.he ? 4 : 2);
        g.font = "28px Georgia, serif"; g.textAlign = "left";
        g.fillStyle = "#d08a52"; g.fillText(zh("常温", "room"), X(Math.log10(c.L / c.Rroom)) + 8, Y(0.55));
        g.fillStyle = "#e8c15a"; g.textAlign = "right"; g.fillText(zh("液氦里（至少）", "in helium (at least)"), X(3.8), Y(0.86));
        // the observation: a bar at the measured span
        const span = c === CIRC.coil ? MR.bound_hours * 3600 : RG.hours * 3600;
        g.strokeStyle = "#56d6ea"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, Y(1) - 14); g.lineTo(X(Math.log10(span)), Y(1) - 14); g.stroke();
        g.fillStyle = "#56d6ea"; g.textAlign = "left"; g.fillText(zh("当年看了这么久", "watched this long"), x0 + 8, Y(1) - 28);
        const lt = Math.log10(ph.t);
        if (lt <= TL1) { g.strokeStyle = "#ede6d6"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(lt), y1); g.lineTo(X(lt), y0); g.stroke();
          g.fillStyle = "#ede6d6"; g.beginPath(); g.arc(X(lt), Y(ph.f), 9, 0, 7); g.fill(); }
      });
    }
    return {
      update(dt, t, s) {
        const ph = physics(s), isRing = ph.c === CIRC.ring;
        const k = `${s.c}|${s.st}|${(+s.lt).toFixed(2)}`; if (k !== key) { key = k; drawChart(ph); tLab.set(ph.he ? (isRing ? zh("液氦", "liquid helium") : "1.7 K") : "290 K"); }
        pnl.quaternion.copy(ctx.cam.quaternion);
        ring.visible = isRing; coil.visible = tubeB.visible = !isRing;
        dw.set(ph.he ? 0.72 : 0);
        phase += dt * 0.3 * ph.f; dR.put(phase, isRing && ph.f > 1e-3 ? 1 : 0); dC.put(phase, !isRing && ph.f > 1e-3 ? 1 : 0);
        ang += (1.1 * ph.f - ang) * Math.min(1, dt * 4); cp.set(ang);
      },
    };
  },
};
