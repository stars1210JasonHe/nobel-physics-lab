// 1902 lab, device "magnet": Zeeman's apparatus.  A flame (sodium) or a cadmium arc between the pierced poles of an electromagnet, a slit,
// a Rowland grating, and what the eyepiece shows.  The reader sets the field, looks from the side or along the field (the magnet turns 90°,
// as in Zeeman 1897 §22), sets how fine the spectroscope is, and can switch off the spin's magnetism to get Lorentz's triplet back.
// Numbers: ./zeeman.js and ../physics.js (built from ../physics.json, checked by ../verify_lab.py).  Look: the 1902 film (iron, copper coils,
// gold field, dark ground; along-B chalk, counterclockwise blue, clockwise orange).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { lambdaAir, stepNm, spectrum, countPeaks, fwhm, pattern, seen, positions, QCOL, STEP_HZ_PER_T } from "./zeeman.js";

const SRC = {
  na: { lines: [{ key: "Na_D2", weight: 2 }, { key: "Na_D1", weight: 1 }], names: ["D₂", "D₁"], half: 0.5,
        label: { zh: "钠的两条黄线（1896）", en: "Sodium, the two yellow D lines (1896)" } },
  cd480: { lines: [{ key: "Cd_480", weight: 1 }], names: ["480 nm"], half: 0.065, label: { zh: "镉的蓝线 480 nm（1897）", en: "Cadmium, blue line 480 nm (1897)" } },
  cd644: { lines: [{ key: "Cd_644", weight: 1 }], names: ["643.8 nm"], half: 0.075, label: { zh: "镉的红线 643.8 nm", en: "Cadmium, red line 643.8 nm" } },
};
const zh = () => LANG === "zh";
const GS = (s) => (s.spin === "none" ? 1 : P.constants.g_s);
const Beff = (s) => (s.on ? s.B : 0);
function windowOf(s) {
  const L = SRC[s.src].lines.map((l) => lambdaAir(l.key)), mid = (Math.min(...L) + Math.max(...L)) / 2, h = SRC[s.src].half;
  return [mid - h, mid + h, mid];
}
function compute(s) {
  const [lo, hi, mid] = windowOf(s), lines = SRC[s.src].lines, gs = GS(s), B = Beff(s);
  const on = spectrum(lines, B, s.view, s.R, gs, lo, hi), off = spectrum(lines, 0, s.view, s.R, gs, lo, hi);
  const split = (sp) => { const k = sp.x.findIndex((x) => x > mid); return lines.length > 1 ? [[0, k], [k, sp.x.length]] : [[0, sp.x.length]]; };
  const parts = split(on);
  const per = lines.map((l, i) => {
    const [a, b] = parts[i];
    const nComp = B > 0 ? positions(pattern(l.key, gs).filter((c) => seen(c, s.view) > 1e-9)).length : 1;
    return { name: SRC[s.src].names[i], nComp, seen: countPeaks(on.y, a, b), width: fwhm(on.x, on.y, a, b) / fwhm(off.x, off.y, a, b) };
  });
  let norm = 0; for (const v of off.y) norm = Math.max(norm, v);
  return { lo, hi, on, per, norm, step: stepNm(lambdaAir(lines[0].key), B) };
}
const join = (per, f) => per.map((p) => (per.length > 1 ? p.name + " " : "") + f(p)).join(" · ");

export default {
  id: "1902-magnet",
  title: { zh: "塞曼的电磁铁：磁场里的谱线", en: "Zeeman's electromagnet: a spectral line in a magnetic field" },
  view: { pos: [7.5, 4.0, 9.5], target: [0, 0.4, -2.2], fov: 32, min: 5, max: 34, half: [5.4, 5.1] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <rect x="40" y="70" width="70" height="60" fill="#55565c"/><rect x="170" y="70" width="70" height="60" fill="#55565c"/>
    <rect x="52" y="60" width="46" height="80" fill="#b87333" opacity="0.8"/><rect x="182" y="60" width="46" height="80" fill="#b87333" opacity="0.8"/>
    <path d="M140 120 q-8 -22 0 -40 q8 18 0 40z" fill="#ffc040"/><g fill="#c9a44c"><circle cx="122" cy="100" r="2"/><circle cx="158" cy="100" r="2"/><circle cx="132" cy="90" r="2"/><circle cx="148" cy="110" r="2"/></g>
    <rect x="270" y="40" width="110" height="160" fill="#0b0b0e" stroke="#ede6d6" stroke-opacity="0.3"/>
    <g stroke-width="3"><line x1="300" y1="60" x2="300" y2="180" stroke="#ffa64d"/><line x1="325" y1="60" x2="325" y2="180" stroke="#ede6d6"/><line x1="350" y1="60" x2="350" y2="180" stroke="#7ec8ff"/></g></svg>`,
  controls: [
    { type: "select", id: "src", label: { zh: "光源", en: "Light source" }, value: "na",
      options: () => Object.entries(SRC).map(([v, o]) => ({ v, label: o.label })) },
    { type: "seg", id: "view", label: { zh: "从哪个方向看", en: "Looking" }, value: "side",
      options: [{ v: "side", label: { zh: "从侧面（横着磁场）", en: "From the side (across the field)" } },
                { v: "along", label: { zh: "顺着磁场（穿过磁极的孔）", en: "Along the field (through the pierced pole)" } }] },
    { type: "slider", id: "B", label: { zh: "磁场", en: "Magnetic field" }, min: 0, max: 2, step: 0.05, value: 1,
      fmt: (v) => `${v.toFixed(2)} T`, },
    { type: "slider", id: "R", label: { zh: "分光本领 λ/δλ（越大越细）", en: "Resolving power λ/δλ (higher = finer)" }, min: 10000, max: 400000, step: 5000, value: 50000,
      fmt: (v) => v.toLocaleString("en-US") },
    { type: "seg", id: "spin", label: { zh: "电子自旋的磁性", en: "The electron spin's magnetism" }, value: "today",
      options: [{ v: "today", label: { zh: "照实（gₛ = 2.0023）", en: "As it is (gₛ = 2.0023)" } },
                { v: "none", label: { zh: "假如没有（gₛ = 1）", en: "If it had none (gₛ = 1)" } }] },
    { type: "toggle", id: "on", value: true, label: { zh: "合上开关：通电", en: "Close the switch: current on" },
      labelOn: { zh: "电流接通（再点一下断开）", en: "Current on (tap to switch off)" } },
  ],
  readouts: [
    { id: "step", label: { zh: "正常塞曼效应的一格 eB/4πm", en: "One normal step, eB/4πm" }, cls: "gold" },
    { id: "comp", label: { zh: "这个方向上的分量（今天的理论）", en: "Components in this view (today's theory)" } },
    { id: "seen", label: { zh: "这台分光镜分得出几条", en: "Lines this spectroscope shows" } },
    { id: "wid", label: { zh: "线宽：通电 ÷ 断电", en: "Line width, current on ÷ off" } },
    { id: "frac", label: { zh: "一格 ÷ 两条 D 线的间距", en: "One step ÷ the D-line spacing" } },
  ],
  read(s) {
    const c = compute(s), B = Beff(s), D = lambdaAir("Na_D1") - lambdaAir("Na_D2");
    return {
      step: B > 0 ? `${c.step.toFixed(4)} nm · ${(STEP_HZ_PER_T * B / 1e9).toFixed(1)} GHz` : (zh() ? "0（没有磁场）" : "0 (no field)"),
      comp: join(c.per, (p) => String(p.nComp)),
      seen: join(c.per, (p) => String(p.seen)),
      wid: join(c.per, (p) => "×" + p.width.toFixed(2)),
      frac: s.src !== "na" ? "–" : B > 0 ? `1/${(D / c.step).toFixed(0)}` + (zh() ? "（塞曼 1897：约 1/40）" : " (Zeeman 1897: about 1/40)") : "0",
    };
  },
  foot: {
    zh: "实测：塞曼，<i>Phil. Mag.</i> 43 (1897)：罗兰凹面光栅，半径 10 英尺，每英寸 14,938 条线，用第一级光谱（第 227 页）。磁场约 10<sup>4</sup> 高斯，即 1 特斯拉，钠线每边变宽约为两条 D 线间距的 1/40（第 230 页）。磁极打孔、顺着磁场看（第 234 页），电磁铁水平转 90° 从侧面看（第 235 页）。镉蓝线 480 nm：<i>Phil. Mag.</i> 44 (1897) 第 57 页。计算：一格 = eB/4πm = (μ<sub>B</sub>/h)·B，CODATA 2022。谱线波长和能级：NIST 原子光谱数据库。各分量的位置用朗德因子算，强弱用 3j 符号的平方算。从侧面看，沿磁场的振动算满，转圈的算一半，顺着磁场看只有转圈的。分光镜把每个分量画成宽 λ/R 的高斯形，「分得出几条」数的是叠加以后的峰。没有算火焰里谱线本身的宽度，也没有算光栅的真实分光本领（原文没给刻线的总宽度）。默认的 50,000 取自塞曼诺贝尔演讲里对一般罗兰光栅的描述。电磁铁和火焰的样子是示意，磁极间的金点也是示意，磁极间距画大了（原文约 7 mm）。",
    en: "Measured: Zeeman, <i>Phil. Mag.</i> 43 (1897): a Rowland concave grating, radius 10 ft, 14,938 lines per inch, first order (p. 227); a field of about 10<sup>4</sup> C.G.S. units (1 tesla) widened each sodium line by about 1/40 of the D-line spacing on each side (p. 230); pierced poles to look along the field (p. 234); the magnet turned 90° in a horizontal plane to look from the side (p. 235). The cadmium blue line 480 nm: <i>Phil. Mag.</i> 44 (1897) p. 57. Computed: one step = eB/4πm = (μ<sub>B</sub>/h)·B, CODATA 2022; wavelengths and levels from the NIST Atomic Spectra Database; the position of each component from the Landé g, its strength from the squared 3j symbol; from the side the vibration along the field counts fully and the circles half, along the field only the circles. The spectroscope draws every component as a Gaussian of width λ/R; 'lines it shows' counts the peaks of the sum. Not included: the width of the lines in the flame itself, and the true resolving power of Zeeman's grating (the paper gives no ruled width); the default 50,000 is from Zeeman's Nobel lecture, describing a typical Rowland grating. The magnet, flame and grating are drawn, so are the gold dots of the field; the gap between the poles is drawn wider (about 7 mm in the paper).",
  },

  create(ctx) {
    const { scene } = ctx;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const iron = std({ color: 0x55565c, roughness: 0.55, metalness: 0.7 }), copper = std({ color: 0xb87333, roughness: 0.45, metalness: 0.8 });
    const dark = std({ color: 0x2a2a30, roughness: 0.85, metalness: 0.3 }), copperD = std({ color: 0xb87333, roughness: 0.45, metalness: 0.8, side: THREE.DoubleSide });
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
    const disc = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.3, "rgba(255,255,255,0.75)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const seg = [24, 36, 48][ctx.tier];
    // ---- the electromagnet: poles along local x (left-right on screen), yoke below; the +x pole is pierced. The light goes to the slit
    //      along -z; to look along the field the magnet turns 90° about the vertical (Zeeman 1897 §22), the pierced pole toward the slit ----
    const MAG = new THREE.Group(); scene.add(MAG);
    const GAP = 0.55, PL = 1.8, PR = 0.72, XO = GAP + 0.35 + PL;          // XO: the outer end of a pole
    for (const sg of [-1, 1]) {
      const pole = mesh(new THREE.CylinderGeometry(PR, PR, PL, seg), iron, sg * (GAP + 0.35 + PL / 2), 0, 0); pole.rotation.z = Math.PI / 2; MAG.add(pole);
      const tip = mesh(new THREE.CylinderGeometry(0.42, PR, 0.7, seg), iron, sg * (GAP + 0.35), 0, 0); tip.rotation.z = sg > 0 ? Math.PI / 2 : -Math.PI / 2; MAG.add(tip);
      const coil = mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.2, seg, 1, true), copper, sg * (GAP + 1.35), 0, 0); coil.rotation.z = Math.PI / 2; MAG.add(coil);
      for (const e of [-0.6, 0.6]) { const ring = mesh(new THREE.RingGeometry(PR, 1.05, seg), copperD, sg * (GAP + 1.35) + e, 0, 0); ring.rotation.y = Math.PI / 2; MAG.add(ring); }
      MAG.add(mesh(new THREE.BoxGeometry(0.9, 3.0, 1.2), iron, sg * (XO + 0.45), -0.95, 0));
    }
    MAG.add(mesh(new THREE.BoxGeometry(2 * XO + 1.8, 0.9, 1.4), iron, 0, -2.45, 0));
    MAG.add(mesh(new THREE.BoxGeometry(2.4, 0.3, 2.0), dark, 0, -3.05, 0));
    const holeM = new THREE.MeshBasicMaterial({ color: 0x050506 });
    for (const [x, ry] of [[GAP - 0.001, -Math.PI / 2], [XO + 0.901, Math.PI / 2]]) { const h = mesh(new THREE.CircleGeometry(0.2, 24), holeM, x, 0, 0); h.rotation.y = ry; MAG.add(h); }
    // field between the poles: gold dots drifting along +B (local +x)
    const NF = [16, 28, 40][ctx.tier], fpos = [];
    const field = new THREE.Group(); MAG.add(field);
    for (let i = 0; i < NF; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc, color: 0xc9a44c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(0.1);
      const a = (i * 2.399) % (2 * Math.PI), r = 0.32 * Math.sqrt(((i * 0.618) % 1)); fpos.push([(i / NF) * 2 - 1, r * Math.cos(a), r * Math.sin(a)]); field.add(sp); }
    // ---- the light source at the centre: a flame (sodium) or a cadmium arc ----
    const flC = document.createElement("canvas"); flC.width = 64; flC.height = 128; const fg = flC.getContext("2d");
    const flT = new THREE.CanvasTexture(flC); flT.colorSpace = THREE.SRGBColorSpace;
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    flame.center.set(0.5, 0.2); flame.scale.set(0.55, 1.1, 1); scene.add(flame);
    const burner = mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.6, 16), dark, 0, -1.2, 0); scene.add(burner);
    const arc = new THREE.Group(); scene.add(arc);
    for (const sg of [-1, 1]) arc.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 12), std({ color: 0x9a9aa0, metalness: 0.85, roughness: 0.35 }), 0, sg * 0.55, 0));
    let flameKey = "";
    const paintFlame = (src) => {
      if (src === flameKey) return; flameKey = src;
      const col = src === "na" ? [255, 190, 40] : src === "cd480" ? [150, 200, 255] : [255, 120, 110];
      fg.clearRect(0, 0, 64, 128); const g = fg.createRadialGradient(32, 80, 2, 32, 70, 60);
      g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.25, `rgba(${col},0.9)`); g.addColorStop(0.6, `rgba(${col},0.3)`); g.addColorStop(1, "rgba(0,0,0,0)");
      fg.fillStyle = g; if (src === "na") { fg.beginPath(); fg.moveTo(10, 120); fg.bezierCurveTo(10, 70, 26, 30, 32, 4); fg.bezierCurveTo(38, 30, 54, 70, 54, 120); fg.closePath(); fg.fill(); } else fg.fillRect(0, 0, 64, 128);
      flT.needsUpdate = true; burner.visible = src === "na"; arc.visible = src !== "na";
      flame.center.set(0.5, src === "na" ? 0.15 : 0.5); flame.scale.set(src === "na" ? 0.55 : 0.7, src === "na" ? 1.1 : 0.9, 1);
    };
    // ---- slit, grating, the light path (along -z) ----
    const SZ = -4.4, GZ = -6.6;
    const slit = new THREE.Group(); slit.position.set(0, 0, SZ); scene.add(slit);
    for (const x of [-0.5, 0.5]) slit.add(mesh(new THREE.BoxGeometry(0.92, 1.8, 0.08), dark, x * 1.02, 0, 0));
    slit.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 12), dark, 0, -2.0, 0));
    const gc = document.createElement("canvas"); gc.width = 256; gc.height = 128; const gg = gc.getContext("2d"); gg.fillStyle = "#7a7a82"; gg.fillRect(0, 0, 256, 128);
    gg.strokeStyle = "#26262c"; gg.lineWidth = 2; for (let x = 2; x < 256; x += 6) { gg.beginPath(); gg.moveTo(x, 0); gg.lineTo(x, 128); gg.stroke(); }
    const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace;
    const grat = new THREE.Group(); grat.position.set(0, 0, GZ); grat.rotation.y = 0.45; scene.add(grat);
    grat.add(mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: gt, side: THREE.DoubleSide })));
    grat.add(mesh(new THREE.BoxGeometry(1.6, 1.6, 0.12), dark, 0, 0, -0.08));
    scene.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 12), dark, 0, -1.9, GZ - 0.1));
    const beamM = new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false });
    const beam1 = mesh(new THREE.CylinderGeometry(0.05, 0.22, -SZ - 0.3, 16, 1, true), beamM, 0, 0, (SZ - 0.3) / 2); beam1.rotation.x = -Math.PI / 2; scene.add(beam1);
    const beam2 = mesh(new THREE.CylinderGeometry(0.22, 0.05, SZ - GZ, 16, 1, true), beamM, 0, 0, (SZ + GZ) / 2); beam2.rotation.x = -Math.PI / 2; scene.add(beam2);
    // ---- what the eyepiece shows: a panel above the apparatus (a canvas texture), turned toward the starting camera ----
    const PW = 1024, PH = 400, pc = document.createElement("canvas"); pc.width = PW; pc.height = PH; const p = pc.getContext("2d");
    const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; pt.anisotropy = 4;
    const panel = mesh(new THREE.PlaneGeometry(8.0, 8.0 * PH / PW), new THREE.MeshBasicMaterial({ map: pt, transparent: true, side: THREE.DoubleSide }), -0.6, 3.25, -3.2); scene.add(panel);
    panel.lookAt(ctx.cam.position.clone().setY(3.25));
    const rayM = new THREE.LineBasicMaterial({ color: 0xede6d6, transparent: true, opacity: 0.25 });
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.3, GZ), new THREE.Vector3(-0.6, 2.1, -3.4)]), rayM));
    const wl = (l) => { let r = 0, g = 0, b = 0; if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = -(l - 510) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = -(l - 645) / 65; } else r = 1;
      return [r, Math.max(0, g), b].map((v) => Math.round(255 * Math.max(0, Math.min(1, v)))); };
    let key = "";
    function draw(s) {
      const k = JSON.stringify([s.src, s.view, s.B, s.R, s.spin, s.on]); if (k === key) return; key = k;
      const c = compute(s), { lo, hi, on } = c, X = (L) => 150 + (PW - 180) * (L - lo) / (hi - lo);
      p.clearRect(0, 0, PW, PH); p.fillStyle = "#0b0b0e"; p.fillRect(0, 0, PW, PH); p.strokeStyle = "rgba(237,230,214,0.3)"; p.lineWidth = 3; p.strokeRect(2, 2, PW - 4, PH - 4);
      const lamC = lambdaAir(SRC[s.src].lines[0].key), [r, g, b] = wl(lamC);
      // the profile (what the eye sees), normalised to the line with the field off
      const y0 = 300, hgt = 170; p.beginPath(); p.moveTo(X(lo), y0);
      for (let i = 0; i < on.x.length; i++) p.lineTo(X(on.x[i]), y0 - hgt * on.y[i] / c.norm);
      p.lineTo(X(hi), y0); p.closePath();
      const gr = p.createLinearGradient(0, y0 - hgt, 0, y0); gr.addColorStop(0, `rgba(${r},${g},${b},0.95)`); gr.addColorStop(1, `rgba(${r},${g},${b},0.3)`); p.fillStyle = gr; p.fill();
      // today's components: sticks at the top, coloured by how they vibrate
      let im = 0; for (const q of on.comps) im = Math.max(im, q.I);
      for (const q of on.comps) { p.strokeStyle = QCOL[q.q]; p.lineWidth = 5; p.beginPath(); p.moveTo(X(q.lam), 105); p.lineTo(X(q.lam), 105 - 80 * q.I / im); p.stroke(); }
      p.strokeStyle = "rgba(237,230,214,0.3)"; p.lineWidth = 2; p.beginPath(); p.moveTo(140, 107); p.lineTo(PW - 20, 107); p.stroke();
      // axis
      p.strokeStyle = "rgba(237,230,214,0.7)"; p.lineWidth = 3; p.beginPath(); p.moveTo(140, y0 + 2); p.lineTo(PW - 20, y0 + 2); p.stroke();
      const span = hi - lo, tick = span > 0.5 ? 0.2 : 0.05, dec = tick >= 0.1 ? 1 : 2;
      p.fillStyle = "#ede6d6"; p.font = "40px Georgia, serif"; p.textAlign = "center";
      for (let t = Math.ceil(lo / tick - 1e-9) * tick; t <= hi + 1e-9; t += tick) { const x = X(t); p.beginPath(); p.moveTo(x, y0 + 2); p.lineTo(x, y0 + 16); p.stroke(); p.fillText(t.toFixed(dec), x, y0 + 58); }
      p.textAlign = "left"; p.fillText("nm", 30, y0 + 58);
      if (s.src === "na") { p.textAlign = "center"; p.font = "40px Georgia, serif"; SRC.na.lines.forEach((l, i) => p.fillText(SRC.na.names[i], X(lambdaAir(l.key)) + 70, 150)); }
      p.textAlign = "left"; p.font = "34px sans-serif"; p.fillStyle = "rgba(237,230,214,0.8)";
      p.fillText(zh() ? "理论" : "theory", 24, 92); p.fillText(zh() ? "眼睛" : "eye", 24, 260);
      pt.needsUpdate = true;
    }
    let ang = 0;
    return {
      update(dt, t, s) {
        paintFlame(s.src); draw(s);
        const want = s.view === "along" ? Math.PI / 2 : 0; ang += (want - ang) * Math.min(1, dt * 3); MAG.rotation.y = ang;
        const B = Beff(s), op = Math.min(1, B / 1.2) * 0.9;
        for (let i = 0; i < NF; i++) { const f = fpos[i]; let z = f[0] + t * 0.25 * (B > 0 ? 1 : 0); z = ((z + 1) % 2 + 2) % 2 - 1; const sp = field.children[i];
          sp.position.set(z * (GAP + 0.1), f[1], f[2]); sp.material.opacity = op * (1 - Math.abs(z) * 0.6); }
        flame.position.set(0, -0.3 + 0.01 * Math.sin(t * 9), 0); flame.material.opacity = 0.92 + 0.08 * Math.sin(t * 13);
      },
    };
  },
};
