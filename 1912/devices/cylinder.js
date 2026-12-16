// 1912 lab, device "cylinder": the acetylene cylinder (the film's C10 and C22).  Gas alone above one atmosphere explodes at a shock;
// acetone dissolves 25 times its volume of acetylene per atmosphere (Comptes rendus 124, 1897); Dalén's porous mass holds the acetone in
// countless small pores so no open pocket of gas is left and a breakdown cannot spread.  The reader sets the pressure, what is in the
// cylinder and how much acetone, and can give it a shock.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, glassMat, clamp, fmt, glow, rng, panel } from "./kit.js";

const SP = P.speech_1912, CH = P.claude_hess_1897, N = P.acetylene_nist, K = P.constants;
const S25 = CH.volumes_per_volume_at_1_atm, VM = K.R_J_mol_K * (K.zero_C_K + CH.T_C) / K.atm_Pa * 1000;   // litres per mole at 15 °C, 1 atm
function phys(s) {
  const f = s.mode === "gas" ? 0 : s.f / 100, free = s.mode === "gas" ? 1 : s.mode === "acetone" ? 1 - f : 0;
  const dis = s.p * S25 * f, gas = s.p * free, held = dis + gas;
  const spread = free > 0 && s.p >= SP.danger_p_atm;
  return { f, free, dis, gas, held, spread, kJ: held / VM * N.dHf_kJ_mol };
}

export default {
  id: "1912-cylinder",
  title: { zh: "乙炔气瓶：溶在丙酮里，吸在多孔物质里", en: "The acetylene cylinder: dissolved in acetone, held in a porous mass" },
  view: { pos: [0.4, 1.6, 10.2], target: [0.3, 0.9, 0], fov: 32, min: 4, max: 20, half: [3.2, 2.35] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="140" y="40" width="110" height="180" rx="30" fill="#5a5f68" stroke="none" opacity="0.7"/>
    <rect x="150" y="100" width="90" height="110" rx="10" fill="#9fc6d8" stroke="none" opacity="0.35"/>
    <g fill="#56d6ea" stroke="none"><circle cx="170" cy="70" r="4"/><circle cx="200" cy="80" r="4"/><circle cx="225" cy="64" r="4"/><circle cx="168" cy="130" r="4"/><circle cx="190" cy="150" r="4"/><circle cx="215" cy="125" r="4"/><circle cx="230" cy="170" r="4"/><circle cx="175" cy="185" r="4"/></g>
    <circle cx="195" cy="22" r="18" stroke="#ede6d6"/><line x1="195" y1="22" x2="207" y2="12" stroke="#ee5a4a"/></svg>`,
  controls: [
    { type: "slider", id: "p", label: { zh: "压强", en: "Pressure" }, min: 0.5, max: 15, step: 0.5, value: 10, fmt: (v) => fmt(v, 1) + zh(" 个大气压", " atm") },
    { type: "seg", id: "mode", label: { zh: "瓶里装的是", en: "In the cylinder" }, value: "mass",
      options: [{ v: "mass", label: { zh: "多孔物质加丙酮", en: "Porous mass + acetone" } }, { v: "acetone", label: { zh: "只有丙酮", en: "Acetone only" } },
        { v: "gas", label: { zh: "只有乙炔气", en: "Gas only" } }] },
    { type: "slider", id: "f", label: { zh: "丙酮占瓶子容积（按体积）", en: "Acetone's share of the cylinder (by volume)" }, min: 10, max: 60, step: 5, value: 40, fmt: (v) => v + " %" },
    { type: "toggle", id: "shock", value: false, label: { zh: "震一下", en: "Give it a shock" }, labelOn: { zh: "震过了（再点一下复原）", en: "Shocked (tap to reset)" } },
  ],
  readouts: [
    { id: "held", label: { zh: "瓶里的乙炔，是瓶子容积的几倍（按常压体积）", en: "Acetylene held, times the cylinder's volume (as gas at ordinary pressure)" }, cls: "gold" },
    { id: "split", label: { zh: "溶在丙酮里 · 空着的气", en: "Dissolved in the acetone · as free gas" } },
    { id: "speech", label: { zh: "演说：10 个大气压、15 度", en: "The speech: 10 atm, 15 °C" } },
    { id: "shock", label: { zh: "一震之下", en: "After a shock" } },
    { id: "heat", label: { zh: "全分解成碳和氢放出的热（每升瓶容积）", en: "Heat if it all broke down into carbon and hydrogen (per litre of cylinder)" } },
  ],
  read(s) {
    const r = phys(s);
    return {
      held: fmt(r.held, r.held < 10 ? 1 : 0) + " ×",
      split: s.mode === "mass" ? zh(`${fmt(r.dis, 0)} · 孔里剩的气没算`, `${fmt(r.dis, 0)} · gas left in the pores not counted`) : `${fmt(r.dis, r.dis < 10 && r.dis > 0 ? 1 : 0)} · ${fmt(r.gas, 1)}`,
      speech: zh(`${SP.store_volumes} 倍`, `${SP.store_volumes} times`),
      shock: s.mode === "mass" ? zh("停在出事的地方，传不开", "stays where it starts: it cannot spread")
        : r.spread ? zh("在空着的气里一路传开：整瓶炸开", "runs through the free gas: the cylinder bursts")
          : zh("不到一个大气压：演说没说这时会炸", "under one atmosphere: the speech names no danger here"),
      heat: fmt(r.kJ, 0) + zh(" 千焦", " kJ"),
    };
  },
  foot: {
    zh: "出处：1912 年颁奖演说（诺贝尔奖官网的英译）：乙炔压到一个大气压以上，稍一震就会炸。装满溶液的瓶子，用掉一些或冷下来，液面上方又会出现会炸的乙炔气。把溶液压在多孔物质里，就不会炸了。多孔物质装一半丙酮，压到 10 个大气压、15 度时，瓶子装下自身容积 100 倍的乙炔。克洛德和埃斯，《法国科学院周报》第 124 卷（1897）第 626 页：常压、15 度时丙酮平均溶下自身体积 25 倍的乙炔。12 个大气压下一升丙酮溶约 300 升。ISO 3807-2 第 4.2.1 节：多孔物质要能阻止分解传开。乙炔的生成焓 226.73 千焦每摩尔、摩尔质量 26.0373 克：NIST。计算：温度固定在两处来源都用的 15 度。溶下的量和压强成正比（25 × 12 = 300，和原文一致）。瓶里的乙炔 = 压强 ×（25 × 丙酮占的比例 + 空着的气占的比例），都按常压体积算。多孔物质里孔中剩下的气没算，因为孔有多大没有出处。丙酮占 40 %，是演说的 100 倍除以 25 × 10 得来的，不是原文给的。热 = 乙炔的摩尔数 × 226.73 千焦，不需要氧。没算的：温度变化（没有出处）、丙酮溶了乙炔以后会胀大。画出来的：小球代表乙炔分子，数量随含量变，一个球代表很多很多分子。震动后的红光只示意分解传不传得开。",
    en: "Sources: the 1912 presentation speech (the English translation on nobelprize.org): acetylene under one or more atmospheres explodes at the slightest shock; in a cylinder full of solution, using some of it or cooling it leaves explosive acetylene gas above the liquid; compressed in a porous mass, the solution loses its explosive nature; the porous mass half-filled with acetone and pressed to 10 atm at 15 °C holds 100 times the cylinder's own volume of acetylene. Claude and Hess, Comptes rendus 124 (1897) p. 626: at ordinary pressure and 15 °C acetone dissolves on average 25 times its volume of acetylene; under 12 atm one litre of acetone dissolves about 300 litres. ISO 3807-2 section 4.2.1: the porous mass shall prevent the decomposition from spreading. Acetylene's enthalpy of formation 226.73 kJ/mol and molar mass 26.0373 g: NIST. Computed: the temperature is held at the 15 °C of both sources; the dissolved amount grows in proportion to the pressure (25 × 12 = 300, as printed); acetylene held = pressure × (25 × acetone's share + free gas's share), all counted as gas at ordinary pressure. In the porous mass the gas left in the pores is not counted, because the pore volume has no source. The 40 % acetone is the speech's 100 divided by 25 × 10, not a printed value. Heat = moles of acetylene × 226.73 kJ; no oxygen needed. Left out: temperature changes (no source) and the swelling of acetone as it takes up acetylene. Drawn: the balls stand for acetylene molecules, their number follows the amount held, each standing for a very great many; the red light after a shock only shows whether the breakdown spreads.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat();
    const R = 1.05, Y0 = -0.8, Y1 = 2.2, H = Y1 - Y0;
    // the cut-away cylinder: the back half of the shell, a dome, the valve and the gauge on top
    const steel = std({ color: 0x5a5f68, metalness: 0.6, roughness: 0.45, side: THREE.DoubleSide });
    scene.add(mesh(new THREE.CylinderGeometry(R, R, H, 48, 1, true, Math.PI * 0.5, Math.PI), steel, 0, (Y0 + Y1) / 2, 0));
    const rimM = new THREE.MeshBasicMaterial({ color: 0x9aa0aa, transparent: true, opacity: 0.6 });
    for (const y of [Y0, Y1]) { const t = mesh(new THREE.TorusGeometry(R, 0.02, 6, 64, Math.PI), rimM, 0, y, 0); t.rotation.x = Math.PI / 2; t.rotation.z = Math.PI; scene.add(t); }
    scene.add(mesh(new THREE.CylinderGeometry(R, R, H, 48, 1, true), glassMat(0.06), 0, (Y0 + Y1) / 2, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 20), brass, 0, Y1 + 0.15, 0));
    const gauge = panel(1.2, 1.2, 256); gauge.position.set(1.55, Y1 + 0.35, 0.2); scene.add(gauge);
    scene.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 8), brass, 0.78, Y1 + 0.3, 0).rotateZ(Math.PI / 2));
    // inside: the acetone (a liquid column), the porous mass (grains), the molecules
    const liqM = std({ color: 0x9fc6d8, transparent: true, opacity: 0.28, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide });
    const liq = mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.03, 1, 40, 1, false, Math.PI * 0.5, Math.PI), liqM); scene.add(liq);
    const rnd = rng(904183), GC = [140, 260, 420][ctx.tier];
    const grains = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 0), std({ color: 0xbfb6a0, roughness: 0.95 }), GC); grains.frustumCulled = false;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
    const inside = () => { let x, z; do { x = (2 * rnd() - 1) * (R - 0.1); z = -rnd() * (R - 0.1); } while (x * x + z * z > (R - 0.1) ** 2); return [x, z]; };
    for (let i = 0; i < GC; i++) { const [x, z] = inside(); p3.set(x, Y0 + 0.08 + rnd() * (H - 0.16), z); q.setFromAxisAngle(s3.set(rnd(), rnd(), rnd()).normalize(), rnd() * 6); const k = 0.7 + 0.8 * rnd(); m4.compose(p3, q, s3.set(k, k, k)); grains.setMatrixAt(i, m4); }
    scene.add(grains);
    const CAP = [160, 320, 520][ctx.tier];
    const mol = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.035, 0.09, 3, 8), std({ color: COL.TEAL, emissive: COL.TEAL, emissiveIntensity: 0.4, roughness: 0.4 }), CAP); mol.frustumCulled = false; mol.count = 0; scene.add(mol);
    const P0 = [], VEL = [];
    for (let i = 0; i < CAP; i++) { const [x, z] = inside(); P0.push([x, Y0 + 0.1 + rnd() * (H - 0.2), z, rnd() * 6, rnd()]); const a = rnd() * 6.28; VEL.push([Math.cos(a), 2 * rnd() - 1, Math.sin(a)]); }
    const boom = glow(COL.RED, 1, 0), boomCore = glow(0xffd2a0, 0.5, 0); scene.add(boom); scene.add(boomCore);
    const SH = new THREE.Vector3(-0.3, 0, 0.15);                // in front of the grains, so a breakdown that stays put is still seen
    let lastG = "", tShock = null, prevShock = false, lvl = 0;
    const paintGauge = (pp) => {
      const key = pp.toFixed(2) + LANG; if (key === lastG) return; lastG = key;
      gauge.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2, r = w * 0.44;
        g.fillStyle = "#ede6d6"; g.beginPath(); g.arc(cx, cy, r, 0, 6.3); g.fill(); g.strokeStyle = "#cfa64e"; g.lineWidth = 10; g.stroke();
        const ang = (v) => Math.PI * 0.75 + (v / 15) * Math.PI * 1.5;
        g.strokeStyle = "#2c2d33"; g.fillStyle = "#2c2d33"; g.font = "bold 22px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        for (let v = 0; v <= 15; v++) { const a = ang(v), r0 = v % 5 ? r * 0.82 : r * 0.74; g.lineWidth = v % 5 ? 2 : 4; g.beginPath(); g.moveTo(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)); g.lineTo(cx + r * 0.92 * Math.cos(a), cy + r * 0.92 * Math.sin(a)); g.stroke(); if (v % 5 === 0) g.fillText(String(v), cx + r * 0.58 * Math.cos(a), cy + r * 0.58 * Math.sin(a)); }
        g.font = "18px sans-serif"; g.fillText("atm", cx, cy + r * 0.45);
        const a = ang(pp); g.strokeStyle = "#ee5a4a"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + r * 0.8 * Math.cos(a), cy + r * 0.8 * Math.sin(a)); g.stroke();
        g.fillStyle = "#2c2d33"; g.beginPath(); g.arc(cx, cy, 8, 0, 6.3); g.fill();
      });
    };
    return {
      update(dt, t, s) {
        const r = phys(s);
        paintGauge(s.p);
        // levels: acetone height (by volume share; the porous mass fills the whole cylinder, the acetone sits in it)
        const top = s.mode === "gas" ? 0 : s.mode === "acetone" ? r.f : 1;
        lvl += (top - lvl) * Math.min(1, dt * 3);
        liq.visible = lvl > 0.01; liq.scale.set(1, Math.max(0.001, lvl * H), 1); liq.position.set(0, Y0 + lvl * H / 2, 0);
        liqM.opacity = s.mode === "mass" ? 0.12 + 0.3 * r.f : 0.28;
        grains.visible = s.mode === "mass";
        // molecules: the number follows the amount held (drawn), the dissolved ones in the liquid move slowly, the free gas fast
        const n = Math.min(CAP, Math.round(CAP * r.held / 260)), nd = r.held > 0 ? Math.round(n * r.dis / r.held) : 0;
        const yLiq = Y0 + lvl * H;
        for (let i = 0; i < n; i++) {
          const b = P0[i], v = VEL[i], dis = i < nd, sp = dis ? 0.05 : 0.35;
          let y;
          if (dis) y = Y0 + 0.08 + ((b[1] - Y0) / H) * (Math.max(0.1, yLiq - Y0) - 0.16);
          else y = s.mode === "acetone" ? yLiq + 0.06 + ((b[1] - Y0) / H) * Math.max(0.05, Y1 - yLiq - 0.14) : b[1];
          const x = b[0] + 0.12 * Math.sin(t * sp * 3 + b[3]) * v[0], z = b[2] + 0.12 * Math.sin(t * sp * 2.6 + b[3]) * v[2];
          p3.set(x, y + 0.08 * Math.sin(t * sp * 4 + b[4] * 6), Math.min(-0.03, z)); q.setFromAxisAngle(s3.set(v[0], v[1], v[2]).normalize(), t * sp * 2 + b[3]);
          m4.compose(p3, q, s3.set(1, 1, 1)); mol.setMatrixAt(i, m4);
        }
        mol.count = n; mol.instanceMatrix.needsUpdate = true;
        // the shock: a red light that runs through the free gas, or stays put in the porous mass
        if (s.shock && !prevShock) tShock = t; prevShock = s.shock;
        if (s.shock && tShock !== null) {                       // (the clock can start slightly below 0, so no sign test)
          const u = t - tShock, big = r.spread && s.mode !== "mass";
          const gasMid = s.mode === "acetone" ? (yLiq + Y1) / 2 : (Y0 + Y1) / 2;
          boom.position.set(SH.x, big ? gasMid : Y0 + H * 0.45, SH.z); boomCore.position.copy(boom.position);
          const rad = big ? Math.min(4.2, 0.4 + 3.2 * u) : 0.55 + 0.15 * Math.sin(u * 6);
          boom.scale.setScalar(rad); boom.material.opacity = big ? 0.85 : (s.mode === "mass" ? 0.5 * Math.exp(-u * 0.8) + 0.5 : 0.25);
          boomCore.material.opacity = big ? 0.9 : (s.mode === "mass" ? 0.4 * Math.exp(-u) + 0.5 : 0.2);
        } else { boom.material.opacity = 0; boomCore.material.opacity = 0; }
      },
      dispose() { gauge.dispose(); },
    };
  },
};
