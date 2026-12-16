// 1906 lab, device "cloud": Thomson's 1898 measurement of the charge of an ion (film beat b5; Phil. Mag. 46, 1898, pp.528-544).  Dust-free
// air with X-rays through it is made to expand suddenly; it cools, and water condenses on the ions, one drop on each.  The cloud sinks at a
// steady speed; from the speed, Stokes's formula gives the size of a drop, the water divided by one drop's water gives the number of drops =
// the number of ions, and the current through the gas divided by that number gives the charge of one ion.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).  Look: the film's (glass vessel, a lamp from the side,
// white drops on a dark ground, violet X-rays, gold ions).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, glassMat, rimMat, metalMat, glow, instanced, rng, sci } from "./kit.js";

const CL = P.cloud_1898, W = CL.worked_run, WIN = CL.expansion_window, U = P.units, NC = CL.nuclei_correction;
const E_HIS = W.e_printed_esu, E_FIN = CL.wall_correction.e_final_printed, E_NOW = P.modern.e_C;
const N_BG = W.n_before_printed / NC.count_ratio_printed;         // nuclei that are there without the rays (1/5.2 of his run's drops)

function rhoSat(t) { const es = 6.1121 * Math.exp((18.678 - t / 234.5) * (t / (257.14 + t))); return es * 100 * 18.015 / (8.314 * (273.15 + t)) / 1e6; }
function water(x) {                                              // Thomson p.539, with today's saturated vapour density
  const t0 = W.t0_C, t1 = (273 + t0) / x ** W.gamma_minus_1 - 273, p1 = rhoSat(t0) / x;
  const k = W.C_air * W.air_g_per_cm3 * 273 / (273 + t0) / x / W.L_cal_per_g;
  let lo = t1, hi = t0; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (rhoSat(m) > p1 - k * (m - t1)) hi = m; else lo = m; }
  const t = (lo + hi) / 2; return { q: p1 - rhoSat(t), t, t1 };
}
function physics(s) {
  const x = s.x, inWin = x >= WIN.min - 1e-9 && x <= WIN.max + 1e-9, rays = s.rays === "on";
  const nb = rays ? s.n : N_BG;                                  // nuclei per cc of the gas before the expansion
  const w = water(x), nd = nb / x;                                // drops per cc of the expanded gas
  const a = Math.cbrt(3 * w.q / (4 * Math.PI * nd)), v = 2 * W.g * a * a / (9 * W.mu);
  return { x, inWin, rays, nb, nd, w, a, v, below: x < WIN.min - 1e-9, above: x > WIN.max + 1e-9 };
}
const esu = (e) => `${sci(e, 2)} esu = ${sci(e * U.esu_charge_C, 3)} C`;

export default {
  id: "1906-cloud",
  title: { zh: "数云里的水滴：量一个离子的电荷", en: "Counting the drops in a cloud: the charge of one ion" },
  view: { pos: [0.2, 1.2, 12], target: [-0.3, 0.3, 0], fov: 32, min: 4, max: 26, half: [3.9, 3.7] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <rect x="150" y="40" width="100" height="170" rx="6" stroke="#cfe2ee" stroke-opacity="0.6" stroke-width="2"/>
    <rect x="146" y="32" width="108" height="10" fill="#b7c0c8"/><rect x="152" y="185" width="96" height="23" fill="#dfeefa" fill-opacity="0.25"/>
    <g fill="#ede6d6">${Array.from({ length: 36 }, (_, i) => `<circle cx="${162 + (i * 37) % 78}" cy="${92 + (i * 53) % 88}" r="${1.5 + (i % 3)}"/>`).join("")}</g>
    <circle cx="80" cy="96" r="14" fill="#fff1d6" fill-opacity="0.8"/><path d="M94 96 L150 80 L150 112 Z" fill="#fff1d6" fill-opacity="0.15"/></svg>`,
  controls: [
    { type: "seg", id: "rays", label: { zh: "X 射线", en: "X-rays" }, value: "on",
      options: [{ v: "on", label: { zh: "开着", en: "on" } }, { v: "off", label: { zh: "关着", en: "off" } }] },
    { type: "slider", id: "x", label: { zh: "膨胀比（后来的体积 ÷ 原来的）", en: "Expansion (final volume ÷ initial)" }, min: 1.2, max: 1.45, step: 0.01, value: 1.36, fmt: (v) => (+v).toFixed(2) },
    { type: "slider", id: "n", label: { zh: "射线造出的离子，每立方厘米", en: "Ions made by the rays, per cubic centimetre" }, min: 10000, max: 100000, step: 1000, value: 40000, fmt: (v) => sci(+v, 2) },
  ],
  readouts: [
    { id: "q", label: { zh: "膨胀后每立方厘米凝出的水", en: "Water condensed per cm³ by the expansion" } },
    { id: "nd", label: { zh: "每立方厘米的水滴（一个核一滴）", en: "Drops per cm³ (one on each nucleus)" } },
    { id: "a", label: { zh: "水滴的半径 · 下落的速度", en: "Radius of a drop · speed of fall" } },
    { id: "e", label: { zh: "一个离子的电荷，他的算法", en: "Charge of one ion, his way" }, cls: "gold" },
    { id: "fin", label: { zh: "修正之后（六次平均，器壁 8/9）", en: "After his corrections (six runs, walls 8/9)" } },
  ],
  read(s) {
    const p = physics(s);
    if (p.below) return { q: "—", nd: zh("膨胀不到 1.25：不起云", "below 1.25: no cloud forms"), a: "—", e: "—", fin: esu(E_FIN) + zh(`，今天的 ${(E_FIN * U.esu_charge_C / E_NOW).toFixed(2)} 倍`, `, ${(E_FIN * U.esu_charge_C / E_NOW).toFixed(2)} × today's`) };
    const base = {
      q: `${sci(p.w.q, 3)} g` + zh(`（先冷到 ${p.w.t1.toFixed(1)} °C，回升到 ${p.w.t.toFixed(1)} °C）`, ` (cooled to ${p.w.t1.toFixed(1)} °C, back to ${p.w.t.toFixed(1)} °C)`),
      nd: sci(p.nd, 3) + (p.above ? zh("（超过 1.40：不照射线也起浓云，水滴不只长在离子上）", " (above 1.40: a dense cloud forms without the rays; not every drop is on an ion)") : ""),
      a: `${(p.a * 1e4).toFixed(2)} μm · ${p.v.toFixed(3)} cm/s`,
      fin: esu(E_FIN) + zh(`，今天的 ${(E_FIN * U.esu_charge_C / E_NOW).toFixed(2)} 倍`, `, ${(E_FIN * U.esu_charge_C / E_NOW).toFixed(2)} × today's`),
    };
    base.e = !p.rays ? zh("没有射线就没有电流：数不出离子", "no rays, no current: no ions to count")
      : p.above ? zh("不能算：水滴数不等于离子数", "not countable: drops are not ions")
      : esu(E_HIS) + zh(`，今天的 ${(E_HIS * U.esu_charge_C / E_NOW).toFixed(2)} 倍`, `, ${(E_HIS * U.esu_charge_C / E_NOW).toFixed(2)} × today's`);
    return base;
  },
  foot: {
    zh: "实测：J. J. Thomson, <i>Phil. Mag.</i> 46 (1898) 第 528–544 页。方法建立在 C. T. R. 威尔逊 1897 年的发现上：照过 X 射线的无尘空气，一膨胀就起云（第 528 页）。他算的一次（第 539–541 页）：16 °C 的饱和空气膨胀 1.36 倍，冷到 −18.2 °C，水凝出来又放热，回升到 1.2 °C，每立方厘米凝出 47.7×10⁻⁷ 克水。照射线时云每秒落 0.14 厘米，不照时 0.41 厘米。用 v = 2ga²/9μ（μ = 1.8×10⁻⁴）得水滴半径 3.39×10⁻⁴ 厘米，每立方厘米 2.94×10⁴ 滴，膨胀前 4×10⁴ 个离子。再用电流（电容 38，两个勒克朗谢电池时偏 90 格，每分钟漏 9 格。电极直径 3.6 厘米，相距 2 厘米。卢瑟福量的离子迁移率）得 e = 6.3×10⁻¹⁰ 静电单位（按他印的输入算是 6.48）。修正：不照射线也有少量的核（云落得快 3 倍，所以少 5.2 倍），得 7.4。和另外五次合起来六个值平均 7.3。器壁导电 9 比 8，乘 8/9 得 6.5×10⁻¹⁰。膨胀比只能在 1.25 到 1.40 之间。模型：凝出的水按他的算法，饱和水汽密度用今天的值。离子数可调，电流跟离子数成正比，所以他的算法对任何离子数都得出同一个 e。不照射线时只有 4×10⁴ ÷ 5.2 个核。射线开着时，没把不照射线也在的那些核算进去（他的 6.3 → 7.4 修的就是这个）。第 539–541 页的数是为这个实验室读的页图和文字层，未经核对。画出来的：水滴放大了几十万倍、数目少得多。云下落的速度按读数的比例画，快了 4 倍。容器和灯不按比例，刻度也一样。",
    en: "Measured: J. J. Thomson, <i>Phil. Mag.</i> 46 (1898) pp. 528–544. The method rests on C. T. R. Wilson's discovery of 1897: dust-free air exposed to X-rays forms a cloud when it expands (p. 528). His worked run (pp. 539–541): saturated air at 16 °C expanded 1.36 times cools to −18.2 °C, the condensing water warms it back to 1.2 °C, 47.7×10⁻⁷ g of water per cm³; the cloud fell 0.14 cm/s with the rays, 0.41 cm/s without; v = 2ga²/9μ (μ = 1.8×10⁻⁴) gives drops of radius 3.39×10⁻⁴ cm, 2.94×10⁴ drops per cm³, 4×10⁴ ions per cm³ before the expansion; the current (capacity 38, 90 divisions for two Leclanché cells, a leak of 9 divisions a minute, electrodes 3.6 cm across and 2 cm apart, Rutherford's ion mobility) then gives e = 6.3×10⁻¹⁰ esu (his printed inputs give 6.48). Corrections: a few nuclei are there without the rays (that cloud fell 3 times faster, so 5.2 times fewer drops): 7.4; with five more runs, six values averaging 7.3; the walls conduct, 9 to 8: 8/9 × 7.3 = 6.5×10⁻¹⁰. The expansion has to lie between 1.25 and 1.40. Model: the water by his procedure, with today's saturated vapour density; the number of ions can be set; the current is proportional to it, so his reasoning gives the same e for any number; rays off, only 4×10⁴ ÷ 5.2 nuclei. With the rays on, the nuclei that are there anyway are not added (his 6.3 → 7.4 corrects for them). The numbers on pp. 539–541 were read on the page images and the text layer for this lab and are not yet checked. Drawn: the drops enlarged some hundred thousand times and far fewer; the cloud sinks in proportion to the readout, 4 times faster; vessel, lamp and scale not to scale.",
  },

  create(ctx) {
    const { scene } = ctx;
    const R = 1.5, Y0 = -2.2, Y1 = 2.2, YW = -1.75, CM = 0.6, SPEED = 4;   // vessel radius, bottom, top; water level; scene units per cm; drawn speed-up
    scene.add(mesh(new THREE.CylinderGeometry(R, R, Y1 - Y0, 48, 1, true), glassMat(0.12), 0, 0, 0));
    for (const y of [Y0, Y1]) { const r = mesh(new THREE.TorusGeometry(R, 0.02, 8, 72), rimMat(), 0, y, 0); r.rotation.x = Math.PI / 2; scene.add(r); }
    const al = mesh(new THREE.CylinderGeometry(R + 0.1, R + 0.1, 0.08, 48), metalMat(), 0, Y1 + 0.04, 0); scene.add(al);
    scene.add(mesh(new THREE.CylinderGeometry(R * 0.98, R * 0.98, YW - Y0, 48), std({ color: 0x3b6f8f, transparent: true, opacity: 0.45, roughness: 0.2 }), 0, (Y0 + YW) / 2, 0));
    scene.add(mesh(new THREE.CylinderGeometry(R * 0.9, R * 0.9, 0.8, 32), std({ color: 0x2c2d33, roughness: 0.9 }), 0, Y0 - 0.4, 0));       // the piston under it (drawn)
    // X-rays from above, through the aluminium plate
    const xb = glow(COL.XRAY, 1.6, 0.7); xb.position.set(0, Y1 + 1.0, 0); scene.add(xb);
    const xM = new THREE.MeshBasicMaterial({ color: COL.XRAY, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    scene.add(mesh(new THREE.CylinderGeometry(R * 0.85, 0.3, 1.0, 32, 1, true), xM, 0, Y1 + 0.5, 0));
    // the lamp on the left: it lights the top layer of the cloud
    const lamp = glow(0xfff1d6, 1.2, 0.9); lamp.position.set(-3.2, 1.2, 0.4); scene.add(lamp);
    const key = new THREE.DirectionalLight(0xfff1d6, 2.0); key.position.set(-8, 2, 3); scene.add(key);
    // a ruler on the right, one mark per cm (drawn scale)
    const tickM = new THREE.MeshBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.6 });
    for (let k = 0; k <= 6; k++) scene.add(mesh(new THREE.BoxGeometry(k % 5 ? 0.14 : 0.26, 0.02, 0.02), tickM, R + 0.3, Y1 - 0.1 - k * CM, 0));
    scene.add(mesh(new THREE.BoxGeometry(0.02, 6 * CM, 0.02), tickM, R + 0.23, Y1 - 0.1 - 3 * CM, 0));
    const topM = new THREE.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const top = mesh(new THREE.CylinderGeometry(R * 0.97, R * 0.97, 0.06, 48, 1, true), topM, 0, Y1, 0); scene.add(top);
    // drops and ions
    const NDR = [160, 320, 520], rnd = rng(1898), D = [];
    for (let i = 0; i < 520; i++) { const r = R * 0.92 * Math.sqrt(rnd()), th = rnd() * 6.283; D.push({ x: r * Math.cos(th), z: r * Math.sin(th), u: rnd(), ph: rnd() * 6.28 }); }
    const drops = instanced(new THREE.SphereGeometry(1, 10, 8), std({ color: COL.WATER, roughness: 0.25, emissive: new THREE.Color(0xfff1d6), emissiveIntensity: 0.12, transparent: true, opacity: 0.85 }), 520);
    const ions = instanced(new THREE.SphereGeometry(0.03, 6, 4), std({ color: COL.GOLD, emissive: new THREE.Color(COL.GOLD), emissiveIntensity: 0.9 }), 520);
    scene.add(drops.obj, ions.obj);
    let tier = ctx.tier, phase = 0, yTop = Y1 - 0.05, grow = 0;
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const p = physics(s), H = Y1 - 0.05 - (YW + 0.05);
        const cloud = !p.below, dense = p.above;
        // one cycle: the expansion (drops grow), the cloud sinks at the computed speed (drawn faster), the next expansion when it has fallen
        phase += dt; grow = Math.min(1, Math.max(0, (phase - 1.2) / 0.6));                       // 1.2 s of ions, then the expansion
        yTop -= (cloud ? p.v * CM * SPEED : 0) * dt * (phase > 1.8 ? 1 : 0);
        if (yTop < YW + 0.15 || phase > 30 || (!cloud && phase > 4)) { yTop = Y1 - 0.05; phase = 0; }
        top.position.y = yTop; topM.opacity = cloud ? 0.35 : 0;
        // count drawn in proportion to the drops per cc (dense cloud: all of them), size from the radius (enlarged)
        const nmax = NDR[tier], nd = cloud ? Math.min(nmax, Math.round(nmax * (dense ? 1 : Math.min(1, p.nd / 7.5e4)))) : 0;
        const rd = Math.min(0.09, 0.022 * p.a / 3.4e-4) * grow * (dense ? 0.7 : 1);
        let m = 0; for (let i = 0; i < nd; i++) { const d = D[i], y = yTop - d.u * (yTop - YW - 0.05); drops.put(m++, d.x, y, d.z, rd); } drops.flush(m);
        // before the expansion, the ions (gold), in proportion to n; they vanish into the drops as the cloud forms
        const ni = p.rays ? Math.round(nmax * Math.min(1, s.n / 1e5) * (1 - grow)) : 0;
        let k = 0; for (let i = 0; i < ni; i++) { const d = D[(i * 7) % 520]; ions.put(k++, d.x + 0.03 * Math.sin(3 * t + d.ph), YW + 0.05 + d.u * H, d.z); } ions.flush(k);
        xb.material.opacity = p.rays ? 0.75 : 0.1; xM.opacity = p.rays ? 0.1 : 0;
      },
    };
  },
};
