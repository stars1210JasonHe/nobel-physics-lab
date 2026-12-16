// 1904 lab, device "furnace": the ammonia method, and how Rayleigh magnified the gap (film beats b2, b4, b6 and the tube of section 2).
// Air (or pure oxygen) carries ammonia over red-hot copper; oxygen and the ammonia's hydrogen burn to water, the copper stays bright, acid
// takes the water and the spare ammonia, nitrogen goes on to the globe.  With air, most of that nitrogen comes from the air (with its argon);
// with pure oxygen all of it comes from the ammonia, and the gap to nitrogen from air grows five-fold.  Hydrogen added on purpose burns away
// in the same furnace.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, glassMat, rimMat, brassMat, darkMat, glow, instanced, rng, clamp } from "./kit.js";

const A = P.ammonia_method, AIRV = A.air_by_volume_percent, RX = A.reaction, HT = A.hydrogen_test;
const M = P.molar_mass_g_per_mol, X = P.argon_in_atmospheric_nitrogen.x, RHO_C = P.density_g_per_L.chemical, RD = P.reduction;
const V_L = P.pressure_reduction_1893.factor * RD.ratio_weight_g / RD.ratio_density_g_per_L;      // the globe, 1.8365 L
const ATM_PER_O2 = (AIRV.N2 + AIRV.Ar) / AIRV.O2, N_PER_O2 = RX.N2 / RX.O2, K_AR = M.Ar / M.N2 - 1;
const FACT = 1 + X * K_AR;                                                                        // nitrogen from air / chemical nitrogen
function physics(s) {
  const q = clamp(s.q / 100, 0, 1), sh = N_PER_O2 / ((1 - q) * ATM_PER_O2 + N_PER_O2);           // share of the nitrogen from ammonia
  const xAr = (1 - sh) * X, fac = 1 + xAr * K_AR, gap = (FACT - fac) / FACT;
  const mg = 1000 * RHO_C * V_L * (FACT - fac);                                                   // in the globe at standard conditions
  const hLight = HT.H2_by_volume * (M.N2 - A.molar_mass_H2.value) / M.N2;
  return { q, sh, xAr, gap, mg, hLight };
}
const pct = (x, d = 1) => (100 * x).toFixed(d) + " %";

export default {
  id: "1904-furnace",
  title: { zh: "氨法：把千分之一放大成千分之五", en: "The ammonia method: one part in a thousand made five" },
  view: { pos: [0.3, 2.2, 11], target: [-0.9, 0.2, 0], fov: 32, min: 4, max: 22, half: [5.3, 1.9] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <circle cx="70" cy="125" r="26" stroke="#cfe2ee" stroke-opacity="0.6" stroke-width="2"/><circle cx="70" cy="132" r="14" fill="#6ee0b0" opacity="0.35"/>
    <rect x="110" y="114" width="140" height="22" rx="11" stroke="#cfe2ee" stroke-opacity="0.6" stroke-width="2"/><rect x="110" y="140" width="140" height="18" fill="#ff8a3a" opacity="0.5"/>
    <g fill="#ff9a4a">${[125, 145, 165, 185, 205, 225].map((x) => `<rect x="${x}" y="121" width="12" height="8"/>`).join("")}</g>
    <circle cx="325" cy="125" r="44" stroke="#cfe2ee" stroke-opacity="0.6" stroke-width="2"/>
    <g fill="#6ee0b0">${[[305, 110], [330, 100], [345, 130], [315, 145], [335, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join("")}</g>
    <g fill="#9db8e2"><circle cx="300" cy="128" r="4"/><circle cx="350" cy="112" r="4"/></g></svg>`,
  controls: [
    { type: "slider", id: "q", label: { zh: "烧氨用的氧，来自纯氧瓶的份额（其余来自空气）", en: "Oxygen for the ammonia: share from a cylinder of pure oxygen (the rest from air)" },
      min: 0, max: 100, step: 1, value: 0, fmt: (v) => v + " %" },
    { type: "toggle", id: "h", value: false, label: { zh: "在炉子前面通进氢（够让它轻 4 %）", en: "Add hydrogen before the furnace (enough for 4 % lighter)" },
      labelOn: { zh: "已通进氢（再点一下取消）", en: "Hydrogen added (tap to take it out)" } },
  ],
  readouts: [
    { id: "sh", label: { zh: "氮里来自氨的份额", en: "Share of the nitrogen from the ammonia" } },
    { id: "ar", label: { zh: "其中的氩（按体积）", en: "Argon in it (by volume)" } },
    { id: "gap", label: { zh: "比空气来的氮轻（模型）", en: "Lighter than nitrogen from air (model)" }, cls: "gold" },
    { id: "ray", label: { zh: "瑞利的数", en: "Rayleigh's figure" } },
    { id: "hy", label: { zh: "通进的氢", en: "The added hydrogen" } },
  ],
  read(s) {
    const ph = physics(s);
    return {
      sh: pct(ph.sh) + ` (1/${(1 / ph.sh).toFixed(1)})`,
      ar: pct(ph.xAr, 2),
      gap: `${pct(ph.gap, 3)} = 1/${Math.round(1 / Math.max(ph.gap, 1e-9))} · ${ph.mg.toFixed(2)} mg` + zh("（球里，标准状况）", " (globe, standard)"),
      ray: ph.q === 0 ? zh("1892 年，用空气：约千分之一", "1892, with air: about 1/1000")
        : ph.q === 1 ? zh("1894 年，用纯氧：约百分之零点五", "1894, with pure oxygen: about one-half per cent") : "–",
      hy: !s.h ? zh("没有", "none") : zh(`炉子前轻 ${pct(ph.hLight)}。炉里烧成水被吸掉，称出来不变`, `${pct(ph.hLight)} lighter before the furnace; burned to water there and absorbed, the weight unchanged`),
    };
  },
  foot: {
    zh: "实测：瑞利，<i>Nature</i> 46 (1892) 第 512–513 页，氨法和空气来的氮差约千分之一。<i>Proc. R. Soc.</i> 55 (1894) 第 340 页，用空气时只有约七分之一的氮来自氨，换成纯氧后全部来自氨，差别「放大到约百分之零点五」。第 343–344 页，故意往空气来的氮里通氢，够让它轻 4 %，称出来却不轻：通氢的两次 2.30986、2.31010 克，不通的两次 2.31017、2.31001 克。计算：4 NH₃ + 3 O₂ → 2 N₂ + 6 H₂O，每个氧分子从氨得到 2/3 个氮分子。空气里每个氧分子带来 (78.08 + 0.934)/20.95 = 3.77 个「空气氮」（今天的空气成分，NASA）。空气氮里有 1.18 % 的氩，模型和「两种氮」那个实验一样。画出来的：分子的数目和快慢是示意，多余的氨是为了看得见。炉子、酸管和球的大小和位置不按比例。下面的指针把差别放大了很多倍，两道金色刻度是瑞利的两个数（千分之一、两百分之一）。",
    en: "Measured: Rayleigh, <i>Nature</i> 46 (1892) pp. 512–513, the ammonia method about 1/1000 below nitrogen from air; <i>Proc. R. Soc.</i> 55 (1894) p. 340, with air only about one-seventh of the nitrogen comes from the ammonia, with pure oxygen all of it, and the gap is 'exalted to about one-half per cent'; pp. 343–344, hydrogen added on purpose to nitrogen from air, enough to make it 4 % lighter, weighed no lighter: with hydrogen 2.30986 and 2.31010 g, without 2.31017 and 2.31001 g. Computed: 4 NH₃ + 3 O₂ → 2 N₂ + 6 H₂O, so each O₂ gets 2/3 N₂ from the ammonia; air brings (78.08 + 0.934)/20.95 = 3.77 of 'atmospheric nitrogen' per O₂ (today's air, NASA); that nitrogen holds 1.18 % argon, the same model as the two-nitrogens globe. Drawn: the numbers and speeds of the molecules are a sketch, the spare ammonia is there to be seen; furnace, acid tube and globe not to scale; the pointer below exaggerates the gap many times; its two gold marks are Rayleigh's two figures (1/1000 and 1/200).",
  },

  create(ctx) {
    const { scene } = ctx, Y = 0.3, V = (x, y) => new THREE.Vector3(x, y, 0);
    const brass = brassMat(), dark = darkMat();
    scene.add(mesh(new THREE.BoxGeometry(10.6, 0.1, 1.4), dark, -0.6, -1.55, 0));
    const pipe = (a, b, r = 0.05) => { const d = b.clone().sub(a), m = mesh(new THREE.CylinderGeometry(r, r, d.length(), 12, 1, true), glassMat(0.3)); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); scene.add(m); };
    // the two inlets: the air (an open funnel) and a cylinder of oxygen, each with a tap
    const P_AIR = V(-5.7, 1.35), P_OX = V(-5.0, -0.35), J = V(-4.3, Y), FL = V(-3.35, Y), F0 = V(-2.6, Y), F1 = V(0.6, Y), AC0 = V(1.0, Y), AC1 = V(1.9, Y), GL = V(3.25, Y), RG = 0.85;
    const funnel = mesh(new THREE.ConeGeometry(0.28, 0.4, 24, 1, true), glassMat(0.3), P_AIR.x - 0.12, P_AIR.y + 0.12, 0); funnel.rotation.z = 0.6; scene.add(funnel);
    scene.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.2, 28), std({ color: 0x3d4a44, metalness: 0.5, roughness: 0.45 }), P_OX.x, P_OX.y - 0.65, 0));
    scene.add(mesh(new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0x3d4a44, metalness: 0.5, roughness: 0.45 }), P_OX.x, P_OX.y - 0.05, 0));
    pipe(P_AIR, J); pipe(P_OX, J); pipe(J, FL); pipe(FL, F0); pipe(F1, AC0); pipe(AC1, V(GL.x - RG, Y));
    const tap = (p) => { const g = new THREE.Group(); g.position.copy(p); scene.add(g); g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 12), brass)); const h = mesh(new THREE.BoxGeometry(0.34, 0.05, 0.05), brass, 0, 0.1, 0); g.add(h); return h; };
    const tapAir = tap(P_AIR.clone().lerp(J, 0.45)), tapOx = tap(P_OX.clone().lerp(J, 0.45));
    // ammonia: a flask of strong ammonia solution the gas bubbles through
    scene.add(mesh(new THREE.SphereGeometry(0.42, 28, 18), glassMat(0.18), FL.x, FL.y - 0.05, 0));
    scene.add(mesh(new THREE.SphereGeometry(0.4, 28, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std({ color: COL.NH3, transparent: true, opacity: 0.28, roughness: 0.2 }), FL.x, FL.y - 0.06, 0));
    // the furnace: a glass tube of copper turnings over a glowing trough
    const tube = mesh(new THREE.CylinderGeometry(0.2, 0.2, F1.x - F0.x, 28, 1, true), glassMat(0.16), (F0.x + F1.x) / 2, Y, 0); tube.rotation.z = Math.PI / 2; scene.add(tube);
    scene.add(mesh(new THREE.BoxGeometry(F1.x - F0.x + 0.3, 0.32, 0.7), std({ color: 0x3a1c12, emissive: new THREE.Color(COL.HOT), emissiveIntensity: 0.3, roughness: 0.8 }), (F0.x + F1.x) / 2, Y - 0.42, 0));
    const r0 = rng(77), cu = instanced(new THREE.BoxGeometry(0.09, 0.05, 0.05), std({ color: COL.CU, metalness: 0.7, roughness: 0.3, emissive: new THREE.Color(0xff5a20), emissiveIntensity: 0.25 }), 90);
    for (let i = 0; i < 90; i++) cu.put(i, F0.x + 0.1 + r0() * (F1.x - F0.x - 0.2), Y - 0.12 + 0.07 * r0(), (r0() - 0.5) * 0.26, r0() * 3, r0() * 3, r0() * 3); cu.flush(90); scene.add(cu.obj);
    for (let i = 0; i < 4; i++) { const gl = glow(COL.HOT, 1.1, 0.35); gl.position.set(F0.x + (i + 0.5) * (F1.x - F0.x) / 4, Y - 0.35, 0.1); scene.add(gl); }
    // the acid: a tube of pumice wetted with sulphuric acid
    const at = mesh(new THREE.CylinderGeometry(0.16, 0.16, AC1.x - AC0.x, 24, 1, true), glassMat(0.18), (AC0.x + AC1.x) / 2, Y, 0); at.rotation.z = Math.PI / 2; scene.add(at);
    const pum = instanced(new THREE.SphereGeometry(0.045, 8, 6), std({ color: 0xe8e2cf, roughness: 0.9 }), 40);
    for (let i = 0; i < 40; i++) pum.put(i, AC0.x + 0.06 + r0() * (AC1.x - AC0.x - 0.12), Y - 0.1 + 0.08 * r0(), (r0() - 0.5) * 0.2); pum.flush(40); scene.add(pum.obj);
    // the globe, and a pointer under it: how much lighter than nitrogen from air (exaggerated)
    scene.add(mesh(new THREE.SphereGeometry(RG, 40, 28), glassMat(0.12), GL.x, GL.y, 0)); const rim = mesh(new THREE.TorusGeometry(RG, 0.02, 8, 96), rimMat()); rim.position.copy(GL); scene.add(rim);
    const piv = new THREE.Group(); piv.position.set(GL.x, -1.3, 0.3); scene.add(piv);
    const arc = mesh(new THREE.TorusGeometry(0.55, 0.012, 6, 64, Math.PI / 2), brass); arc.rotation.z = Math.PI / 4; piv.add(arc);
    for (const g of [1 / 1000, 1 / 200]) { const an = Math.PI / 2 + Math.PI / 4 - clamp(g / 0.006, 0, 1) * Math.PI / 2, tk = mesh(new THREE.BoxGeometry(0.025, 0.14, 0.02), new THREE.MeshBasicMaterial({ color: COL.AR }), 0.55 * Math.cos(an), 0.55 * Math.sin(an), 0.02); tk.rotation.z = an - Math.PI / 2; piv.add(tk); }   // Rayleigh's two figures
    const needle = new THREE.Group(); piv.add(needle); needle.add(mesh(new THREE.BoxGeometry(0.03, 0.6, 0.03), brass, 0, 0.3, 0.02));
    // molecules
    const capG = new THREE.CapsuleGeometry(0.035, 0.08, 3, 8), ballG = new THREE.SphereGeometry(0.055, 12, 8), smallG = new THREE.SphereGeometry(0.04, 10, 6);
    const mat = (c, e = 0.3) => std({ color: c, roughness: 0.35, emissive: new THREE.Color(c), emissiveIntensity: e });
    const K = { N2: instanced(capG, mat(COL.N2), 260), NA: instanced(capG, mat(COL.NH3), 260), O2: instanced(capG, mat(COL.O2), 120), AR: instanced(ballG, mat(COL.AR, 0.6), 30),
      NH3: instanced(smallG, mat(0xb8f5d0), 120), H2O: instanced(smallG, mat(COL.H2O), 160), H2: instanced(new THREE.CapsuleGeometry(0.022, 0.05, 2, 6), mat(COL.H2, 0.5), 40) };
    for (const k in K) scene.add(K[k].obj);
    const flash = glow(0xfff0c0, 0.5, 0); scene.add(flash);
    // the stream: a path from each inlet to the globe; u in [0, 1) along it; kinds change where the chemistry happens
    const PATH = (src) => [src === "ox" ? P_OX : P_AIR, J, FL, F0, F1, AC0, AC1, V(GL.x - RG, Y), GL];
    const lens = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); return L; };
    const PA = PATH("air"), PO = PATH("ox"), LA = lens(PA), LO = lens(PO);
    const at_ = (pts, L, u, out) => { const d = u * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1]); return out.copy(pts[i - 1]).lerp(pts[i], f); };
    const uOf = (pts, L, p) => L[pts.indexOf(p)] / L[L.length - 1];
    const NS = [50, 90, 150], rr = rng(1894), S = [];
    for (let i = 0; i < 150; i++) S.push({ u: rr(), roll: rr(), r2: rr(), jy: (rr() - 0.5) * 0.12, jz: (rr() - 0.5) * 0.12, sp: 0.045 + 0.02 * rr(), rx: rr() * 6, ry: rr() * 6, kind: null, src: "air" });
    const GN = [50, 90, 150], G = []; for (let i = 0; i < 150; i++) { let x, y, z; do { x = 2 * rr() - 1; y = 2 * rr() - 1; z = 2 * rr() - 1; } while (x * x + y * y + z * z > 1); G.push({ x, y, z, p: rr() * 6.28, w: 0.8 + rr(), rx: rr() * 6 }); }
    let tier = ctx.tier, needleA = 0;
    function pick(sv, ph, h) {
      // what enters, per O2 burned: air brings (1 - q) x (3.73 N2 + 0.045 Ar + 1 O2), the cylinder q O2; ammonia 4/3 per O2 plus a spare third (drawn)
      const w = { N2: (1 - ph.q) * AIRV.N2 / AIRV.O2, AR: (1 - ph.q) * AIRV.Ar / AIRV.O2, O2a: 1 - ph.q, O2o: ph.q, H2: h ? 0.16 : 0 };   // H2: 4.3 % of the air nitrogen at q = 0, kept at that rate (drawn)
      const tot = w.N2 + w.AR + w.O2a + w.O2o + w.H2; let x = sv.roll * tot;
      if ((x -= w.N2) < 0) return ["N2", "air"]; if ((x -= w.AR) < 0) return ["AR", "air"]; if ((x -= w.O2a) < 0) return ["O2", "air"]; if ((x -= w.O2o) < 0) return ["O2", "ox"]; return ["H2", "air"];
    }
    const p = new THREE.Vector3(), uFL = uOf(PA, LA, FL), uMid = (uOf(PA, LA, F0) + uOf(PA, LA, F1)) / 2, uAc = (uOf(PA, LA, AC0) + uOf(PA, LA, AC1)) / 2;
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        const ph = physics(s);
        tapAir.rotation.y = (1 - ph.q) * Math.PI / 2; tapOx.rotation.y = ph.q * Math.PI / 2;
        const want = -clamp(ph.gap / 0.006, 0, 1) * Math.PI / 2 + Math.PI / 4;    // 0 % straight up-right, 0.6 % at the left end (drawn)
        needleA += (want - needleA) * Math.min(1, dt * 3); needle.rotation.z = needleA;
        const n = { N2: 0, NA: 0, O2: 0, AR: 0, NH3: 0, H2O: 0, H2: 0 }; let fl = 0;
        for (let i = 0; i < NS[tier]; i++) {
          const sv = S[i];
          const u0 = sv.u; sv.u += sv.sp * dt; if (sv.u >= 1 || sv.kind == null) { sv.u = sv.kind == null ? sv.u % 1 : 0; sv.roll = Math.random(); [sv.kind, sv.src] = pick(sv, ph, s.h); }
          if (sv.src === "ox" && ph.q <= 0) sv.src = "air";
          const pts = sv.src === "ox" ? PO : PA, L = sv.src === "ox" ? LO : LA;
          // past the flask some of the stream is ammonia (drawn as a spare green ball beside the carrier: one in three)
          let kind = sv.kind;
          if (sv.u > uMid) {
            if (kind === "O2") { kind = "H2O"; if (u0 <= uMid) fl = 1; }            // oxygen burned with the ammonia's hydrogen
            if (kind === "H2") { kind = "H2O"; if (u0 <= uMid) fl = 1; }            // the added hydrogen burns too
          }
          if (sv.u > uAc && kind === "H2O") continue;                              // water taken by the acid
          at_(pts, L, sv.u, p); p.y += sv.jy; p.z += sv.jz;
          const rot = sv.rx + 2.5 * t;
          if (kind === "AR") K.AR.put(n.AR++, p.x, p.y, p.z); else if (kind === "H2O") K.H2O.put(n.H2O++, p.x, p.y, p.z); else K[kind].put(n[kind]++, p.x, p.y, p.z, rot, sv.ry, 0);
          // the ammonia's part: a green NH3 rides with each O2 up to the furnace; past it, 2 of every 3 O2 leave a green N2 (4 NH3 + 3 O2 -> 2 N2 + 6 H2O)
          if (sv.kind === "O2") {
            if (sv.u > uFL && sv.u <= uMid) K.NH3.put(n.NH3++, p.x + 0.09, p.y - 0.05, p.z);
            else if (sv.u > uMid && sv.r2 < 2 / 3) { K.NA.put(n.NA++, p.x + 0.08, p.y + 0.06, p.z, rot, 0, 0); }
          }
        }
        if (fl) { flash.position.set(F0.x + (F1.x - F0.x) * 0.5, Y, 0.25); flash.material.opacity = 0.9; }
        flash.material.opacity *= Math.exp(-dt * 6);
        // the globe: what was collected, in the model's shares (argon at its true share, at least one when any air nitrogen is in it)
        const ng = GN[tier], nAr = ph.sh < 0.999 ? Math.max(1, Math.round(ng * ph.xAr)) : 0, nNA = Math.round(ng * ph.sh);
        for (let i = 0; i < ng; i++) {
          const g = G[i], x = GL.x + 0.82 * RG * g.x + 0.04 * Math.sin(g.w * t + g.p), y = GL.y + 0.82 * RG * g.y + 0.04 * Math.cos(g.w * t + g.p), z = 0.82 * RG * g.z;
          if (i < nAr) K.AR.put(n.AR++, x, y, z); else if (i < nAr + nNA) K.NA.put(n.NA++, x, y, z, g.rx + t, g.p, 0); else K.N2.put(n.N2++, x, y, z, g.rx + t, g.p, 0);
        }
        for (const k in K) K[k].flush(n[k]);
      },
    };
  },
};
