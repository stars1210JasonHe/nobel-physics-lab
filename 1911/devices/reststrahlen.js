// 1911 lab, device "reststrahlen": Rubens and Kurlbaum's long-wave test of 1900 (the film's C44 apparatus, C36 and C43, "about a fifth",
// and C32's Wien against Planck).  The black body's light is reflected off several rock-salt plates in turn, which leave only the long
// waves near 51.2 μm, then falls on a thermopile read by a galvanometer.  The reader sets the black body's temperature, from liquid air to
// 1500 °C, and where the formulas are matched to the measurement.  Numbers: ../physics.js (built from ../physics.json, checked by
// ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, clamp, fmt, mesh, std, glow, polyline, rod, balls, darkMat, brassMat, silverMat, glassMat, C2, bbRGB, glowK } from "./kit.js";

const RK = P.rubens_kurlbaum_1900, LAM = RK.lambda_um, OFF = RK.abs_offset_K, Z = RK.coincidence.zero_at_C;
const ROWS = RK.rows.map((r) => ({ t: r[0], meas: r[1], wien: r[2], planck: r[3] }));
const rowAt = (t) => ROWS.find((r) => r.t === t);
const Ew = (t) => (t + OFF > 0 ? Math.exp(-C2 / (LAM * (t + OFF))) : 0);
const Ep = (t) => (t + OFF > 0 ? 1 / Math.expm1(Math.min(C2 / (LAM * (t + OFF)), 700)) : 0);
const defl = (E, t, m) => { const r = rowAt(m), v = r.meas ?? r.planck; return (v * (E(t) - E(Z))) / (E(m) - E(Z)); };
const MATCH = [1000, 1500, 500].map((t) => ({ v: String(t), label: t === 1000 ? { zh: "1000 °C（论文的做法）", en: "1000 °C (as the paper)" } : { zh: `${t} °C`, en: `${t} °C` } }));
const sg = (x, n) => (x > 0 ? "+" : x < 0 ? "−" : "") + fmt(Math.abs(x), n);

export default {
  id: "1911-reststrahlen",
  title: { zh: "鲁本斯和库尔班的长波：维恩公式在这里差了五倍", en: "Rubens and Kurlbaum's long waves: where Wien's formula is five times off" },
  view: { pos: [-0.3, 4.2, 8.6], target: [-0.2, -0.1, 0], fov: 32, min: 4, max: 20, half: [4.5, 1.9] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2.5">
    <rect x="20" y="96" width="60" height="44" rx="6" fill="#3a2018" stroke="#ff8a3a" stroke-opacity="0.6"/><circle cx="82" cy="118" r="7" fill="#ffb060" stroke="none"/>
    <rect x="104" y="92" width="6" height="52" fill="#56d6ea" stroke="none" opacity="0.7"/>
    <polyline points="112,118 150,88 190,148 230,88 270,148 310,100" stroke="#ff7a5a" stroke-opacity="0.8"/>
    <g fill="#cfe2ee" stroke="none" opacity="0.7"><rect x="140" y="78" width="22" height="6"/><rect x="180" y="152" width="22" height="6"/><rect x="220" y="78" width="22" height="6"/><rect x="260" y="152" width="22" height="6"/></g>
    <circle cx="340" cy="170" r="40" stroke="#cfa64e"/><line x1="340" y1="170" x2="320" y2="138" stroke="#ede6d6"/><line x1="340" y1="170" x2="362" y2="136" stroke="#e8c15a" stroke-dasharray="4 4"/></svg>`,
  controls: [
    { type: "slider", id: "t", label: { zh: "黑体的温度", en: "Temperature of the black body" }, min: -188, max: 1500, step: 1, value: -188, fmt: (v) => (v < 0 ? "−" : "") + fmt(Math.abs(v), 0) + " °C" },
    { type: "select", id: "m", label: { zh: "两条公式在哪个温度上对齐实测", en: "Formulas matched to the measurement at" }, value: "1000", options: MATCH },
  ],
  readouts: [
    { id: "pl", label: { zh: "检流计读数：按普朗克公式（模型）", en: "Galvanometer, by Planck's formula (model)" }, cls: "gold" },
    { id: "wi", label: { zh: "按维恩公式（模型）", en: "By Wien's formula (model)" } },
    { id: "row", label: { zh: "表 II 最近的一行：实测 · 维恩 · 普朗克", en: "Table II, nearest row: measured · Wien · Planck" } },
    { id: "ratio", label: { zh: "那一行，实测 ÷ 维恩", en: "That row, measured ÷ Wien" } },
    { id: "cap", label: { zh: "维恩公式的上限（无限高温）· 表上", en: "Wien's ceiling (infinitely hot) · in the table" } },
  ],
  read(s) {
    const t = clamp(s.t, -273, 1e5), m = Number(s.m) || 1000;
    const r = ROWS.filter((x) => x.meas !== null).reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));
    const cap = (rowAt(m).meas * (1 - Ew(Z))) / (Ew(m) - Ew(Z));
    return {
      pl: sg(defl(Ep, t, m), 1),
      wi: sg(defl(Ew, t, m), 1),
      row: `${sg(r.t, 0)} °C: ${sg(r.meas, 1)} · ${sg(r.wien, 1)} · ${sg(r.planck, 1)}`,
      ratio: r.wien === 0 ? zh("0 ÷ 0（这一行是零点）", "0 ÷ 0 (the zero row)") : fmt(r.meas / r.wien, 2),
      cap: `${fmt(cap, 1)} · ${fmt(RK.wien_at_infinity, 0)}`,
    };
  },
  foot: {
    zh: "实测：鲁本斯和库尔班，《普鲁士科学院会议报告》1900 年第 929–941 页（10 月 25 日）。第 933–934 页的装置：黑体 K 对着水冷的双层光阑，再过一道光阑和挡板，在几块晶体面上依次反射（萤石四块就够，岩盐不够，岩盐用了几块写在第 935 页，这里没有看），再经镀银的凹面镜落到热电堆上，接检流计。第 941 页表 II“岩盐的剩余射线，λ = 51.2 μ”：每条公式都在 +20 度取零，在 +1000 度和实测对齐到 132。液态空气温度下“实测的偏转只有算出来的约五分之一”。表中 −188 度，+20 度，+1000 度和 +1500 度这四行已核对。其余六行（−273 度，−80 度，+250 度，+500 度，+750 度，+1250 度）和无限高温时维恩公式的 194，是作者自己在页图上读的，未经核对。模型：在 51.2 微米上，偏转 ∝ E(T) − E(293 开)，维恩 E ∝ e<sup>−c₂/λT</sup>，普朗克 E ∝ 1/(e<sup>c₂/λT</sup> − 1)，c₂ 用今天的值（论文自己的常数没有用），所以和表上差 1–3 %。负的偏转：黑体比热电堆冷，热电堆放出的比收到的多，指针反向。画出来的：晶体板的块数和光路的形状。光点沿光路走的方向和多少按普朗克公式的偏转画。金色虚线指针是维恩公式。表盘的刻度是示意。",
    en: "Measured: Rubens and Kurlbaum, <i>Sitzungsberichte der Preußischen Akademie</i> 1900, pp.929–941 (25 October). The apparatus, pp.933–934: the black body K faces a water-cooled double diaphragm, then a second diaphragm and a shutter; the light is reflected off several crystal surfaces in turn (four were enough for fluorite, not for rock salt; the number for rock salt is on p.935, not read), then by a front-silvered concave mirror onto a thermopile read with a galvanometer. Table II on p.941, 'Reststrahlen von Steinsalz, λ = 51.2 μ': every formula is set to zero at +20° and matched to the measured 132 at +1000°; at the temperature of liquid air 'the observed deflection is only about a fifth of the calculated one'. The rows −188, +20, +1000 and +1500 are checked; the rows −273, −80, +250, +500, +750, +1250 and Wien's 194 for infinite temperature were read on the page image by the lab's author only, not yet checked. Model: at 51.2 μm the deflection goes as E(T) − E(293 K), Wien E ∝ e<sup>−c₂/λT</sup>, Planck E ∝ 1/(e<sup>c₂/λT</sup> − 1), with today's c₂ (the paper's own constant is not used), so it differs from the table by 1–3 %. A negative deflection: the black body is colder than the thermopile, which then sends out more than it receives, and the needle swings the other way. Drawn: the number of crystal plates and the shape of the path; the direction and number of the dots on the path follow Planck's deflection; the gold dashed needle is Wien's formula; the dial's scale is a sketch.",
  },

  create(ctx) {
    const { scene } = ctx;
    // ---- the black body K: a tube in a jacket, its mouth facing +x ----
    const KX = -3.5, KY = 0.0;
    const shellMat = std({ color: 0x3a3a40, roughness: 0.7, emissive: new THREE.Color(0), emissiveIntensity: 1 });
    const kb = mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.3, 32), shellMat, KX, KY + 0.2, 0); kb.rotation.z = Math.PI / 2; scene.add(kb);
    const mouthMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const mouth = mesh(new THREE.CircleGeometry(0.16, 24), mouthMat, KX + 0.66, KY + 0.2, 0); mouth.rotation.y = Math.PI / 2; scene.add(mouth);
    const mglow = glow(0xffffff, 0.8, 0); mglow.position.set(KX + 0.7, KY + 0.2, 0); scene.add(mglow);
    const frost = glow(0x9fd8ff, 2.4, 0); frost.position.set(KX, KY + 0.2, 0); scene.add(frost);
    scene.add(mesh(new THREE.BoxGeometry(1.2, 0.1, 0.9), darkMat(), KX, KY - 0.35, 0));
    // ---- the water-cooled double diaphragm D1, the diaphragm D2, the shutter ----
    const water = std({ color: 0x2f6f8f, roughness: 0.4, transparent: true, opacity: 0.85 });
    const diaphragm = (x, mat, th) => { const g = new THREE.Group(); g.position.set(x, KY + 0.2, 0); scene.add(g);
      g.add(mesh(new THREE.BoxGeometry(th, 0.42, 1.0), mat, 0, 0.36, 0)); g.add(mesh(new THREE.BoxGeometry(th, 0.42, 1.0), mat, 0, -0.36, 0));
      g.add(mesh(new THREE.BoxGeometry(th, 0.3, 0.36), mat, 0, 0, 0.32)); g.add(mesh(new THREE.BoxGeometry(th, 0.3, 0.36), mat, 0, 0, -0.32)); return g; };
    diaphragm(-2.6, water, 0.14); diaphragm(-2.4, water, 0.08); diaphragm(-1.95, darkMat(), 0.05);
    // ---- the path: rock-salt plates P1..P4 in a zigzag, the concave mirror M, the thermopile T ----
    const A = new THREE.Vector3(-1.75, KY + 0.2, 0);
    const PTS = [new THREE.Vector3(KX + 0.7, KY + 0.2, 0), A, new THREE.Vector3(-1.15, -0.55, 0.0), new THREE.Vector3(-0.45, 0.35, 0.0), new THREE.Vector3(0.25, -0.55, 0.0), new THREE.Vector3(0.95, 0.35, 0.0), new THREE.Vector3(2.0, -0.2, 0), new THREE.Vector3(1.35, -1.05, 0)];
    const plateMat = glassMat(0.45); plateMat.color = new THREE.Color(0xe6eef2);
    for (let i = 2; i <= 5; i++) {      // each plate's normal bisects the in and out directions
      const a = PTS[i - 1].clone().sub(PTS[i]).normalize(), b = PTS[i + 1].clone().sub(PTS[i]).normalize(), n = a.add(b).normalize();
      const pl = mesh(new THREE.BoxGeometry(0.55, 0.05, 0.6), plateMat, PTS[i].x, PTS[i].y, PTS[i].z); pl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); scene.add(pl);
      const st = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 6), brassMat(), PTS[i].x, PTS[i].y + 0.33 * Math.sign(PTS[i].y + 0.1), 0); scene.add(st);
    }
    { const a = PTS[5].clone().sub(PTS[6]).normalize(), b = PTS[7].clone().sub(PTS[6]).normalize(), n = a.add(b).normalize();
      const m = mesh(new THREE.SphereGeometry(0.6, 24, 12, 0, Math.PI * 2, 0, 0.5), silverMat(), PTS[6].x, PTS[6].y, 0); m.material.side = THREE.DoubleSide;
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), n); m.position.addScaledVector(n, 0.52); scene.add(m); }
    const tp = new THREE.Group(); tp.position.copy(PTS[7]); scene.add(tp);
    tp.add(mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), darkMat(), 0, -0.2, 0));
    const horn = mesh(new THREE.ConeGeometry(0.16, 0.3, 16, 1, true), brassMat(), 0, 0.08, 0); horn.rotation.z = Math.PI; tp.add(horn);
    // the galvanometer: a dial with the Planck needle (chalk) and the Wien needle (gold, dashed look)
    const GV = new THREE.Vector3(3.0, -0.55, 0.2);
    const dial = new THREE.Group(); dial.position.copy(GV); dial.rotation.x = -0.35; scene.add(dial);
    const face = mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 48), darkMat(), 0, 0, 0); face.rotation.x = Math.PI / 2; dial.add(face);
    const ring = mesh(new THREE.TorusGeometry(0.85, 0.03, 8, 64), brassMat()); dial.add(ring);
    const ANG = (d) => clamp(d / 200, -1, 1.1) * 1.25;                          // DRAWN: the needle's angle for a deflection
    for (let d = -150; d <= 200; d += 50) { const a = ANG(d), tk = mesh(new THREE.BoxGeometry(0.02, d === 0 ? 0.18 : 0.1, 0.02), new THREE.MeshBasicMaterial({ color: d === 0 ? COL.CHALK : 0x9a9280 }));
      tk.position.set(-Math.sin(a) * 0.72, Math.cos(a) * 0.72, 0.06); tk.rotation.z = a; dial.add(tk); }
    const needle = (col, w) => { const g = new THREE.Group(); g.position.z = 0.07; const m = mesh(new THREE.BoxGeometry(w, 0.7, 0.015), new THREE.MeshBasicMaterial({ color: col })); m.position.y = 0.35; g.add(m); dial.add(g); return g; };
    const nW = needle(COL.GOLD, 0.03), nP = needle(COL.CHALK, 0.045);
    const meas = mesh(new THREE.ConeGeometry(0.05, 0.12, 10), new THREE.MeshBasicMaterial({ color: COL.TEAL })); dial.add(meas);
    dial.add(mesh(new THREE.SphereGeometry(0.06, 12, 8), brassMat(), 0, 0, 0.08));
    const wire = polyline(COL.COPPER, 30, 0.8); scene.add(wire);
    const wp = []; for (let i = 0; i < 30; i++) { const u = i / 29; wp.push([PTS[7].x + 0.17 + (GV.x - 0.9 - PTS[7].x - 0.17) * u, PTS[7].y - 0.3 - 0.25 * Math.sin(Math.PI * u), 0]); } wire.set(wp);
    // ---- the radiation on the path: dots running K -> T when the black body is the warmer, T -> K when colder ----
    const segs = []; let tot = 0; for (let i = 0; i < PTS.length - 1; i++) { const L = PTS[i].distanceTo(PTS[i + 1]); segs.push([tot, L]); tot += L; }
    const at = (s) => { s = ((s % tot) + tot) % tot; for (let i = 0; i < segs.length; i++) if (s <= segs[i][0] + segs[i][1]) return PTS[i].clone().lerp(PTS[i + 1], (s - segs[i][0]) / segs[i][1]); return PTS[PTS.length - 1].clone(); };
    const NMAX = 60, dots = balls(0.045, NMAX, 0xff7a5a); scene.add(dots.obj);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xff7a5a, transparent: true, opacity: 0.2, depthWrite: false });
    for (let i = 0; i < PTS.length - 1; i++) { const r = rod(beamMat, 0.012); r.set(PTS[i].toArray(), PTS[i + 1].toArray()); scene.add(r); }
    let ph = 0, aP = 0, aW = 0, tier = ctx.tier;
    return {
      setTier(t) { tier = t; },
      update(dt, time, s) {
        const t = clamp(s.t, -188, 1500), m = Number(s.m) || 1000, dP = defl(Ep, t, m), dW = defl(Ew, t, m), Tk = t + OFF;
        // the black body: glows above ~500 °C, frosted at liquid-air temperatures (drawn)
        const c = bbRGB(Math.max(800, Tk)), k = glowK(Tk);
        shellMat.emissive.setRGB(c[0], c[1], c[2]).multiplyScalar(0.35 * k);
        mouthMat.color.setRGB(c[0], c[1], c[2]).multiplyScalar(0.05 + 0.95 * Math.min(1, 1.5 * k));
        mglow.material.color.setRGB(c[0], c[1], c[2]); mglow.material.opacity = k;
        frost.material.opacity = t < 0 ? 0.35 * Math.min(1, -t / 150) : 0;
        // needles ease to their angles (positive deflection to the right)
        aP += (-ANG(dP) - aP) * Math.min(1, dt * 4); aW += (-ANG(dW) - aW) * Math.min(1, dt * 4);
        nP.rotation.z = aP; nW.rotation.z = aW;
        const r = rowAt(t); meas.visible = !!(r && r.meas !== null);
        if (meas.visible) { const a = -ANG(r.meas); meas.position.set(-Math.sin(a) * 0.92, Math.cos(a) * 0.92, 0.06); meas.rotation.z = a + Math.PI; }
        // dots: how many and which way follow Planck's deflection (drawn)
        const n = Math.min([24, 40, 60][tier], Math.round(Math.abs(dP) / 4)), dir = Math.sign(dP);
        ph += dt * 1.1 * dir;
        for (let i = 0; i < n; i++) { const p = at(ph + (i * tot) / Math.max(1, n)); dots.put(i, p.x, p.y, p.z, 1); }
        dots.flush(n);
      },
    };
  },
};
