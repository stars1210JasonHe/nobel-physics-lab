// 1913 lab, device "liquefier": the helium liquefier of 10 July 1908 (the film's C09-C14 and the flask of C01, C02, C13, C39).  Three
// nested vessels cut open: liquid air outside, liquid hydrogen inside it, the helium vessel in the middle with the regenerator coil and the
// expansion cock at its foot.  The reader picks which baths are filled and the helium's pressure before the cock; one pass through the
// cock cools or warms it (van der Waals, second-virial order), and the coil carries the cold back for the next pass.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py, section 1).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, glassMat, liquidMat, glow, label, poly, tubeAlong, dots } from "./kit.js";

const L8 = P.liquefier_1908, HM = P.helium_modern, C = P.constants;
const R = C.R_J_per_mol_K, ATM = C.atm_Pa;
const TC = HM.Tc_K, PC = HM.pc_bar * C.bar_Pa, CP = HM.Cp_over_R * R;
const A = 27 * R * R * TC * TC / (64 * PC), B = R * TC / (8 * PC);
const T_INV = 2 * A / (R * B);                                     // 35.1 K
const T_BOIL = HM.boiling_K;                                       // 4.2238 K today
const STAGES = { room: L8.room_K, air: L8.precool_air_C + C.zero_C_K, h2: L8.precool_H2_K };
// same as verify_lab.py t_out(): enthalpy H = Cp T + (b - 2a/RT) p kept, p_out = 1 atm, positive root
export function tOut(Tin, pin) {
  const H = CP * Tin + (B - 2 * A / (R * Tin)) * pin, q = H - B * ATM;
  return (q + Math.sqrt(q * q + 8 * CP * A * ATM / R)) / (2 * CP);
}
function physics(s) {
  const Tin = STAGES[s.pre] ?? STAGES.h2, p = clamp(+s.p || 1, 1, 200), pin = p * ATM;
  const to = tOut(Tin, pin);
  let n = null, T = Tin;
  for (let i = 1; i <= 200; i++) { const o = tOut(T, pin); if (o >= T) { n = null; break; } if (o < T_BOIL) { n = i; break; } T = o; }
  return { Tin, p, to, cools: to < Tin, liquid: to < T_BOIL, n };
}
// temperature scale (DRAWN): log from 1 K to 400 K
const SX = 2.35, SY0 = -2.1, SY1 = 2.5;
const yOf = (T) => SY0 + (SY1 - SY0) * Math.log10(clamp(T, 1, 400)) / Math.log10(400);

export default {
  id: "1913-liquefier",
  title: { zh: "1908 年的氦液化器：先冷到哪里，才会越胀越冷", en: "The 1908 helium liquefier: how cold first, before expanding cools it" },
  view: { pos: [0.6, 1.3, 11], target: [0.35, 0.15, 0], fov: 32, min: 4.5, max: 20, half: [3.6, 2.85] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="70" y="30" width="170" height="190" rx="8" stroke="#cfe2ee" stroke-opacity="0.5"/><rect x="95" y="50" width="120" height="165" rx="6" stroke="#cfe2ee" stroke-opacity="0.5"/>
    <rect x="125" y="70" width="60" height="140" rx="4" stroke="#cfe2ee" stroke-opacity="0.6"/>
    <rect x="72" y="80" width="22" height="138" fill="#9db8e2" fill-opacity="0.3" stroke="none"/><rect x="216" y="80" width="22" height="138" fill="#9db8e2" fill-opacity="0.3" stroke="none"/>
    <rect x="97" y="95" width="27" height="118" fill="#e8f2ff" fill-opacity="0.25" stroke="none"/><rect x="186" y="95" width="27" height="118" fill="#e8f2ff" fill-opacity="0.25" stroke="none"/>
    <path d="M140 75 C175 85 120 100 170 110 C120 120 175 130 140 140 C175 150 120 160 165 170" stroke="#d08a52" stroke-width="3"/>
    <path d="M160 178 L170 192 L150 192 Z" fill="#cfa64e" stroke="none"/><rect x="135" y="196" width="40" height="12" fill="#7fc8ff" fill-opacity="0.6" stroke="none"/>
    <line x1="300" y1="30" x2="300" y2="215" stroke="#5f5b53"/><line x1="290" y1="150" x2="320" y2="150" stroke="#ee5a4a" stroke-dasharray="5 4"/>
    <circle cx="300" cy="185" r="6" fill="#e8c15a" stroke="none"/><circle cx="300" cy="200" r="6" fill="#56d6ea" stroke="none"/></svg>`,
  controls: [
    { type: "seg", id: "pre", label: { zh: "氦先在哪一层里冷下来", en: "What cools the helium first" }, value: "h2",
      options: [{ v: "room", label: { zh: "不预冷（室温）", en: "nothing (room)" } }, { v: "air", label: { zh: "液态空气", en: "liquid air" } },
        { v: "h2", label: { zh: "再加液氢", en: "then liquid hydrogen" } }] },
    { type: "slider", id: "p", label: { zh: "膨胀阀前氦的压强", en: "Helium pressure before the cock" }, min: 1.5, max: 100, step: 0.5, value: 40,
      fmt: (v) => num(v, v < 10 ? 1 : 0) + zh(" 个大气压", " atm") },
  ],
  readouts: [
    { id: "tin", label: { zh: "到膨胀阀前，氦的温度", en: "Helium reaching the cock" } },
    { id: "tout", label: { zh: "穿过小孔一次（模型）", en: "After one pass through the hole (model)" }, cls: "gold" },
    { id: "inv", label: { zh: "低于多少度才越胀越冷", en: "Expanding cools only below (van der Waals)" } },
    { id: "n", label: { zh: "冷量绕回去，第几回出液体", en: "With the cold carried back: liquid after" } },
    { id: "liq", label: { zh: "液氦沸点 · 一杯重量比水", en: "Liquid helium boils at · a cup against water" } },
  ],
  read(s) {
    const ph = physics(s);
    const d = ph.to - ph.Tin;
    return {
      tin: num(ph.Tin, ph.Tin < 20 ? 0 : 2) + " K" + (s.pre === "air" ? zh("（−190 °C）", " (−190 °C)") : s.pre === "room" ? zh("（室温）", " (room)") : ""),
      tout: ph.liquid ? zh(`低于 4.22 K：一部分成了液体`, `below 4.22 K: part of it comes out liquid`)
        : `${num(ph.to, 1)} K${zh("，", ", ")}` + (d < 0 ? zh(`冷了 ${num(-d, 1)} K`, `${num(-d, 1)} K colder`) : zh(`热了 ${num(d, 1)} K`, `${num(d, 1)} K warmer`)),
      inv: `${num(T_INV, 0)} K` + (ph.Tin > T_INV ? zh(`，这里高了 ${num(ph.Tin - T_INV, 0)} K`, `; this helium is ${num(ph.Tin - T_INV, 0)} K above it`)
        : zh(`，这里低了 ${num(T_INV - ph.Tin, 0)} K`, `; this helium is ${num(T_INV - ph.Tin, 0)} K below it`)),
      n: ph.n == null ? zh("不会，每回都更热", "never: every pass warms it") : zh(`第 ${ph.n} 回`, ph.n === 1 ? "the first pass" : `pass ${ph.n}`),
      liq: zh(`1908 年 4.5 K，今天 4.22 K · 1908 年 0.15，今天 0.125`, `4.5 K in 1908, 4.22 K today · 0.15 in 1908, 0.125 today`),
    };
  },
  foot: {
    zh: "1908 年的数：Kamerlingh Onnes, Comm. Leiden 108, <i>Proc. KNAW</i> 11 (1908)：液态空气把氦先冷到零下 190 °C（第 176 页），6 厘米汞柱下沸腾的液氢把它冷到 15 K（第 175、177 页），膨胀阀前氦的压强从 80 慢慢升到 100 个大气压（第 180 页）。沸点“大概 4.5 K”，密度 0.15（第 184 页）。晚上 7 点半看见液面，量的时候还剩 60 立方厘米（第 181 页），9 点 40 分只剩几立方厘米（第 182 页）。今天的值：沸点 4.22 K，密度 0.125 克每毫升（NIST）。模型：范德瓦耳斯方程的低密度形式，a、b 取氦今天的临界点（5.2 K，2.274 bar）。它在 35 K 以下才会越胀越冷（第十集算过）。模型在 15 K、几十个大气压时已经出了它的适用范围，冷几度只说明数量级，变冷还是变热才是要点。换热器当作完美的：这一回出来多冷，下一回进去就多冷。容器、盘管、刻度都是示意，不按比例。",
    en: "The 1908 numbers: Kamerlingh Onnes, Comm. Leiden 108, <i>Proc. KNAW</i> 11 (1908): liquid air brings the helium to −190 °C first (p. 176), liquid hydrogen boiling under 6 cm of mercury to 15 K (pp. 175, 177); the helium pressure before the cock was raised from 80 to 100 atm (p. 180); boiling point 'perhaps ... 4.5 K', density 0.15 (p. 184); the surface seen at 7.30 p.m., 60 cm³ left when measured (p. 181), a few cm³ at 9.40 (p. 182). Today: boiling point 4.22 K, density 0.125 g/mL (NIST). Model: van der Waals at low density, a and b from helium's critical point today (5.2 K, 2.274 bar); it cools on expanding only below 35 K (episode 10). At 15 K and tens of atmospheres the model is outside its range: the degrees are an order of magnitude, cooling against warming is the point. The exchanger is taken as perfect: the gas reaches the hole next time as cold as it left it this time. Vessels, coil and scale are drawn, not to scale.",
  },

  create(ctx) {
    const { scene } = ctx;
    const X0 = -0.75, Y0 = -2.2;
    const cut = (r, h, y, mat) => mesh(new THREE.CylinderGeometry(r, r, h, 56, 1, true, Math.PI * 0.15, Math.PI * 1.7), mat, X0, y + h / 2, 0);
    const disk = (r, y, mat) => mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), mat, X0, y, 0);
    // three glass vessels (cut open toward the reader)
    const V = [{ r: 1.55, h: 4.4 }, { r: 1.12, h: 4.0 }, { r: 0.66, h: 3.6 }];
    for (const v of V) { scene.add(cut(v.r, v.h, Y0, glassMat(0.16))); scene.add(disk(v.r, Y0 + 0.002, glassMat(0.1)));
      const rim = mesh(new THREE.TorusGeometry(v.r, 0.018, 6, 64, Math.PI * 1.7).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: COL.GLASS, transparent: true, opacity: 0.5 }), X0, Y0 + v.h, 0);
      rim.rotation.y = -Math.PI * 0.15 - Math.PI / 2; scene.add(rim); }
    // the bath liquids: annuli of liquid air and liquid hydrogen (lathe, cut the same way)
    const annulus = (r0, r1, h, col, op) => {
      const pts = [[r0, 0], [r1, 0], [r1, h], [r0, h], [r0, 0]].map(([r, y]) => new THREE.Vector2(r, y));
      const o = mesh(new THREE.LatheGeometry(pts, 56, Math.PI * 0.15, Math.PI * 1.7), liquidMat(col, op), X0, Y0 + 0.02, 0);
      o.rotation.y = 0; scene.add(o); return o;
    };
    const air = annulus(1.14, 1.53, 3.3, COL.AIR, 0.3), hyd = annulus(0.68, 1.1, 3.0, COL.H2, 0.22);
    // the helium coil (regenerator) down the inner vessel, the cock at its foot, the cup below
    const CN = 9, CR = 0.42, CY0 = Y0 + 1.05, CH = 2.6;
    const coilF = (u) => [X0 + CR * Math.cos(2 * Math.PI * CN * u), CY0 + CH * (1 - u), CR * Math.sin(2 * Math.PI * CN * u)];
    scene.add(tubeAlong(coilF, 0.035, std({ color: COL.CU, metalness: 0.6, roughness: 0.4 }), 600));
    scene.add(tubeAlong((u) => [X0 + CR, Y0 + 4.75 - (Y0 + 4.75 - (CY0 + CH)) * u, 0], 0.035, std({ color: COL.CU, metalness: 0.6, roughness: 0.4 }), 8));
    const cock = mesh(new THREE.ConeGeometry(0.13, 0.3, 20), brassMat(), X0 + CR, CY0 - 0.18, 0); cock.rotation.z = Math.PI; scene.add(cock);
    const jet = glow(COL.ICE, 0.6, 0); jet.position.set(X0 + CR, CY0 - 0.42, 0.02); scene.add(jet);
    const cupR = 0.5;
    scene.add(mesh(new THREE.CylinderGeometry(cupR, cupR, 0.6, 40, 1, true), glassMat(0.22), X0, Y0 + 0.32, 0));
    const lm = liquidMat(COL.HE, 0.55); const liq = mesh(new THREE.CylinderGeometry(cupR * 0.95, cupR * 0.95, 1, 40), lm, X0, Y0 + 0.05, 0); scene.add(liq);
    const surf = mesh(new THREE.RingGeometry(0, cupR * 0.95, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.7, depthWrite: false }), X0, Y0, 0); scene.add(surf);
    // the gas: dots down the coil, coloured by its temperature
    const NG = [24, 40, 60][ctx.tier] ?? 40;
    const gas = dots(coilF, NG, 0.05, COL.ICE); scene.add(gas);
    const ret = dots((u) => [X0 + 0.02, CY0 - 0.3 + (CH + 0.9) * u, 0], Math.round(NG / 4), 0.045, COL.ICE); scene.add(ret);
    // the temperature scale (log, 1 to 400 K)
    const axis = poly(2, COL.DIM, 1); axis.set((i) => [SX, i ? SY1 : SY0, 0]); scene.add(axis);
    const tick = (T, col, txt, w = 0.12, dashed = false) => { const l = poly(2, col, dashed ? 0.9 : 0.7); l.set((i) => [SX - (i ? w : -w), yOf(T), 0]); scene.add(l);
      const lb = label(txt, col, 0.2); lb.position.set(SX - 0.55, yOf(T), 0); scene.add(lb); return l; };
    tick(L8.room_K, COL.HOT, "290 K"); tick(STAGES.air, COL.AIR, "83 K"); tick(T_INV, COL.RED, "35 K", 0.3, true); tick(L8.precool_H2_K, COL.H2, "15 K"); tick(T_BOIL, COL.HE, "4.2 K");
    const mIn = mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: COL.GOLD }), SX + 0.25, 0, 0); scene.add(mIn);
    const mOut = mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: COL.TEAL }), SX + 0.55, 0, 0); scene.add(mOut);
    const arrow = poly(2, COL.CHALK, 0.6); scene.add(arrow);
    const lbIn = label("", COL.GOLD, 0.2), lbOut = label("", COL.TEAL, 0.2); scene.add(lbIn); scene.add(lbOut);
    let phase = 0, fill = 0, airU = 0, hydU = 0, yIn = 0, yOut = 0;
    const cIce = new THREE.Color(COL.ICE), cHot = new THREE.Color(COL.HOT), cTmp = new THREE.Color();
    return {
      update(dt, t, s) {
        const ph = physics(s);
        airU += ((s.pre !== "room" ? 1 : 0) - airU) * Math.min(1, dt * 2); hydU += ((s.pre === "h2" ? 1 : 0) - hydU) * Math.min(1, dt * 2);
        air.scale.y = Math.max(0.001, airU); air.visible = airU > 0.01; hyd.scale.y = Math.max(0.001, hydU); hyd.visible = hydU > 0.01;
        // gas colour: warm (orange) at room, icy near 4 K (log scale)
        const k = clamp(Math.log10(ph.Tin / 4) / Math.log10(290 / 4), 0, 1);
        cTmp.copy(cIce).lerp(cHot, k); gas.material.color.copy(cTmp); ret.material.color.copy(cTmp);
        phase += dt * (0.05 + 0.002 * ph.p); gas.put(phase, 1); ret.put(-phase * 1.5, 0.7);
        // the jet: blue when it cools, red when it warms
        jet.material.color.setHex(ph.cools ? COL.ICE : COL.RED); jet.material.opacity = 0.5 + 0.3 * Math.sin(9 * t) ** 2;
        jet.scale.setScalar(0.35 + 0.006 * ph.p);
        // liquid gathers in the cup only if this setting makes it
        fill = ph.liquid || ph.n ? Math.min(1, fill + dt * 0.25 / (ph.n || 1)) : Math.max(0, fill - dt * 0.5);
        const hgt = Math.max(0.001, 0.5 * fill); liq.scale.y = hgt; liq.position.y = Y0 + 0.03 + hgt / 2; surf.position.y = Y0 + 0.03 + hgt; liq.visible = surf.visible = fill > 0.01;
        // the scale: before the hole (gold) and after one pass (teal)
        yIn += (yOf(ph.Tin) - yIn) * Math.min(1, dt * 4); yOut += (yOf(Math.max(ph.to, 1)) - yOut) * Math.min(1, dt * 4);
        mIn.position.y = yIn; mOut.position.y = yOut; arrow.set((i) => [SX + (i ? 0.55 : 0.25), i ? yOut : yIn, 0]);
        lbIn.set(num(ph.Tin, ph.Tin < 20 ? 0 : 0) + " K"); lbIn.position.set(SX + 0.25, yIn + 0.22, 0);
        lbOut.set(ph.liquid ? "< 4.2 K" : num(ph.to, 1) + " K", ph.cools ? COL.TEAL : COL.RED); lbOut.position.set(SX + 1.05, yOut, 0);
        mOut.material.color.setHex(ph.cools ? COL.TEAL : COL.RED);
      },
    };
  },
};
