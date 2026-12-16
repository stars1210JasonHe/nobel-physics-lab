// 1906 lab, device "conduct": X-rays make a gas conduct (film beats b2, b3 and the saturation curve B4; Thomson and Rutherford, Phil. Mag. 42,
// 1896).  X-rays pass between two charged plates and make ions; the voltage drives them to the plates; at a low voltage many meet and cancel on
// the way, at a high voltage nearly all arrive and the current stops growing: it is "saturated".  The reader sets the gas, the voltage and the
// strength of the rays; the current follows the paper's own equation (4), fitted as the paper did to two rows of its table.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).  Look: the film's (gold plates, violet X-rays, + ions
// orange, - ions light blue, a plain dial).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, glassMat, metalMat, darkMat, glow, instanced, dial, rng, clamp } from "./kit.js";

const C6 = P.conduction_1896, TAB = C6.tables;
const NAME = { air: { zh: "空气", en: "air" }, hydrogen: { zh: "氢", en: "hydrogen" }, chlorine: { zh: "氯", en: "chlorine" } };
function fit(tab) {                                          // C and I of eq. (4) from the two starred rows, as the paper did
  const st = tab.E.map((e, i) => [e, tab.observed[i]]).filter(([e]) => tab.starred.includes(e));
  const [[E1, i1], [E2, i2]] = st, C = (i2 - i1) / (i1 * i1 / (E1 * E1) - i2 * i2 / (E2 * E2));
  return { C, I: i1 + C * i1 * i1 / (E1 * E1) };
}
const FIT = Object.fromEntries(Object.keys(TAB).map((k) => [k, fit(TAB[k])]));
const share = (E, C, I) => { if (E <= 0) return 0; const x2 = E * E / (C * I); return (Math.sqrt(x2 * x2 + 4 * x2) - x2) / 2; };   // i / I from eq. (4)

function physics(s) {
  const g = TAB[s.gas] ? s.gas : "air", f = FIT[g], Isat = f.I * s.k, r = share(s.E, f.C, Isat);
  const tab = TAB[g]; let j = 0; tab.E.forEach((e, i) => { if (Math.abs(e - s.E) < Math.abs(tab.E[j] - s.E)) j = i; });
  return { g, f, Isat, r, i: s.off ? 0 : r * Isat, j, tab, T: C6.air_1V.T_s / Math.sqrt(s.k) };
}

export default {
  id: "1906-conduct",
  title: { zh: "X 射线让气体导电：电流会饱和", en: "X-rays make a gas conduct: the current saturates" },
  view: { pos: [0.3, 1.6, 12.5], target: [-0.5, -0.1, 0], fov: 32, min: 4, max: 26, half: [6.0, 2.3] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <rect x="110" y="62" width="170" height="8" fill="#c9a44c"/><rect x="110" y="170" width="170" height="8" fill="#c9a44c"/>
    <rect x="40" y="100" width="250" height="40" fill="#b48cff" fill-opacity="0.18"/><circle cx="40" cy="120" r="22" stroke="#cfe2ee" stroke-opacity="0.6" stroke-width="2"/>
    <g fill="#ffa64d">${[140, 175, 210, 245].map((x, i) => `<circle cx="${x}" cy="${130 + 10 * (i % 2)}" r="5"/>`).join("")}</g>
    <g fill="#9fd3ff">${[150, 190, 225, 262].map((x, i) => `<circle cx="${x}" cy="${102 - 10 * (i % 2)}" r="5"/>`).join("")}</g>
    <path d="M300 200 Q330 120 380 112" stroke="#ede6d6" stroke-width="3"/></svg>`,
  controls: [
    { type: "seg", id: "gas", label: { zh: "板之间的气体", en: "Gas between the plates" }, value: "air",
      options: Object.keys(TAB).map((k) => ({ v: k, label: NAME[k] })) },
    { type: "slider", id: "E", label: { zh: "两块板之间的电压", en: "Voltage between the plates" }, min: 0, max: 150, step: 1, value: 35, fmt: (v) => v + " V" },
    { type: "slider", id: "k", label: { zh: "X 射线的强度（1 = 表里那次）", en: "Strength of the X-rays (1 = as in the table)" }, min: 0.25, max: 2, step: 0.05, value: 1, fmt: (v) => (+v).toFixed(2) + " ×" },
    { type: "toggle", id: "off", value: false, label: { zh: "关掉 X 射线", en: "Stop the X-rays" }, labelOn: { zh: "X 射线已关（再点一下打开）", en: "X-rays stopped (tap to start them)" } },
  ],
  readouts: [
    { id: "i", label: { zh: "稳定的电流（论文的刻度）", en: "Steady current (the paper's scale)" }, cls: "gold" },
    { id: "sat", label: { zh: "饱和电流：造出的离子全收走", en: "Saturation current: every ion made is collected" } },
    { id: "share", label: { zh: "离子：走到板上的 · 半路中和掉的", en: "Ions: reaching a plate · cancelled on the way" } },
    { id: "meas", label: { zh: "表里最近的一行：电压 · 实测 · 印的计算值", en: "Nearest row of the table: voltage · observed · printed calculation" } },
    { id: "T", label: { zh: "停照以后，离子少掉一半要（空气，数量级）", en: "After the rays stop, half the ions are gone in (air, order of)" } },
  ],
  read(s) {
    const p = physics(s), t = p.tab, j = p.j, calc = t.calculated[j];
    return {
      i: s.off ? zh("0（没有新的离子）", "0 (no new ions)") : p.i.toFixed(1) + zh(`，饱和的 ${(100 * p.r).toFixed(0)}%`, `, ${(100 * p.r).toFixed(0)} % of saturation`),
      sat: p.Isat.toFixed(1),
      share: `${(100 * p.r).toFixed(0)} % · ${(100 * (1 - p.r)).toFixed(0)} %`,
      meas: `${t.E[j]} V · ${t.observed[j]} · ${calc == null ? zh("（用来定常数）", "(used for the constants)") : calc}`,
      T: p.g === "air" ? zh(`约 ${p.T.toFixed(2)} 秒`, `about ${p.T.toFixed(2)} s`) : zh("论文只给了空气的", "given for air only"),
    };
  },
  foot: {
    zh: "实测：J. J. Thomson &amp; E. Rutherford, <i>Phil. Mag.</i> 42 (1896) 第 392–407 页。第 398 页的三张表（空气、氢和氯。每张表有电压和两种电流：实测的，按式 (4) 算的，电流是任意刻度）。式 (4)：I − i = C i²/E²，I 是电压无穷大时的电流。论文用打星号的两行（9 伏和 70 伏）定出 C 和 I，这里也一样。读数里「印的计算值」是论文印的。空气那一列有两个（35 伏的 67、140 伏的 86）和式 (4) 对不上，我们算出 61 和 96。射线强度：造离子的速率乘 k，饱和电流也乘 k，C 不变，所以小电流只乘 √k（第 403 页：射线变弱，饱和电流减得比小电流多）。第 401–402 页：板距约 1 厘米时，空气在 1 伏下的电流约是饱和的 1/30。T（停照后离子少掉一半的时间）大约 1/10 秒，所以离子在每厘米 1 伏下每秒走约 0.33 厘米。这里 T = 0.1 秒 ÷ √k，只是数量级。停照后空气还导电一小会儿（第 392 页），吹到半秒外的电极上仍漏电（第 393 页）。第 398 页和第 401–402 页的数是为这个实验室读的页图，未经核对。画出来的：离子的数目、速度和寿命按读数的比例画，放慢了很多。表盘只示意电流大小。X 射线管画成一个发光的泡。",
    en: "Measured: J. J. Thomson &amp; E. Rutherford, <i>Phil. Mag.</i> 42 (1896) pp. 392–407. The three tables on p. 398 (air, hydrogen, chlorine: voltage, observed current, current calculated by equation (4); current on an arbitrary scale). Equation (4): I − i = C i²/E², I the current at infinite voltage; the paper fixed C and I from the two starred rows (9 V and 70 V), and so does this page. 'Printed calculation' in the readouts is the paper's; in the air column two of them (67 at 35 V, 86 at 140 V) do not follow from equation (4): we get 61 and 96. Strength of the rays: the rate of making ions times k, so the saturation current times k, C unchanged, and the small currents only times √k (p. 403: weaker rays lower the saturation current more than the small currents). Pp. 401–402: with plates about 1 cm apart, the current through air at 1 V was about 1/30 of saturation; T, the time for the ions to halve after the rays stop, was of the order of 1/10 s, so the ions moved about 0.33 cm/s for 1 V per cm; here T = 0.1 s ÷ √k, an order of magnitude only. The gas still conducts a short while after the rays stop (p. 392), and still made an electrode leak after half a second of travel (p. 393). The numbers on pp. 398, 401, 402 were read on the page images for this lab and are not yet checked. Drawn: the numbers, speeds and lifetimes of the ions follow the readouts in proportion, slowed enormously; the dial only shows the size of the current; the X-ray tube is drawn as a glowing bulb.",
  },

  create(ctx) {
    const { scene } = ctx;
    const PXL = 2.7, PY = 1.3, PD = 1.8, XB = -5.0;
    const pm = std({ color: COL.PLATE, metalness: 0.6, roughness: 0.4, emissive: new THREE.Color(COL.PLATE), emissiveIntensity: 0 });
    scene.add(mesh(new THREE.BoxGeometry(2 * PXL, 0.1, PD), pm, 0, PY, 0), mesh(new THREE.BoxGeometry(2 * PXL, 0.1, PD), pm, 0, -PY, 0));
    const sM = (c) => new THREE.MeshBasicMaterial({ color: c });
    const plus = new THREE.Group(); plus.add(mesh(new THREE.BoxGeometry(0.3, 0.07, 0.02), sM(COL.POS)), mesh(new THREE.BoxGeometry(0.07, 0.3, 0.02), sM(COL.POS))); plus.position.set(-PXL - 0.35, PY, 0);
    const minus = mesh(new THREE.BoxGeometry(0.3, 0.07, 0.02), sM(COL.EL)); minus.position.set(-PXL - 0.35, -PY, 0); scene.add(plus, minus);
    // circuit on the right: top plate -> battery -> dial -> bottom plate
    const wM = new THREE.MeshBasicMaterial({ color: COL.METAL, transparent: true, opacity: 0.55 });
    scene.add(mesh(new THREE.BoxGeometry(1.4, 0.03, 0.03), wM, PXL + 0.7, PY, 0), mesh(new THREE.BoxGeometry(1.4, 0.03, 0.03), wM, PXL + 0.7, -PY, 0));
    scene.add(mesh(new THREE.BoxGeometry(0.03, 0.9, 0.03), wM, PXL + 1.4, PY - 0.45, 0), mesh(new THREE.BoxGeometry(0.03, 0.55, 0.03), wM, PXL + 1.4, -PY + 0.27, 0));
    const bat = mesh(new THREE.BoxGeometry(0.5, 0.6, 0.4), darkMat(), PXL + 1.4, 0.15, 0); scene.add(bat);
    scene.add(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.42), std({ color: COL.POS, roughness: 0.6 }), PXL + 1.4, 0.48, 0));
    const meter = dial(scene, PXL + 1.4, -0.75, 0.25, 0.42);
    // the X-ray bulb on the left and its beam between the plates
    const bulb = mesh(new THREE.SphereGeometry(0.75, 32, 20), glassMat(0.2), XB, 0, 0); scene.add(bulb);
    const bg = glow(COL.XRAY, 2.0, 0.7); bg.position.set(XB, 0, 0); scene.add(bg);
    const beamM = new THREE.MeshBasicMaterial({ color: COL.XRAY, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending });
    const beam = mesh(new THREE.BoxGeometry(PXL - XB, 1.2, 1.0), beamM, (XB + PXL) / 2, 0, 0); scene.add(beam);
    // ions: pairs born in the beam; + drifts down to the - plate, - drifts up to the + plate; a pair lost to recombination flashes and goes
    const CAP = [40, 80, 140], NP = 140, rnd = rng(19061896);
    const pos = instanced(new THREE.SphereGeometry(0.07, 10, 8), std({ color: COL.POS, emissive: new THREE.Color(COL.POS), emissiveIntensity: 0.8 }), NP);
    const neg = instanced(new THREE.SphereGeometry(0.07, 10, 8), std({ color: COL.EL, emissive: new THREE.Color(COL.EL), emissiveIntensity: 0.8 }), NP);
    const fl = instanced(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), NP);
    scene.add(pos.obj, neg.obj, fl.obj);
    const pairs = []; let tier = ctx.tier, acc = 0, needle = 0;
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const p = physics(s), cap = CAP[tier];
        const vd = 0.025 * s.E + 0.02;                                      // drawn drift speed, scene units per second
        bg.material.opacity = s.off ? 0.12 : 0.75; beamM.opacity = s.off ? 0 : 0.12 * Math.min(1.6, s.k);
        pm.emissiveIntensity = 0.5 * Math.min(1, s.E / 150);
        plus.visible = minus.visible = s.E > 0;
        if (!s.off) { acc += dt * 6 * s.k; while (acc >= 1 && pairs.length < cap) { acc -= 1;
          const y = (rnd() - 0.5) * 1.1, x = (rnd() - 0.5) * 2 * (PXL - 0.3), z = (rnd() - 0.5) * 0.8, lost = rnd() > p.r;
          const tr = Math.min((PY - y) / vd, (y + PY) / vd);
          pairs.push({ x, y, z, yp: y, yn: y, lost, tl: lost ? tr * (0.15 + 0.8 * rnd()) : 1e9, age: 0, fl: -1 }); } if (acc > 1) acc = 1; }
        let a = 0, b = 0, c = 0;
        for (let i = pairs.length - 1; i >= 0; i--) {
          const q = pairs[i]; q.age += dt;
          if (q.fl >= 0) { q.fl += dt; if (q.fl > 0.35) { pairs.splice(i, 1); continue; } fl.put(c++, q.x, (q.yp + q.yn) / 2, q.z, 1 - q.fl / 0.35); continue; }
          if (s.E > 0) { q.yp = Math.max(-PY + 0.1, q.yp - vd * dt); q.yn = Math.min(PY - 0.1, q.yn + vd * dt); }
          if (q.lost && q.age > q.tl) { q.fl = 0; continue; }
          if (s.off && !q.lost && s.E === 0 && q.age > 1.5) { q.fl = 0; continue; }
          const pd = q.yp <= -PY + 0.1, nd = q.yn >= PY - 0.1;
          if (pd && nd) { pairs.splice(i, 1); continue; }
          if (!pd) pos.put(a++, q.x + 0.02 * Math.sin(9 * t + i), q.yp, q.z);
          if (!nd) neg.put(b++, q.x + 0.02 * Math.cos(8 * t + i), q.yn, q.z);
        }
        pos.flush(a); neg.flush(b); fl.flush(c);
        needle += (p.i / (2.2 * p.f.I) - needle) * Math.min(1, dt * 2.5);
        meter.needle(clamp(needle, 0, 1));
      },
    };
  },
};
