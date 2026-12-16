// 1905 lab, device "photo": light knocks electrons out of a metal plate (film p7, v8, q9, z10; Lenard 1902, Einstein 1905).  The reader
// sets the wavelength, the metal, the brightness and a reverse voltage between the plate and the collector.  Einstein's rule: the
// greatest kinetic energy is h nu - W, whatever the brightness; brightness only sets how many come out.  Numbers: ../physics.js (built
// from ../physics.json, checked by ../verify_lab.py).  Look: the film's section on the plate (grey metal, violet lamp, blue electrons).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, HC, sci, dots, glowSprite, label, relabel, mats, meshAt } from "./kit.js";

const PH = P.photo, WF = PH.work_function_eV, K = P.constants;
const METALS = [
  { v: "Zn", label: { zh: "锌", en: "Zinc" } }, { v: "Al", label: { zh: "铝（勒纳德 1902 年用过）", en: "Aluminium (used by Lenard, 1902)" } },
  { v: "C", label: { zh: "碳（勒纳德 1902 年用过）", en: "Carbon (used by Lenard, 1902)" } }, { v: "Na", label: { zh: "钠", en: "Sodium" } },
];
const physics = (s) => {
  const lam = Math.max(100, +s.lam || 254), W = WF[s.metal] ?? WF.Zn, I = Math.max(0, +s.I || 1), U = Math.max(0, +s.U || 0);
  const E = HC / lam, Kmax = Math.max(0, E - W), v = Math.sqrt(2 * Kmax * K.e_C / K.me_kg);
  const share = Kmax > 0 ? Math.max(0, 1 - U / Kmax) : 0;        // energies spread evenly from 0 to Kmax: ASSUMED (as the film draws it)
  return { lam, W, I, U, E, Kmax, v, share, out: E > W, across: I * share, th: HC / W };
};
// a rough colour for a wavelength (DRAWN); ultraviolet is drawn pale violet
function lamCol(l) {
  if (l < 380) return 0xd6c4ff;
  const t = [[380, [0.55, 0.2, 1]], [440, [0.3, 0.3, 1]], [490, [0.2, 0.8, 1]], [530, [0.3, 1, 0.3]], [580, [1, 0.95, 0.2]], [620, [1, 0.5, 0.1]], [700, [1, 0.15, 0.1]]];
  for (let i = 1; i < t.length; i++) if (l <= t[i][0]) { const u = (l - t[i - 1][0]) / (t[i][0] - t[i - 1][0]), a = t[i - 1][1], b = t[i][1]; return new THREE.Color(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u).getHex(); }
  return 0xff2a1a;
}

export default {
  id: "1905-photo",
  title: { zh: "光打出电子：快慢看频率，多少看亮度", en: "Light knocks out electrons: speed from the frequency, number from the brightness" },
  view: { pos: [0.45, 3.4, 16], target: [0.45, 0.3, 0], fov: 32, min: 4, max: 30, half: [5.3, 3.5] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="60" y="190" width="240" height="16" fill="#9aa6b2" stroke="none"/><line x1="60" y1="60" x2="300" y2="60" stroke="#c9a44c" stroke-dasharray="6 4"/>
    <circle cx="40" cy="40" r="12" fill="#e6d8ff" stroke="none"/><g stroke="#b57bff" stroke-opacity="0.7"><line x1="50" y1="50" x2="120" y2="185"/><line x1="54" y1="46" x2="190" y2="185"/></g>
    <g fill="#9fd3ff" stroke="none"><circle cx="130" cy="150" r="4"/><circle cx="170" cy="110" r="4"/><circle cx="210" cy="140" r="4"/><circle cx="240" cy="80" r="4"/></g>
    <rect x="330" y="120" width="18" height="86" fill="#9aa6b2" stroke="none"/><rect x="352" y="100" width="18" height="106" fill="#b57bff" stroke="none" opacity="0.7"/></svg>`,
  controls: [
    { type: "slider", id: "lam", label: { zh: "光的波长", en: "Wavelength of the light" }, min: 200, max: 650, step: 1, value: 254, fmt: (v) => v + " nm" + (v < 380 ? zh("（紫外）", " (ultraviolet)") : "") },
    { type: "select", id: "metal", label: { zh: "金属板", en: "Metal plate" }, value: "Zn", options: () => METALS },
    { type: "slider", id: "I", label: { zh: "光的亮度（相对）", en: "Brightness of the light (relative)" }, min: 1, max: 100, step: 1, value: 1, fmt: (v) => "× " + v },
    { type: "slider", id: "U", label: { zh: "对面的收集板加的反向电压 U", en: "Reverse voltage U on the collector" }, min: 0, max: 3, step: 0.01, value: 0, fmt: (v) => v.toFixed(2) + " V" },
  ],
  readouts: [
    { id: "E", label: { zh: "一份光的能量 hν", en: "One portion of light, hν" } },
    { id: "K", label: { zh: "电子出来时最大的动能 hν − W", en: "Greatest kinetic energy out, hν − W" }, cls: "gold" },
    { id: "v", label: { zh: "最快的电子的速度", en: "Speed of the fastest electron" } },
    { id: "U0", label: { zh: "刚好一个都过不去的电压", en: "Voltage that stops every one" } },
    { id: "n", label: { zh: "每秒到收集板的电子（相对）", en: "Electrons reaching the collector each second (relative)" } },
    { id: "th", label: { zh: "这种金属能打出电子的最长波长", en: "Longest wavelength that frees electrons from this metal" } },
  ],
  read(s) {
    const ph = physics(s);
    const none = zh(`没有：hν 小于 W = ${ph.W.toFixed(2)} eV`, `none: hν is below W = ${ph.W.toFixed(2)} eV`);
    return {
      E: ph.E.toFixed(2) + " eV",
      K: ph.out ? ph.Kmax.toFixed(2) + " eV" : none,
      v: ph.out ? sci(ph.v, 3) + " m/s" : "–",
      U0: ph.out ? ph.Kmax.toFixed(2) + " V" : "–",
      n: ph.out ? (ph.across < 0.005 ? "0" : ph.across.toPrecision(3)) : zh("0（再亮也没有）", "0 (however bright)"),
      th: Math.round(ph.th) + " nm",
    };
  },
  foot: {
    zh: "1902 年，勒纳德发现：光调强到七十倍，速度超过 1.06 伏的电子多出不到 5 %。铝板上光强变了约 1000 倍，那个电压也不动（Ann. d. Phys. 8，第 160、168 页）。他的解释是能量来自原子内部，光只是引信。1905 年，爱因斯坦的解释：一份光的能量是 hν，电子吸收一份，花掉 W 离开金属，剩下的最多是它的动能，hν − W。光的亮度只决定一秒打出多少个。把刚好挡住所有电子的电压对频率画出来，是一条直线，斜率 h/e，和金属无关。数：hc = 1239.84 eV·nm（CODATA 2018）。逸出功 W 用今天多晶金属的实验值（Tran 等 2019 的表，引 Michaelson 1977 和 Kawano 2008）：锌 4.33，铝 4.25，碳 4.65，钠 2.75 eV。影片里锌说的是约 4.3 eV。表面不同，量出来也不一样。“到收集板的电子”假设电子的动能在 0 到最大值之间均匀分布（影片也是这样画的），真实的分布不均匀。真实的管子里，量到的电压还要加上两种金属之间的接触电势差，这里没有算。画面：光点和电子的数目随亮度增加，但有上限。电子的速度按动能的平方根画，大小不按比例。右边两根柱子，灰的是 W，彩色的是 hν，蓝的一截是剩下的动能。",
    en: "In 1902 Lenard found that with the light made seventy times stronger, the electrons faster than 1.06 volts grew by less than 5 %; with aluminium plates the light was changed about 1000 times and that voltage did not move (Ann. d. Phys. 8, pp.160, 168). His explanation: the energy comes from inside the atom, the light is only the fuse. Einstein's of 1905: one portion of light carries hν; an electron takes one portion, spends W to leave the metal, and keeps at most hν − W as kinetic energy; the brightness only sets how many come out each second. The voltage that just stops them all, plotted against the frequency, is a straight line of slope h/e, the same for every metal. Numbers: hc = 1239.84 eV·nm (CODATA 2018). Work functions W are today's values for polycrystalline metals (the table of Tran et al. 2019, citing Michaelson 1977 and Kawano 2008): zinc 4.33, aluminium 4.25, carbon 4.65, sodium 2.75 eV; the film says about 4.3 eV for zinc. Different surfaces give different values. 'Electrons reaching the collector' assumes their energies are spread evenly from 0 to the greatest (as the film draws them); real spectra are not even, and in a real tube the measured voltage also carries the contact potential between the two metals, not counted here. Drawn: the number of light dots and electrons grows with the brightness up to a limit; electrons move at a speed drawn in proportion to the square root of their energy, sizes not to scale; the two columns on the right are W (grey) and hν (coloured), with the leftover kinetic energy in blue.",
  },

  create(ctx) {
    const { scene } = ctx, M = mats();
    const PY = -2.3, CY = 1.6, GAP = CY - PY, Q = 0.42, XB = 4.3, VD = 2.4;     // plate, collector, energy scale (world per eV), bars, drawn speed per sqrt(eV)
    const plateM = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, metalness: 0.75, roughness: 0.35 });
    scene.add(meshAt(new THREE.BoxGeometry(6.4, 0.4, 2.4), plateM, 0, PY - 0.2, 0));
    // collector: a gold-rimmed grid of wires (DRAWN)
    const col = new THREE.Group(); scene.add(col);
    const wm = new THREE.LineBasicMaterial({ color: COL.GOLD, transparent: true, opacity: 0.7 });
    const gp = []; for (let i = 0; i <= 12; i++) { const x = -3.2 + i * 6.4 / 12; gp.push(new THREE.Vector3(x, CY, -1.2), new THREE.Vector3(x, CY, 1.2)); }
    for (let j = 0; j <= 4; j++) { const z = -1.2 + j * 0.6; gp.push(new THREE.Vector3(-3.2, CY, z), new THREE.Vector3(3.2, CY, z)); }
    col.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gp), wm));
    const uTag = label("U = 0.00 V", 0.3, "#c9a44c"); uTag.position.set(2.2, CY + 0.35, 0); scene.add(uTag);
    // lamp
    const LP = new THREE.Vector3(-3.9, 3.0, 0.3);
    const bulb = meshAt(new THREE.SphereGeometry(0.36, 24, 16), new THREE.MeshBasicMaterial({ color: 0xe6d8ff }), LP.x, LP.y, LP.z); scene.add(bulb);
    const halo = glowSprite(COL.UV, 2.4); halo.position.copy(LP); scene.add(halo);
    // energy bars: W (grey), h nu (coloured), K (blue on top of W)
    const barW = meshAt(new THREE.BoxGeometry(0.5, 1, 0.5), new THREE.MeshStandardMaterial({ color: 0x9aa6b2, emissive: 0x9aa6b2, emissiveIntensity: 0.25 }), XB, 0, 0); scene.add(barW);
    const barE = meshAt(new THREE.BoxGeometry(0.5, 1, 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35, transparent: true, opacity: 0.8 }), XB + 0.65, 0, 0); scene.add(barE);
    const barK = meshAt(new THREE.BoxGeometry(0.52, 1, 0.52), new THREE.MeshStandardMaterial({ color: COL.ELEC, emissive: COL.ELEC, emissiveIntensity: 0.6 }), XB, 0, 0); scene.add(barK);
    const wTag = label("W", 0.3, "#b9c3cc"), eTag = label("hν", 0.3, "#e6d8ff");
    scene.add(wTag); scene.add(eTag);
    // photons and electrons
    const NPH = 70, NEL = 90;
    const ph = dots(NPH, 0.16), el = dots(NEL, 0.15); scene.add(ph); scene.add(el);
    const pp = ph.geometry.attributes.position.array, pc = ph.geometry.attributes.color.array, ep = el.geometry.attributes.position.array, ec = el.geometry.attributes.color.array;
    let seed = 1902; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const PHO = Array.from({ length: NPH }, () => ({ on: false })), ELS = Array.from({ length: NEL }, () => ({ on: false }));
    const cBlue = new THREE.Color(COL.ELEC), cGold = new THREE.Color(COL.GOLD);
    let acc = 0, ip = 0, ie = 0, cap = [0.5, 0.75, 1][ctx.tier] ?? 0.75, lastU = -1, lastLam = -1;
    return {
      setTier(t) { cap = [0.5, 0.75, 1][t] ?? 0.5; },
      update(dt, t, s) {
        const P_ = physics(s), lc = new THREE.Color(lamCol(P_.lam));
        if (P_.U !== lastU) { lastU = P_.U; relabel(uTag, `U = ${P_.U.toFixed(2)} V`, 0.3, "#c9a44c"); }
        if (P_.lam !== lastLam) { lastLam = P_.lam; halo.material.color.copy(lc); barE.material.color.copy(lc); barE.material.emissive.copy(lc); }
        halo.material.opacity = Math.min(1, 0.35 + 0.15 * Math.log10(P_.I + 1) * 2);
        // bars
        const hW = Q * P_.W, hE = Q * P_.E, hK = Q * P_.Kmax;
        barW.scale.y = hW; barW.position.y = PY + hW / 2;
        barE.scale.y = hE; barE.position.y = PY + hE / 2;
        barK.scale.y = Math.max(0.001, hK); barK.position.y = PY + hW + hK / 2; barK.visible = hK > 0.002;
        wTag.position.set(XB, PY + hW - 0.25, 0.45); eTag.position.set(XB + 0.65, PY + hE + 0.25, 0);
        // photons from the lamp to random points on the plate: rate grows with brightness, up to a limit (DRAWN)
        acc += dt * Math.min(40 * cap, 5 + 4 * P_.I);
        while (acc > 1) {
          acc -= 1; const p = PHO[ip = (ip + 1) % NPH];
          p.on = true; p.t = 0; p.to = new THREE.Vector3(-2.8 + 5.6 * rnd(), PY, -0.9 + 1.8 * rnd()); p.T = p.to.distanceTo(LP) / 7;
        }
        for (let k = 0; k < NPH; k++) {
          const p = PHO[k], o = 3 * k;
          if (!p.on) { pc[o] = pc[o + 1] = pc[o + 2] = 0; continue; }
          p.t += dt; const u = Math.min(1, p.t / p.T);
          pp[o] = LP.x + (p.to.x - LP.x) * u; pp[o + 1] = LP.y + (p.to.y - LP.y) * u; pp[o + 2] = LP.z + (p.to.z - LP.z) * u;
          pc[o] = lc.r; pc[o + 1] = lc.g; pc[o + 2] = lc.b;
          if (u >= 1) {
            p.on = false;
            if (P_.out && rnd() < 0.6) {                               // one portion into one electron (the share that frees one: DRAWN)
              const e = ELS[ie = (ie + 1) % NEL], Ke = P_.Kmax * rnd();
              e.on = true; e.x = p.to.x; e.z = p.to.z; e.y = PY + 0.02; e.vy = VD * Math.sqrt(Ke) + 0.05; e.vx = (rnd() - 0.5) * 0.3; e.flash = 0;
            }
          }
        }
        // electrons: decelerated by U (a = VD^2 U / (2 GAP), so an electron with K = eU just reaches the collector)
        const a = VD * VD * P_.U / (2 * GAP);
        for (let k = 0; k < NEL; k++) {
          const e = ELS[k], o = 3 * k;
          if (!e.on) { ec[o] = ec[o + 1] = ec[o + 2] = 0; continue; }
          let c = cBlue, b = 1;
          if (e.flash > 0) { e.flash += dt; c = cGold; b = Math.max(0, 1 - e.flash / 0.35); if (e.flash > 0.35) e.on = false; }
          else {
            e.vy -= a * dt; e.y += e.vy * dt; e.x += e.vx * dt;
            if (e.y >= CY) { e.y = CY; e.flash = 1e-6; }
            if (e.y < PY) e.on = false;
          }
          ep[o] = e.x; ep[o + 1] = e.y; ep[o + 2] = e.z; ec[o] = c.r * b; ec[o + 1] = c.g * b; ec[o + 2] = c.b * b;
        }
        ph.geometry.attributes.position.needsUpdate = ph.geometry.attributes.color.needsUpdate = true;
        el.geometry.attributes.position.needsUpdate = el.geometry.attributes.color.needsUpdate = true;
      },
    };
  },
};
