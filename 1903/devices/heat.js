// 1903 lab, device "heat": Curie and Laborde's radium heat (film seg 4 beat 5: the sealed tube of radium-barium chloride, the Bunsen ice
// calorimeter whose mercury thread runs 2.5 cm an hour, the gram of water brought to the boil every hour).  The reader picks the salt,
// how much of it, how long the tube has been sealed (radon and its daughters growing in), and can open the tube to let the radon out.
// Numbers: ../physics.js (from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, fix, mats, mesh, box, cyl, glow, points, polyline, rng } from "./kit.js";

const N = P.nuclides, C = P.constants, HT = P.heat, Q4 = P.printed_totals.four_alpha_Q_MeV, AW = P.atomic_weights;
const A_RA = (Math.LN2 / N.Ra226.T_s) * C.N_A / N.Ra226.mass_u;                          // decays per second in 1 g of radium
const CAL_PER_MEV = A_RA * C.e_C * 1e6 * 3600 / C.cal_J;                                // cal per hour per gram for 1 MeV a decay (5.042)
const RA_IN_RACL2 = N.Ra226.mass_u / (N.Ra226.mass_u + 2 * AW.Cl);                       // 0.761
const ICE_CAL = HT.ice_fusion_J_per_g / C.cal_J;                                        // 79.7 cal per gram of ice
const THREAD = HT.mercury_cm_per_h / HT.salt_cal_per_h;                                 // cm per calorie, their calorimeter (INFERRED)
const radon = (days) => 1 - Math.pow(2, -(days * C.day_s) / N.Rn222.T_s);              // radon (and its quick daughters) grown in
const perGram = (days, open) => CAL_PER_MEV * (Q4.Ra226 + (open ? 0 : (Q4.Rn222 + Q4.Po218 + Q4.Po214) * radon(Math.max(0, days))));
const FRAC = { ba: HT.RaCl2_fraction, pure: 1 };
const TIME = 900;                                                                        // DRAWN: the scene runs 900 times faster than life

function physics(s) {
  const ra = Math.max(0, s.mass) * (FRAC[s.salt] ?? FRAC.ba) * RA_IN_RACL2, pg = perGram(s.days, s.open), heat = ra * pg;
  return { ra, pg, heat, thread: heat * THREAD, ice: heat / ICE_CAL, boil_h: HT.water_cal_per_g_100K / heat };
}
const dur = (h) => (!isFinite(h) ? "–" : h < 1 ? zh(`每 ${(60 * h).toFixed(0)} 分钟一次`, `every ${(60 * h).toFixed(0)} min`) : zh(`每 ${h.toFixed(1)} 小时一次`, `every ${h.toFixed(1)} h`));

export default {
  id: "1903-heat",
  title: { zh: "镭自己放热：冰量热计里的一管盐", en: "Radium gives off heat: a tube of salt in an ice calorimeter" },
  view: { pos: [3.5, 8, 30], target: [3.5, 4.6, 0], fov: 30, min: 10, max: 70, half: [11.5, 6] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke="#cfe2ee" stroke-width="2" stroke-opacity="0.7">
    <rect x="120" y="40" width="90" height="150" rx="12"/><rect x="148" y="30" width="34" height="120" rx="10" fill="#e9eef2" fill-opacity="0.15"/>
    <rect x="156" y="100" width="18" height="40" rx="6" fill="#9fc3ff" fill-opacity="0.6" stroke="none"/>
    <line x1="210" y1="175" x2="340" y2="175"/><line x1="210" y1="175" x2="280" y2="175" stroke="#d8d8e0" stroke-width="5" stroke-opacity="1"/>
    <rect x="300" y="60" width="40" height="60" rx="4"/><line x1="320" y1="40" x2="320" y2="110" stroke="#ffa64d"/></svg>`,
  controls: [
    { type: "seg", id: "salt", label: { zh: "管里的盐", en: "Salt in the tube" }, value: "ba",
      options: [{ v: "ba", label: { zh: "含镭的氯化钡（约 1/6 是氯化镭）", en: "Radium-barium chloride (about 1/6 radium chloride)" } },
        { v: "pure", label: { zh: "纯氯化镭", en: "Pure radium chloride" } }] },
    { type: "slider", id: "mass", label: { zh: "盐有多少", en: "How much salt" }, min: 0.01, max: 2, step: 0.01, value: 1, fmt: (v) => v.toFixed(2) + (LANG === "zh" ? " 克" : " g") },
    { type: "slider", id: "days", label: { zh: "封管以后过了几天", en: "Days since the tube was sealed" }, min: 0, max: 60, step: 0.5, value: 30, fmt: (v) => v + (LANG === "zh" ? " 天" : " d") },
    { type: "toggle", id: "open", value: false, label: { zh: "打开管子：让氡跑掉", en: "Open the tube: let the radon out" },
      labelOn: { zh: "管子开着，氡跑掉了（再点一下封上）", en: "Tube open, the radon is gone (tap to seal)" } },
  ],
  readouts: [
    { id: "heat", label: { zh: "这管盐每小时放热（模型）", en: "Heat from this tube per hour (model)" }, cls: "gold" },
    { id: "ra", label: { zh: "管里的镭", en: "Radium in the tube" } },
    { id: "pg", label: { zh: "每克镭每小时放的热", en: "Heat per gram of radium per hour" } },
    { id: "thread", label: { zh: "量热计里的水银柱", en: "Mercury thread of the calorimeter" } },
    { id: "ice", label: { zh: "每小时化掉的冰", en: "Ice melted per hour" } },
    { id: "boil", label: { zh: "把 1 克水从 0 °C 烧到 100 °C", en: "1 g of water from 0 °C to 100 °C" } },
  ],
  read(s) {
    const ph = physics(s);
    return {
      heat: fix(ph.heat, ph.heat < 10 ? 2 : 1) + zh(" 卡", " cal"),
      ra: fix(1000 * ph.ra, 0) + zh(" 毫克", " mg"),
      pg: zh(`模型 ${fix(ph.pg, 0)} 卡 · 他们量的约 ${HT.per_g_Ra_printed} 卡`, `model ${fix(ph.pg, 0)} cal · measured about ${HT.per_g_Ra_printed} cal`),
      thread: fix(ph.thread, 2) + zh(" 厘米/小时", " cm per hour"),
      ice: fix(ph.ice, 3) + zh(" 克", " g"),
      boil: dur(ph.boil_h),
    };
  },
  foot: {
    zh: "实测：居里和拉博德，C. R. 136（1903）第 673–675 页：1 克含镭的氯化钡每小时约放 14 小卡，按放射性估计约六分之一是氯化镭。用本生冰量热计时，这份盐让水银柱每小时走 2.5 厘米。热电偶量到它比纯氯化钡热 1.5 度（两管都是纯氯化钡时只差百分之一度）。他们的结论：「1 克镭每小时放热的量级是 100 小卡」（第 675 页）。算的（附录 A）：1 克镭每秒衰变 3.66 × 10<sup>10</sup> 次，每次放 4.87 MeV，合每小时 24.6 卡。封着的管里氡（半衰期 3.82 天）和它后面三代跟上来以后，一共 4 个 α、24.41 MeV，每小时 123 卡。他们的 14 卡按 1/6 和镭占氯化镭 76.1 % 换算是每克镭 110 卡，落在 25 和 123 之间。模型：α 和反冲的能量全留在盐里，β 和 γ 不算。氡后面那三代当作立刻跟上氡。管子打开就当氡全跑掉。水银柱的速度按他们那一个读数成比例地放大缩小（推断）。冰的熔化热 79.7 卡每克是今天的手册值。示意：画面里的时间比实际快 900 倍，氡原子的个数也是画的。",
    en: "Measured: Curie and Laborde, C. R. 136 (1903) pp.673-675: 1 g of radium-barium chloride gave about 14 cal an hour, and by its activity about one sixth of it was radium chloride; in a Bunsen ice calorimeter this salt moved the mercury thread 2.5 cm an hour; a thermocouple found it 1.5 degrees warmer than pure barium chloride (a hundredth of a degree with pure barium chloride in both tubes). Their conclusion: '1 g of radium gives off heat of the order of 100 small calories an hour' (p.675). Computed (appendix A): 1 g of radium decays 3.66 × 10<sup>10</sup> times a second, 4.87 MeV each time, 24.6 cal an hour; in a sealed tube, once radon (half-life 3.82 d) and the three after it have caught up, 4 alphas and 24.41 MeV, 123 cal an hour. Their 14 cal, divided by 1/6 and by radium's 76.1 % of radium chloride, is 110 cal per gram of radium, between 25 and 123. Model: all alpha and recoil energy stays in the salt, betas and gammas are left out; the three after radon are taken to follow it at once; an open tube loses all its radon; the thread speed is scaled in proportion from their one reading (inferred); ice melts at 79.7 cal per gram (a modern handbook value). Drawn: the scene runs 900 times faster than life, and the radon atoms are a sketch.",
  },

  create(ctx) {
    const { scene } = ctx, M = mats(), R = rng(1903);
    const S = (o) => new THREE.MeshStandardMaterial(o);
    scene.add(box(30, 0.6, 12, M.dark, 1, -0.3, -1));
    // ---- the Bunsen ice calorimeter (x = -3): outer glass vessel, the ice mantle round the inner tube, the radium ampoule inside ----
    const CX = -3;
    scene.add(cyl(3.2, 3.2, 9, M.glass, CX, 4.8, 0, 40)); scene.add(mesh(new THREE.TorusGeometry(3.2, 0.06, 6, 60), M.rim, CX, 9.3, 0).rotateX(Math.PI / 2));
    const ice = cyl(2.3, 2.3, 6.5, S({ color: 0xf4f8ff, transparent: true, opacity: 0.38, roughness: 0.3, depthWrite: false }), CX, 4.6, 0, 36); scene.add(ice);
    const melt = cyl(1.0, 1.0, 6.3, S({ color: 0x8fb8ff, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false }), CX, 4.6, 0, 32); scene.add(melt);
    scene.add(cyl(0.85, 0.85, 9.5, M.glass, CX, 6.2, 0, 24));
    const amp = new THREE.Group(); amp.position.set(CX, 2.6, 0); scene.add(amp);
    amp.add(cyl(0.55, 0.55, 2.6, M.glass, 0, 1.3, 0, 20)); amp.add(mesh(new THREE.SphereGeometry(0.55, 20, 10, 0, 6.283, Math.PI / 2, Math.PI / 2), M.glass, 0, 0, 0));
    const saltMat = S({ color: 0xe8ecf2, roughness: 0.6, emissive: new THREE.Color(0x7fa6ff), emissiveIntensity: 0.6 });
    const saltLump = cyl(0.48, 0.48, 1.0, saltMat, 0, 0.4, 0, 20); amp.add(saltLump);
    const tip = cyl(0.05, 0.55, 0.7, M.glass, 0, 2.95, 0, 16); amp.add(tip);
    const halo = glow(0x8fb0ff, 2.2, 0.35); halo.position.set(0, 0.5, 0); amp.add(halo);
    // the stem with the mercury thread (to the right of the vessel, horizontal), a scale along it
    const SY = 1.2, SX0 = CX + 3.2, SLEN = 13;
    scene.add(cyl(0.18, 0.18, SLEN, M.glass, SX0 + SLEN / 2, SY, 0, 12).rotateZ(Math.PI / 2));
    const hg = cyl(0.12, 0.12, 1, S({ color: 0xd8d8e0, metalness: 0.95, roughness: 0.15 }), SX0, SY, 0, 10); hg.rotation.z = Math.PI / 2; scene.add(hg);
    for (let k = 0; k <= 12; k++) scene.add(box(0.06, k % 2 ? 0.25 : 0.45, 0.04, M.chalk, SX0 + 0.5 + k, SY - 0.45, 0.2));
    // a small beaker of water with a thermometer (x = 8): its column runs 0 -> 100 and starts again (one gram brought to the boil)
    const BX = 8.5;
    scene.add(cyl(1.4, 1.3, 3, M.glass, BX, 1.5, 0, 28)); scene.add(cyl(1.3, 1.2, 2.2, S({ color: 0x6f9fd8, transparent: true, opacity: 0.35, depthWrite: false }), BX, 1.15, 0, 28));
    scene.add(cyl(0.16, 0.16, 7, M.glass, BX, 4.6, 0, 10)); scene.add(mesh(new THREE.SphereGeometry(0.26, 12, 8), S({ color: 0xff6a3a, emissive: new THREE.Color(0x802010) }), BX, 1.1, 0));
    const col = cyl(0.08, 0.08, 1, S({ color: 0xff6a3a, emissive: new THREE.Color(0x802010) }), BX, 1.6, 0, 8); scene.add(col);
    for (const y of [1.5, 7.5]) scene.add(box(0.5, 0.05, 0.05, M.chalk, BX + 0.3, y, 0.1));        // 0 and 100 marks
    // radon atoms in the ampoule: violet dots, their number follows the ingrowth; when the tube is open they rise out of it
    const NR = [18, 30, 46][ctx.tier], rn = points(NR, COL.RN, 0.22); scene.add(rn.obj);
    const rp = Array.from({ length: NR }, () => ({ x: (R() - 0.5) * 0.7, y: 1 + R() * 1.4, z: (R() - 0.5) * 0.7, vx: R() - 0.5, vy: R() - 0.5, vz: R() - 0.5, out: 0 }));
    const flash = points(16, 0xfff0c0, 0.25); scene.add(flash.obj);
    let threadL = 0, temp = 0, meltR = 1.0, lastSig = "";
    return {
      update(dt, t, s) {
        const ph = physics(s), hours = dt * TIME / 3600;
        // the thread advances by the computed cm per hour; at the end of the stem it is drawn back (the vessel would be reset)
        threadL += ph.thread * hours; if (threadL > SLEN - 1) threadL = 0;
        hg.scale.y = Math.max(0.05, 0.5 + threadL); hg.position.x = SX0 + (0.5 + threadL) / 2;
        meltR = 1.0 + 1.2 * (threadL / (SLEN - 1)); melt.scale.set(meltR, 1, meltR);
        // the water: degrees per hour = heat (cal/h) / 1 g
        temp += ph.heat * hours; if (temp > 100) temp = 0;
        const h = 6 * temp / 100; col.scale.y = Math.max(0.02, h); col.position.y = 1.5 + h / 2;
        // salt brightness grows a little with the radium in it (DRAWN)
        saltMat.emissiveIntensity = 0.25 + 0.5 * Math.min(1, ph.ra / 0.2); halo.material.opacity = 0.12 + 0.35 * Math.min(1, ph.ra / 0.2);
        tip.visible = !s.open;
        const nIn = s.open ? 0 : Math.round(NR * (1 - Math.pow(2, -(Math.max(0, s.days) * C.day_s) / N.Rn222.T_s)));
        let k = 0;
        for (let i = 0; i < NR; i++) {
          const p = rp[i];
          if (i < nIn) { p.out = 0; p.x += p.vx * dt * 0.8; p.y += p.vy * dt * 0.8; p.z += p.vz * dt * 0.8;
            if (Math.hypot(p.x, p.z) > 0.42) { p.vx *= -1; p.vz *= -1; } if (p.y < 1.0 || p.y > 2.5) p.vy *= -1; rn.set(k++, CX + p.x, 2.6 + p.y, p.z); }
          else if (s.open && p.out < 3) { p.out += dt; rn.set(k++, CX + p.x * (1 + p.out), 2.6 + 2.5 + p.out * 2.2, p.z * (1 + p.out)); }
          else { p.out = s.open ? 3 : 0; }
        }
        rn.flush(k);
        const sig = s.salt + s.open; if (sig !== lastSig) { lastSig = sig; threadL = 0; temp = 0; }
        // alpha flashes in the salt, rate grows with the heat (DRAWN)
        let m = 0; for (let i = 0; i < 16; i++) if (Math.random() < Math.min(0.5, ph.heat / 60)) flash.set(m++, CX + (Math.random() - 0.5) * 0.8, 2.7 + Math.random() * 0.8, (Math.random() - 0.5) * 0.8);
        flash.flush(m);
      },
    };
  },
};
