// 1903 lab, device "chamber": Marie Curie's ionisation chamber, the quadrant electrometer and Pierre Curie's piezoelectric quartz
// (film seg 4 S30-S38), with the samples of her 1898-1903 tables and the two fractions the chemical separation gave (seg 4 beat 4, which
// reads its fractions on the same chamber).  The reader picks a sample and how fast weights go into the quartz's pan; the needle stays
// still when the quartz gives back the charge the rays bring.  Numbers: ../physics.js (from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, sci, fix, mats, mesh, box, cyl, glow, points, segments, polyline, rng } from "./kit.js";

const CH = P.chamber, C = P.constants, G = CH.groups, U = CH.unit_A;
const I_U = G.compounds.metallic_uranium.i * U;                                     // 2.3e-11 A
// charge the quartz gives per gram in the pan: d11 x (length / thickness) x g   (C per gram; ASSUMED strip, see physics.json)
const K = CH.quartz.d11_pC_per_N * 1e-12 * (CH.quartz.length_cm * 10 / CH.quartz.thickness_mm) * C.g_m_s2 / 1000;
const SAMPLES = {
  compounds: [
    { v: "metallic_uranium", label: { zh: "金属铀（含一点碳）", en: "Metallic uranium (a little carbon)" }, col: 0x8f8a7a },
    { v: "uranium_oxide_U2O5", label: { zh: "黑色氧化铀 U₂O₅", en: "Black uranium oxide, U₂O₅" }, col: 0x2e2b28 },
    { v: "uranium_oxide_0_5mm", label: { zh: "氧化铀，铺 0.5 毫米", en: "Uranium oxide, layer 0.5 mm" }, col: 0x3a3631 },
    { v: "uranium_oxide_3mm", label: { zh: "氧化铀，铺 3 毫米", en: "Uranium oxide, layer 3 mm" }, col: 0x3a3631 },
    { v: "potassium_uranyl_sulphate", label: { zh: "硫酸铀酰钾（贝克勒尔的盐）", en: "Potassium uranyl sulphate (Becquerel's salt)" }, col: 0xd8e27a },
    { v: "thorium_oxide_0_25mm", label: { zh: "氧化钍，铺 0.25 毫米", en: "Thorium oxide, layer 0.25 mm" }, col: 0xe8e4da },
    { v: "thorium_oxide_6mm", label: { zh: "氧化钍，铺 6 毫米", en: "Thorium oxide, layer 6 mm" }, col: 0xe8e4da },
  ],
  minerals: [
    { v: "pitchblende_johanngeorgenstadt", label: { zh: "沥青铀矿（约翰乔治城）", en: "Pitchblende (Johanngeorgenstadt)" }, col: 0x25221f },
    { v: "pitchblende_joachimsthal", label: { zh: "沥青铀矿（约阿希姆斯塔尔）", en: "Pitchblende (Joachimsthal)" }, col: 0x25221f },
    { v: "pitchblende_pzibran", label: { zh: "沥青铀矿（普日布拉姆）", en: "Pitchblende (Pzibran)" }, col: 0x25221f },
    { v: "pitchblende_cornwall", label: { zh: "沥青铀矿（康沃尔）", en: "Pitchblende (Cornwall)" }, col: 0x25221f },
    { v: "chalcolite", label: { zh: "铜铀云母", en: "Chalcolite (torbernite)" }, col: 0x4f9a55 },
    { v: "autunite", label: { zh: "钙铀云母", en: "Autunite" }, col: 0xd2d65a },
    { v: "carnotite", label: { zh: "钒钾铀矿", en: "Carnotite" }, col: 0xd9c24a },
  ],
  separated: [
    { v: "polonium_1898", label: { zh: "钋（1898 年 7 月，铀的 400 倍）", en: "Polonium fraction (July 1898, 400 × uranium)" }, col: 0xc9c2b0 },
    { v: "radium_chloride_1898", label: { zh: "含镭的氯化物（1898 年 12 月，900 倍）", en: "Radium chlorides (Dec 1898, 900 × uranium)" }, col: 0xf2efe6 },
  ],
};
function current(s) {
  const g = G[s.group] || G.compounds, e = g[s.sample] || Object.values(g)[0];
  return e.i != null ? e.i * U : e.x_uranium * I_U;
}
const MAXRATE = 200;                                  // g/s a hand could keep up with: DRAWN limit for the readout's wording only
function physics(s) {
  const i = current(s), q = K * Math.max(0, s.rate), net = i - q, need = i / K;
  return { i, q, net, need, rel: net / i, still: Math.abs(net) <= 0.03 * i };
}

export default {
  id: "1903-chamber",
  title: { zh: "居里夫人的电离室：用砝码和秒表读电流", en: "Marie Curie's chamber: reading a current with weights and a stopwatch" },
  view: { pos: [2, 16, 60], target: [2, 8, 0], fov: 30, min: 18, max: 130, half: [25, 10.5] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke="#cfa64e" stroke-width="2">
    <rect x="40" y="110" width="80" height="80" stroke="#9a7634"/><line x1="52" y1="170" x2="108" y2="170" stroke="#b8b8c0" stroke-width="4"/>
    <line x1="52" y1="132" x2="108" y2="132" stroke="#b8b8c0" stroke-width="4"/><line x1="56" y1="166" x2="104" y2="166" stroke="#c9a44c" stroke-width="3"/>
    <rect x="160" y="120" width="70" height="50" fill="#b8b8c0" stroke="none" opacity="0.8"/><rect x="160" y="96" width="70" height="10" fill="#ede6d6" stroke="none"/>
    <circle cx="200" cy="101" r="5" fill="#c9a44c" stroke="none"/>
    <line x1="290" y1="60" x2="270" y2="200"/><line x1="320" y1="60" x2="340" y2="200"/><rect x="280" y="52" width="50" height="10" fill="#9c5c32" stroke="none"/>
    <rect x="302" y="64" width="6" height="60" fill="#e4e0d8" stroke="none"/><line x1="290" y1="150" x2="320" y2="150"/></svg>`,
  controls: [
    { type: "seg", id: "group", label: { zh: "测什么", en: "What to measure" }, value: "compounds",
      options: [{ v: "compounds", label: { zh: "铀和钍的化合物", en: "Uranium, thorium compounds" } }, { v: "minerals", label: { zh: "矿物", en: "Minerals" } },
        { v: "separated", label: { zh: "分离出来的", en: "Separated fractions" } }] },
    { type: "select", id: "sample", label: { zh: "铺在下板上的粉末", en: "Powder on the lower plate" }, value: "metallic_uranium", options: (s) => SAMPLES[s.group] || SAMPLES.compounds },
    { type: "slider", id: "rate", label: { zh: "每秒往盘里加多少砝码", en: "Weights added to the pan per second" }, min: 0, max: 40, step: 0.1, value: 10,
      fmt: (v) => v.toFixed(1) + (LANG === "zh" ? " 克/秒" : " g/s") },
  ],
  readouts: [
    { id: "i", label: { zh: "饱和电流（居里夫人的表）", en: "Saturation current (her table)" }, cls: "gold" },
    { id: "x", label: { zh: "是金属铀的几倍", en: "Times metallic uranium" } },
    { id: "ions", label: { zh: "每秒造出的离子对", en: "Ion pairs made per second" } },
    { id: "q", label: { zh: "石英按这个速度送回", en: "Quartz gives back at this rate" } },
    { id: "needle", label: { zh: "静电计的光点", en: "Electrometer light spot" } },
    { id: "bal", label: { zh: "要让光点不动", en: "To hold the spot still" } },
  ],
  read(s) {
    const ph = physics(s), g = G[s.group] || G.compounds, e = g[s.sample] || {};
    const pct = Math.abs(100 * ph.rel);
    return {
      i: sci(ph.i, 1) + " A" + (e.low ? zh(`（${e.low} 到 ${e.high} 之间）`, ` (${e.low} to ${e.high})`) : ""),
      x: fix(ph.i / I_U, ph.i / I_U >= 100 ? 0 : 2),
      ions: sci(ph.i / C.e_C, 2),
      q: sci(ph.q, 2) + " A",
      needle: ph.still ? zh("不动", "still") : ph.net > 0 ? zh(`在走，射线多 ${pct > 999 ? ">999" : pct.toFixed(0)} %`, `drifts: the rays lead by ${pct > 999 ? ">999" : pct.toFixed(0)} %`)
        : zh(`倒着走，石英多 ${pct.toFixed(0)} %`, `drifts back: the quartz leads by ${pct.toFixed(0)} %`),
      bal: ph.need <= MAXRATE ? zh(`每秒 ${ph.need.toFixed(1)} 克（100 克用 ${(100 / ph.need).toFixed(1)} 秒）`, `${ph.need.toFixed(1)} g per second (100 g in ${(100 / ph.need).toFixed(1)} s)`)
        : zh(`每秒 ${(ph.need / 1000).toFixed(1)} 千克，砝码加不过来`, `${(ph.need / 1000).toFixed(1)} kg per second: more than a hand can add`),
    };
  },
  foot: {
    zh: "实测：居里夫人博士论文（1903）第一章，两块圆板直径 8 厘米、相距 3 厘米，电池约 100 伏，电流表里的数（单位 10<sup>−11</sup> 安培）：金属铀 2.3，各种化合物和矿物见菜单。6 毫米厚的氧化钍印的是平均 5.5，实际在 3.7 和 7.3 之间跳。钋「约为铀的 400 倍」（C. R. 127, 1898，第 177 页），含镭的氯化物「900 倍」（同卷第 1216 页）。论文说这样强的东西在 100 到 500 伏之间电流还在随电压涨，数只是粗略的，所以这两行是 2.3 乘倍数。石英的做法见论文第 9 页：砝码拉石英片，放出已知的电荷，抵消射线带来的电荷，读出的是绝对的安培数。算的：离子对 = 电流 ÷ 电子电荷。石英每克砝码放出 d<sub>11</sub> × 长 ÷ 厚 × g 库仑。假设：石英片长 10 厘米、厚 1 毫米，d<sub>11</sub> = 2.3 pC/N（今天的手册值）。她用的石英没有量过。示意：离子、径迹和砝码的大小，光点走的快慢。",
    en: "Measured: Marie Curie's thesis (1903), ch. I: two round plates 8 cm across, 3 cm apart, a battery of about 100 V, and the currents of her tables (unit 10<sup>−11</sup> A): metallic uranium 2.3, the compounds and minerals in the menu; thorium oxide 6 mm thick is printed as a mean 5.5, its readings jumped between 3.7 and 7.3. Polonium 'about 400 times' uranium (C. R. 127, 1898, p.177), radium chlorides '900 times' (same volume p.1216); the thesis says that for such strong bodies the current still grows between 100 and 500 V and the numbers are only rough, so these two rows are 2.3 times the factor. The quartz method, thesis p.9: weights stretch the quartz, which gives off a known charge against the charge the rays bring; the reading is in absolute amperes. Computed: ion pairs = current ÷ electron charge; the quartz gives d<sub>11</sub> × length ÷ thickness × g coulombs per gram. Assumed: a strip 10 cm long and 1 mm thick, d<sub>11</sub> = 2.3 pC/N (a modern handbook value); hers was not measured here. Drawn: ions, tracks, the size of the weights, how fast the spot moves.",
  },

  create(ctx) {
    const { scene } = ctx, M = mats(), R = rng(1898);
    scene.add(box(64, 1.4, 26, M.dark, 1, -0.7, -3));
    // ---- the chamber (x = -16): brass cylinder, back half only, two nickel plates 8 cm across and 3 cm apart; powder on the lower ----
    const CX = -14, Y_LO = 1.6, Y_UP = 4.6, RP = 4.0;
    scene.add(cyl(6.6, 6.6, 0.4, M.brass, CX, 0.2, 0));
    const wall = mesh(new THREE.CylinderGeometry(6.6, 6.6, 7.2, 40, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0x9a7634, metalness: 0.75, roughness: 0.42, side: THREE.DoubleSide }), CX, 3.8, 0);
    scene.add(wall);
    scene.add(cyl(0.6, 0.6, 1.2, M.ebonite, CX, 0.8, 0)); scene.add(cyl(RP, RP, 0.4, M.nickel, CX, Y_LO, 0)); scene.add(cyl(RP, RP, 0.4, M.nickel, CX, Y_UP, 0));
    scene.add(cyl(0.25, 0.25, 4.2, M.brass, CX, Y_UP + 2.2, 0)); scene.add(cyl(0.9, 0.9, 1.0, M.ebonite, CX, 7.4, 0));
    const powderMat = new THREE.MeshStandardMaterial({ color: COL.GOLD, roughness: 0.7, emissive: new THREE.Color(0x000000) });
    scene.add(cyl(RP - 0.25, RP - 0.25, 0.14, powderMat, CX, Y_LO + 0.27, 0, 40));
    // ---- battery (behind the chamber) ----
    const BX = -14, BZ = -10;
    scene.add(box(9, 5, 6, M.wood, BX, 2.5, BZ));
    for (let k = 0; k < 4; k++) { scene.add(cyl(0.7, 0.7, 1.2, M.ebonite, BX - 3 + 2 * k, 5.6, BZ, 12)); scene.add(cyl(0.18, 0.18, 1.4, M.brass, BX - 3 + 2 * k, 6.6, BZ, 8)); }
    // ---- quadrant electrometer (x = 2): nickel box, suspension tube, the scale with the light spot ----
    const EX = 2, EZ = -6;
    scene.add(box(12, 7, 9, M.nickel, EX, 3.5, EZ)); scene.add(box(7, 3, 0.3, M.dark, EX, 3.6, EZ + 4.6));
    scene.add(cyl(1.2, 1.2, 8, M.nickel, EX, 11, EZ)); scene.add(cyl(1.6, 1.6, 0.8, M.brass, EX, 15.4, EZ)); scene.add(mesh(new THREE.SphereGeometry(0.8, 16, 12), M.brass, EX, 16.2, EZ));
    const SC_Y = 9.4, SC_Z = EZ + 6.5, SC_HALF = 7;
    scene.add(box(2 * SC_HALF, 1.6, 0.3, M.chalk, EX, SC_Y, SC_Z));
    for (let k = -6; k <= 6; k += 2) scene.add(box(0.12, 0.7, 0.1, M.dark, EX + k, SC_Y, SC_Z + 0.2));
    const spot = glow(COL.GOLD, 2.6, 0.95); spot.position.set(EX, SC_Y, SC_Z + 0.45); scene.add(spot);
    const keyFlash = glow(0xffffff, 2.0, 0); keyFlash.position.set(EX + 5, 7.6, EZ + 3); scene.add(keyFlash);
    scene.add(box(3, 0.25, 0.5, M.brass, EX + 5, 7.3, EZ + 3));
    // ---- piezoelectric quartz balance (x = 20): wooden tripod, brass housing, the hanging quartz strip, the pan ----
    const QX = 16, TOP = 15;
    scene.add(cyl(6.5, 6.5, 1.4, M.wood, QX, TOP, 0, 36));
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + k * 2 * Math.PI / 3, top = new THREE.Vector3(QX + 5 * Math.cos(a), TOP - 0.7, 5 * Math.sin(a)), foot = new THREE.Vector3(QX + 8.5 * Math.cos(a), 0.3, 8.5 * Math.sin(a));
      const d = foot.clone().sub(top), leg = cyl(0.6, 0.9, d.length(), M.wood, 0, 0, 0, 10);
      leg.position.copy(top).add(foot).multiplyScalar(0.5); leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize().negate()); scene.add(leg);
    }
    scene.add(cyl(2.2, 2.2, 2.2, M.brass, QX, TOP - 1.6, 0)); scene.add(box(0.3, 4.5, 0.3, M.brass, QX - 1.4, TOP - 4.6, 0)); scene.add(box(0.3, 4.5, 0.3, M.brass, QX + 1.4, TOP - 4.6, 0));
    const quartz = box(1.6, 4.8, 0.15, new THREE.MeshStandardMaterial({ color: 0xe4e0d8, roughness: 0.35, transparent: true, opacity: 0.85, emissive: new THREE.Color(COL.NEG), emissiveIntensity: 0 }), QX, TOP - 5.0, 0);
    scene.add(quartz);
    scene.add(cyl(0.08, 0.08, 2.6, M.brass, QX, TOP - 8.7, 0, 6));
    const pan = cyl(2.2, 2.0, 0.3, M.brass, QX, TOP - 10.1, 0, 28); scene.add(pan);
    const NW = 10, weights = [];
    for (let k = 0; k < NW; k++) { const w = cyl(0.55, 0.55, 0.5, M.brass, QX, 0, 0, 14); w.visible = false; scene.add(w); weights.push(w); }
    const falling = cyl(0.55, 0.55, 0.5, M.brass, QX, 0, 0, 14); falling.visible = false; scene.add(falling);
    // leads: upper plate to the electrometer, quartz to the electrometer, battery to the lower plate
    const lead = (pts, col) => { const l = polyline(pts.length, col, 0.8); pts.forEach((p, k) => l.set(k, ...p)); l.flush(); scene.add(l.obj); };
    lead([[CX, 7.9, 0], [CX, 10, 0], [EX, 10, EZ], [EX, 16.6, EZ]], 0xcfa64e);
    lead([[QX, TOP + 0.7, 0], [QX, 18, 0], [EX + 0.6, 18, EZ], [EX + 0.6, 16.6, EZ]], 0xcfa64e);
    lead([[BX + 3, 7.2, BZ], [BX + 6, 7.2, BZ + 4], [CX + 6.6, 0.6, 0], [CX + 3, 1.4, 0]], 0x9a9484);
    // ---- in the gap: alpha tracks from the powder (gold), ions drifting to the plates (orange up, blue down) ----
    const NT = [6, 10, 16][ctx.tier], NI = [60, 110, 180][ctx.tier];
    const tracks = segments(NT, COL.GOLD, 0.9); scene.add(tracks.obj);
    const ipos = points(NI, COL.POS, 0.32), ineg = points(NI, COL.NEG, 0.32); scene.add(ipos.obj); scene.add(ineg.obj);
    const T = Array.from({ length: NT }, () => ({ t: R(), x: 0, z: 0, dx: 0, dz: 0, h: 0 }));
    const IO = Array.from({ length: NI }, () => ({ live: false, x: 0, y: 0, z: 0 }));
    let ion = 0, spotX = 0, flash = 0, drop = 0, stack = 0, fallY = -1, lastSample = "";
    return {
      update(dt, t, s) {
        const ph = physics(s), g = SAMPLES[s.group] || SAMPLES.compounds, e = g.find((o) => o.v === s.sample) || g[0];
        if (e.v !== lastSample) { lastSample = e.v; powderMat.color.setHex(e.col); powderMat.emissive.setHex(s.group === "separated" ? 0x3c4a66 : 0x000000); spotX = 0; }
        // how busy the gap looks: grows with the logarithm of the current (DRAWN), uranium = 1
        const busy = Math.max(0.15, Math.min(3, 1 + Math.log10(ph.i / I_U)));
        let n = 0;
        for (const tr of T) {
          tr.t -= dt * busy * 1.4;
          if (tr.t <= 0) { tr.t = 1 + R(); const r = Math.sqrt(R()) * (RP - 0.6), a = R() * 6.283; tr.x = CX + r * Math.cos(a); tr.z = r * Math.sin(a); const b = R() * 6.283, c = 0.3 + 0.7 * R(); tr.dx = Math.cos(b) * (1 - c); tr.dz = Math.sin(b) * (1 - c); tr.h = c;
            for (let k = 0; k < 3; k++) { const o = IO[ion]; ion = (ion + 1) % NI; o.live = true; const u = 0.3 + 0.6 * R(); o.x = tr.x + tr.dx * 2.2 * u; o.y = Y_LO + 0.4 + tr.h * 2.2 * u; o.z = tr.z + tr.dz * 2.2 * u; } }
          if (tr.t > 0.7) { const L = 2.2 * Math.min(1, (1.7 - tr.t) * 4); tracks.seg(n++, tr.x, Y_LO + 0.4, tr.z, tr.x + tr.dx * L, Y_LO + 0.4 + tr.h * L, tr.z + tr.dz * L); }
        }
        tracks.flush(n);
        let np = 0, nn = 0;
        for (let k = 0; k < NI; k++) {
          const o = IO[k]; if (!o.live) continue;
          o.y += (k % 2 ? -1 : 1) * dt * 1.2;                                      // odd: negative ion to the lower plate; even: positive to the upper
          if (o.y > Y_UP - 0.25 || o.y < Y_LO + 0.25) { o.live = false; continue; }
          if (k % 2) ineg.set(nn++, o.x, o.y, o.z); else ipos.set(np++, o.x, o.y, o.z);
        }
        ipos.flush(np); ineg.flush(nn);
        // the spot walks with the net current (DRAWN speed); at the end of the scale the earthing key sends it back to zero
        const v = ph.still ? 0 : Math.max(-1, Math.min(1, ph.rel)) * 3.5;
        spotX += v * dt; if (ph.still) spotX *= Math.max(0, 1 - dt * 1.5);
        if (Math.abs(spotX) > SC_HALF - 0.8) { spotX = 0; flash = 1; }
        spot.position.x = EX + spotX; flash = Math.max(0, flash - dt * 2); keyFlash.material.opacity = 0.8 * flash;
        // weights: one 10 g weight every 10 / rate seconds (capped for the eye); the pan empties at ten
        const rate = Math.max(0, s.rate);
        if (rate > 0) { drop += dt * Math.min(rate / 10, 4); if (drop >= 1 && fallY < 0) { drop -= 1; fallY = TOP - 6.5; } }
        if (fallY >= 0) { fallY -= dt * 9; const yb = TOP - 9.95 + 0.5 * stack + 0.25; if (fallY <= yb) { fallY = -1; stack++; if (stack > NW) stack = 1; } }
        falling.visible = fallY >= 0; if (fallY >= 0) falling.position.set(QX, fallY, 0);
        for (let k = 0; k < NW; k++) { weights[k].visible = k < stack; weights[k].position.set(QX, TOP - 9.95 + 0.5 * k + 0.25, 0); }
        quartz.material.emissiveIntensity = Math.min(0.9, 0.25 * Math.min(rate / 10, 4)) * (0.6 + 0.4 * Math.sin(t * 6));
      },
    };
  },
};
