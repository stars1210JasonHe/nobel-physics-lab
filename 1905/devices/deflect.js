// 1905 lab, device "deflect": the rays outside the tube, between a magnet and two charged plates (film d1, d2, d4, t3).  The magnet bends
// them one way, the plates (+ above) the other; with E = vB they go straight again.  From E, B and the radius in the magnet alone follow
// the speed (E/B) and the charge per mass (v / rB): the blog's derivation.  The reader can also send hydrogen ions instead (the carrier
// with the most charge per mass known then).  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, track, sci, dots, glowSprite, label, relabel, mats, meshAt, windowTube } from "./kit.js";

const G = P.deflect_geometry, K = P.constants;
const EM_H = K.F_C_per_mol / (K.M_H_g_per_mol / 1000);             // 9.57e7 C/kg, the hydrogen ion in electrolysis
const st = (s) => ({ kv: Math.max(0.5, +s.kv || 30), B: Math.max(0, +s.B || 0), E: Math.max(0, +s.E || 0), c: s.carrier === "H" ? "H" : "e" });
const mm = (m) => (Math.abs(m) * 1000).toFixed(1) + " mm";

export default {
  id: "1905-deflect",
  title: { zh: "磁铁和带电板：射线往哪边弯，弯多少", en: "Magnet and charged plates: which way the rays bend, and how much" },
  view: { pos: [1.4, 2.2, 15], target: [1.4, -0.15, 0], fov: 32, min: 4, max: 28, half: [4.9, 1.6] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="20" y="100" width="100" height="40" rx="20" stroke="#cfe2ee" stroke-opacity="0.6"/><rect x="118" y="94" width="10" height="52" fill="#8e8a80" stroke="none"/>
    <rect x="128" y="80" width="250" height="80" stroke="#cfe2ee" stroke-opacity="0.5"/>
    <line x1="150" y1="104" x2="210" y2="104" stroke="#ffa64d" stroke-width="4"/><line x1="150" y1="136" x2="210" y2="136" stroke="#9fd3ff" stroke-width="4"/>
    <path d="M130 120 L150 120 Q200 122 376 150" stroke="#9fd3ff" stroke-dasharray="4 6"/><path d="M130 120 L376 120" stroke="#9fd3ff"/>
    <rect x="150" y="166" width="60" height="22" fill="#c8463c" stroke="none"/><circle cx="376" cy="120" r="7" fill="#6dff7a" opacity="0.7"/></svg>`,
  controls: [
    { type: "slider", id: "kv", label: { zh: "管子两端的电压（定射线的快慢）", en: "Voltage across the tube (sets the rays' speed)" }, min: 1, max: 40, step: 0.5, value: 30, fmt: (v) => v + " kV" },
    { type: "slider", id: "B", label: { zh: "磁铁的磁场 B", en: "Magnet's field B" }, min: 0, max: 3, step: 0.01, value: 1, fmt: (v) => v.toFixed(2) + " mT" },
    { type: "slider", id: "E", label: { zh: "两块板之间的电场 E（上 +，下 −）", en: "Field E between the plates (+ above, − below)" }, min: 0, max: 300, step: 0.5, value: 0, fmt: (v) => v + " kV/m" },
    { type: "seg", id: "carrier", label: { zh: "射线里是什么", en: "What the rays carry" }, value: "e",
      options: [{ v: "e", label: { zh: "电子（今天知道的）", en: "Electrons (as we know today)" } }, { v: "H", label: { zh: "假如是氢离子", en: "If they were hydrogen ions" } }] },
  ],
  readouts: [
    { id: "v", label: { zh: "速度（从电压算）", en: "Speed (from the voltage)" } },
    { id: "spot", label: { zh: "荧光屏上的亮点", en: "The spot on the screen" }, cls: "gold" },
    { id: "r", label: { zh: "只开磁铁时，圆弧的半径", en: "Radius of the arc, magnet alone" } },
    { id: "bal", label: { zh: "把磁铁抵消的电场 E = vB", en: "Field that cancels the magnet, E = vB" } },
    { id: "em", label: { zh: "亮点回到中间时，荷质比 (E/B)/(rB)", en: "With the spot back in the middle, charge per mass (E/B)/(rB)" } },
  ],
  read(s) {
    const q = st(s), tr = track(q.kv, q.E, q.B, q.c);
    const v = `${tr.beta < 0.01 ? tr.beta.toPrecision(2) : tr.beta.toFixed(3)} c = ${sci(tr.v, 3)} m/s`;
    let spot;
    if (tr.back) spot = zh("在场里折回去了", "turns back in the field");
    else if (tr.wall) spot = zh("偏得太多，打在板上或管壁上", "bent too far: hits a plate or the wall");
    else if (Math.abs(tr.ys) < 0.0003) spot = zh("在正中间（没有偏）", "in the middle (not bent)");
    else spot = tr.ys > 0 ? zh(`往上 ${mm(tr.ys)}`, `${mm(tr.ys)} up`) : zh(`往下 ${mm(tr.ys)}`, `${mm(tr.ys)} down`);
    const r = q.B > 0 ? (tr.r >= 10 ? tr.r.toPrecision(3) + " m" : (100 * tr.r).toPrecision(3) + " cm") : zh("没有磁场", "no magnet");
    const bal = q.B > 0 ? (tr.v * q.B / 1e3 / 1e3).toPrecision(3) + " kV/m" : "–";
    let em = zh("先开磁铁和电场，再调 E，让亮点回到中间", "Switch on B and E, then set E so the spot is back in the middle");
    const balanced = tr.ys != null && Math.abs(tr.ys) < 0.0005;          // within 0.5 mm of the middle
    if (q.B > 0 && q.E > 0 && !balanced) em = zh("还没平衡：调 E，让亮点回到中间", "Not balanced yet: set E so the spot is back in the middle");
    else if (q.B > 0 && q.E > 0) {
      const x = (q.E * 1e3 / (q.B / 1e3)) / (tr.r * q.B / 1e3);
      em = zh(`${sci(x, 3)} C/kg，是氢离子的 ${Math.round(x / EM_H).toLocaleString("en-US")} 倍`, `${sci(x, 3)} C/kg, ${Math.round(x / EM_H).toLocaleString("en-US")} × the hydrogen ion's`);
    }
    return { v, spot, r, bal, em };
  },
  foot: {
    zh: "模型：电子从阴极经过电压 V，动能 eV = (γ − 1)mc²，速度按相对论算。在场区里受洛伦兹力 F = q(E + v × B)，一小步一小步算出轨迹，出了场区走直线到荧光屏。板的电场 E 向上拉电子，磁铁（N 极在前）往下推。E = vB 时两力相等，射线不弯（博客的推导：v = E/B，再由只开磁铁时的半径 r 得 e/m = v/(rB)）。荷质比只在亮点离中间不到 0.5 毫米时给出。这样算出的荷质比在高速时偏小 γ 倍：3 万伏时 γ = 1.059，约 6 %。氢离子的荷质比按电解算：96485 C 除以 1.008 g，约 9.6 × 10⁷ C/kg。今天电子的荷质比是氢离子的约 1840 倍。勒纳德当年量到约 1000 倍（诺贝尔演讲第 116 页），通常用约 3 万伏，速度约光速的三分之一（第 120 页）。CODATA 2018 常数。场区长 6 cm，从窗外 2 cm 开始，荧光屏在 30 cm，板距 3 cm，观察室半径 3.5 cm：这些尺寸是假设的，不是勒纳德的装置。画面在这些尺寸上按比例。磁场和电场当作只在场区里、处处一样。",
    en: "Model: an electron crosses the voltage V from the cathode, kinetic energy eV = (γ − 1)mc², speed with relativity; in the field region it feels the Lorentz force F = q(E + v × B), traced in small steps, then flies straight to the screen. The plates' field E pulls the electron up, the magnet (north pole in front) pushes it down; at E = vB the two cancel and the rays go straight (the blog's derivation: v = E/B, then from the radius r with the magnet alone, e/m = v/(rB)). The charge per mass is given only when the spot is within 0.5 mm of the middle. Worked out this way the charge per mass comes out too small by γ at high speed: γ = 1.059 at 30 kV, about 6 %. The hydrogen ion from electrolysis: 96485 C over 1.008 g, about 9.6 × 10⁷ C/kg. Today the electron's ratio is about 1840 times the hydrogen ion's; Lenard measured about 1000 times (Nobel lecture p.116), usually at about 30 000 V, a third of the speed of light (p.120). CODATA 2018 constants. A field region 6 cm long starting 2 cm past the window, the screen at 30 cm, plates 3 cm apart, chamber radius 3.5 cm: these sizes are assumed, not Lenard's apparatus; the picture is to scale with them. Both fields are taken as uniform inside the field region and zero outside.",
  },

  create(ctx) {
    const { scene } = ctx, M = mats();
    const S = 20, XS = G.screen_m * S, CR = G.chamber_radius_m * S;     // world units per metre: the chamber is to scale
    const x0 = G.field_start_m * S, x1 = (G.field_start_m + G.field_len_m) * S, yp = G.plate_gap_m / 2 * S;
    const T = windowTube(scene, M, 0, 2.6, 0.55);
    const ch = meshAt(new THREE.CylinderGeometry(CR, CR, XS - 0.05, 48, 1, true), M.glass, XS / 2 + 0.02, 0, 0); ch.rotation.z = Math.PI / 2; scene.add(ch);
    for (const x of [0.05, XS]) { const r = meshAt(new THREE.TorusGeometry(CR, 0.02, 8, 64), M.rim, x, 0, 0); r.rotation.y = Math.PI / 2; scene.add(r); }
    const scrM = new THREE.MeshStandardMaterial({ color: 0x2a3a30, roughness: 0.8, emissive: COL.PHOS, emissiveIntensity: 0.04, side: THREE.DoubleSide });
    const scr = meshAt(new THREE.CircleGeometry(CR - 0.03, 40), scrM, XS - 0.02, 0, 0); scr.rotation.y = -Math.PI / 2; scene.add(scr);
    const spot = glowSprite(COL.PHOS, 0.55); scene.add(spot);
    // the plates (+ above, - below) and their signs
    const plM = new THREE.MeshStandardMaterial({ color: COL.METAL, metalness: 0.7, roughness: 0.35, emissive: 0x000000 });
    const pTop = meshAt(new THREE.BoxGeometry(x1 - x0, 0.04, 0.8), plM.clone(), (x0 + x1) / 2, yp + 0.02, 0); scene.add(pTop);
    const pBot = meshAt(new THREE.BoxGeometry(x1 - x0, 0.04, 0.8), plM.clone(), (x0 + x1) / 2, -yp - 0.02, 0); scene.add(pBot);
    const plus = label("+", 0.45, "#ffa64d"), minus = label("−", 0.45, "#9fd3ff");
    plus.position.set((x0 + x1) / 2, yp + 0.35, 0); minus.position.set((x0 + x1) / 2, -yp - 0.35, 0); scene.add(plus); scene.add(minus);
    // the horseshoe magnet straddling the field region: north pole (red, see-through so the path shows) in front, south (blue) behind, joined below
    const mag = new THREE.Group(); scene.add(mag);
    const nM = new THREE.MeshStandardMaterial({ color: COL.MAG_N, roughness: 0.5, metalness: 0.2, transparent: true, opacity: 0.3, depthWrite: false }),   sM = new THREE.MeshStandardMaterial({ color: COL.MAG_S, roughness: 0.5, metalness: 0.2 });
    const PZ = CR + 0.18, w = x1 - x0;
    mag.add(meshAt(new THREE.BoxGeometry(w, 1.5, 0.22), nM, (x0 + x1) / 2, -0.35, PZ));
    mag.add(meshAt(new THREE.BoxGeometry(w, 1.5, 0.22), sM, (x0 + x1) / 2, -0.35, -PZ));
    mag.add(meshAt(new THREE.BoxGeometry(w, 0.25, 2 * PZ + 0.22), sM, (x0 + x1) / 2, -1.22, 0));
    const nTag = label("N", 0.32, "#ff8a80"); nTag.position.set((x0 + x1) / 2, -0.2, PZ + 0.2); mag.add(nTag);
    // the straight path (faint) and the electrons along the computed path
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(XS, 0, 0)]), new THREE.LineBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.15 })));
    const pathLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: COL.ELEC, transparent: true, opacity: 0.35 })); pathLine.frustumCulled = false; scene.add(pathLine);
    const kvTag = label("30 kV", 0.28, "#c9a44c"); kvTag.position.set(T.X0 + 1.2, -1.05, 0); scene.add(kvTag);
    const NE = [24, 40, 60][ctx.tier] || 40, NMAX = 60;
    const el = dots(NMAX, 0.12); scene.add(el);
    const ep = el.geometry.attributes.position.array, ec = el.geometry.attributes.color.array;
    const cE = new THREE.Color(COL.ELEC), cH = new THREE.Color(COL.PLUS);
    let n = NE, beta = 0.3, key = "", poly = [], cum = [], total = 1, magY = 0, lastKv = -1, phase = 0, hit = false, ysW = 0;
    const tubePath = [[T.XC, 0], [0, 0]];
    return {
      setTier(t) { n = [24, 40, 60][t] || 24; },
      update(dt, t, s) {
        const q = st(s);
        const k = [q.kv, q.B, q.E, q.c].join("|");
        if (k !== key) {
          key = k; const tr = track(q.kv, q.E, q.B, q.c); beta = tr.beta;
          poly = tubePath.concat(tr.pts.slice(1).map(([x, y]) => [x * S, y * S]));
          cum = [0]; for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
          total = cum[cum.length - 1];
          pathLine.geometry.dispose(); pathLine.geometry = new THREE.BufferGeometry().setFromPoints(poly.filter((p) => p[0] >= 0).map(([x, y]) => new THREE.Vector3(x, y, 0)));
          hit = tr.ys != null; ysW = hit ? tr.ys * S : 0;
          if (q.kv !== lastKv) { lastKv = q.kv; relabel(kvTag, q.kv + " kV", 0.28, "#c9a44c"); }
        }
        // magnet: up in place when B > 0, lowered away when B = 0; its colour depth with B (DRAWN)
        magY += ((q.B > 0 ? 0 : -2.2) - magY) * Math.min(1, dt * 3); mag.position.y = magY;
        const eOn = Math.min(1, q.E / 100);
        pTop.material.emissive.setHex(COL.PLUS).multiplyScalar(0.35 * eOn); pBot.material.emissive.setHex(COL.ELEC).multiplyScalar(0.35 * eOn);
        plus.material.opacity = minus.material.opacity = q.E > 0 ? 1 : 0.15;
        spot.position.set(XS - 0.06, ysW, 0); spot.material.opacity += ((hit ? 0.95 : 0) - spot.material.opacity) * Math.min(1, dt * 4);
        scrM.emissiveIntensity = hit ? 0.1 : 0.04;
        // dots spaced along the path, moving at a DRAWN speed that grows with the true one
        phase += dt * (1.2 + 7 * Math.min(1, beta * 3));
        const col = q.c === "e" ? cE : cH;
        for (let i = 0; i < NMAX; i++) {
          const o = 3 * i;
          if (i >= n) { ec[o] = ec[o + 1] = ec[o + 2] = 0; continue; }
          const d = ((phase + i * total / n) % total + total) % total;
          let j = 1; while (j < cum.length - 1 && cum[j] < d) j++;
          const u = (d - cum[j - 1]) / Math.max(1e-9, cum[j] - cum[j - 1]);
          ep[o] = poly[j - 1][0] + (poly[j][0] - poly[j - 1][0]) * u; ep[o + 1] = poly[j - 1][1] + (poly[j][1] - poly[j - 1][1]) * u; ep[o + 2] = 0;
          const a = ep[o] < 0 ? 0.55 : 1;
          ec[o] = col.r * a; ec[o + 1] = col.g * a; ec[o + 2] = col.b * a;
        }
        el.geometry.attributes.position.needsUpdate = el.geometry.attributes.color.needsUpdate = true;
        T.cg.material.opacity = 0.3 + 0.3 * Math.min(1, q.kv / 30);
      },
    };
  },
};
