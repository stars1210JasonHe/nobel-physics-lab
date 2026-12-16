// 1905 lab, device "window": Lenard's window tube (film w1, m5, d3).  The rays leave the discharge tube through an aluminium foil into an
// observation chamber.  The reader sets the tube voltage (the rays' speed), the foil's thickness, the air pressure in the chamber and the
// distance to the phosphor screen.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py): Lenard's own absorbing
// powers (Ann. d. Phys. 12, 1903, Table XXXVI and the ratio 3200), his foil (Wied. Ann. 51, 1894, p.227).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, speed, alphaAir1mm, kappa, pct, len, sci, dots, glowSprite, label, relabel, mats, meshAt, windowTube } from "./kit.js";

const W = P.window_1894, RHO = P.density_g_per_cm3.Al;
const pOf = (s) => Math.min(760, Math.pow(10, Math.max(-5.2, Math.min(3, +s.p))));
const kvOf = (s) => Math.max(4, +s.kv || 30);                    // above 30 kV: outside Lenard's table (read() says so)
const physics = (s) => {
  const kv = kvOf(s), V = kv * 1000, d = Math.max(0.1, +s.foil || 2.65), p = pOf(s), D = Math.max(1, +s.D || 10);
  const mass = d * 1e-4 * RHO;                                    // g per cm^2 of foil
  const Tw = Math.exp(-kappa(V) * mass);
  const a = alphaAir1mm(V) * p, L = 1 / a;                        // cm^-1, cm
  const Ts = Math.exp(-D * a);
  return { kv, V, d, p, D, mass, Tw, a, L, Ts, all: Tw * Ts, sp: speed(kv) };
};
const fmtP = (x) => { const p = Math.min(760, 10 ** x); return p >= 99.5 ? Math.round(p) + " mmHg" : p >= 0.00995 ? p.toPrecision(2) + " mmHg" : sci(p, 2) + " mmHg"; };

export default {
  id: "1905-window",
  title: { zh: "勒纳德的窗：射线穿过铝箔，走进空气和真空", en: "Lenard's window: rays through aluminium foil, into air and vacuum" },
  view: { pos: [1.8, 2.8, 17], target: [1.8, -0.1, 0], fov: 32, min: 4, max: 32, half: [6.3, 1.9] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="30" y="98" width="130" height="44" rx="22" stroke="#cfe2ee" stroke-opacity="0.6"/><rect x="156" y="92" width="12" height="56" fill="#8e8a80" stroke="none"/>
    <rect x="168" y="84" width="200" height="72" stroke="#cfe2ee" stroke-opacity="0.5"/><line x1="366" y1="86" x2="366" y2="154" stroke="#6dff7a" stroke-width="5" stroke-opacity="0.8"/>
    <g fill="#9fd3ff" stroke="none"><circle cx="190" cy="120" r="3"/><circle cx="225" cy="118" r="3"/><circle cx="262" cy="123" r="3"/><circle cx="300" cy="119" r="3"/><circle cx="338" cy="121" r="3"/></g>
    <line x1="60" y1="120" x2="60" y2="120"/><rect x="46" y="104" width="4" height="32" fill="#b7c0c8" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "kv", label: { zh: "管子两端的电压（定射线的快慢）", en: "Voltage across the tube (sets the rays' speed)" }, min: 4, max: 30, step: 0.5, value: 30, fmt: (v) => v + " kV" },
    { type: "slider", id: "foil", label: { zh: "铝箔的厚度", en: "Thickness of the aluminium foil" }, min: 0.5, max: 10, step: 0.05, value: 2.65, fmt: (v) => v.toFixed(2) + " µm" },
    { type: "slider", id: "p", label: { zh: "观察室里空气的压强", en: "Air pressure in the observation chamber" }, min: -5, max: 2.9, step: 0.02, value: -1, fmt: fmtP },
    { type: "slider", id: "D", label: { zh: "荧光屏离窗多远", en: "Distance from the window to the screen" }, min: 1, max: 300, step: 1, value: 10, fmt: (v) => v + " cm" },
  ],
  readouts: [
    { id: "v", label: { zh: "射线的速度", en: "Speed of the rays" } },
    { id: "w", label: { zh: "穿过铝箔的（全速的射线）", en: "Getting through the foil (rays at full speed)" }, cls: "gold" },
    { id: "L", label: { zh: "在观察室里，走多远剩下 1/e", en: "In the chamber, distance that leaves 1/e" } },
    { id: "s", label: { zh: "出了窗的，到荧光屏还是全速的", en: "Of those out of the window, still at full speed at the screen" } },
    { id: "pa", label: { zh: "铝箔每平方厘米的质量", en: "Mass of the foil per square centimetre" } },
  ],
  read(s) {
    const ph = physics(s), out = ph.kv > 30 ? zh("超出勒纳德表的范围（4 到 30 kV）", "outside Lenard's table (4 to 30 kV)") : null;
    return {
      v: `${ph.sp.beta.toFixed(3)} c`,
      w: out || pct(ph.Tw),
      L: out || len(ph.L),
      s: out || pct(ph.Ts),
      pa: (ph.mass * 1000).toFixed(3) + " mg" + (Math.abs(ph.d - 2.65) < 0.026 ? zh("（勒纳德 1894 年的箔）", " (Lenard's foil of 1894)") : ""),
    };
  },
  foot: {
    zh: "实测：勒纳德 1894 年的窗，铝箔每平方厘米重 0.000715 克，厚 0.00265 毫米，是普通铝箔的 7.7 倍，开孔宽 1.7 毫米（Wied. Ann. 51 第 227 页）。在空气里，射线走了将近一分米（第 226 页）。抽空以后，走了好几米（第 227 页，诺贝尔演讲第 114 页）。他算出观察室里剩的气是 0.000009 毫米汞柱，接着又说，泵里来的汞蒸气要大得多，约 0.001 毫米（第 247 页）。吸收用勒纳德自己的数（Ann. d. Phys. 12，1903，第 732 页表 XXXVI）：空气在 1 毫米汞柱下，3 万伏时 0.0050 /cm，4000 伏时 0.85 /cm。固体按密度算，3 万伏时吸收本领除以密度是 3200（第 730 页）。其他电压在表里两点之间按幂律插值，是推断。这里的吸收只数还保持全速的射线。被撞慢、撞偏的射线还能再走一段，所以空气里“将近一分米”这个模型算不出来。速度按相对论从电压算，3 万伏是 0.328 c，勒纳德说约光速的三分之一（演讲第 116、120 页）。画面：管子不按比例，观察室的长度固定，代表屏的距离。空气分子的多少只是示意。蓝点的散开也只是示意，表示被空气撞偏，它在哪里消失，是按衰减规律抽的。",
    en: "Measured: Lenard's window of 1894, aluminium foil weighing 0.000715 g per cm², 0.00265 mm thick, 7.7 times ordinary aluminium leaf, over a hole 1.7 mm wide (Wied. Ann. 51 p.227). In air the rays went nearly a decimetre (p.226); with the chamber pumped out, metres (p.227; Nobel lecture p.114). He worked out the gas left in the chamber as 0.000009 mm of mercury, then added that the mercury vapour from the pump is much larger, about 0.001 mm (p.247). Absorption from Lenard's own numbers (Ann. d. Phys. 12, 1903, p.732, Table XXXVI): air at 1 mm of mercury 0.0050 /cm at 30 000 V, 0.85 /cm at 4000 V; solids by their density, absorbing power over density 3200 at 30 000 V (p.730). Between the table's voltages the lab interpolates as a power of the voltage: inferred. This absorption counts only rays still at full speed; rays that were slowed or turned aside go on a little further, so the model cannot give the 'nearly a decimetre' in air. Speed from the voltage with relativity: 0.328 c at 30 kV; Lenard: about one third of light (lecture pp.116, 120). Drawn: the tube is not to scale; the chamber has a fixed length that stands for the distance chosen; the number of air molecules is a sketch; the blue dots spreading sideways is a sketch of rays turned aside by the air, and where each dot ends is drawn from the attenuation law.",
  },

  create(ctx) {
    const { scene } = ctx, M = mats();
    const XW = 0, XE = 7.4, CR = 0.95;                              // window, screen, chamber radius (world units; DRAWN)
    const T = windowTube(scene, M, XW);
    const ch = meshAt(new THREE.CylinderGeometry(CR, CR, XE - 0.05, 48, 1, true), M.glass, XE / 2 + 0.02, 0, 0); ch.rotation.z = Math.PI / 2; scene.add(ch);
    for (const x of [0.05, XE]) { const r = meshAt(new THREE.TorusGeometry(CR, 0.022, 8, 64), M.rim, x, 0, 0); r.rotation.y = Math.PI / 2; scene.add(r); }
    const pump = meshAt(new THREE.CylinderGeometry(0.16, 0.16, 0.8, 16, 1, true), M.glass, 1.2, CR + 0.35, 0); scene.add(pump);
    const scrM = new THREE.MeshStandardMaterial({ color: 0x2a3a30, roughness: 0.8, emissive: COL.PHOS, emissiveIntensity: 0.03, side: THREE.DoubleSide });
    const scr = meshAt(new THREE.CircleGeometry(CR - 0.04, 40), scrM, XE - 0.02, 0, 0); scr.rotation.y = -Math.PI / 2; scene.add(scr);
    const spot = glowSprite(COL.PHOS, 1.3); spot.position.set(XE - 0.08, 0, 0); scene.add(spot);
    const dTag = label("10 cm", 0.3, "#ede6d6"); dTag.position.set(XE / 2, -CR - 0.45, 0); scene.add(dTag);
    const bar = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.05, -CR - 0.2, 0), new THREE.Vector3(XE, -CR - 0.2, 0)]), new THREE.LineBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.4 }));
    scene.add(bar);
    const kvTag = label("30 kV", 0.3, "#c9a44c"); kvTag.position.set(T.X0 + 1.4, -1.25, 0); scene.add(kvTag);
    // rays (blue dots) inside the tube and in the chamber; air molecules (grey) in the chamber
    const NR = [70, 130, 200][ctx.tier] || 130, NMAX = 200, NA = 160;
    const rays = dots(NMAX, 0.13), air = dots(NA, 0.1); scene.add(rays); scene.add(air);
    const rp = rays.geometry.attributes.position.array, rc = rays.geometry.attributes.color.array, ap = air.geometry.attributes.position.array, ac = air.geometry.attributes.color.array;
    let seed = 1894; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const R = [];
    const spawn = (k, spread) => { R[k] = { x: spread ? T.XC + rnd() * (XE - T.XC) : T.XC, uW: rnd(), uS: -Math.log(Math.max(1e-9, rnd())), y0: (rnd() - 0.5) * 0.12, z0: (rnd() - 0.5) * 0.12, dy: 0, dz: 0, side: [rnd() - 0.5, rnd() - 0.5], end: -1 }; };
    for (let k = 0; k < NMAX; k++) spawn(k, true);
    const A = []; for (let k = 0; k < NA; k++) A.push({ x: 0.3 + rnd() * (XE - 0.5), y: 0, z: 0, ph: rnd() * 6.3, r: Math.sqrt(rnd()) * (CR - 0.12), a: rnd() * 6.3 });
    const blue = new THREE.Color(COL.ELEC), grey = new THREE.Color(COL.AIR);
    let nR = NR, lastD = -1, lastKv = -1, glow = 0;
    return {
      setTier(t) { nR = [70, 130, 200][t] || 70; },
      update(dt, t, s) {
        const ph = physics(s), wpu = XE / ph.D;                     // world units per cm in the chamber
        if (ph.D !== lastD) { lastD = ph.D; relabel(dTag, ph.D + " cm", 0.3, "#ede6d6"); }
        if (ph.kv !== lastKv) { lastKv = ph.kv; relabel(kvTag, ph.kv + " kV", 0.3, "#c9a44c"); }
        const vDraw = 1.5 + 9 * ph.sp.beta;                       // DRAWN speed, grows with the true speed
        const aW = ph.a / wpu;                                      // attenuation per world unit
        for (let k = 0; k < NMAX; k++) {
          const q = R[k], o = 3 * k;
          if (k >= nR) { rc[o] = rc[o + 1] = rc[o + 2] = 0; continue; }
          let bright = 1;
          if (q.end >= 0) {                                          // turned aside or slowed: drifts off and fades (DRAWN)
            q.end += dt; q.dy += q.side[0] * dt * 2.2; q.dz += q.side[1] * dt * 2.2; q.x += vDraw * 0.25 * dt;
            bright = Math.max(0, 1 - q.end / 0.5);
            if (q.end > 0.5) spawn(k, false);
          } else {
            q.x += vDraw * dt;
            if (q.x > XW && q.uW > ph.Tw) { spawn(k, false); continue; }        // stopped in the foil
            if (q.x > XW && (q.x - XW) * aW > q.uS) q.end = 0;                     // stopped in the gas at its own drawn depth
            if (q.x >= XE - 0.06) { spawn(k, false); continue; }
          }
          rp[o] = q.x; rp[o + 1] = q.y0 + q.dy; rp[o + 2] = q.z0 + q.dz;
          const a = bright * (q.x < XW ? 0.55 : 1);
          rc[o] = blue.r * a; rc[o + 1] = blue.g * a; rc[o + 2] = blue.b * a;
        }
        rays.geometry.attributes.position.needsUpdate = rays.geometry.attributes.color.needsUpdate = true;
        // air: count grows with log p (DRAWN); gentle drift
        const nA = Math.round(NA * Math.max(0, Math.min(1, (Math.log10(ph.p) + 5) / 7.9)));
        for (let k = 0; k < NA; k++) {
          const m = A[k], o = 3 * k;
          if (k >= nA) { ac[o] = ac[o + 1] = ac[o + 2] = 0; continue; }
          m.a += dt * 0.6; ap[o] = m.x + 0.08 * Math.sin(t * 1.3 + m.ph); ap[o + 1] = m.r * Math.cos(m.a + m.ph); ap[o + 2] = m.r * Math.sin(m.a + m.ph);
          ac[o] = grey.r * 0.55; ac[o + 1] = grey.g * 0.55; ac[o + 2] = grey.b * 0.55;
        }
        air.geometry.attributes.position.needsUpdate = air.geometry.attributes.color.needsUpdate = true;
        // screen glow: the computed share at the screen, painted as all^0.3 so that weak light still shows (DRAWN brightness)
        const want = ph.all > 1e-6 ? Math.pow(ph.all, 0.3) : 0;
        glow += (want - glow) * Math.min(1, dt * 2.5);
        spot.material.opacity = 0.9 * glow; scrM.emissiveIntensity = 0.03 + 0.45 * glow;
        T.cg.material.opacity = 0.35 + 0.3 * ph.kv / 30;
      },
    };
  },
};
