// 1906 lab, device "cross": Thomson's tube with two plates and two coils (film beats e9, b1, b1b; the crossed fields of Table 2, Phil. Mag. 44,
// 1897, p.309).  The rays pass between two charged plates and through the field of two coils; the reader sets the voltage and the coil field
// and finds where the spot comes back to the middle: there the speed is E / B, and Thomson's formula gives m/e.  With gas left in the tube
// (as in Hertz's 1883 trial) the plates' charge leaks away through it and the rays do not bend.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).  Look: the film's tube (glass, gold plates, copper coils,
// light-blue electrons, apple-green glow where the rays strike).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, glassMat, rimMat, metalMat, darkMat, glow, instanced, polyline, rng, sci, frac } from "./kit.js";

const T2 = P.table2_1897, GAP = T2.plates.apart_cm, ME_TODAY = 1 / P.modern.e_over_m_C_per_kg;
const GAS = { air: { zh: "空气", en: "air" }, hydrogen: { zh: "氢", en: "hydrogen" }, "carbonic acid": { zh: "二氧化碳", en: "carbonic acid" } };
// each run of Table 2 fixes the rays: v = F/H and e/m = F theta / H^2 l (emu); its own F and H put the spot back in the middle
const ROWS = T2.rows.map(([gas, a, b, H, F, l, me, v], i) => ({ i, gas, a, b, th: a / b, H, F, l, me, v, vr: F / H, em: (F * a / b) / (H * H * l) }));
let nth = {}; for (const r of ROWS) { nth[r.gas] = (nth[r.gas] || 0) + 1; r.k = nth[r.gas]; }

function physics(s) {
  const r = ROWS[+s.row] || ROWS[0], gas = s.gas === "gas";
  const Fvcm = gas ? 0 : s.V / GAP, F = Fvcm * 1e8, H = s.H;                 // F in emu (abvolt per cm), H in G
  const thE = r.em * F * r.l / (r.vr * r.vr), thB = r.em * H * r.l / r.vr;
  const meF = F > 0 && H > 0 ? (H * H * r.l) / (F * thE) : NaN;              // Thomson's formula with the fields as set (g per emu)
  return { r, gas, Fvcm, F, H, thE, thB, net: thE - thB, ratio: H > 0 ? F / H : Infinity, meF };
}
const deg = (th) => (th * 180 / Math.PI).toFixed(2) + "°";
const ms = (cms) => sci(cms / 100, 2) + " m/s";                               // cm/s -> m/s
const kgC = (gemu) => sci(gemu * 1e-4, 2) + " kg/C";                          // g per emu of charge -> kg/C

export default {
  id: "1906-cross",
  title: { zh: "汤姆孙的管子：电场和磁场一起推", en: "Thomson's tube: an electric and a magnetic push" },
  view: { pos: [0.2, 2.2, 13], target: [-0.4, 0, 0], fov: 32, min: 4, max: 28, half: [6.9, 2.3] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <path d="M40 104 H250 L330 70 V170 L250 136 H40 Z" stroke="#cfe2ee" stroke-opacity="0.6" stroke-width="2"/>
    <rect x="140" y="106" width="70" height="5" fill="#c9a44c"/><rect x="140" y="129" width="70" height="5" fill="#c9a44c"/>
    <circle cx="175" cy="120" r="44" stroke="#b06a3a" stroke-width="5" stroke-opacity="0.7"/>
    <path d="M60 120 H140 Q175 120 210 113 L328 92" stroke="#9fd3ff" stroke-width="3"/><circle cx="328" cy="92" r="7" fill="#a8ff9a"/></svg>`,
  controls: [
    { type: "select", id: "row", label: { zh: "哪一次测量（1897 年的表 2）", en: "Which run (Table 2 of 1897)" }, value: "0",
      options: () => ROWS.map((r) => ({ v: String(r.i), label: { zh: `${GAS[r.gas].zh}，第 ${r.k} 次（θ = ${r.a}/${r.b}，H = ${r.H}）`, en: `${GAS[r.gas].en}, run ${r.k} (θ = ${r.a}/${r.b}, H = ${r.H})` } })) },
    { type: "seg", id: "gas", label: { zh: "管里", en: "In the tube" }, value: "vac",
      options: [{ v: "vac", label: { zh: "抽得很空", en: "a good vacuum" } }, { v: "gas", label: { zh: "还剩些气体（像 1883 年）", en: "some gas left (as in 1883)" } }] },
    { type: "slider", id: "V", label: { zh: "两块板之间的电压", en: "Voltage between the plates" }, min: 0, max: 300, step: 1, value: 225, fmt: (v) => v + " V" },
    { type: "slider", id: "H", label: { zh: "线圈的磁场", en: "Field of the coils" }, min: 0, max: 10, step: 0.1, value: 0, fmt: (v) => (+v).toFixed(1) + " G" },
  ],
  readouts: [
    { id: "fields", label: { zh: "电场 · 磁场", en: "Electric field · magnetic field" } },
    { id: "defl", label: { zh: "偏转角：只有电场 · 只有磁场 · 两个一起", en: "Turned by: electric alone · magnetic alone · both" } },
    { id: "speed", label: { zh: "射线的速度 · 现在的 E ÷ B", en: "Speed of the rays · E ÷ B as set" } },
    { id: "me", label: { zh: "m/e = H²l ÷ (Fθ)，用现在的电场和磁场", en: "m/e = H²l ÷ (Fθ) with the fields as set" }, cls: "gold" },
    { id: "ref", label: { zh: "表上印的 m/e · 今天电子的", en: "m/e printed for this run · today's electron" } },
  ],
  read(s) {
    const p = physics(s), r = p.r, bal = Math.abs(p.net) < 0.0015 && !p.gas && p.F > 0;
    return {
      fields: p.gas ? zh(`约 0（板上的电漏掉了）· ${p.H.toFixed(1)} G`, `about 0 (the plates' charge leaks away) · ${p.H.toFixed(1)} G`)
        : `${p.Fvcm.toFixed(0)} V/cm · ${p.H.toFixed(1)} G`,
      defl: `${deg(p.thE)} · ${deg(p.thB)} · ${deg(p.net)}` + (bal ? zh("（光点回到中间）", " (spot back in the middle)") : ""),
      speed: `${ms(r.vr)} · ` + (isFinite(p.ratio) && p.F > 0 ? ms(p.ratio) : "—"),
      me: isFinite(p.meF) ? kgC(p.meF) + (bal ? zh("（平衡了：这就是 m/e）", " (balanced: this is m/e)") : zh("（没平衡时不对）", " (wrong until balanced)")) : "—",
      ref: `${kgC(r.me)} · ${sci(ME_TODAY, 2)} kg/C`,
    };
  },
  foot: {
    zh: "实测：J. J. Thomson, <i>Phil. Mag.</i> 44 (1897) 第 309 页的表（每次测量的偏转角 θ，磁场 H 和电场 F，板长 l = 5 厘米，还有算出的 m/e 和速度 v），表上的单位是厘米克秒电磁单位，这里换成国际单位。算法是原文的：只有电场时射线转过 θ = eFl/(mv²)，只有磁场时转过 eHl/(mv)。调线圈的电流让两个偏转相等，速度 v = F/H，m/e = H²l/(Fθ)。每一次测量定下射线的速度和 m/e，所以选它自己的电压和磁场时光点回到中间。两块板相距 1.5 厘米（原文第 296 页，未核），电压 = 电场 × 1.5 厘米。原文第 297 页：只有抽得很空时射线才偏，两伏的电压就看得出。汤姆孙自己指出：板外面线圈的磁场方向相反，他没有扣掉，所以表 2 的 m/e 偏大。这里也没有算板外的磁场。画出来的：管子和线圈的大小不按比例，距离也是。偏转角是真的。剩气体时只画成板上的电漏光（电场为 0），不是漏电的模型。电子的速度放慢了很多。今天电子的 m/e：CODATA 2018。",
    en: "Measured: J. J. Thomson, <i>Phil. Mag.</i> 44 (1897), the table on p. 309 (angle θ, magnetic field H, electric field F, plate length l = 5 cm, m/e, speed v), printed in CGS electromagnetic units and shown here in SI. His method: the electric field alone turns the rays by θ = eFl/(mv²), the magnetic field alone by eHl/(mv); set the coil current so that the two are equal, then v = F/H and m/e = H²l/(Fθ). Each run fixes the rays' speed and m/e, so its own voltage and field bring the spot back to the middle. Plates 1.5 cm apart (p. 296, not yet checked); voltage = field × 1.5 cm. P. 297: the rays bent only at a good vacuum, and two volts were enough to see it. Thomson's own caveat: outside the plates the coils' field points the other way and he did not subtract it, so Table 2's m/e is too large; the field outside the plates is left out here too. Drawn: the sizes and distances of the tube, coils and battery are not to scale; the angles are true; gas in the tube is drawn as the plates' charge leaking away (field 0), not as a model of the leak; the electrons are slowed enormously. Today's m/e of the electron: CODATA 2018.",
  },

  create(ctx) {
    const { scene } = ctx;
    const X0 = -6.0, XC = -5.6, XN = 2.4, XS = 5.4, RT = 0.8, RE = 1.7;
    const PX0 = -2.5, PX1 = 0.5, PL = PX1 - PX0, PY = 0.45 * PL / 3;         // plates: 5 cm long, 1.5 cm apart, drawn at 0.6 per cm
    const metal = metalMat();
    const neck = mesh(new THREE.CylinderGeometry(RT, RT, XN - X0, 48, 1, true), glassMat(), (X0 + XN) / 2, 0, 0); neck.rotation.z = Math.PI / 2; scene.add(neck);
    const fl = mesh(new THREE.CylinderGeometry(RT, RE, XS - XN, 48, 1, true), glassMat(), (XN + XS) / 2, 0, 0); fl.rotation.z = -Math.PI / 2; scene.add(fl);
    const capL = mesh(new THREE.SphereGeometry(RT, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glassMat(), X0, 0, 0); capL.rotation.z = Math.PI / 2; scene.add(capL);
    for (const [x, r] of [[XN, RT], [XS, RE]]) { const t = mesh(new THREE.TorusGeometry(r, 0.02, 8, 72), rimMat(), x, 0, 0); t.rotation.y = Math.PI / 2; scene.add(t); }
    const scrM = std({ color: 0x1f3a26, emissive: new THREE.Color(COL.PHOS), emissiveIntensity: 0.08, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const scr = mesh(new THREE.CircleGeometry(RE, 48), scrM, XS, 0, 0); scr.rotation.y = -Math.PI / 2; scene.add(scr);
    const tickM = new THREE.MeshBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.6 });
    for (let k = -6; k <= 6; k++) scene.add(mesh(new THREE.BoxGeometry(0.02, 0.012, k % 3 ? 0.12 : 0.24), tickM, XS - 0.03, k * 0.22, RE * 0.55));   // the scale pasted on the end
    const cath = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 40), metal, XC, 0, 0); cath.rotation.z = Math.PI / 2; scene.add(cath);
    const lead = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), metal, X0 - 0.3, 0, 0); lead.rotation.z = Math.PI / 2; scene.add(lead);
    for (const x of [-4.9, -4.1]) { const plug = mesh(new THREE.CylinderGeometry(RT * 0.97, RT * 0.97, 0.18, 40), std({ color: 0x8e8a80, metalness: 0.7, roughness: 0.4, transparent: true, opacity: 0.75 }), x, 0, 0); plug.rotation.z = Math.PI / 2; scene.add(plug); }
    const cg = glow(0x8fb4ff, 1.3, 0.5); cg.position.set(XC + 0.1, 0, 0); scene.add(cg);
    // plates, their battery wires, + and - marks
    const pm = std({ color: COL.PLATE, metalness: 0.6, roughness: 0.4, emissive: new THREE.Color(COL.PLATE), emissiveIntensity: 0 });
    const top = mesh(new THREE.BoxGeometry(PL, 0.05, 1.2), pm, (PX0 + PX1) / 2, PY, 0), bot = mesh(new THREE.BoxGeometry(PL, 0.05, 1.2), pm, (PX0 + PX1) / 2, -PY, 0); scene.add(top, bot);
    const wireM = new THREE.MeshBasicMaterial({ color: COL.METAL, transparent: true, opacity: 0.55 });
    scene.add(mesh(new THREE.BoxGeometry(0.03, 1.5, 0.03), wireM, PX0 + 0.3, PY + 0.75, 0), mesh(new THREE.BoxGeometry(0.03, 1.5, 0.03), wireM, PX0 + 0.3, -PY - 0.75, 0));
    const signM = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9 });
    const plus = new THREE.Group(); plus.add(mesh(new THREE.BoxGeometry(0.26, 0.06, 0.02), signM(COL.POS)), mesh(new THREE.BoxGeometry(0.06, 0.26, 0.02), signM(COL.POS)));
    const minus = mesh(new THREE.BoxGeometry(0.26, 0.06, 0.02), signM(COL.EL));
    plus.position.set(PX0 + 0.3, PY + 1.65, 0); minus.position.set(PX0 + 0.3, -PY - 1.65, 0); scene.add(plus, minus);
    // two coils outside the tube, front and back, centred on the plates: their field crosses the tube and bends the rays in the plane of the plates
    const coilM = std({ color: COL.COIL, metalness: 0.6, roughness: 0.4, emissive: new THREE.Color(0xff8a3a), emissiveIntensity: 0, transparent: true, opacity: 0.75 });
    const c1 = mesh(new THREE.TorusGeometry(PL / 2, 0.08, 10, 56), coilM, (PX0 + PX1) / 2, 0, 0.95), c2 = mesh(new THREE.TorusGeometry(PL / 2, 0.08, 10, 56), coilM, (PX0 + PX1) / 2, 0, -0.95);
    scene.add(c1, c2);
    // the rays: a faint line and a stream of electrons along it; the spot where they strike the glass
    const beam = polyline(64, COL.EL, 0.45); scene.add(beam.obj);
    const ref = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(PX0, 0, 0), new THREE.Vector3(XS - 0.03, 0, 0)]),
      new THREE.LineDashedMaterial({ color: COL.CHALK, dashSize: 0.1, gapSize: 0.08, transparent: true, opacity: 0.35 }));
    ref.computeLineDistances(); scene.add(ref);                               // where an undeflected ray would go
    const tier0 = ctx.tier, NE = [24, 40, 64];
    const EL = instanced(new THREE.SphereGeometry(0.045, 10, 8), std({ color: COL.EL, emissive: new THREE.Color(COL.EL), emissiveIntensity: 0.9 }), 64); scene.add(EL.obj);
    const spot = glow(COL.SPOT, 0.7), wash = glow(COL.PHOS, 2.4, 0.12); spot.position.x = XS - 0.04; wash.position.set(XS - 0.05, 0, 0); scene.add(spot, wash);
    // gas left in the tube: molecules, and the ions the rays make in it, drifting to the plates
    const rnd = rng(1906), NG = [40, 70, 110], G = [];
    for (let i = 0; i < 110; i++) G.push({ x: -3.9 + rnd() * (XN - 0.2 + 3.9), y: (rnd() - 0.5) * 1.3 * RT, z: (rnd() - 0.5) * 1.3 * RT, ph: rnd() * 6.28, s: rnd() < 0.5 ? 1 : -1, t0: rnd() * 3 });
    const molI = instanced(new THREE.SphereGeometry(0.035, 8, 6), std({ color: COL.AIR, roughness: 0.6 }), 110); scene.add(molI.obj);
    const ionP = instanced(new THREE.SphereGeometry(0.04, 8, 6), std({ color: COL.POS, emissive: new THREE.Color(COL.POS), emissiveIntensity: 0.7 }), 24); scene.add(ionP.obj);
    const ionN = instanced(new THREE.SphereGeometry(0.04, 8, 6), std({ color: COL.EL, emissive: new THREE.Color(COL.EL), emissiveIntensity: 0.7 }), 24); scene.add(ionN.obj);
    let tier = tier0, gasA = 0, kNow = 0;
    const path = (x, k) => {                                                  // k = net angle (true); parabola between the plates, straight after
      if (x <= PX0) return 0;
      if (x <= PX1) return k * (x - PX0) ** 2 / (2 * PL);
      return k * (PL / 2 + (x - PX1));
    };
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const p = physics(s);
        gasA += ((p.gas ? 1 : 0) - gasA) * Math.min(1, dt * 3);
        kNow += (p.net - kNow) * Math.min(1, dt * 6);
        const k = kNow;
        // the beam ends on a plate if it would leave the gap between the plates
        let xEnd = XS - 0.03;
        if (Math.abs(k) * PL / 2 > PY) xEnd = PX0 + Math.sqrt(2 * PL * PY / Math.abs(k));
        const pts = []; for (let i = 0; i < 64; i++) { const x = -4.1 + (xEnd + 4.1) * i / 63; pts.push([x, path(x, k), 0]); } beam.set(pts);
        const yS = path(xEnd, k); spot.position.set(xEnd, yS, 0); spot.visible = xEnd > XS - 0.1; wash.position.y = yS * 0.7;
        scrM.emissiveIntensity = 0.06 + (spot.visible ? 0.1 : 0);
        const ne = NE[tier]; for (let i = 0; i < ne; i++) { const x = -4.1 + frac(i / ne + 0.18 * t) * (xEnd + 4.1); EL.put(i, x, path(x, k), 0); } EL.flush(ne);
        pm.emissiveIntensity = (1 - gasA) * 0.6 * Math.min(1, s.V / 300);
        plus.visible = minus.visible = s.V > 0;
        plus.children.forEach((c) => (c.material.opacity = 0.25 + 0.65 * (1 - gasA))); minus.material.opacity = 0.25 + 0.65 * (1 - gasA);
        coilM.emissiveIntensity = 0.9 * s.H / 10;
        // gas: molecules jiggle; near the plates, + ions drift down to the - plate and - ions up to the + plate (the charge that cancels theirs)
        const ng = Math.round(NG[tier] * gasA); for (let i = 0; i < ng; i++) { const g = G[i]; molI.put(i, g.x + 0.03 * Math.sin(5 * t + g.ph), g.y + 0.03 * Math.cos(4 * t + g.ph), g.z, gasA); } molI.flush(ng);
        let a = 0, b = 0; const ni = Math.round(12 * gasA * Math.min(1, s.V / 50 + 0.2));
        for (let i = 0; i < ni; i++) { const g = G[i], u = frac((t + g.t0) * 0.5), x = PX0 + 0.2 + (i / 12) * (PL - 0.4), y = -g.s * u * PY;
          if (g.s > 0) ionP.put(a++, x, y, 0.1 * g.z); else ionN.put(b++, x, y, 0.1 * g.z); }
        ionP.flush(a); ionN.flush(b);
      },
    };
  },
};
