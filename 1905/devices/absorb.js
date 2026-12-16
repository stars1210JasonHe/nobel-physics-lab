// 1905 lab, device "absorb": what stops cathode rays is the mass on each square centimetre (film e1, e3; Hertz's leaf u4).  Three beams,
// three foils (aluminium, silver, gold), three phosphor screens.  The reader sets the voltage (the rays' speed), the aluminium foil's
// thickness, and whether the other two are equally thick or equally heavy per square centimetre.  Numbers: ../physics.js (made
// from ../physics.json, checked by ../verify_lab.py): Lenard's ratio 3200 and his Table XXXVI (Ann. d. Phys. 12, 1903); NIST densities.
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, kappa, pct, dots, glowSprite, label, mats, meshAt } from "./kit.js";

const RHO = P.density_g_per_cm3;
const MET = [{ id: "Al", rho: RHO.Al, col: 0xc9ced3, css: "#d8dde2" }, { id: "Ag", rho: RHO.Ag, col: 0xe8e8ec, css: "#eeeeee" }, { id: "Au", rho: RHO.Au, col: 0xe2b452, css: "#e6be62" }];
const physics = (s) => {
  const kv = Math.max(4, +s.kv || 30), dAl = Math.max(0.05, +s.d || 1), same = s.mode === "mass" ? "mass" : "thick";
  const k = kappa(kv * 1000);
  return { kv, k, rows: MET.map((m) => { const d = same === "mass" ? dAl * RHO.Al / m.rho : dAl, md = d * 1e-4 * m.rho; return { ...m, d, md, T: Math.exp(-k * md) }; }) };
};

export default {
  id: "1905-absorb",
  title: { zh: "挡住射线的，是每平方厘米上的质量", en: "What stops the rays is the mass on each square centimetre" },
  view: { pos: [-0.45, 1.6, 14], target: [-0.45, 0, 0], fov: 32, min: 4, max: 28, half: [4.7, 2.7] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <g stroke="#9fd3ff" stroke-dasharray="3 7"><line x1="40" y1="60" x2="200" y2="60"/><line x1="40" y1="120" x2="200" y2="120"/><line x1="40" y1="180" x2="200" y2="180"/></g>
    <rect x="198" y="45" width="5" height="30" fill="#d8dde2" stroke="none"/><rect x="198" y="105" width="5" height="30" fill="#eeeeee" stroke="none"/><rect x="198" y="165" width="5" height="30" fill="#e6be62" stroke="none"/>
    <g stroke="#9fd3ff" stroke-dasharray="3 7"><line x1="205" y1="60" x2="330" y2="60"/><line x1="205" y1="120" x2="290" y2="120" stroke-opacity="0.5"/></g>
    <circle cx="340" cy="60" r="12" fill="#6dff7a" opacity="0.7" stroke="none"/><circle cx="340" cy="120" r="12" fill="#6dff7a" opacity="0.3" stroke="none"/><circle cx="340" cy="180" r="12" fill="#6dff7a" opacity="0.08" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "kv", label: { zh: "管子两端的电压（定射线的快慢）", en: "Voltage across the tube (sets the rays' speed)" }, min: 4, max: 30, step: 0.5, value: 30, fmt: (v) => v + " kV" },
    { type: "seg", id: "mode", label: { zh: "三层金属一样的是", en: "The three metal layers are equal in" }, value: "thick",
      options: [{ v: "thick", label: { zh: "厚度", en: "Thickness" } }, { v: "mass", label: { zh: "每平方厘米的质量", en: "Mass per cm²" } }] },
    { type: "slider", id: "d", label: { zh: "铝箔的厚度", en: "Thickness of the aluminium" }, min: 0.1, max: 5, step: 0.05, value: 1, fmt: (v) => v.toFixed(2) + " µm" },
  ],
  readouts: [
    { id: "Al", label: { zh: "铝：厚度 · 每平方厘米 · 穿过", en: "Aluminium: thickness · per cm² · through" }, cls: "gold" },
    { id: "Ag", label: { zh: "银：厚度 · 每平方厘米 · 穿过", en: "Silver: thickness · per cm² · through" } },
    { id: "Au", label: { zh: "金：厚度 · 每平方厘米 · 穿过", en: "Gold: thickness · per cm² · through" } },
    { id: "k", label: { zh: "这个速度下，吸收本领除以密度", en: "At this speed, absorbing power over density" } },
  ],
  read(s) {
    const ph = physics(s), out = ph.kv > 30;
    const o = {};
    for (const r of ph.rows) o[r.id] = `${r.d.toPrecision(3)} µm · ${(r.md * 1000).toPrecision(3)} mg/cm² · ${out ? "–" : pct(r.T)}`;
    o.k = out ? zh("超出勒纳德表的范围（4 到 30 kV）", "outside Lenard's table (4 to 30 kV)") : Math.round(ph.k).toLocaleString("en-US") + " cm²/g";
    return o;
  },
  foot: {
    zh: "勒纳德：射线被挡多少，只看重量，按质量成正比。这是第一级近似，氢和含氢的东西挡得略多（诺贝尔演讲第 112 页）。同样厚的铝、银、金，金挡得最多。同样重的三层，影子一样深（第 112 到 113 页）。模型：穿过的比例 = exp(−κρd)，ρd 是每平方厘米的质量。κ 在约 3 万伏（光速的三分之一）时取勒纳德的 3200 cm²/g（Ann. d. Phys. 12，1903，第 730 页）。别的电压按他表 XXXVI 里空气的吸收随速度变（第 732 页，又见第 714 页注：空气和铝随速度变得差不多一样），在 4000 伏和 3 万伏之间按幂律插值，是推断。电压越低，射线越慢，越容易被挡住（演讲第 127 页）。只数还保持全速的射线。层厚了，这个式子就不对了。密度用今天的值（NIST）：铝 2.699，银 10.50，金 19.32 g/cm³。画面：箔的厚度放大了很多，不按比例。蓝点是否穿过，按各自的随机数和穿过的比例抽，所以平均下来穿过的份数就是算出的比例。荧光屏的亮度画成比例的 0.5 次方，好让弱光也看得见。",
    en: "Lenard: how much of the rays is stopped depends only on the weight, in proportion to the mass; a first approximation, hydrogen and things that contain it stop slightly more (Nobel lecture p.112). Of equal thicknesses of aluminium, silver and gold, gold stops the most; equal weights cast equal shadows (pp.112-113). Model: the share getting through = exp(−κρd), ρd the mass per cm². κ at about 30 000 V (a third of the speed of light) is Lenard's 3200 cm²/g (Ann. d. Phys. 12, 1903, p.730); at other voltages it changes as air's absorption does in his Table XXXVI (p.732; p.714 note: air and aluminium change with speed in nearly the same way), interpolated as a power of the voltage between 4000 and 30 000 V: inferred. The lower the voltage, the slower the rays and the more easily they are stopped (lecture p.127). Only rays still at full speed are counted; for thick layers the formula no longer holds. Densities are today's (NIST): aluminium 2.699, silver 10.50, gold 19.32 g/cm³. Drawn: the foils' thickness is greatly exaggerated, not to scale; each blue dot gets through if its own random number is below the computed share, so on average the share of dots that pass is the computed one; the screens' brightness is painted as the share to the power 0.5 so that weak light still shows.",
  },

  create(ctx) {
    const { scene } = ctx, M = mats();
    const XG = -3.9, XF = 0, XS = 3.6, YS = [1.75, 0, -1.75];
    const rows = MET.map((m, i) => {
      const y = YS[i];
      const gun = meshAt(new THREE.CylinderGeometry(0.32, 0.32, 0.7, 24), M.cap, XG - 0.35, y, 0); gun.rotation.z = Math.PI / 2; scene.add(gun);
      const foil = meshAt(new THREE.BoxGeometry(1, 1.1, 1.1), new THREE.MeshStandardMaterial({ color: m.col, metalness: 0.85, roughness: 0.3, emissive: m.col, emissiveIntensity: 0.12 }), XF, y, 0); scene.add(foil);
      const sm = new THREE.MeshStandardMaterial({ color: 0x2a3a30, roughness: 0.8, emissive: COL.PHOS, emissiveIntensity: 0.03, side: THREE.DoubleSide });
      const scB = meshAt(new THREE.BoxGeometry(0.06, 1.2, 1.2), sm, XS, y, 0); scene.add(scB);
      const g = glowSprite(COL.PHOS, 1.1); g.position.set(XS - 0.1, y, 0.0); scene.add(g);
      const tag = label(m.id, 0.42, m.css); tag.position.set(XF, y + 0.85, 0); scene.add(tag);
      return { foil, sm, g, y, glow: 0 };
    });
    const NPR = [26, 44, 64][ctx.tier] || 44, NMAX = 64;
    const P3 = dots(3 * NMAX, 0.13); scene.add(P3);
    const pp = P3.geometry.attributes.position.array, pc = P3.geometry.attributes.color.array;
    let seed = 1903; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const D = []; for (let i = 0; i < 3 * NMAX; i++) { const x = XG + rnd() * (XS - XG); D.push({ x, u: rnd(), dy: (rnd() - 0.5) * 0.5, dz: (rnd() - 0.5) * 0.5, stop: -1, past: x > XF }); }
    const blue = new THREE.Color(COL.ELEC);
    let n = NPR;
    return {
      setTier(t) { n = [26, 44, 64][t] || 26; },
      update(dt, t, s) {
        const ph = physics(s), vD = 2 + 6 * Math.min(1, ph.kv / 30);
        ph.rows.forEach((r, i) => {
          const R = rows[i], w = Math.min(0.9, 0.04 + 0.11 * r.d);                // DRAWN: thickness exaggerated
          R.foil.scale.x += (w - R.foil.scale.x) * Math.min(1, dt * 5);
          R.glow += (Math.sqrt(r.T) - R.glow) * Math.min(1, dt * 3);
          R.g.material.opacity = 0.95 * R.glow; R.sm.emissiveIntensity = 0.03 + 0.5 * R.glow;
          for (let k = 0; k < NMAX; k++) {
            const q = D[i * NMAX + k], o = 3 * (i * NMAX + k);
            if (k >= n) { pc[o] = pc[o + 1] = pc[o + 2] = 0; continue; }
            let a = 1;
            if (q.stop >= 0) { q.stop += dt; a = Math.max(0, 1 - q.stop / 0.4); if (q.stop > 0.4) { q.stop = -1; q.past = false; q.x = XG; q.u = rnd(); } }
            else {
              q.x += vD * dt;
              if (!q.past && q.x >= XF - R.foil.scale.x / 2) { q.past = true; if (q.u > r.T) { q.stop = 0; q.x = XF - R.foil.scale.x / 2 + rnd() * R.foil.scale.x; } }
              if (q.x > XS - 0.05) { q.x = XG; q.past = false; q.u = rnd(); }
            }
            pp[o] = q.x; pp[o + 1] = R.y + q.dy * 0.6; pp[o + 2] = q.dz * 0.6;
            pc[o] = blue.r * a; pc[o + 1] = blue.g * a; pc[o + 2] = blue.b * a;
          }
        });
        P3.geometry.attributes.position.needsUpdate = P3.geometry.attributes.color.needsUpdate = true;
      },
    };
  },
};
