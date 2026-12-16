// 1904 lab, device "kundt": the same note in air and in argon (film beats b9, b10, b11; Phil. Trans. A 186 section 14).  A glass rod rubbed
// along its length sings at one pitch; in the tube the sound stands in waves and lycopodium dust gathers at the nodes, half a wave apart.
// The air reading fixes the pitch; argon's half-wave then depends on how stiff it is (ratio of specific heats, 1 + 2/f) and how heavy.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).  Look: the film's (air blue, argon gold, glass, brass).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, glassMat, rimMat, brassMat, darkMat, instanced, rng } from "./kit.js";

const S = P.sound_1895, GA = S.gamma_air.mean_printed, DAIR = S.density_air_O16.value, RHO0 = S.air_g_per_L.value, PA = S.pressure_Pa.value;
const NT = S.narrow_tube, WT = S.wide_tube, M19 = S.wide_tube_1895_03_19;
const MEAS = {
  wide: { bore: WT.bore_mm, air: WT.air_half_wave_mm, ar: WT.argon_half_wave_mm, d: WT.argon_density, ta: WT.T_C, tr: WT.T_C, g: WT.gamma_printed,
    label: { zh: "粗管（内径 8 毫米），1895 年初", en: "wide tube (8 mm bore), early 1895" } },
  narrow: { bore: NT.bore_mm, air: NT.air_half_wave_mm, ar: NT.argon_mean_printed, d: NT.argon_density_printed, ta: NT.T_C, tr: NT.T_C, g: NT.gamma_printed,
    label: { zh: "细管（内径 2 毫米），1894 年 12 月", en: "narrow tube (2 mm bore), December 1894" } },
  mar19: { bore: 8, air: M19.air_mean_printed, ar: M19.argon_mean_printed, d: M19.argon_density, ta: M19.T_air_C, tr: M19.T_argon_C, g: M19.gamma_printed,
    label: { zh: "粗管，1895 年 3 月 19 日（最仔细的一次）", en: "wide tube, 19 March 1895 (the most careful run)" } },
};
const C0 = Math.sqrt(GA * PA / RHO0);                         // speed in air at 0 C from the paper's 1.408 and Rayleigh's 1.29327 g/L

function physics(s) {
  const m = MEAS[s.meas] || MEAS.wide, f = +s.f, gAr = 1 + 2 / f, T = s.T + 273.15;
  const ratio = Math.sqrt(gAr / GA * DAIR / m.d);              // lambda_Ar / lambda_air at the same pitch and temperature
  const cAir = C0 * Math.sqrt(T / 273.15);
  const pitch = C0 * Math.sqrt((m.ta + 273.15) / 273.15) / (2 * m.air / 1000);
  const hwAir = m.air * Math.sqrt(T / (m.ta + 273.15)), hwAr = hwAir * ratio;
  const hwArMeas = m.ar * Math.sqrt(T / (m.tr + 273.15));      // the measured argon half-wave carried to this temperature
  const gMeas = GA * (m.ar / m.air) ** 2 * m.d / DAIR * (273 + m.ta) / (273 + m.tr);   // the paper's own proportion
  return { m, f, gAr, cAir, cAr: cAir * ratio, pitch, hwAir, hwAr, hwArMeas, gMeas };
}

export default {
  id: "1904-kundt",
  title: { zh: "同一个音，在空气和氩里", en: "The same note in air and in argon" },
  view: { pos: [0.2, 2.4, 12], target: [-0.3, -0.3, 0], fov: 32, min: 4, max: 24, half: [6.1, 2.0] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <rect x="70" y="70" width="300" height="34" rx="17" stroke="#9db8e2" stroke-opacity="0.7" stroke-width="2"/>
    <rect x="70" y="140" width="300" height="34" rx="17" stroke="#c9a44c" stroke-opacity="0.8" stroke-width="2"/>
    <line x1="20" y1="87" x2="120" y2="87" stroke="#cfe2ee" stroke-width="5" stroke-opacity="0.6"/><line x1="20" y1="157" x2="120" y2="157" stroke="#cfe2ee" stroke-width="5" stroke-opacity="0.6"/>
    <g fill="#e2c25a">${[150, 194, 238, 282, 326, 360].map((x) => `<ellipse cx="${x}" cy="99" rx="9" ry="4"/>`).join("")}${[146, 186, 226, 266, 306, 346].map((x) => `<ellipse cx="${x}" cy="169" rx="9" ry="4"/>`).join("")}</g></svg>`,
  controls: [
    { type: "select", id: "meas", label: { zh: "哪一次测量", en: "Which measurement" }, value: "wide",
      options: () => Object.entries(MEAS).map(([v, o]) => ({ v, label: o.label })) },
    { type: "seg", id: "f", label: { zh: "把氩当成", en: "Take argon to be" }, value: "3",
      options: [{ v: "3", label: { zh: "单个原子（f = 3）", en: "single atoms (f = 3)" } }, { v: "5", label: { zh: "两个原子连成的分子（f = 5）", en: "two-atom molecules (f = 5)" } }] },
    { type: "slider", id: "T", label: { zh: "两根管子的温度", en: "Temperature of both tubes" }, min: -20, max: 60, step: 1, value: 18, fmt: (v) => v + " °C" },
  ],
  readouts: [
    { id: "pitch", label: { zh: "玻璃棒的音高（由空气的读数算）", en: "Pitch of the rod (from the air reading)" } },
    { id: "speed", label: { zh: "声速：空气 · 氩（模型）", en: "Speed of sound: air · argon (model)" } },
    { id: "hw", label: { zh: "半波长：空气 · 氩（模型）", en: "Half-wave: air · argon (model)" } },
    { id: "meas", label: { zh: "半波长：实测，空气 · 氩", en: "Half-wave measured: air · argon" } },
    { id: "gam", label: { zh: "氩的比热比：由实测算 · 模型", en: "Argon's ratio of specific heats: from the measurement · model" }, cls: "gold" },
  ],
  read(s) {
    const ph = physics(s), m = ph.m, tm = m.ta === m.tr ? `${m.ta} °C` : `${m.ta} · ${m.tr} °C`;
    return {
      pitch: (ph.pitch / 1000).toFixed(2) + " kHz",
      speed: `${ph.cAir.toFixed(0)} · ${ph.cAr.toFixed(0)} m/s`,
      hw: `${ph.hwAir.toFixed(2)} · ${ph.hwAr.toFixed(2)} mm`,
      meas: `${m.air.toFixed(2)} · ${m.ar.toFixed(2)} mm` + zh(`（${tm}）`, ` (${tm})`),
      gam: `${ph.gMeas.toFixed(3)}` + zh(`（原文 ${m.g}）`, ` (printed ${m.g})`) + ` · ${ph.gAr.toFixed(3)}`,
    };
  },
  foot: {
    zh: "实测：Rayleigh &amp; Ramsay, <i>Phil. Trans.</i> A 186 (1895) 第 229–231 页（细管、粗管）和第 239–240 页附记（3 月 19 日那一次，空气、氩各 11 个读数）。算法是原文的比例式：比热比 = 1.408 ×（氩的半波长 ÷ 空气的半波长）² × 氩的密度 ÷ 空气的密度，1.408 是空气的值，密度以氧 = 16 计，空气 14.476。他们得出「实际上就是 1.66」，单原子气体的理论值。模型：比热比 = 1 + 2/f。声速² = 比热比 × 压强 ÷ 密度，空气每升 1.29327 克（0 °C，760 毫米汞柱）。空气的读数定出音高，两根管子同温同压。画出来的：两次测量其实是先后在同一根管子里做的，这里并排。管子的粗细放大了。分子的振动放慢了很多。粉堆的位置按模型的半波长画，两根管子比例尺一样。氩管下面的金色短线是实测的氩的粉堆位置（换算到所设的温度）。",
    en: "Measured: Rayleigh &amp; Ramsay, <i>Phil. Trans.</i> A 186 (1895) pp. 229–231 (narrow and wide tube) and the Addendum pp. 239–240 (19 March, 11 readings each in air and argon). Their proportion: ratio = 1.408 × (argon half-wave ÷ air half-wave)² × argon density ÷ air density, 1.408 being air's, densities on the scale O = 16, air 14.476. Their conclusion: 'practically 1.66', the theoretical ratio for a monatomic gas. Model: ratio = 1 + 2/f; speed² = ratio × pressure ÷ density, air 1.29327 g per litre at 0 °C and 760 mm. The air reading fixes the pitch; both tubes at the same temperature and pressure. Drawn: air and argon were measured one after the other in the same tube, shown here side by side; the bore is exaggerated; the molecules' motion is slowed enormously; the dust heaps sit at the model half-waves, both tubes on one scale; the gold marks under the argon tube are where the measured argon heaps lay (carried to the set temperature).",
  },

  create(ctx) {
    const { scene } = ctx;
    const X0 = -3.7, X1 = 4.5, XT = -2.75, U = 0.0205, YA = 1.05, YB = -1.05;   // U: scene units per millimetre (both tubes)
    const brass = brassMat(), dark = darkMat();
    scene.add(mesh(new THREE.BoxGeometry(X1 - X0 + 2.6, 0.12, 1.4), dark, (X0 + X1) / 2 - 0.4, -2.05, 0));
    for (const x of [X0 + 0.2, X1 + 0.8]) scene.add(mesh(new THREE.BoxGeometry(0.1, 3.6, 0.1), brass, x, -0.25, -0.5));
    const dustMat = std({ color: COL.DUST, roughness: 0.6, emissive: new THREE.Color(COL.DUST), emissiveIntensity: 0.25 });
    const heapGeo = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const tickMat = new THREE.MeshBasicMaterial({ color: COL.AR });
    const R = (bore) => (bore <= 2 ? 0.14 : 0.32);
    const tubes = [YA, YB].map((y, i) => {
      const g = new THREE.Group(); g.position.y = y; scene.add(g);
      const glass = mesh(new THREE.CylinderGeometry(1, 1, X1 - X0, 40, 1, true), glassMat(0.12), (X0 + X1) / 2, 0, 0); glass.rotation.z = Math.PI / 2; g.add(glass);
      const rims = [1, -1].map((e) => { const r = mesh(new THREE.BoxGeometry(X1 - X0, 0.022, 0.022), rimMat(i ? COL.AR : COL.N2, 0.7), (X0 + X1) / 2, 0, 0); g.add(r); return { r, e }; });
      const cap = mesh(new THREE.CircleGeometry(1, 32), glassMat(0.25), X0, 0, 0); cap.rotation.y = Math.PI / 2; g.add(cap);
      const rubber = mesh(new THREE.CylinderGeometry(1, 1, 0.6, 24), std({ color: 0x3a2a24, roughness: 0.8 }), X1 + 0.3, 0, 0); rubber.rotation.z = Math.PI / 2; g.add(rubber);
      const clip = mesh(new THREE.BoxGeometry(0.1, 1, 1), brass, X1 + 0.12, 0, 0); g.add(clip);
      const rod = mesh(new THREE.CylinderGeometry(1, 1, XT - (X0 - 1.9), 16), glassMat(0.45), (XT + X0 - 1.9) / 2, 0, 0); rod.rotation.z = Math.PI / 2; g.add(rod);
      const rag = mesh(new THREE.BoxGeometry(0.28, 1, 1), std({ color: 0xd9d2c2, roughness: 1 }), X0 - 1.2, 0, 0); g.add(rag);
      const heaps = instanced(heapGeo, dustMat, 40); g.add(heaps.obj);
      const ticks = i ? instanced(new THREE.BoxGeometry(0.03, 0.22, 0.03), tickMat, 40) : null; if (ticks) g.add(ticks.obj);
      return { g, glass, rims, cap, rubber, clip, rod, rag, heaps, ticks, hwU: null };
    });
    // molecules: air = blue two-atom capsules (they spin); argon = gold balls (f = 3) or gold capsules that spin (f = 5)
    const NM = [14, 26, 40];
    const cap2 = new THREE.CapsuleGeometry(0.035, 0.08, 3, 8), ball = new THREE.SphereGeometry(0.06, 14, 10);
    const mol = (c, geo) => std({ color: c, roughness: 0.35, emissive: new THREE.Color(c), emissiveIntensity: 0.35 });
    const airM = instanced(cap2, mol(COL.N2), 40), arBall = instanced(ball, mol(COL.AR), 40), arCap = instanced(cap2, mol(COL.AR), 40);
    tubes[0].g.add(airM.obj); tubes[1].g.add(arBall.obj); tubes[1].g.add(arCap.obj);
    const rnd = rng(1904), M = [];
    for (let i = 0; i < 40; i++) M.push({ u: rnd(), r: Math.sqrt(rnd()), a: rnd() * 6.283, sp: 0.6 + rnd(), rx: rnd() * 6, ry: rnd() * 6, ph: rnd() * 6.283 });
    // dust: most of it gathered at the nodes, some still hopping where the air moves most
    const NDUST = [70, 140, 240];
    const dust = tubes.map((tb) => { const d = instanced(new THREE.SphereGeometry(0.016, 6, 4), dustMat, 240); tb.g.add(d.obj); return d; });
    const D = []; for (let i = 0; i < 240; i++) { const near = rnd() < 0.7; D.push({ k: Math.floor(rnd() * 40), off: near ? (rnd() - 0.5) * 0.18 : rnd() - 0.5, z: (rnd() - 0.5) * 1.2, ph: rnd() * 6.283 }); }
    let tier = ctx.tier;
    const W = 7.0;                                                  // drawn angular speed of the standing wave (the real one is ~ 30 000 rad/s)
    function layout(tb, i, bore, hwMm, dt, t, f) {
      const r = R(bore), want = hwMm * U;
      tb.hwU = tb.hwU == null ? want : tb.hwU + (want - tb.hwU) * Math.min(1, dt * 4);
      const hw = tb.hwU;
      tb.glass.scale.set(r, 1, r); tb.cap.scale.setScalar(r); tb.rubber.scale.set(r * 1.18, 1, r * 1.18); tb.clip.scale.set(1, 2.6 * r, 2.6 * r);
      tb.rims.forEach(({ r: rm, e }) => rm.position.set((X0 + X1) / 2, e * r, 0));
      const rr = r * 0.28; tb.rod.scale.set(rr, 1, rr); tb.rod.position.x = (XT + X0 - 1.9) / 2 + 0.006 * Math.sin(40 * t);
      tb.rag.scale.set(1, rr * 3.2, rr * 3.2); tb.rag.position.x = X0 - 1.25 + 0.42 * Math.sin(2.2 * t);
      // heaps at the displacement nodes, counted back from the closed end, every half-wave
      const hs = [Math.min(0.34 * hw, 0.16), 0.32 * r, 0.55 * r];
      let n = 0; for (let k = 0; k < 40; k++) { const x = X1 - k * hw; if (x < XT + 0.08) break; tb.heaps.put(n++, x, -r * 0.92, 0, 0, 0, 0, hs); }
      tb.heaps.flush(n);
      const nd = NDUST[tier]; let m = 0;
      for (let j = 0; j < nd; j++) {
        const q = D[j]; if (q.k >= n) continue;
        const x = X1 - (q.k + q.off) * hw; if (x < XT + 0.05 || x > X1) continue;
        const env = Math.abs(Math.sin(Math.PI * (X1 - x) / hw));      // zero at the nodes
        const hop = 0.55 * r * env * Math.abs(Math.sin(W * t + q.ph));
        dust[i].put(m++, x, -r * 0.88 + hop, q.z * r * 0.7);
      }
      dust[i].flush(m);
      return { hw, r, n };
    }
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const ph = physics(s), bore = ph.m.bore;
        const A = layout(tubes[0], 0, bore, ph.hwAir, dt, t), B = layout(tubes[1], 1, bore, ph.hwAr, dt, t);
        // gold ticks under the argon tube: where the measured argon heaps lay (carried to this temperature)
        let nt = 0; for (let k = 0; k < 40; k++) { const x = X1 - k * ph.hwArMeas * U; if (x < XT + 0.08) break; tubes[1].ticks.put(nt++, x, -B.r - 0.2, 0); }
        tubes[1].ticks.flush(nt);
        // molecules: displacement of a standing wave with a node at the closed end; spin only where there is spin to have
        const nm = NM[tier]; let ia = 0, ib = 0, ic = 0;
        for (let j = 0; j < nm; j++) {
          const q = M[j];
          for (const [tb, geo] of [[A, 0], [B, 1]]) {
            const x0 = XT + 0.15 + q.u * (X1 - XT - 0.3), xi = 0.07 * Math.sin(Math.PI * (X1 - x0) / tb.hw) * Math.cos(W * t);
            const y = 0.62 * tb.r * q.r * Math.sin(q.a), z = 0.62 * tb.r * q.r * Math.cos(q.a);
            if (geo === 0) airM.put(ia++, x0 + xi, y, z, q.rx + q.sp * 3 * t, q.ry, 0);
            else if (ph.f === 3) arBall.put(ib++, x0 + xi, y, z);
            else arCap.put(ic++, x0 + xi, y, z, q.rx + q.sp * 3 * t, q.ry, 0);
          }
        }
        airM.flush(ia); arBall.flush(ib); arCap.flush(ic);
      },
    };
  },
};
