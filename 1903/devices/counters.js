// 1903 lab, device "counters": two dishes and two counters (film seg 5 beat 16), with the decay law of the derivation (seg 6): the same
// weight of radium (or polonium) and of uranium, and how the count of each changes over the years.  The reader sets the weight, the
// sample and the time.  Numbers: ../physics.js (from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, sci, fix, mats, mesh, box, cyl, glow, points, polyline, rng } from "./kit.js";

const N = P.nuclides, C = P.constants, SAID = P.counters.said, Y = C.year_s, LN2 = Math.LN2;
const spec = (n) => (LN2 / n.T_s) * C.N_A / n.mass_u;                                  // decays per second per gram of the pure nuclide
const A_RA = spec(N.Ra226), A_PO = spec(N.Po210);
// per gram of natural uranium: abundances are atom fractions, mean atomic mass from them
const M_NAT = ["U238", "U234", "U235"].reduce((m, k) => m + N[k].abundance_pct / 100 * N[k].mass_u, 0);
const actA = (k) => Math.LN2 / N[k].T_s * C.N_A * N[k].abundance_pct / 100 / M_NAT;
const A_U = 2 * actA("U238") + actA("U235");                                           // U-238 + U-234 (in equilibrium) + U-235
const lPb = LN2 / N.Pb210.T_s, lPo = LN2 / N.Po210.T_s;
// alphas per second per gram of radium sealed at t = 0 (freshly purified): radium, radon and its two alpha daughters, then Po-210 via Pb-210
function radiumAlphas(ty) {
  const ts = ty * Y, ra = A_RA * Math.pow(2, -ts / N.Ra226.T_s), g = 1 - Math.pow(2, -ts / N.Rn222.T_s);
  const po = 1 - (lPo * Math.exp(-lPb * ts) - lPb * Math.exp(-lPo * ts)) / (lPo - lPb);
  return ra * (1 + 3 * g + po);
}
function physics(s) {
  const m = Math.max(0, s.mg) / 1000, ty = Math.max(0, s.t);
  const left = s.nuc === "po" ? m * A_PO * Math.pow(2, -ty * Y / N.Po210.T_s) : m * radiumAlphas(ty);
  const frac = s.nuc === "po" ? Math.pow(2, -ty * Y / N.Po210.T_s) : Math.pow(2, -ty * Y / N.Ra226.T_s);
  const right = m * A_U;
  return { left, right, ratio: left / right, frac, ty };
}
const pct = (f) => (f > 0.999 ? (100 * f).toFixed(3) : f > 0.01 ? (100 * f).toFixed(1) : (100 * f).toPrecision(2)) + " %";

export default {
  id: "1903-counters",
  title: { zh: "镭为什么比铀强那么多：两个计数器", en: "Why radium is so much stronger than uranium: two counters" },
  view: { pos: [0, 8, 36], target: [0, 7.6, 0], fov: 30, min: 12, max: 80, half: [11, 9.8] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke="#cfa64e" stroke-width="2">
    <rect x="70" y="60" width="90" height="60" fill="#3a3a42"/><rect x="240" y="60" width="90" height="60" fill="#3a3a42"/>
    <circle cx="115" cy="90" r="18" stroke="#ede6d6"/><line x1="115" y1="90" x2="128" y2="76" stroke="#ffa64d"/>
    <circle cx="285" cy="90" r="18" stroke="#ede6d6"/><line x1="285" y1="90" x2="270" y2="98" stroke="#ffa64d"/>
    <ellipse cx="115" cy="190" rx="40" ry="10" fill="#c9c2b0" stroke="none"/><ellipse cx="285" cy="190" rx="40" ry="10" fill="#2f2c28" stroke="none"/>
    <g stroke="#ffa64d"><line x1="110" y1="180" x2="100" y2="140"/><line x1="118" y1="180" x2="124" y2="136"/><line x1="125" y1="180" x2="140" y2="146"/></g></svg>`,
  controls: [
    { type: "seg", id: "nuc", label: { zh: "左边的盘子", en: "Left dish" }, value: "ra",
      options: [{ v: "ra", label: { zh: "镭（刚提纯，封好）", en: "Radium (just purified, sealed)" } }, { v: "po", label: { zh: "钋（刚分出来）", en: "Polonium (just separated)" } }] },
    { type: "slider", id: "mg", label: { zh: "每个盘子里放多少", en: "Weight in each dish" }, min: 1, max: 1000, step: 1, value: 10, fmt: (v) => v + (LANG === "zh" ? " 毫克" : " mg") },
    { type: "slider", id: "t", label: { zh: "过了多少年", en: "Years later" }, min: 0, max: 10, step: 0.05, value: 0, fmt: (v) => v.toFixed(2) + (LANG === "zh" ? " 年" : " y") },
  ],
  readouts: [
    { id: "left", label: { zh: "左边每秒放出的 α", en: "Left dish: α per second" }, cls: "gold" },
    { id: "right", label: { zh: "右边（天然铀）每秒放出的 α", en: "Right dish (natural uranium): α per second" } },
    { id: "ratio", label: { zh: "左边是铀的几倍", en: "Left ÷ uranium" }, cls: "gold" },
    { id: "frac", label: { zh: "左边原来的原子还剩", en: "Left: atoms left of the start" } },
    { id: "half", label: { zh: "半衰期：今天的值 · 当年说的", en: "Half-life: today · as said then" } },
    { id: "e", label: { zh: "每个 α 的能量：左 · 铀-238", en: "Energy of each α: left · U-238" } },
  ],
  read(s) {
    const ph = physics(s), po = s.nuc === "po";
    const eU = N.U238.Qa_MeV * N.Th234.mass_u / (N.Th234.mass_u + N.He4.mass_u);
    return {
      left: sci(ph.left, 2),
      right: sci(ph.right, 2),
      ratio: sci(ph.ratio, 2),
      frac: pct(ph.frac),
      half: po ? zh(`138.4 天 · ${SAID.Po210_days} 天（1905）`, `138.4 d · ${SAID.Po210_days} d (1905)`)
        : zh(`1600 年 · ${SAID.Ra_1911_years} 年（1911）`, `1600 y · ${SAID.Ra_1911_years} y (1911)`),
      e: `${(po ? N.Po210.alpha_line_MeV : N.Ra226.alpha_line_MeV).toFixed(2)} · ${eU.toFixed(2)} MeV`,
    };
  },
  foot: {
    zh: "当年说的：贝克勒尔 1903 年说镭比铀强约一百万倍，皮埃尔·居里 1905 年说两百万倍，居里夫人 1911 年说同样重的铀的约五百万倍。钋「140 天减少一半」（皮埃尔·居里 1905），镭「2000 年减少一半」（居里夫人 1911）。算的（附录 A.4，IAEA 半衰期）：每秒衰变数 = ln2 ÷ 半衰期 × 原子数。1 克镭每秒 3.66 × 10<sup>10</sup> 次。1 克天然铀里铀-238 和跟它平衡的铀-234 各 12 346 次，加上铀-235 的 576 次，一共 25 268 次，比值 1.45 × 10<sup>6</sup>。按同样多的原子比，镭对铀-238 是 2.79 × 10<sup>6</sup>，就是两个半衰期之比。刚提纯的镭封起来，几个星期里氡和它后面两代放 α 的子体跟上来，α 变成 4 倍，比值到 5.8 × 10<sup>6</sup>。再往后铅-210（22.2 年）慢慢生出钋-210，第 5 个 α 一点点加进来。镭和铀每个 α 的能量差不多，差的是每秒的个数。当年三个人量的都是空气的电离电流，不是 α 的个数，只能比量级。示意：计数器上的指针按每秒个数的对数画。后面的曲线是左边每秒的 α 数在 10 年里怎么变，最高处画满。左边闪光的快慢是画的，铀那边要放大一百多万倍才能看到同样快。",
    en: "Said then: Becquerel 1903, radium about a million times stronger than uranium; Pierre Curie 1905, two million; Marie Curie 1911, about five million times an equal weight of uranium; polonium 'diminishes by one-half in 140 days' (P. Curie 1905); radium 'disappears by half in 2,000 years' (M. Curie 1911). Computed (appendix A.4, IAEA half-lives): decays per second = ln2 ÷ half-life × number of atoms. 1 g of radium, 3.66 × 10<sup>10</sup> a second; 1 g of natural uranium, 12 346 each from U-238 and the U-234 in equilibrium with it, plus 576 from U-235, 25 268 in all: a ratio of 1.45 × 10<sup>6</sup>. Atom for atom, radium against U-238 is 2.79 × 10<sup>6</sup>, the ratio of the two half-lives. Freshly purified radium, sealed: within weeks radon and its two alpha-giving daughters catch up, four times the alphas, a ratio of 5.8 × 10<sup>6</sup>; later lead-210 (22.2 y) slowly makes polonium-210, a fifth alpha creeping in. Each α of radium and of uranium carries about the same energy; the difference is how many come each second. All three men measured the ionisation current of air, not the number of alphas, so only the order of magnitude compares. Drawn: the counter needles follow the logarithm of the rate; the curve behind is the left dish's alphas per second over ten years, its highest value at the top; the flashes on the left are a sketch, and the uranium side would have to be sped up a million times to flash as often.",
  },

  create(ctx) {
    const { scene } = ctx, M = mats(), R = rng(1905);
    scene.add(box(30, 0.6, 12, M.wood, 0, -0.3, 0));
    const sides = [];
    for (const sx of [-1, 1]) {
      const x = sx * 6.5, o = {};
      scene.add(cyl(2.4, 2.0, 0.5, M.glass, x, 0.25, 2, 32));
      o.salt = cyl(2.0, 2.0, 0.16, new THREE.MeshStandardMaterial({ color: sx < 0 ? 0xe8ecf2 : 0x2f2c28, roughness: 0.7, emissive: new THREE.Color(sx < 0 ? 0x7fa6ff : 0x000000), emissiveIntensity: sx < 0 ? 0.5 : 0 }), x, 0.25, 2, 28);
      scene.add(o.salt);
      // the counter: a brass-framed dark box on a stand, a window at the bottom facing the dish, a dial with a needle on the front
      scene.add(cyl(0.25, 0.25, 6, M.brass, x + 3.2, 3, -1, 10));
      scene.add(box(6, 4.2, 3, M.ebonite, x, 8.2, -1)); scene.add(box(6.3, 0.3, 3.3, M.brass, x, 10.4, -1)); scene.add(box(6.3, 0.3, 3.3, M.brass, x, 6.0, -1));
      scene.add(mesh(new THREE.CircleGeometry(1.6, 40), M.chalk, x, 8.4, 0.52));
      for (let k = 0; k <= 12; k++) { const a = Math.PI * (1.25 - 1.5 * k / 12), tick = box(0.06, k % 3 ? 0.18 : 0.34, 0.02, M.dark, x + 1.35 * Math.cos(a), 8.4 + 1.35 * Math.sin(a), 0.54); tick.rotation.z = a - Math.PI / 2; scene.add(tick); }
      o.needle = new THREE.Group(); o.needle.position.set(x, 8.4, 0.58); scene.add(o.needle);
      o.needle.add(box(0.08, 1.3, 0.02, new THREE.MeshBasicMaterial({ color: COL.POS }), 0, 0.6, 0));
      o.win = glow(0xfff0c0, 2.4, 0); o.win.position.set(x, 5.7, 0.8); scene.add(o.win);
      o.flash = 0; o.acc = 0; o.x = x;
      sides.push(o);
    }
    // alpha tracks from each dish up toward the counter window
    const NT = [8, 14, 22][ctx.tier], tr = points(2 * NT, COL.ALPHA, 0.28); scene.add(tr.obj);
    const T = Array.from({ length: 2 * NT }, (_, i) => ({ side: i < NT ? 0 : 1, live: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0 }));
    // the curve behind: the left dish's alphas per second over 0..10 years, scaled to its largest value (top line), with a marker at the chosen time
    const GX = -9, GY = 12.3, GW = 18, GH = 4.2, NPT = 120;
    scene.add(box(GW + 0.6, GH + 0.6, 0.1, M.dark, GX + GW / 2, GY + GH / 2, -4));
    const ax = polyline(3, COL.DIM, 0.8); ax.set(0, GX, GY + GH, -3.9); ax.set(1, GX, GY, -3.9); ax.set(2, GX + GW, GY, -3.9); ax.flush(); scene.add(ax.obj);
    const curve = polyline(NPT, COL.GOLD, 0.95); scene.add(curve.obj);
    const flat = polyline(2, 0x8f8a7a, 0.8); flat.set(0, GX, GY + GH, -3.88); flat.set(1, GX + GW, GY + GH, -3.88); flat.flush(); scene.add(flat.obj);
    const dot = glow(COL.GOLD, 0.9, 1); scene.add(dot);
    let lastNuc = "", top = 1;
    const rateAt = (nuc, ty) => physics({ nuc, mg: 1, t: ty }).left;
    return {
      update(dt, t, s) {
        const ph = physics(s);
        if (s.nuc !== lastNuc) {
          lastNuc = s.nuc;
          const tys = Array.from({ length: NPT }, (_, i) => 10 * Math.pow(i / (NPT - 1), 2)), r = tys.map((ty) => rateAt(s.nuc, ty));
          top = Math.max(...r);
          tys.forEach((ty, i) => curve.set(i, GX + GW * ty / 10, GY + GH * r[i] / top, -3.85));
          curve.flush();
          sides[0].salt.material.color.setHex(s.nuc === "po" ? 0xc9c2b0 : 0xe8ecf2);
        }
        dot.position.set(GX + GW * Math.min(10, ph.ty) / 10, GY + GH * Math.min(1, rateAt(s.nuc, Math.min(10, ph.ty)) / top), -3.7);
        // needles: log10 of alphas per second, 0 to 12 across the dial (DRAWN scale)
        const rates = [ph.left, ph.right];
        sides.forEach((o, k) => {
          const lg = Math.max(0, Math.min(12, Math.log10(Math.max(1, rates[k])))), want = Math.PI * (1.25 - 1.5 * lg / 12) - Math.PI / 2;
          o.needle.rotation.z += (want - o.needle.rotation.z) * Math.min(1, dt * 4);
          // flashes: one per 2e7 alphas (DRAWN), at most 25 a second
          o.acc += dt * Math.min(25, rates[k] / 2e7);
          if (o.acc >= 1) { o.acc -= Math.floor(o.acc); o.flash = 1; const p = T.find((q) => q.side === k && !q.live); if (p) { p.live = true; p.x = o.x + (R() - 0.5) * 2.5; p.y = 0.5; p.z = 2 + (R() - 0.5) * 2; p.vx = (o.x - p.x) * 0.6; p.vy = 9; p.vz = (-0.6 - p.z) * 1.6; p.life = 0.6; } }
          o.flash = Math.max(0, o.flash - dt * 6); o.win.material.opacity = 0.85 * o.flash;
        });
        let n = 0;
        for (const p of T) { if (!p.live) continue; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.life <= 0 || p.y > 5.8) { p.live = false; continue; } tr.set(n++, p.x, p.y, p.z); }
        tr.flush(n);
      },
    };
  },
};
