// 1904 lab, device "globe": Rayleigh's globe of nitrogen on a balance.  Nitrogen from air vs nitrogen from chemicals, at any temperature and
// pressure; hot magnesium takes the nitrogen away and leaves what is not nitrogen (argon).  Numbers: ../physics.js (built from ../physics.json,
// checked by ../verify_lab.py).  Look: the same as the episode's film (nitrogen blue, argon gold, glass globe, brass balance on a dark ground).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";

const G = P.globe_weights_g, M = P.molar_mass_g_per_mol, X = P.argon_in_atmospheric_nitrogen.x, RD = P.reduction;
const RHO_C = P.density_g_per_L.chemical;                                       // 1.2511 g/L at standard conditions
const V_L = P.pressure_reduction_1893.factor * RD.ratio_weight_g / RD.ratio_density_g_per_L;   // the globe, 1.8365 L
const rhoOf = (w) => (w + RD.shrinkage_g) * RD.ratio_density_g_per_L / RD.ratio_weight_g;    // Rayleigh's own rule, p.189
const FACT = 1 + X * (M.Ar / M.N2 - 1);                        // atmospheric / chemical, same T and p
const COL = { N2: 0x9db8e2, AR: 0xc9a44c, BRASS: 0xcfa64e, HOT: 0xff8a3a };
const METHODS = {
  air: [
    { v: "hot_copper_1892", label: { zh: "炽热的铜除去氧（1892）", en: "oxygen removed by hot copper (1892)" }, g: G.atmospheric.hot_copper_1892 },
    { v: "hot_iron_1893", label: { zh: "炽热的铁除去氧（1893）", en: "oxygen removed by hot iron (1893)" }, g: G.atmospheric.hot_iron_1893 },
    { v: "ferrous_hydrate_1894", label: { zh: "氢氧化亚铁除去氧（1894）", en: "oxygen removed by ferrous hydrate (1894)" }, g: G.atmospheric.ferrous_hydrate_1894 },
  ],
  chem: [
    { v: "ammonia", label: { zh: "氨（和氧一起过炽热的铜）", en: "ammonia (with oxygen over hot copper)" }, g: null },
    { v: "nitric_oxide", label: { zh: "一氧化氮", en: "nitric oxide" }, g: G.chemical.nitric_oxide },
    { v: "nitrous_oxide", label: { zh: "一氧化二氮", en: "nitrous oxide" }, g: G.chemical.nitrous_oxide },
    { v: "ammonium_nitrite_red_heat", label: { zh: "亚硝酸铵（红热下提纯）", en: "ammonium nitrite (purified at a red heat)" }, g: G.chemical.ammonium_nitrite_red_heat },
    { v: "urea", label: { zh: "尿素", en: "urea" }, g: G.chemical.urea },
    { v: "ammonium_nitrite_cold", label: { zh: "亚硝酸铵（冷时提纯）", en: "ammonium nitrite (purified in the cold)" }, g: G.chemical.ammonium_nitrite_cold },
  ],
};
const VOL_mL = 1000 * V_L;
const TILT_PER_MG = 0.006;                                       // DRAWN: the pointer is exaggerated (see the foot note)

function physics(s) {
  const Tk = s.T + 273.15, k = (s.p / 760) * (273.15 / Tk);
  const mChem = RHO_C * V_L * k, mFull = s.src === "air" ? mChem * FACT : mChem;
  const mAr = s.src === "air" ? mChem * X * (M.Ar / M.N2) : 0;
  return { Tk, k, mChem, mFull, mAr, m: s.mg ? mAr : mFull };
}
const f4 = (x) => x.toFixed(4), sign = (x) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(2);

export default {
  id: "1904-globe",
  title: { zh: "瑞利的两种氮：一球气体称出氩", en: "Rayleigh's two nitrogens: weighing a globe of gas" },
  view: { pos: [0.6, 1.6, 10.5], target: [0, 0.4, 0], fov: 32, min: 4.5, max: 18, half: [4.1, 3.25] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke="#cfa64e" stroke-width="2">
    <line x1="200" y1="40" x2="200" y2="205"/><rect x="150" y="205" width="100" height="10" fill="#2c2d33" stroke="none"/>
    <line x1="85" y1="44" x2="315" y2="36"/><line x1="85" y1="44" x2="85" y2="70"/><line x1="315" y1="36" x2="315" y2="80"/>
    <rect x="298" y="80" width="34" height="38" fill="#cfa64e" stroke="none" opacity="0.7"/>
    <circle cx="85" cy="128" r="50" stroke="#cfe2ee" stroke-opacity="0.6"/><rect x="79" y="68" width="12" height="12" stroke="#cfe2ee" stroke-opacity="0.6"/>
    <g fill="#9db8e2" stroke="none"><circle cx="70" cy="115" r="3"/><circle cx="96" cy="108" r="3"/><circle cx="62" cy="140" r="3"/><circle cx="104" cy="146" r="3"/><circle cx="84" cy="160" r="3"/><circle cx="110" cy="124" r="3"/><circle cx="76" cy="96" r="3"/></g>
    <circle cx="90" cy="132" r="4" fill="#c9a44c" stroke="none"/></svg>`,
  controls: [
    { type: "seg", id: "src", label: { zh: "氮从哪里来", en: "Where the nitrogen comes from" }, value: "air",
      options: [{ v: "air", label: { zh: "空气", en: "Air" } }, { v: "chem", label: { zh: "化合物", en: "Compounds" } }] },
    { type: "select", id: "method", label: { zh: "怎么制备", en: "How it was made" }, value: "hot_copper_1892", options: (s) => METHODS[s.src] },
    { type: "slider", id: "T", label: { zh: "温度", en: "Temperature" }, min: -20, max: 60, step: 1, value: 0, fmt: (v) => v + " °C" },
    { type: "slider", id: "p", label: { zh: "压强", en: "Pressure" }, min: 600, max: 800, step: 5, value: 760, fmt: (v) => v + " mmHg" },
    { type: "toggle", id: "mg", value: false, label: { zh: "通过炽热的镁：把氮吸掉", en: "Over hot magnesium: take the nitrogen out" },
      labelOn: { zh: "镁已吸掉氮（再点一下放回）", en: "Nitrogen taken out (tap to put it back)" } },
  ],
  readouts: [
    { id: "gas", label: { zh: "球里气体的质量（模型）", en: "Gas in the globe (model)" }, cls: "gold" },
    { id: "diff", label: { zh: "比同温同压的化合物氮重", en: "Heavier than compound nitrogen at this T, p" } },
    { id: "ar", label: { zh: "其中的氩（按体积）", en: "Argon in it (by volume)" } },
    { id: "meas", label: { zh: "每升克数，标准状况：瑞利 · 模型", en: "Grams per litre at standard: Rayleigh · model" } },
    { id: "res", label: { zh: "镁吸掉氮以后剩下", en: "Left after magnesium takes the nitrogen" } },
  ],
  read(s) {
    const ph = physics(s), meth = METHODS[s.src].find((o) => o.v === s.method) || METHODS[s.src][0];
    const zh = (a, b) => (LANG === "zh" ? a : b);
    return {
      gas: f4(ph.m) + " g",
      diff: s.mg ? "–" : sign((ph.mFull - ph.mChem) * 1000) + " mg",
      ar: s.src === "air" ? (100 * X).toFixed(2) + " %" : "0 %",
      meas: meth.g != null ? `${rhoOf(meth.g).toFixed(4)} · ${(s.src === "air" ? RHO_C * FACT : RHO_C).toFixed(4)}`
        : zh("比空气来的氮轻约 0.5 %（未给克数）", "about 0.5 % below nitrogen from air (no weight printed)"),
      res: !s.mg ? "–" : s.src === "air" ? zh(`${(X * VOL_mL).toFixed(1)} mL，是氩`, `${(X * VOL_mL).toFixed(1)} mL of argon`) : zh("什么也不剩", "nothing"),
    };
  },
  foot: {
    zh: "实测：Rayleigh &amp; Ramsay, <i>Phil. Trans.</i> A 186 (1895) 第 187、189 页的球重，按原文的办法（加 0.0006 g，再乘 1.2572/2.3108）换成每升克数；氨那一行：Rayleigh, <i>Proc. R. Soc.</i> 55 (1894) 第 340 页。标准状况：0 °C，0 °C 汞柱 760 mm，巴黎的重力。模型：一只 1.836 升的球，气体按理想气体随温度、压强变；空气来的氮里有 1.18 % 的氩（今天的空气成分）。天平指针的偏转放大了很多倍；球里的小球只是示意，一个代表约 10<sup>20</sup> 个分子。",
    en: "Measured: the globe weights of Rayleigh &amp; Ramsay, <i>Phil. Trans.</i> A 186 (1895) pp. 187, 189, turned into grams per litre by the paper's own rule (add 0.0006 g, multiply by 1.2572/2.3108); the ammonia row: Rayleigh, <i>Proc. R. Soc.</i> 55 (1894) p. 340. Standard: 0 °C, 760 mm of mercury at 0 °C, Paris gravity. Model: one globe of 1.836 L, ideal-gas change with temperature and pressure; nitrogen from air holds 1.18 % argon (today's air). The balance pointer is greatly exaggerated; the balls in the globe are a sketch, each standing for about 10<sup>20</sup> molecules.",
  },

  create(ctx) {
    const { scene } = ctx;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const brass = std({ color: COL.BRASS, metalness: 0.75, roughness: 0.35 }), dark = std({ color: 0x2c2d33, roughness: 0.9 });
    const glass = new THREE.MeshStandardMaterial({ color: 0xcfe2ee, transparent: true, opacity: 0.13, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
    const rim = new THREE.MeshBasicMaterial({ color: 0xcfe2ee, transparent: true, opacity: 0.55 });
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
    // balance (1904 lib.js balance(): brass column, dark foot, brass beam, needle)
    const YB = 3.0, ARM = 2.4, FOOT = -2.2, R = 1.3;
    const stand = new THREE.Group(); scene.add(stand);
    stand.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, YB - FOOT, 16), brass, 0, (YB + FOOT) / 2, 0));
    stand.add(mesh(new THREE.BoxGeometry(2.0, 0.16, 1.2), dark, 0, FOOT, 0));
    const beam = new THREE.Group(); beam.position.set(0, YB, 0); scene.add(beam);
    beam.add(mesh(new THREE.BoxGeometry(2 * ARM, 0.1, 0.12), brass)); beam.add(mesh(new THREE.BoxGeometry(0.05, 1.0, 0.05), brass, 0, -0.55, 0));
    const scale = new THREE.Group(); scale.position.set(0, YB - 1.25, 0); scene.add(scale);
    for (let i = -4; i <= 4; i++) scale.add(mesh(new THREE.BoxGeometry(0.012, i % 2 ? 0.08 : 0.14, 0.01), brass, i * 0.06, 0, 0.07));
    // the globe (glass ball, rim, neck, tap) hanging from the left end; a brass counterweight from the right
    const gl = new THREE.Group(); scene.add(gl);
    gl.add(mesh(new THREE.SphereGeometry(R, 48, 32), glass)); gl.add(mesh(new THREE.TorusGeometry(R, 0.025, 8, 96), rim));
    gl.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.7, 16, 1, true), glass, 0, R + 0.3, 0));
    gl.add(mesh(new THREE.BoxGeometry(0.38, 0.12, 0.12), brass, 0, R + 0.6, 0));
    const wireMat = new THREE.LineBasicMaterial({ color: 0xcfa64e, transparent: true, opacity: 0.8 });
    const wire = () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3)); const l = new THREE.Line(g, wireMat); l.frustumCulled = false; scene.add(l); return l; };
    const setWire = (l, x, y0, y1) => { const a = l.geometry.attributes.position; a.setXYZ(0, x, y0, 0); a.setXYZ(1, x, y1, 0); a.needsUpdate = true; };
    const wireL = wire(), wireR = wire();
    const cw = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.9, 32), brass); scene.add(cw);
    // hot magnesium at the bottom of the globe (glows while it takes the nitrogen)
    const mgDot = mesh(new THREE.SphereGeometry(0.11, 16, 12), std({ color: 0x553322, emissive: new THREE.Color(COL.HOT), emissiveIntensity: 0 }), 0, -R + 0.22, 0); gl.add(mgDot);
    // molecules: nitrogen = a short blue capsule (two atoms), argon = a gold ball
    const BASE = [110, 200, 360], CAP = 700;
    const n2 = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.032, 0.07, 3, 8), std({ color: COL.N2, roughness: 0.35, emissive: new THREE.Color(COL.N2), emissiveIntensity: 0.28 }), CAP);
    const ar = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 16, 12), std({ color: COL.AR, roughness: 0.35, emissive: new THREE.Color(COL.AR), emissiveIntensity: 0.6 }), 32);
    n2.frustumCulled = ar.frustumCulled = false; gl.add(n2); gl.add(ar);
    let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const pos = new Float32Array(CAP * 3), vel = new Float32Array(CAP * 3), rot = new Float32Array(CAP * 3), stag = new Float32Array(CAP);
    const RIN = R - 0.12;
    for (let i = 0; i < CAP; i++) {
      let x, y, z; do { x = 2 * rnd() - 1; y = 2 * rnd() - 1; z = 2 * rnd() - 1; } while (x * x + y * y + z * z > 1);
      pos.set([x * RIN, y * RIN, z * RIN], 3 * i);
      let a, b, c; do { a = 2 * rnd() - 1; b = 2 * rnd() - 1; c = 2 * rnd() - 1; } while (a * a + b * b + c * c > 1 || a * a + b * b + c * c < 0.05);
      const l = Math.hypot(a, b, c); vel.set([a / l, b / l, c / l], 3 * i); rot.set([rnd() * 6.3, rnd() * 6.3, rnd() * 6.3], 3 * i); stag[i] = rnd();
    }
    let tier = ctx.tier, mgU = ctx.state.mg ? 1 : 0, tilt = 0;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), ax = new THREE.Vector3(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const ph = physics(s);
        // the balance: pointer = difference from compound nitrogen at the same T, p (exaggerated); clamp
        const want = Math.max(-0.28, Math.min(0.28, TILT_PER_MG * (ph.m - ph.mChem) * 1000));
        tilt += (want - tilt) * Math.min(1, dt * 3);
        beam.rotation.z = tilt;
        const lx = -ARM * Math.cos(tilt), ly = YB - ARM * Math.sin(tilt), rx = ARM * Math.cos(tilt), ry = YB + ARM * Math.sin(tilt);
        gl.position.set(lx, ly - 0.35 - 0.66 - R, 0); cw.position.set(rx, ry - 1.2, 0);
        setWire(wireL, lx, ly, ly - 0.35); setWire(wireR, rx, ry, ry - 0.75);
        // magnesium: nitrogen goes over ~1.5 s, staggered; argon stays
        mgU += ((s.mg ? 1 : 0) - mgU) * Math.min(1, dt * 1.6);
        mgDot.material.emissiveIntensity = 1.4 * (s.mg ? 1 : mgU);
        // how many to draw: proportional to the number of molecules in the globe (p / T); argon at its true share
        const n = Math.min(CAP, Math.round(BASE[tier] * ph.k)), nAr = s.src === "air" ? Math.max(1, Math.round(n * X)) : 0, nN = n - nAr;
        const v = 0.55 * Math.sqrt(ph.Tk / 273.15);                // drawn speed grows as sqrt(T); the scale of it is DRAWN
        let iN = 0, iA = 0;
        for (let i = 0; i < n; i++) {
          const o = 3 * i; let x = pos[o] + vel[o] * v * dt, y = pos[o + 1] + vel[o + 1] * v * dt, z = pos[o + 2] + vel[o + 2] * v * dt;
          const r2 = x * x + y * y + z * z;
          if (r2 > RIN * RIN) { const r = Math.sqrt(r2), nx = x / r, ny = y / r, nz = z / r, d = vel[o] * nx + vel[o + 1] * ny + vel[o + 2] * nz; vel[o] -= 2 * d * nx; vel[o + 1] -= 2 * d * ny; vel[o + 2] -= 2 * d * nz; x = nx * RIN * 0.999; y = ny * RIN * 0.999; z = nz * RIN * 0.999; }
          pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
          p.set(x, y, z);
          if (i < nN) {
            const gone = Math.max(0, Math.min(1, (mgU - stag[i] * 0.6) / 0.4));       // staggered disappearance
            const k = 1 - gone; if (k <= 0.01) continue;
            rot[o] += dt * 2.2; ax.set(rot[o + 1] - 3.1, rot[o + 2] - 3.1, 0.7).normalize(); q.setFromAxisAngle(ax, rot[o]); sc.set(k, k, k);   // tumbles about its own fixed axis
            m4.compose(p, q, sc); n2.setMatrixAt(iN++, m4);
          } else { q.identity(); sc.set(1, 1, 1); m4.compose(p, q, sc); ar.setMatrixAt(iA++, m4); }
        }
        n2.count = iN; ar.count = iA; n2.instanceMatrix.needsUpdate = true; ar.instanceMatrix.needsUpdate = true;
      },
    };
  },
};
