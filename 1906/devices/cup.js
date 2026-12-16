// 1906 lab, device "cup": Thomson's first method (film beats c1 and a2; Table 1 of Phil. Mag. 44, 1897, p.306).  The rays fall into a metal
// cup: an electrometer gives the charge Q, a thermocouple in the cup the heat W; a magnetic field bends the rays into an arc of radius rho,
// and H rho = I = m v / e.  From Q, W and I: m/e = I^2 Q / 2W and v = 2W / QI.  The reader picks a tube and a row of the table and sets the
// field; the arc's radius follows from that row's I.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).  Look: the film's (glass tube, metal cup, plain dials,
// copper coils, light-blue electrons, green glow where the rays strike the glass).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, glassMat, rimMat, metalMat, darkMat, glow, instanced, polyline, dial, sci, frac } from "./kit.js";

const T1 = P.table1_1897, U = P.units, M = P.modern, C = M.c_m_per_s;
const GAS = { air: { zh: "空气", en: "air" }, hydrogen: { zh: "氢", en: "hydrogen" }, "carbonic acid": { zh: "二氧化碳", en: "carbonic acid" } };
const ROWS = {}; for (const [t, rs] of Object.entries(T1.tubes)) ROWS[t] = rs.map(([gas, wq, I, me, v], i) => ({ key: `${t}-${i}`, t, k: i + 1, gas, wq, I, me, v }));
const NOTE = {
  "1-7": { zh: "印的 W/Q 是 6×10¹²，算出的速度超过光速。6×10¹¹ 才和印的 m/e、v 对得上：多半是印错了指数", en: "the printed W/Q 6×10¹² gives a speed above light's; 6×10¹¹ fits the printed m/e and v: most likely a misprinted exponent" },
  "1-9": { zh: "m/e 对得上，印的速度 7.5×10⁹ 和算出的 6.5×10⁹ 对不上", en: "m/e agrees; the printed speed 7.5×10⁹ does not follow (6.5×10⁹ computed)" },
  "2-1": { zh: "按这一行自己的数算，m/e 是 .432、v 是 4.51×10⁹，印的是 .47 和 4.1×10⁹，差约 9 % 和 10 %", en: "from the row's own numbers m/e is .432 and v 4.51×10⁹; printed .47 and 4.1×10⁹, about 9 % and 10 % off" },
  "2-5": { zh: "按这一行自己的数算，v 是 2.70×10⁹，印的是 2.5×10⁹，差约 8 %", en: "from the row's own numbers v is 2.70×10⁹; printed 2.5×10⁹, about 8 % off" },
};
const rowOf = (s) => { const rs = ROWS[s.tube] || ROWS["1"]; return rs.find((r) => r.key === s.row) || rs[0]; };

function physics(s) {
  const r = rowOf(s);
  const W = r.wq * U.erg_J / U.emu_charge_C;                 // J per C (volts)
  const I = r.I * U.gauss_T * U.cm_m;                         // T m
  const me = I * I / (2 * W), v = 2 * W / I;                  // kg/C, m/s
  const rho = s.H > 0 ? r.I / s.H : Infinity;                 // cm
  return { r, W, I, me, v, rho, ratio: me * M.e_over_m_C_per_kg };
}

export default {
  id: "1906-cup",
  title: { zh: "一杯电，一点热，一段弧：算出 m/e", en: "A cup of charge, a little heat, one arc: m/e" },
  view: { pos: [0.3, 2.0, 13], target: [-1.0, 0.1, 0], fov: 32, min: 4, max: 28, half: [5.9, 3.3] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <rect x="40" y="96" width="250" height="48" rx="24" stroke="#cfe2ee" stroke-opacity="0.6" stroke-width="2"/>
    <rect x="248" y="108" width="30" height="24" stroke="#b7c0c8" stroke-width="3"/>
    <path d="M60 120 H140 A90 90 0 0 0 200 98" stroke="#9fd3ff" stroke-width="3"/><path d="M60 120 H248" stroke="#9fd3ff" stroke-width="2" stroke-dasharray="6 6" stroke-opacity="0.6"/>
    <circle cx="300" cy="190" r="24" stroke="#ede6d6" stroke-opacity="0.6" stroke-width="2"/><circle cx="350" cy="190" r="24" stroke="#ede6d6" stroke-opacity="0.6" stroke-width="2"/>
    <line x1="300" y1="190" x2="314" y2="172" stroke="#ff6a4a" stroke-width="3"/><line x1="350" y1="190" x2="340" y2="170" stroke="#ff6a4a" stroke-width="3"/></svg>`,
  controls: [
    { type: "seg", id: "tube", label: { zh: "哪支管子", en: "Which tube" }, value: "1",
      options: [{ v: "1", label: { zh: "管子 1", en: "Tube 1" } }, { v: "2", label: { zh: "管子 2", en: "Tube 2" } }, { v: "3", label: { zh: "管子 3", en: "Tube 3" } }] },
    { type: "select", id: "row", label: { zh: "表 1 的哪一行（1897 年）", en: "Which row of Table 1 (1897)" }, value: "1-0",
      options: (s) => (ROWS[s.tube] || ROWS["1"]).map((r) => ({ v: r.key, label: { zh: `第 ${r.k} 行，${GAS[r.gas].zh}（W/Q ${sci(r.wq, 2)}，I ${r.I}）`, en: `row ${r.k}, ${GAS[r.gas].en} (W/Q ${sci(r.wq, 2)}, I ${r.I})` } })) },
    { type: "slider", id: "H", label: { zh: "磁场（0 = 射线直进杯子）", en: "Magnetic field (0 = the rays go straight into the cup)" }, min: 0, max: 40, step: 0.5, value: 0, fmt: (v) => (+v).toFixed(1) + " G" },
  ],
  readouts: [
    { id: "wq", label: { zh: "每库仑电带进的能量 W/Q", en: "Energy brought in per coulomb, W/Q" } },
    { id: "I", label: { zh: "磁场 × 半径 I = Hρ", en: "Field × radius, I = Hρ" } },
    { id: "rho", label: { zh: "这个磁场下圆弧的半径", en: "Radius of the arc at this field" } },
    { id: "me", label: { zh: "m/e = I²Q ÷ 2W · v = 2W ÷ QI", en: "m/e = I²Q ÷ 2W · v = 2W ÷ QI" }, cls: "gold" },
    { id: "cmp", label: { zh: "和今天的电子比 · 速度是光速的", en: "Against today's electron · speed as a share of light's" } },
    { id: "pr", label: { zh: "表上印的 m/e · v（厘米克秒电磁单位）", en: "Printed m/e · v (CGS electromagnetic units)" } },
  ],
  read(s) {
    const p = physics(s), r = p.r, n = NOTE[r.key];
    return {
      wq: `${sci(p.W, 3)} J/C`,
      I: `${sci(p.I, 3)} T·m（${r.I} G·cm）`.replace("（", zh("（", " (")).replace("）", zh("）", ")")),
      rho: isFinite(p.rho) ? `${p.rho.toFixed(1)} cm` : zh("没有磁场：射线直进杯子", "no field: the rays go straight into the cup"),
      me: `${sci(p.me, 3)} kg/C · ${sci(p.v, 2)} m/s`,
      cmp: `${p.ratio.toFixed(2)} ×` + zh("今天的", " today's") + ` · ${(p.v / C).toFixed(2)} c` + (n ? zh("。", ". ") + zh(n.zh, n.en) : ""),
      pr: `${sci(r.me, 2)} · ${sci(r.v, 2)}`,
    };
  },
  foot: {
    zh: "实测：J. J. Thomson, <i>Phil. Mag.</i> 44 (1897) 第 306 页的表（三支管子共 26 行，每行有气体和 W/Q、I，还有算出的 m/e 和 v），方法在第 302–303 页：Q = Ne，W = N·½mv²，mv/e = Hρ = I，所以 m/e = I²Q/2W，v = 2W/QI。射线进的是两个同轴圆筒，里面那个接静电计量 Q，里面装铁和铜的热电偶量 W（第 303 页）。ρ 这样量（第 304 页）：两个大线圈之间的距离等于线圈半径，磁场均匀。射线弯过去打在玻璃上的 E 点，2ρ = CE²/AC + AC。亮斑有几毫米长，ρ 有时差到约 20%。表上的单位是厘米克秒电磁单位：W/Q 尔格每电磁单位电荷（乘 10⁻⁸ 得焦耳每库仑），I 高斯·厘米（乘 10⁻⁶ 得特斯拉·米），m/e 克每电磁单位（乘 10⁻⁴ 得千克每库仑）。第一行：每库仑 4600 焦耳，I = 2.3×10⁻⁴ 特斯拉·米，m/e = 5.75×10⁻¹² 千克每库仑，比今天的值大约 1%。全表从 0.32 到 1.0（×10⁻⁷），所以第一行靠近今天的值不说明他量得准。管子 1 有两行印出的数自相矛盾（见读数）。假设：所有粒子速度一样，动能全变成杯子里的热（汤姆孙自己的假设）。第 303–304 页的说法来自文字层。画出来的：管子、圆筒和线圈不按比例。圆弧按所选行的 I 和磁场画，半径按比例缩小。两个表盘只画「电在积累、杯子在变热」，指针的位置不是读数。电子的速度放慢了很多。今天的值：CODATA 2018。",
    en: "Measured: J. J. Thomson, <i>Phil. Mag.</i> 44 (1897), the table on p. 306 (three tubes, 26 rows: gas, W/Q, I, m/e, v); the method on pp. 302–303: Q = Ne, W = N·½mv², mv/e = Hρ = I, hence m/e = I²Q/2W and v = 2W/QI. The rays enter two coaxial cylinders; the inner one goes to an electrometer for Q, and an iron–copper thermocouple inside it gives W (p. 303). ρ was found so (p. 304): two large coils, apart by their radius, give a uniform field; the bent rays strike the glass at E, and 2ρ = CE²/AC + AC; the glowing patch was several millimetres long, so ρ was uncertain by up to about 20 %. The table is in CGS electromagnetic units: W/Q in erg per emu of charge (× 10⁻⁸ gives J/C), I in G·cm (× 10⁻⁶ gives T·m), m/e in g per emu (× 10⁻⁴ gives kg/C). Row 1: 4600 J per coulomb, I = 2.3×10⁻⁴ T·m, m/e = 5.75×10⁻¹² kg/C, about 1 % above today's; the whole table runs from 0.32 to 1.0 (×10⁻⁷), so row 1's closeness to today's value does not mean he measured that well. Two rows of tube 1 contradict themselves as printed (see the readouts). Assumed: every particle has the same speed, and all of its kinetic energy becomes heat in the cup (Thomson's own assumptions). The statements from pp. 303–304 are from the text layer. Drawn: tube, cylinders and coils not to scale; the arc follows the chosen row's I and the field, its radius scaled down; the two dials only show charge collecting and the cup warming, their needles are not readings; the electrons are slowed enormously. Today's values: CODATA 2018.",
  },

  create(ctx) {
    const { scene } = ctx;
    const X0 = -6.2, XC = -5.8, X1 = 3.4, RT = 1.0, YT = 0.6, FX0 = -4.7, S = 0.25;   // FX0: the slit, where the bending starts; S: scene units per cm of arc radius
    const metal = metalMat();
    const tube = mesh(new THREE.CylinderGeometry(RT, RT, X1 - X0, 48, 1, true), glassMat(), (X0 + X1) / 2, YT, 0); tube.rotation.z = Math.PI / 2; scene.add(tube);
    for (const x of [X0, X1]) { const e = mesh(new THREE.CircleGeometry(RT, 48), glassMat(0.1), x, YT, 0); e.rotation.y = Math.PI / 2; scene.add(e); const r = mesh(new THREE.TorusGeometry(RT, 0.02, 8, 64), rimMat(), x, YT, 0); r.rotation.y = Math.PI / 2; scene.add(r); }
    const cath = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 40), metal, XC, YT, 0); cath.rotation.z = Math.PI / 2; scene.add(cath);
    const slit = mesh(new THREE.CylinderGeometry(RT * 0.97, RT * 0.97, 0.12, 40), std({ color: 0x8e8a80, metalness: 0.7, roughness: 0.4, transparent: true, opacity: 0.7 }), -4.7, YT, 0); slit.rotation.z = Math.PI / 2; scene.add(slit);
    scene.add(glow(0x8fb4ff, 1.2, 0.5)).children.at(-1).position.set(XC + 0.1, YT, 0);
    // the cup: an open metal cylinder on the axis, opening to the left; the thermocouple's two wires leave its back
    const CX = 2.2;
    const cupM = std({ color: COL.METAL, metalness: 0.7, roughness: 0.35, emissive: new THREE.Color(COL.HOT), emissiveIntensity: 0 });
    const cup = mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 32, 1, true), cupM, CX, YT, 0); cup.rotation.z = Math.PI / 2; scene.add(cup);
    const back = mesh(new THREE.CircleGeometry(0.35, 32), cupM, CX + 0.45, YT, 0); back.rotation.y = -Math.PI / 2; scene.add(back);
    const outer = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.1, 32, 1, true), std({ color: COL.METAL, metalness: 0.6, roughness: 0.4, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }), CX + 0.05, YT, 0); outer.rotation.z = Math.PI / 2; scene.add(outer);   // the earthed outer cylinder
    const wM = new THREE.MeshBasicMaterial({ color: COL.METAL, transparent: true, opacity: 0.6 }), wC = new THREE.MeshBasicMaterial({ color: 0xd08a50, transparent: true, opacity: 0.7 });
    scene.add(mesh(new THREE.BoxGeometry(0.03, 2.4, 0.03), wM, CX - 0.1, YT - 1.2, 0), mesh(new THREE.BoxGeometry(0.03, 2.4, 0.03), wC, CX + 0.3, YT - 1.2, 0.05));
    const dQ = dial(scene, CX - 1.4, -2.35, 0.3, 0.62), dW = dial(scene, CX + 1.4, -2.35, 0.3, 0.62);
    scene.add(mesh(new THREE.BoxGeometry(1.4, 0.03, 0.03), wM, CX - 0.75, -1.78, 0.3), mesh(new THREE.BoxGeometry(1.1, 0.03, 0.03), wC, CX + 0.85, -1.78, 0.3));
    const qM = new THREE.MeshBasicMaterial({ color: COL.EL }), wMk = new THREE.MeshBasicMaterial({ color: COL.HOT });
    scene.add(mesh(new THREE.BoxGeometry(0.22, 0.05, 0.02), qM, CX - 1.4, -3.15, 0.33), mesh(new THREE.BoxGeometry(0.22, 0.05, 0.02), wMk, CX + 1.4, -3.15, 0.33));
    // the coils: a pair outside the tube, front and back, over the length the rays bend in
    const coilM = std({ color: COL.COIL, metalness: 0.6, roughness: 0.4, emissive: new THREE.Color(0xff8a3a), emissiveIntensity: 0, transparent: true, opacity: 0.55 });
    for (const z of [1.3, -1.3]) scene.add(mesh(new THREE.TorusGeometry(2.6, 0.08, 10, 72), coilM, -1.3, YT, z));   // two large coils, apart by their radius (p.304)
    // the rays, the spot on the glass, a dashed radius
    const beam = polyline(80, COL.EL, 0.5); scene.add(beam.obj);
    const EL = instanced(new THREE.SphereGeometry(0.045, 10, 8), std({ color: COL.EL, emissive: new THREE.Color(COL.EL), emissiveIntensity: 0.9 }), 64); scene.add(EL.obj);
    const spot = glow(COL.SPOT, 0.8); scene.add(spot);
    const rad = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineDashedMaterial({ color: COL.GOLD, dashSize: 0.1, gapSize: 0.07, transparent: true, opacity: 0.8 }));   // his CE along the axis and AC up to the patch: 2rho = CE^2/AC + AC
    rad.frustumCulled = false; scene.add(rad);
    const NE = [24, 40, 64]; let tier = ctx.tier, rhoS = 1e9, q = 0, w = 0;
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const p = physics(s);
        const want = isFinite(p.rho) ? p.rho * S : 1e9;
        rhoS = rhoS > 1e8 && want < 1e8 ? Math.max(want, 40) : rhoS + (want - rhoS) * Math.min(1, dt * 5);
        // path: from the slit an arc of radius rhoS curving up (centre above the axis), until the glass or the cup
        const pts = []; let hit = "cup", end = [CX - 0.45, YT];
        const N = 80, x0 = -4.7;
        for (let i = 0; i < N; i++) {
          const x = x0 + (CX - 0.45 - x0) * i / (N - 1);
          let y = YT;
          if (x > FX0 && rhoS < 1e8) { const dx = x - FX0; if (dx >= rhoS) { hit = "glass"; break; } y = YT + rhoS - Math.sqrt(rhoS * rhoS - dx * dx); }
          if (y > YT + RT * 0.96) { hit = "glass"; break; }
          if (x > CX - 0.5 && Math.abs(y - YT) > 0.3) { hit = "rim"; pts.push([x, y, 0]); end = [x, y]; break; }
          pts.push([x, y, 0]); end = [x, y];
        }
        if (hit === "glass") { const yy = YT + RT * 0.96, dy = yy - YT, dx = rhoS < 1e8 ? Math.sqrt(Math.max(0, 2 * rhoS * dy - dy * dy)) : 0; end = [FX0 + dx, yy]; pts.push([end[0], end[1], 0]); }
        beam.set(pts);
        spot.visible = hit === "glass"; spot.position.set(end[0], end[1], 0);
        const ne = NE[tier], L = pts.length;
        for (let i = 0; i < ne; i++) { const u = frac(i / ne + 0.2 * t) * (L - 1), j = Math.floor(u), f = u - j, a = pts[j], b = pts[Math.min(L - 1, j + 1)];
          EL.put(i, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0); }
        EL.flush(ne);
        if (hit === "glass") { rad.geometry.setFromPoints([new THREE.Vector3(FX0, YT, 0.02), new THREE.Vector3(end[0], YT, 0.02), new THREE.Vector3(end[0], end[1], 0.02)]); rad.computeLineDistances(); rad.visible = true; }
        else rad.visible = false;
        coilM.emissiveIntensity = 0.9 * Math.min(1, s.H / 40);
        // drawn: while the rays reach the cup, charge and heat collect (the needles climb, then the cup is discharged and cools)
        const into = hit === "cup";
        q = into ? Math.max(0, q + dt * 0.18) % 1.05 : Math.max(0, q - dt * 0.5); w = into ? Math.min(1, w + dt * 0.12 * (1 - w) * 3) : Math.max(0, w - dt * 0.15);
        if (into && q < 0.02) w *= 0.6;
        dQ.needle(q); dW.needle(w); cupM.emissiveIntensity = 0.5 * w;
      },
    };
  },
};
