// 1910 lab, device "box": Clausius' box of flying molecules with a piston and a pressure gauge (the film's C02 and C03), and van der
// Waals' two corrections to it (the derivation clips C05-C11): the molecules' own volume b and their attraction a, each switched on or off.
// The reader picks the gas, the temperature and the volume of one mole; the gauge shows the ideal-gas pressure and the equation's.
// Below the critical temperature, where the equal-area line cuts the isotherm, part of the gas settles as a liquid (C03).
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).  Molecules, box length, gauge: drawn (see foot).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, GCOL, GAS, GNAME, R, ATM, K0, zh, clamp, mesh, std, glassMat, rimMat, brassMat, darkMat, rng, glow, panel, FONT, balls, stateOf, fx, atm } from "./kit.js";

const LC = P.lab_choices, VMIN = LC.box_V_L_per_mol[0], VMAX = LC.box_V_L_per_mol[1];
const Vof = (s) => VMIN * Math.pow(VMAX / VMIN, s / 100);                       // litres per mole, a logarithmic slider
const LIST = ["CO2", "N2", "O2", "Ar", "H2", "He", "H2O"].map((g) => ({ v: g, label: GNAME[g] }));
const pct = (x) => (100 * x).toFixed(x < 0.1 ? 1 : 0) + " %";

function physics(s) {
  const T = s.T, V = Vof(s.lv) / 1000;
  return { T, V, st: stateOf(s.gas, T, V, s.a, s.b), G: GAS[s.gas] };
}

export default {
  id: "1910-box",
  title: { zh: "一箱飞着的分子：理想气体和范德瓦耳斯的两处修正", en: "A box of flying molecules: the ideal gas and van der Waals' two corrections" },
  view: { pos: [0.3, 1.6, 12], target: [-0.1, 0.7, 0], fov: 32, min: 5, max: 22, half: [4.25, 2.55] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke="#cfe2ee" stroke-opacity="0.6" stroke-width="2">
    <rect x="40" y="90" width="230" height="110"/><rect x="262" y="90" width="12" height="110" fill="#cfa64e" stroke="none"/>
    <line x1="274" y1="145" x2="360" y2="145" stroke="#cfa64e" stroke-opacity="1" stroke-width="5"/>
    <circle cx="320" cy="55" r="34" stroke="#ede6d6"/><line x1="320" y1="55" x2="342" y2="33" stroke="#c9a44c" stroke-opacity="1" stroke-width="3"/>
    <g fill="#a8a69c" stroke="none"><circle cx="70" cy="120" r="5"/><circle cx="110" cy="160" r="5"/><circle cx="150" cy="110" r="5"/><circle cx="190" cy="140" r="5"/>
    <circle cx="230" cy="115" r="5"/><circle cx="95" cy="185" r="5"/><circle cx="210" cy="180" r="5"/><circle cx="250" cy="160" r="5"/><circle cx="130" cy="135" r="5"/></g></svg>`,
  controls: [
    { type: "select", id: "gas", label: { zh: "气体", en: "Gas" }, value: "CO2", options: () => LIST },
    { type: "slider", id: "T", label: { zh: "温度", en: "Temperature" }, min: LC.box_T_K[0], max: LC.box_T_K[1], step: 1, value: 300,
      fmt: (v) => `${v} K (${fx(v - K0, 0)} °C)` },
    { type: "slider", id: "lv", label: { zh: "一摩尔气体的体积（往右是压缩）", en: "Volume of one mole (drag right to squeeze)" }, min: 0, max: 100, step: 0.5, value: 100 - 35.5,
      fmt: (v) => { const V = Vof(100 - v); return (V < 1 ? V.toFixed(3) : V.toFixed(2)) + " L"; } },
    { type: "toggle", id: "b", value: true, label: { zh: "分子只是点（点一下，给它大小 b）", en: "Molecules are points (tap to give them a size, b)" },
      labelOn: { zh: "分子有大小：b（点一下，变成点）", en: "Molecules have a size: b (tap to make them points)" } },
    { type: "toggle", id: "a", value: true, label: { zh: "分子不互相吸引（点一下，加上 a）", en: "No attraction (tap to switch a on)" },
      labelOn: { zh: "分子互相吸引：a（点一下，关掉）", en: "Molecules attract: a (tap to switch it off)" } },
  ],
  readouts: [
    { id: "pid", label: { zh: "理想气体 RT/V", en: "Ideal gas, RT/V" } },
    { id: "pv", label: { zh: "范德瓦耳斯方程（打开的修正）", en: "Van der Waals (the corrections switched on)" }, cls: "gold" },
    { id: "parts", label: { zh: "b 加上 · a 减去", en: "b adds · a takes away" } },
    { id: "state", label: { zh: "箱子里", en: "In the box" } },
    { id: "d", label: { zh: "由 b 算的分子直径（b 是分子体积的四倍）", en: "Molecule diameter from b (b = 4 × their volume)" } },
    { id: "zc", label: { zh: "临界点的 pV/RT：实测 · 方程", en: "pV/RT at the critical point: measured · equation" } },
  ],
  read(s0) {
    const s = { ...s0, lv: 100 - s0.lv }, ph = physics(s), st = ph.st, G = ph.G;
    const aT = s.a ? G.a / (ph.V * ph.V) : 0, bT = s.b ? st.pb - st.pid : 0;
    let state;
    if (st.phase === "split") state = zh(`分成液体和气体，压强停在 ${atm(st.pstar, 2)}（等面积）。液体占 ${pct(st.xl)}（按质量），占体积 ${pct(st.xl * st.Vl / ph.V)}`,
      `splits into liquid and vapour at ${atm(st.pstar, 2)} (equal areas); liquid ${pct(st.xl)} by mass, ${pct(st.xl * st.Vl / ph.V)} of the volume`);
    else if (st.phase === "liquid") state = zh("全是液体", "all liquid");
    else if (st.phase === "collapse") state = zh("没有 b：这里越压压强越低，什么也挡不住", "without b: here the pressure falls as you squeeze, nothing stops it");
    else if (s.a && s.b && ph.T >= G.Tc_K) state = zh(`气体。高于临界温度 ${G.Tc_K} K，怎么压也没有液面`, `gas; above its critical temperature ${G.Tc_K} K, no surface however hard you squeeze`);
    else state = zh("气体", "gas");
    return {
      pid: atm(st.pid, 2),
      pv: st.phase === "split" ? `${atm(st.pstar, 2)} · ${zh("曲线上", "curve")} ${atm(st.pv, 2)}` : atm(st.pv, 2),
      parts: `${s.b ? "+" + fx(bT / ATM, 2) : "0"} · ${s.a ? "−" + fx(aT / ATM, 2) : "0"} atm`,
      state,
      d: s.b ? `${fx(G.d_nm, 3)} nm` : zh("b 关掉了：分子是点", "b is off: points"),
      zc: `${fx(G.Zc, 3)} · 0.375`,
    };
  },
  foot: {
    zh: "方程：(p + a/V²)(V − b) = RT，一摩尔。每种气体的 a 和 b 由今天的临界温度和临界压强定（NIST Chemistry WebBook）：b = RT<sub>c</sub>/8p<sub>c</sub>，a = 27R²T<sub>c</sub>²/64p<sub>c</sub>，所以方程的临界点就是今天的值，其余的数都是方程自己的。临界温度以下，液体和气体共存在等面积的那条水平线上（麦克斯韦 1875）。液体所占的份额按物质的量（也就是按质量），液层的高度按体积。分子直径：b 是一摩尔分子体积的四倍（范德瓦耳斯 1910 年诺贝尔演讲第 255 页）。临界点的 pV/RT：方程给 3/8，实测由 NIST 的数算，等于 p<sub>c</sub>/(ρ<sub>c</sub>RT<sub>c</sub>)。演讲第 258 页引 Young 的实测 1/3.77 = 0.265。画出来的：小球比真的分子大得多、少得多，速度按 √(T/M) 画。箱子的长短按体积的对数画。压力表是示意，刻度是对数。",
    en: "Equation: (p + a/V²)(V − b) = RT for one mole. Each gas's a and b come from today's critical temperature and pressure (NIST Chemistry WebBook): b = RT<sub>c</sub>/8p<sub>c</sub>, a = 27R²T<sub>c</sub>²/64p<sub>c</sub>, so the equation's critical point is today's by construction; every other number is the equation's own. Below the critical temperature, liquid and vapour coexist on the equal-area line (Maxwell 1875); the liquid's share is by amount of substance (that is, by mass), the height of the liquid layer by volume. Molecule diameter: b is four times the volume of a mole of molecules (van der Waals, Nobel lecture 1910, p. 255). pV/RT at the critical point: the equation gives 3/8; measured, from NIST's p<sub>c</sub>, ρ<sub>c</sub>, T<sub>c</sub>; the lecture (p. 258) quotes Young's measured 1/3.77 = 0.265. Drawn: the balls are far bigger and far fewer than molecules, their speed goes as √(T/M); the box's length follows the logarithm of the volume; the gauge is a sketch with a logarithmic scale.",
  },

  create(ctx) {
    const { scene } = ctx;
    const X0 = -3.6, YB = -1.0, YT = 1.4, H = YT - YB, D = 1.6, XR = 3.4;
    const Lof = (V) => 1.4 + 4.6 * clamp(Math.log(V / (VMIN / 1000)) / Math.log(VMAX / VMIN), 0, 1);
    const brass = brassMat();
    // the box: glass, scaled along x; its edges; the floor
    const box = mesh(new THREE.BoxGeometry(1, H, D), glassMat(0.1), 0, (YB + YT) / 2, 0); scene.add(box);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, H, D)), rimMat(COL.GLASS, 0.5)); edges.position.y = (YB + YT) / 2; scene.add(edges);
    scene.add(mesh(new THREE.BoxGeometry(7.6, 0.12, 2.2), darkMat(), -0.1, YB - 0.08, 0));
    // the piston (the right wall), its rod, a block it slides against
    // the liquid layer (its height is the liquid's share of the volume)
    const liq = mesh(new THREE.BoxGeometry(1, 1, D - 0.04), new THREE.MeshStandardMaterial({ color: COL.LIQ, transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false }), 0, 0, 0); scene.add(liq);
    const piston = mesh(new THREE.BoxGeometry(0.14, H - 0.04, D - 0.04), brass, 0, (YB + YT) / 2, 0); scene.add(piston);
    const rod = mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 16), brass, 0, (YB + YT) / 2, 0); rod.rotation.z = Math.PI / 2; scene.add(rod);
    scene.add(mesh(new THREE.BoxGeometry(0.3, 1.0, 1.0), darkMat(), XR + 0.15, (YB + YT) / 2, 0));
    // the gauge above the fixed left end, on a pipe into the box: a dial face (log scale 0.1 to 1000 atm), two needles (ideal: dim, the equation: gold)
    const GC = new THREE.Vector3(X0 + 0.9, 2.75, 0.05), GR = 0.85;
    const face = panel(2 * GR + 0.5, 2 * GR + 0.5, 512); face.position.copy(GC); scene.add(face);
    const ang = (p) => { const u = clamp((Math.log10(Math.max(p, 1e-3) / ATM) + 1) / 4, 0, 1); return Math.PI * 1.25 - u * Math.PI * 1.5; };
    face.draw((g, w, h) => {
      const cx = w / 2, cy = h / 2, r = w * GR / (2 * GR + 0.5);
      g.clearRect(0, 0, w, h); g.fillStyle = "#1b1c21"; g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.fill();
      g.strokeStyle = "#ede6d6"; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.stroke();
      g.fillStyle = "#ede6d6"; g.font = FONT(30); g.textAlign = "center"; g.textBaseline = "middle";
      [0.1, 1, 10, 100, 1000].forEach((p) => { const a = ang(p * ATM); g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 0.78 * r * Math.cos(a), cy - 0.78 * r * Math.sin(a)); g.lineTo(cx + 0.95 * r * Math.cos(a), cy - 0.95 * r * Math.sin(a)); g.stroke();
        g.fillText(String(p), cx + 0.6 * r * Math.cos(a), cy - 0.6 * r * Math.sin(a)); });
      for (let k = -1; k < 3; k++) for (let m = 2; m < 10; m++) { const a = ang(m * Math.pow(10, k) * ATM); g.lineWidth = 2; g.beginPath(); g.moveTo(cx + 0.86 * r * Math.cos(a), cy - 0.86 * r * Math.sin(a)); g.lineTo(cx + 0.95 * r * Math.cos(a), cy - 0.95 * r * Math.sin(a)); g.stroke(); }
      g.font = FONT(30); g.fillText("atm", cx, cy + 0.42 * r);
    });
    const needle = (col, len, wd, z) => { const n = new THREE.Group(); n.position.set(GC.x, GC.y, GC.z + z); const m = mesh(new THREE.BoxGeometry(len, wd, 0.02), new THREE.MeshBasicMaterial({ color: col }), len / 2, 0, 0); n.add(m); scene.add(n); return n; };
    const nId = needle(0x8a8578, GR * 0.82, 0.035, 0.02), nV = needle(COL.GOLD2, GR * 0.9, 0.05, 0.04);
    scene.add(mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: COL.GOLD2 }), GC.x, GC.y, GC.z + 0.06));
    scene.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, GC.y - GR - YT, 10), brass, GC.x, (YT + GC.y - GR) / 2, 0));
    // molecules: one pool per colour is enough (one gas at a time); flashes where they strike the piston
    const CAP = 160, N = [50, 90, 150];
    const pool = balls(CAP, GCOL.CO2, 1); scene.add(pool.obj);
    const fl = [...Array(10)].map(() => { const s = glow(COL.GOLD2, 0.35, 0); scene.add(s); return { s, t: 9 }; }); let fi = 0;
    const R0 = rng(1873);
    const mol = [...Array(CAP)].map(() => { const th = 2 * Math.PI * R0(), c = 2 * R0() - 1, sn = Math.sqrt(1 - c * c);
      return { x: X0 + 0.3 + 2.5 * R0(), y: YB + 0.1 + (H - 0.2) * R0(), z: -D / 2 + 0.1 + (D - 0.2) * R0(), vx: sn * Math.cos(th), vy: c, vz: sn * Math.sin(th), w: 0, ph: 6.3 * R0() }; });
    let tier = ctx.tier, L = Lof(Vof(100 - ctx.state.lv) / 1000), gasNow = "", aI = ang(1), aV = ang(1);
    return {
      setTier(t) { tier = t; },
      update(dt, t, s0) {
        const s = { ...s0, lv: 100 - s0.lv }, ph = physics(s), st = ph.st, G = ph.G;
        if (s.gas !== gasNow) { pool.color(GCOL[s.gas]); gasNow = s.gas; }
        L += (Lof(ph.V) - L) * Math.min(1, dt * 4);
        const XP = X0 + L;
        box.scale.x = L; box.position.x = X0 + L / 2; edges.scale.x = L; edges.position.x = X0 + L / 2;
        piston.position.x = XP + 0.07; rod.scale.y = Math.max(0.01, XR - XP - 0.14); rod.position.x = (XP + 0.14 + XR) / 2;
        // the gauge: needles ease toward the ideal and the equation's pressure (the equal-area pressure where the gas splits)
        aI += (ang(st.pid) - aI) * Math.min(1, dt * 5); aV += (ang(st.p) - aV) * Math.min(1, dt * 5);
        nId.rotation.z = aI; nV.rotation.z = aV;
        // molecules
        const n = Math.min(CAP, N[tier]), r = s.b ? clamp(0.065 * G.d_nm / 0.3, 0.04, 0.09) : 0.022;
        const sp = clamp(1.5 * Math.sqrt((ph.T / G.M_g_per_mol) / (300 / 44)), 0.25, 5);      // drawn speed ~ sqrt(T / M)
        const nl = Math.round(st.xl * n), hl = st.phase === "liquid" ? Math.max(0.25, H * st.Vl / ph.V) : st.phase === "split" ? Math.max(0.12, H * st.xl * st.Vl / ph.V) : 0;
        const sC = Math.cbrt(Math.max(1e-4, L * D * Math.min(hl, H)) / Math.max(1, nl)), nx = Math.max(1, Math.floor(L / sC)), nz = Math.max(1, Math.floor(D / sC));
        const yg = YB + Math.min(hl, H - 0.2);
        liq.visible = hl > 0; liq.scale.set(Math.max(0.01, L - 0.02), Math.max(0.001, Math.min(hl, H)), 1); liq.position.set(X0 + L / 2, YB + Math.min(hl, H) / 2, 0);
        for (let i = 0; i < n; i++) {
          const m = mol[i];
          m.x += m.vx * sp * dt; m.y += m.vy * sp * dt; m.z += m.vz * sp * dt;
          if (m.x < X0 + r) { m.x = X0 + r; m.vx = Math.abs(m.vx); }
          if (m.x > XP - r) { m.x = XP - r; m.vx = -Math.abs(m.vx); if (m.w < 0.5 && dt > 0) { const f = fl[fi++ % fl.length]; f.t = 0; f.s.position.set(XP - 0.02, yg + (m.y - YB) * (YT - yg) / H, m.z); } }
          if (m.y < YB + r) { m.y = YB + r; m.vy = Math.abs(m.vy); } if (m.y > YT - r) { m.y = YT - r; m.vy = -Math.abs(m.vy); }
          if (m.z < -D / 2 + r) { m.z = -D / 2 + r; m.vz = Math.abs(m.vz); } if (m.z > D / 2 - r) { m.z = D / 2 - r; m.vz = -Math.abs(m.vz); }
          m.w += ((i < nl ? 1 : 0) - m.w) * Math.min(1, dt * 2.5);
          // in the gas: flying above the liquid; in the liquid: a packed site, jiggling
          const gy = yg + (m.y - YB) * (YT - yg) / H;
          let x = m.x, y = gy, z = m.z;
          if (m.w > 0.002) {
            const ix = i % nx, iz = Math.floor(i / nx) % nz, iy = Math.floor(i / (nx * nz));
            const lx = X0 + (ix + 0.5) * L / nx + 0.02 * Math.sin(9 * t + m.ph), lz = -D / 2 + (iz + 0.5) * D / nz + 0.02 * Math.cos(8 * t + m.ph), ly = YB + r + (iy + 0.5) * Math.min(sC, hl) + 0.015 * Math.sin(7 * t + 2 * m.ph);
            x += (lx - x) * m.w; y += (ly - y) * m.w; z += (lz - z) * m.w;
          }
          pool.put(i, x, Math.min(y, YT - r), z, r);
        }
        pool.flush(n);
        for (const f of fl) { f.t += dt; f.s.material.opacity = Math.max(0, 0.8 * (1 - f.t / 0.25)); }
      },
    };
  },
};
