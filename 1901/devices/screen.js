// 1901 lab, device "screen": Röntgen's first experiment (film, section 1).  The tube is wrapped in black card; a paper screen
// painted with barium platinocyanide stands some way off; the reader puts one of Röntgen's objects in between, picks the photon
// energy and the distance, and sees how much gets through.  Numbers: ../physics.js (built from ../physics.json, checked by
// ../verify_lab.py).  Look: the film's section 1 (dark room, black card, yellow-green screen, gold photons).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, pct, sci, clampI, dots, tubeMesh } from "./kit.js";

const NE = 8;                                       // 20 ... 150 keV (the 1 MeV row is for the slabs device)
const E = P.energies_keV.slice(0, NE), MU = P.mu_rho, A = P.assumed, R0 = P.roentgen_1895;
const CF = P.cellulose.formula, CW = P.cellulose.atomic_weight;
const MC = Object.keys(CF).reduce((s, el) => s + CF[el] * CW[el], 0);
const FR = Object.fromEntries(Object.keys(CF).map((el) => [el, (CF[el] * CW[el]) / MC]));       // cellulose mass fractions
const DENS = { paper: A.paper_density, wood: A.wood_density, ...P.density };
const muLin = (mat, i) => (mat === "paper" || mat === "wood" ? DENS[mat] * Object.keys(FR).reduce((s, el) => s + FR[el] * MU[el][i], 0) : DENS[mat] * MU[mat][i]);
const T = (key, i) => Math.exp(-P.screen_objects[key].reduce((s, [m, x]) => s + muLin(m, i) * x, 0));
const zh = (a, b) => (LANG === "zh" ? a : b);

const OBJ = [
  { v: "none", label: { zh: "什么也不放", en: "Nothing" } },
  { v: "paper", label: { zh: "一张纸", en: "A sheet of paper" } },
  { v: "book", label: { zh: "约 1000 页的书", en: "A book of about 1000 pages" } },
  { v: "board", label: { zh: "冷杉木板（2 到 3 厘米）", en: "A fir board, 2 to 3 cm" } },
  { v: "thin_al", label: { zh: "薄铝片（0.5 毫米）", en: "Thin aluminium, 0.5 mm" } },
  { v: "al15", label: { zh: "厚铝块（15 毫米）", en: "Aluminium, 15 mm" } },
  { v: "pb", label: { zh: "铅板（1.5 毫米）", en: "Lead, 1.5 mm" } },
  { v: "hand", label: { zh: "一只手", en: "A hand" } },
];
const SAID = {
  none: { zh: "两米外，屏上的荧光还看得出", en: "the glow is still noticeable 2 m from the tube" },
  paper: { zh: "（不是他列出的那一样，是片中的）", en: "(not one of his own items; it is the film's)" },
  book: { zh: "约 1000 页的精装书后面，屏还清楚地亮着", en: "behind a bound book of about 1000 pages the screen still glows clearly" },
  board: { zh: "两三厘米厚的冷杉木板吸收得很少", en: "fir boards two to three cm thick absorb very little" },
  thin_al: { zh: "（不是他列出的那一样，是片中的）", en: "(not one of his own items; it is the film's)" },
  al15: { zh: "约 15 毫米的铝大大减弱了它，但没让荧光完全消失", en: "about 15 mm of aluminium weakened it a great deal, but the glow did not vanish" },
  pb: { zh: "1.5 毫米厚的铅差不多不透", en: "lead 1.5 mm thick is practically opaque" },
  hand: { zh: "手的影子很淡，里面手骨的影子深一些", en: "the darker shadows of the hand bones inside the faint shadow of the hand" },
};
const THICK = { paper: 0.01, book: A.book_cm, board: A.board_cm, thin_al: A.thin_al_cm, al15: R0.aluminium_mm / 10, pb: R0.lead_mm / 10 };
const cm = (x) => (x < 2 ? +(10 * x).toFixed(1) + " mm" : x.toFixed(1) + " cm");      // 0.1 mm, 1.5 mm, 15 mm, 2.5 cm, 5.0 cm

function physics(s) {
  const i = clampI(s.e, NE), d = Math.max(0.3, +s.d || 2), geo = (R0.screen_distance_m / d) ** 2;
  if (s.obj === "hand") { const tf = T("hand_flesh", i), tb = T("hand_bone", i); return { i, d, geo, t: tf, tf, tb }; }
  const t = s.obj === "none" || !P.screen_objects[s.obj] ? 1 : T(s.obj, i);
  return { i, d, geo, t };
}

export default {
  id: "1901-screen",
  title: { zh: "伦琴的荧光屏：什么挡得住这种射线", en: "Röntgen's screen: what stops the new rays" },
  view: { pos: [-2.6, 4.0, 14], target: [0.2, 0.0, 0], fov: 32, min: 5, max: 30, half: [8.4, 2.9] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke="#ede6d6" stroke-opacity="0.6" stroke-width="2">
    <rect x="30" y="90" width="120" height="56" fill="#0c0c0f"/><circle cx="142" cy="118" r="7" fill="#78eb8c" stroke="none" opacity="0.5"/>
    <rect x="215" y="80" width="14" height="80" fill="#6b5a4a" stroke="none"/>
    <rect x="330" y="70" width="12" height="100" fill="#cdf578" stroke="none" opacity="0.75"/><line x1="336" y1="170" x2="336" y2="205"/>
    <g stroke="#c9a44c" stroke-dasharray="4 7"><line x1="150" y1="118" x2="330" y2="88"/><line x1="150" y1="118" x2="330" y2="118"/><line x1="150" y1="118" x2="330" y2="150"/></g>
    <line x1="142" y1="200" x2="336" y2="200" stroke="#c9a44c"/></svg>`,
  controls: [
    { type: "select", id: "obj", label: { zh: "放在管子和屏之间的东西", en: "What stands between tube and screen" }, value: "book", options: () => OBJ },
    { type: "slider", id: "e", label: { zh: "X 射线光子的能量", en: "X-ray photon energy" }, min: 0, max: NE - 1, step: 1, value: E.indexOf(A.effective_energy_keV),
      fmt: (v) => E[clampI(v, NE)] + " keV" },
    { type: "slider", id: "d", label: { zh: "屏离管子多远", en: "Screen distance from the tube" }, min: 0.5, max: 3, step: 0.1, value: R0.screen_distance_m, fmt: (v) => (+v).toFixed(1) + " m" },
  ],
  readouts: [
    { id: "t", label: { zh: "穿过这样东西的 X 射线", en: "X-rays getting through it" }, cls: "gold" },
    { id: "scr", label: { zh: "屏的亮度（2 米外、中间不放东西时为 1）", en: "Screen brightness (nothing in between, 2 m away = 1)" } },
    { id: "mux", label: { zh: "厚度 · 衰减系数 μ", en: "Thickness · attenuation coefficient μ" } },
    { id: "said", label: { zh: "伦琴怎么写的", en: "What Röntgen wrote" } },
  ],
  read(s) {
    const ph = physics(s);
    let t, mux;
    if (s.obj === "hand") {
      t = zh(`肉 ${pct(ph.tf)} · 骨头处 ${pct(ph.tb)}`, `flesh ${pct(ph.tf)} · through bone ${pct(ph.tb)}`);
      mux = zh(`肉 3 cm（μ ${muLin("soft_tissue", ph.i).toPrecision(3)} /cm），骨头处 2 cm 肉加 1 cm 骨（μ ${muLin("cortical_bone", ph.i).toPrecision(3)} /cm）`,
        `3 cm of flesh (μ ${muLin("soft_tissue", ph.i).toPrecision(3)} /cm); at a bone 2 cm flesh + 1 cm bone (μ ${muLin("cortical_bone", ph.i).toPrecision(3)} /cm)`);
    } else if (s.obj === "none") { t = "100 %"; mux = "–"; }
    else {
      const [m, x] = P.screen_objects[s.obj][0];
      t = pct(ph.t); mux = `${cm(x)} · ${muLin(m, ph.i).toPrecision(3)} /cm`;
    }
    const b = ph.t * ph.geo;
    return { t, scr: b >= 1e-3 ? b.toPrecision(3) : sci(b), mux, said: SAID[s.obj] ? SAID[s.obj][LANG] : "–" };
  },
  foot: {
    zh: "伦琴的原文发表在 Sitzungs-Berichte der Physikalisch-Medicinischen Gesellschaft zu Würzburg 1895，第 132 到 141 页。两米外还看得见荧光，在第 1 节（第 132 页）。书和木板，还有手骨的影子，在第 2 节（第 132 到 133 页），铝和铅也在第 2 节。衰减系数取自 NIST 的 X 射线质量衰减系数表（Hubbell 与 Seltzer）和 XCOM。纸和木头按纤维素 C<sub>6</sub>H<sub>10</sub>O<sub>5</sub> 算，密度假设为 0.8 和 0.5。书厚 5 厘米，薄铝 0.5 毫米，手 3 厘米（骨头处是 2 厘米肉加 1 厘米骨），这些都是片中的假设。真实的管子放出的是一整段能量，这里只取一个能量，片中取的是 40 keV。只算一束细光，不算空气的吸收。屏的亮度按距离的平方反比变化。屏上的颜色画成透过率的 0.4 次方，好让很弱的光也看得见。飞的金点只是示意，不按比例。",
    en: "Röntgen's paper: Sitzungs-Berichte der Physikalisch-Medicinischen Gesellschaft zu Würzburg 1895, pp. 132–141; the glow at 2 m in §1 (p. 132), the book, the boards and the hand in §2 (pp. 132–133), aluminium and lead also in §2. Attenuation: NIST X-ray mass attenuation tables (Hubbell and Seltzer) and XCOM; paper and wood taken as cellulose C<sub>6</sub>H<sub>10</sub>O<sub>5</sub> at densities 0.8 and 0.5 (assumed). The 5 cm book, the 0.5 mm aluminium and the 3 cm hand (2 cm flesh + 1 cm bone at a bone) are the film's assumptions. A real tube gives a whole range of energies; here one energy stands for it (the film used 40 keV). A narrow beam; air not counted. Brightness falls as the inverse square of the distance; the screen's colour is drawn as the 0.4th power of the transmission so that weak light still shows; the flying gold dots are a sketch, not to scale.",
  },

  create(ctx) {
    const { scene } = ctx;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const edge = (geo, op = 0.4) => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: COL.CHALK, transparent: true, opacity: op }));
    const Y0 = 0.3, FLOOR = -2.0, SC = 3.1;          // the beam height, the floor, scene units per metre (the distance is drawn to scale)
    // the tube (glass outline) inside the black card
    const glass = new THREE.MeshStandardMaterial({ color: COL.CHALK, transparent: true, opacity: 0.16, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide });
    const tube = tubeMesh(0.3, glass); tube.mesh.position.set(-7.2, Y0, 0); scene.add(tube.mesh);
    const SPOT = new THREE.Vector3(-7.2 + tube.LEN - 0.12, Y0, 0);   // the glass where the cathode rays hit: the X-rays start here (§12)
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: COL.GLASS_GLOW, transparent: true, opacity: 0.55 }));
    spot.position.copy(SPOT); scene.add(spot);
    const cardGeo = new THREE.BoxGeometry(tube.LEN + 0.5, 1.75, 1.75);
    const card = new THREE.Mesh(cardGeo, new THREE.MeshStandardMaterial({ color: 0x0c0c0f, roughness: 0.95, transparent: true, opacity: 0.78, depthWrite: false }));
    card.position.set(-7.2 + tube.LEN / 2, Y0, 0); scene.add(card); card.add(edge(cardGeo, 0.35));
    const CARD_R = card.position.x + (tube.LEN + 0.5) / 2;
    // high voltage: a box on the floor and two wires
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.9), std({ color: COL.DARK, roughness: 0.7 })); box.position.set(-5.2, FLOOR + 0.3, 0); scene.add(box); box.add(edge(box.geometry, 0.45));
    const wire = new THREE.LineBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.55 });
    for (const [x0, x1] of [[-7.25, -5.6], [-7.2 + tube.XS, -4.8]]) scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x0, Y0, 0), new THREE.Vector3(x0, FLOOR + 0.9, 0), new THREE.Vector3(x1, FLOOR + 0.9, 0), new THREE.Vector3(x1, FLOOR + 0.6, 0)]), wire));
    // the screen: a sheet facing the tube, its face painted on a canvas
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 200; const g = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const SW = 2.6, SH = 2.0;
    const scr = new THREE.Group(); scene.add(scr);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); face.rotation.y = -Math.PI / 2; scr.add(face);
    scr.add(edge(new THREE.BoxGeometry(0.06, SH + 0.08, SW + 0.08), 0.6));
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, Y0 - FLOOR - SH / 2, 8), std({ color: COL.DARK })); leg.position.y = -(SH / 2 + (Y0 - FLOOR - SH / 2) / 2); scr.add(leg);
    // the distance on the floor (gold), tube spot to screen
    const dl = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 0, 0)]), new THREE.LineBasicMaterial({ color: COL.GOLD }));
    dl.position.set(SPOT.x, FLOOR + 0.02, 1.0); scene.add(dl);
    // the objects (side view; thickness drawn exaggerated for the thin ones)
    const slab = (th, color, metal = 0) => { const geo = new THREE.BoxGeometry(th, 1.9, 2.0); const m = new THREE.Mesh(geo, std({ color, roughness: 0.75, metalness: metal })); m.add(edge(geo, 0.5)); return m; };
    const dth = (x) => 0.05 + 0.1 * x;
    const OB = {
      paper: slab(dth(0.01), COL.CHALK), book: slab(dth(A.book_cm), 0x6b5a4a), board: slab(dth(A.board_cm), 0x8a6a45),
      thin_al: slab(dth(A.thin_al_cm), 0x9a9aa0, 0.6), al15: slab(dth(1.5), 0x9a9aa0, 0.6), pb: slab(dth(0.15), 0x55555c, 0.3),
    };
    const hand = new THREE.Group(); {
      const mat = std({ color: COL.FLESH, roughness: 0.85 });
      hand.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.0, 0.95), mat));
      [[-0.36, 0.75], [-0.12, 0.95], [0.12, 1.0], [0.36, 0.85]].forEach(([z, len]) => { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, len, 10), mat); f.position.set(0, 0.5 + len / 2, z); hand.add(f); });
      const th = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.6, 10), mat); th.position.set(0, 0.25, 0.6); th.rotation.x = -0.8; hand.add(th);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 1.3, 12), mat); arm.position.set(0, -1.1, 0); hand.add(arm);
    }
    OB.hand = hand;
    for (const k in OB) { OB[k].visible = false; scene.add(OB[k]); }
    // photons from the spot towards the screen; each has its own random number: it gets through when u < T (Beer-Lambert)
    const NP = [50, 100, 160][ctx.tier] || 100, NMAX = 160;
    const ph = dots(NMAX, 0.2); scene.add(ph);
    const pos = ph.geometry.attributes.position.array, colA = ph.geometry.attributes.color.array;
    let seed = 1901; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const P0 = [];
    const spawn = (k, scatter) => { P0[k] = { s: scatter ? rnd() : 0, ty: (rnd() - 0.5) * SH * 0.92, tz: (rnd() - 0.5) * SW * 0.92, u: rnd(), bone: rnd() < 0.4, dead: -1 }; };
    for (let k = 0; k < NMAX; k++) spawn(k, true);
    const gold = new THREE.Color(COL.GOLD);
    let n = NP, last = "", SX = 0, OX = 0;
    function paint(st, p) {
      const key = `${st.obj}|${p.i}|${p.d}`; if (key === last) return; last = key;
      const base = [0x1c, 0x1c, 0x20], gl = [0xcd, 0xf5, 0x78];
      const k = (b) => Math.min(1, 0.72 * Math.pow(Math.max(0, b), A.glow_gamma));          // DRAWN: glow ~ T^0.4
      const col = (kk) => `rgb(${base.map((c, j) => Math.round(c + (gl[j] - c) * kk)).join(",")})`;
      const kOpen = k(p.geo);
      g.fillStyle = col(st.obj === "hand" ? kOpen : k(p.t * p.geo)); g.fillRect(0, 0, 256, 200);
      if (st.obj === "hand") {        // the hand's shadow (faint) with the bones (darker), as seen from the tube side
        const cx = 128, cy = 128, s = 40;
        g.fillStyle = col(k(p.tf * p.geo));
        g.beginPath(); g.ellipse(cx, cy, 1.15 * s, 1.25 * s, 0, 0, 2 * Math.PI); g.fill();
        g.fillRect(cx - 0.7 * s, cy + 0.9 * s, 1.4 * s, 1.4 * s);
        const F = [[-0.36, 0.75], [-0.12, 0.95], [0.12, 1.0], [0.36, 0.85]];
        F.forEach(([z, len]) => { g.beginPath(); g.roundRect(cx + z * 2.3 * s - 0.24 * s, cy - (0.45 + len * 1.6) * s, 0.48 * s, len * 1.6 * s + 0.6 * s, 0.24 * s); g.fill(); });
        g.strokeStyle = col(k(p.tb * p.geo)); g.lineCap = "round";
        F.forEach(([z, len]) => { g.lineWidth = 0.17 * s; g.beginPath(); g.moveTo(cx + z * 2.3 * s, cy - (0.3 + len * 1.55) * s); g.lineTo(cx + z * 2.3 * s, cy - 0.35 * s); g.stroke();
          g.lineWidth = 0.15 * s; g.beginPath(); g.moveTo(cx + z * 1.4 * s, cy - 0.3 * s); g.lineTo(cx + z * 0.9 * s, cy + 0.75 * s); g.stroke(); });
        g.lineWidth = 0.2 * s; g.beginPath(); g.moveTo(cx - 0.3 * s, cy + 0.9 * s); g.lineTo(cx - 0.3 * s, cy + 2.3 * s); g.moveTo(cx + 0.3 * s, cy + 0.9 * s); g.lineTo(cx + 0.3 * s, cy + 2.3 * s); g.stroke();
      }
      tex.needsUpdate = true;
    }
    return {
      setTier(t) { n = [50, 100, 160][t] || 50; },
      update(dt, t, st) {
        const p = physics(st);
        SX = SPOT.x + p.d * SC; scr.position.set(SX, Y0, 0);
        dl.scale.x = SX - SPOT.x;
        OX = CARD_R + 0.5 * (SX - CARD_R);
        for (const k in OB) { OB[k].visible = k === st.obj; OB[k].position.set(OX, k === "hand" ? Y0 - 0.25 : Y0, 0); }
        paint(st, p);
        const L = SX - SPOT.x, fo = (OX - SPOT.x) / L, sp = 6.0 / L;           // the dots fly at a drawn speed
        const inHand = (y, z) => Math.abs(z) < 0.55 && y > -1.75 && y < 1.5;      // y, z from the hand's centre
        for (let k = 0; k < NMAX; k++) {
          const q = P0[k], o = 3 * k;
          if (k >= n) { colA[o] = colA[o + 1] = colA[o + 2] = 0; continue; }
          if (q.dead >= 0) { q.dead += dt; if (q.dead > 0.35) spawn(k, false); }
          else { q.s += sp * dt; if (q.s > 1) spawn(k, false); }
          const s = Math.min(q.s, 1);
          const y = q.ty * s, z = q.tz * s;
          let tr = 1;
          if (st.obj === "hand") tr = inHand(q.ty * fo + 0.25, q.tz * fo) ? (q.bone ? p.tb : p.tf) : 1;
          else if (st.obj !== "none") tr = p.t;
          if (q.dead < 0 && q.s >= fo && q.s - sp * dt < fo && q.u > tr) { q.dead = 0; q.s = fo; }      // stopped in the object
          const ss = q.dead >= 0 ? fo : s;
          pos[o] = SPOT.x + L * ss; pos[o + 1] = Y0 + q.ty * ss; pos[o + 2] = q.tz * ss;
          const a = q.dead >= 0 ? Math.max(0, 1 - q.dead / 0.35) * 1.6 : 1;
          colA[o] = gold.r * a; colA[o + 1] = gold.g * a; colA[o + 2] = gold.b * a;
        }
        ph.geometry.attributes.position.needsUpdate = true; ph.geometry.attributes.color.needsUpdate = true;
        spot.material.opacity = 0.4 + 0.2 * Math.sin(t * 9);
      },
    };
  },
};
