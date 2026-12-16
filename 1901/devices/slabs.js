// 1901 lab, device "slabs": why bones show (film, section 5).  The same beam of X-ray photons goes through a slab of soft tissue and a
// slab of bone of the same thickness.  Each photon is stopped at a random depth drawn from Beer-Lambert (its own random number u:
// stopped at depth -ln(u)/mu), so the share that comes out is exp(-mu x).  The reader sets the photon energy and the thickness.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).  Look: the film's section 5 (flesh-coloured and
// chalk slabs, gold photons that flash where they are stopped).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, pct, clampI, dots, label } from "./kit.js";

const E = P.energies_keV, N = E.length, MU = P.mu_rho, RHO = P.density, COMP = P.composition, XC = P.xcom;
const mu = (m, i) => MU[m][i] * RHO[m];
const mix = (m, part, i) => Object.entries(COMP[m]).reduce((s, [z, w]) => s + w * XC[part][z][i], 0);
const pshare = (m, i) => mix(m, "photo", i) / mix(m, "total", i);
const eLabel = (i) => (E[i] >= 1000 ? E[i] / 1000 + " MeV" : E[i] + " keV");
const zh = (a, b) => (LANG === "zh" ? a : b);
const xOf = (s) => Math.max(0.1, Math.min(10, +s.x || 1));
const cmf = (x) => (x >= 1 ? x.toPrecision(3) : x >= 0.1 ? x.toFixed(2) : x.toFixed(3)) + " cm";

export default {
  id: "1901-slabs",
  title: { zh: "骨头为什么比肉暗：同样厚的两块", en: "Why bone shows: two slabs of the same thickness" },
  view: { pos: [0, 2.2, 11.5], target: [0, 0, 0], fov: 32, min: 4, max: 26, half: [5.4, 2.4] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="170" y="40" width="60" height="70" fill="#d9a58c" fill-opacity="0.8" stroke="none"/><rect x="170" y="130" width="60" height="70" fill="#ede6d6" fill-opacity="0.85" stroke="none"/>
    <g fill="#c9a44c"><circle cx="60" cy="60" r="4"/><circle cx="100" cy="85" r="4"/><circle cx="130" cy="70" r="4"/><circle cx="70" cy="160" r="4"/><circle cx="110" cy="180" r="4"/><circle cx="140" cy="150" r="4"/>
    <circle cx="270" cy="62" r="4"/><circle cx="310" cy="88" r="4"/><circle cx="350" cy="72" r="4"/></g></svg>`,
  controls: [
    { type: "slider", id: "e", label: { zh: "光子能量", en: "Photon energy" }, min: 0, max: N - 1, step: 1, value: 0, fmt: (v) => eLabel(clampI(v, N)) },
    { type: "slider", id: "x", label: { zh: "两块的厚度", en: "Thickness of each slab" }, min: 0.2, max: 5, step: 0.1, value: 1, fmt: (v) => (+v).toFixed(1) + " cm" },
  ],
  readouts: [
    { id: "tf", label: { zh: "穿过软组织", en: "Through soft tissue" } },
    { id: "tb", label: { zh: "穿过骨头", en: "Through bone" }, cls: "gold" },
    { id: "mu", label: { zh: "衰减系数 μ：软组织 · 骨头", en: "Attenuation coefficient μ: tissue · bone" } },
    { id: "ratio", label: { zh: "骨头的 μ 是软组织的几倍", en: "Bone's μ over tissue's" } },
    { id: "pe", label: { zh: "其中光电效应占：骨头 · 软组织", en: "Share of it from the photoelectric effect: bone · tissue" } },
    { id: "hvl", label: { zh: "减到一半要多厚：软组织 · 骨头", en: "Thickness that halves it: tissue · bone" } },
    { id: "why", label: { zh: "差别从哪里来", en: "Where the difference comes from" } },
  ],
  read(s) {
    const i = clampI(s.e, N), x = xOf(s), mf = mu("soft_tissue", i), mb = mu("cortical_bone", i);
    return {
      tf: pct(Math.exp(-mf * x)),
      tb: pct(Math.exp(-mb * x)),
      mu: `${mf.toPrecision(3)} · ${mb.toPrecision(3)} /cm`,
      ratio: (mb / mf).toFixed(2),
      pe: `${(100 * pshare("cortical_bone", i)).toFixed(0)} % · ${(100 * pshare("soft_tissue", i)).toFixed(0)} %`,
      hvl: `${cmf(Math.LN2 / mf)} · ${cmf(Math.LN2 / mb)}`,
      why: pshare("cortical_bone", i) > 0.5
        ? zh("主要是光电效应：骨头里的钙和磷原子序数高，吃掉的光子多得多", "mostly the photoelectric effect: calcium and phosphorus in bone have high atomic numbers and swallow far more photons")
        : pshare("cortical_bone", i) > 0.1
          ? zh("光电效应和电子散射都有：骨头又密，原子序数又高", "both the photoelectric effect and scattering by electrons: bone is denser and its atoms are heavier")
          : zh(`几乎全是电子散射：只剩下密度（${RHO.cortical_bone.toFixed(2)} 比 ${RHO.soft_tissue.toFixed(2)}）和每克电子数的差别`, `almost all scattering by electrons: only the density (${RHO.cortical_bone.toFixed(2)} vs ${RHO.soft_tissue.toFixed(2)}) and the electrons per gram differ`),
    };
  },
  foot: {
    zh: "质量衰减系数取自 NIST X 射线质量衰减系数表（Hubbell 与 Seltzer），ICRU-44 软组织（密度 1.06）和皮质骨（密度 1.92），只取表里的九个能量，不插值。光电效应的份额按 NIST 给的元素组成，把 XCOM 里每种元素的光电部分和总量按质量加权后相除。透过率按细光束的比尔-朗伯定律 e<sup>−μx</sup> 算，散射到旁边又打到屏上的不算。真实的管子放出的是一整段能量，这里每次只取一个能量。光子是示意：每个光子按自己的随机数在某个深度被挡下（闪一下），出来的比例平均起来等于上面的透过率。板子画了八层，只是为了看清深度。高度和宽度不按比例。",
    en: "Mass attenuation coefficients from the NIST X-ray mass attenuation tables (Hubbell and Seltzer), ICRU-44 soft tissue (density 1.06) and cortical bone (density 1.92), only at the nine energies in the table, no interpolation. The photoelectric share: NIST's elemental composition, each element's photoelectric part and total from XCOM weighted by mass, then divided. Transmission by the narrow-beam Beer–Lambert law e<sup>−μx</sup>; photons scattered aside that still reach a screen are not counted. A real tube gives a whole range of energies; here one energy at a time. The photons are a sketch: each is stopped at a random depth drawn from its own random number (it flashes there), so on average the share that comes out is the transmission above; the eight layers only help to see the depth; height and width are not to scale.",
  },

  create(ctx) {
    const { scene } = ctx;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const H = 1.5, D = 1.5, YF = 1.0, YB = -1.0, XIN = -5.3, XOUT = 5.3;
    const wOf = (x) => 0.5 + 0.65 * x;                     // drawn width of the slab for x cm (not to scale)
    const mk = (color, y) => {
      const g = new THREE.Group(); g.position.y = y; scene.add(g);
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, H, D), std({ color, roughness: 0.8, transparent: true, opacity: 0.55, depthWrite: false })); g.add(m);
      const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.35 })); g.add(lines);
      return { g, m, lines };
    };
    const SL = { f: mk(COL.FLESH, YF), b: mk(COL.BONE, YB) };
    const setW = (w) => {
      for (const k in SL) {
        SL[k].m.scale.x = w;
        const pts = [];
        for (let j = 0; j <= 8; j++) { const x = -w / 2 + (w * j) / 8; pts.push(x, -H / 2, D / 2, x, H / 2, D / 2, x, H / 2, D / 2, x, H / 2, -D / 2); }
        pts.push(-w / 2, -H / 2, D / 2, w / 2, -H / 2, D / 2, -w / 2, H / 2, D / 2, w / 2, H / 2, D / 2);
        SL[k].lines.geometry.dispose(); SL[k].lines.geometry = new THREE.BufferGeometry(); SL[k].lines.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      }
    };
    const lf = label(zh("软组织", "soft tissue"), 0.34), lb = label(zh("骨头", "bone"), 0.34);
    scene.add(lf); scene.add(lb);
    // photons: half aimed at each slab; each stops at depth -ln(u)/mu (exact Beer-Lambert sampling)
    const NP = [70, 140, 220][ctx.tier] || 140, NMAX = 220;
    const ph = dots(NMAX, 0.13); scene.add(ph);
    const pa = ph.geometry.attributes.position.array, ca = ph.geometry.attributes.color.array;
    let seed = 1901; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const Q = [];
    const spawn = (k, scatter) => { Q[k] = { x: scatter ? XIN + rnd() * (XOUT - XIN) : XIN - rnd() * 0.6, y: (rnd() - 0.5) * (H - 0.25), z: (rnd() - 0.5) * (D - 0.25), u: 1 - rnd(), dead: -1, slab: k % 2 ? "b" : "f" }; };
    for (let k = 0; k < NMAX; k++) spawn(k, true);
    const gold = new THREE.Color(COL.GOLD);
    let n = NP, lastW = -1, lastKey = "";
    // after a change of energy or thickness: a photon already drawn past the depth where it would have been stopped goes back to the
    // incoming side, so the picture never shows more photons through than the law allows
    const settle = (w, x, m) => { for (const q of Q) { if (q.dead >= 0 || q.x <= -w / 2) continue; const reach = Math.min(x, ((q.x + w / 2) / w) * x);
      if (-Math.log(q.u) / m[q.slab] < reach) q.x = XIN + rnd() * (-w / 2 - 0.2 - XIN); } };
    return {
      setTier(t) { n = [70, 140, 220][t] || 70; },
      update(dt, t, s) {
        const i = clampI(s.e, N), x = xOf(s), w = wOf(x);
        if (w !== lastW) { lastW = w; setW(w); lf.position.set(-w / 2 - 1.5, YF + 0.95, 0); lb.position.set(-w / 2 - 1.0, YB - 0.95, 0); }
        const m = { f: mu("soft_tissue", i), b: mu("cortical_bone", i) };
        if (`${i}|${x}` !== lastKey) { lastKey = `${i}|${x}`; settle(w, x, m); }
        const v = 3.2;
        for (let k = 0; k < NMAX; k++) {
          const q = Q[k], o = 3 * k;
          if (k >= n) { ca[o] = ca[o + 1] = ca[o + 2] = 0; continue; }
          let a = 1;
          if (q.dead >= 0) { q.dead += dt; a = Math.max(0, 1.8 * (1 - q.dead / 0.4)); if (q.dead > 0.4) spawn(k, false); }
          else {
            const x0 = q.x; q.x += v * dt;
            const stopCm = -Math.log(q.u) / m[q.slab];                         // the depth where this photon is stopped, in cm
            if (stopCm < x) { const xs = -w / 2 + (w * stopCm) / x; if (x0 < xs && q.x >= xs) { q.x = xs; q.dead = 0; a = 1.8; } }
            if (q.x > XOUT) spawn(k, false);
          }
          pa[o] = q.x; pa[o + 1] = (q.slab === "f" ? YF : YB) + q.y; pa[o + 2] = q.z;
          ca[o] = gold.r * a; ca[o + 1] = gold.g * a; ca[o + 2] = gold.b * a;
        }
        ph.geometry.attributes.position.needsUpdate = ph.geometry.attributes.color.needsUpdate = true;
      },
    };
  },
};
