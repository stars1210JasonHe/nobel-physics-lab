// 1904 lab, device "match": Rayleigh's colour match (film beats match1, match; Scientific Papers vol. 1 art. 77, pp.542-547).  His second
// instrument: one slit, a double-image prism that makes two oppositely polarised spectra, red from one and green from the other, and a Nicol
// at the eye-slit.  Turning the Nicol trades red for green (Malus's law); the mixture is compared with a yellow from a side slit.  Rayleigh
// matched at r/g = 3.13, F. M. Balfour at 1.50.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, glassMat, brassMat, darkMat, glow, instanced } from "./kit.js";

const C = P.colour_match_1881, CI = C.circle, SV = C.survey;
const DPD = 360 / CI.divisions;                                                   // 3.6 degrees a division
const OBS = { ray: { rg: C.rg_rayleigh, name: { zh: "瑞利", en: "Rayleigh" } }, bal: { rg: C.rg_FM_Balfour, name: { zh: "F. M. 鲍尔弗", en: "F. M. Balfour" } },
  hart: { rg: C.rg_Hart_to_rayleigh * C.rg_rayleigh, name: { zh: "哈特", en: "Hart" } } };
const matchAt = (rg) => Math.atan(1 / Math.sqrt(rg)) / (DPD * Math.PI / 180);   // the reading where r/g = rg
const N_R = matchAt(OBS.ray.rg), N_B = matchAt(OBS.bal.rg), N_H = matchAt(OBS.hart.rg);
const rOf = (n) => Math.cos(n * DPD * Math.PI / 180) ** 2, gOf = (n) => Math.sin(n * DPD * Math.PI / 180) ** 2;
function sees(n, nObs) {
  if (Math.abs(n - nObs) <= CI.reading_spread) return zh("配上了", "a match");
  return n < nObs ? zh("混合光太红", "the mixture too red") : zh("混合光太绿", "the mixture too green");
}
// DRAWN colours: the yellow, and the mixture held at the yellow's brightness; an observer's view = the mixture at r/g x 3.13 / (his number)
const YEL = [1.0, 0.63, 0.0], KG = YEL[1] * OBS.ray.rg, LUM = (r, g) => 0.2126 * r + 0.7152 * g, L0 = LUM(YEL[0], YEL[1]);
function mixColour(ratio) { const r = Math.min(1e3, Math.max(1e-3, ratio)), g = KG, f = L0 / LUM(r, g); return [Math.min(1, r * f), Math.min(1, g * f), 0]; }
const fmtRg = (n) => { const r = rOf(n), g = gOf(n); if (g < 1e-9) return zh("∞（绿光全挡住）", "∞ (green shut out)"); if (r < 1e-9) return zh("0（红光全挡住）", "0 (red shut out)"); return (r / g).toFixed(2); };

export default {
  id: "1904-match",
  title: { zh: "瑞利的配色：红加绿，配一个黄", en: "Rayleigh's colour match: red plus green against yellow" },
  view: { pos: [3.0, 2.5, 9.2], target: [0.1, 0.9, 0], fov: 32, min: 3.5, max: 22, half: [5.1, 1.8] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <rect x="40" y="150" width="300" height="40" fill="#3a2a24" stroke="#cfa64e" stroke-opacity="0.6"/>
    <line x1="48" y1="170" x2="150" y2="170" stroke="#ede6d6" stroke-opacity="0.6" stroke-width="3"/><line x1="150" y1="167" x2="335" y2="160" stroke="#ff3a2a" stroke-width="3"/><line x1="150" y1="173" x2="335" y2="180" stroke="#2fe05a" stroke-width="3"/>
    <circle cx="350" cy="170" r="22" stroke="#ede6d6" stroke-opacity="0.7"/><line x1="350" y1="170" x2="362" y2="152" stroke="#cfa64e" stroke-width="2"/>
    <path d="M220 90 a50 50 0 0 1 100 0 Z" fill="#ffb000"/><path d="M220 90 a50 50 0 0 0 100 0 Z" fill="#ffc400"/><circle cx="270" cy="90" r="50" stroke="#ede6d6" stroke-opacity="0.5"/></svg>`,
  controls: [
    { type: "slider", id: "n", label: { zh: "检偏镜的读数（一圈 100 格）", en: "Nicol reading (100 divisions to a turn)" }, min: 0, max: 25, step: 0.1, value: 8.2, fmt: (v) => (+v).toFixed(1) },
    { type: "seg", id: "eye", label: { zh: "画面按谁的眼睛画", en: "Whose eye the field is drawn for" }, value: "ray",
      options: [{ v: "ray", label: OBS.ray.name }, { v: "bal", label: OBS.bal.name }, { v: "hart", label: OBS.hart.name }] },
  ],
  readouts: [
    { id: "th", label: { zh: "从「绿光全挡住」转过", en: "Turned from 'green shut out'" } },
    { id: "rg", label: { zh: "到眼睛的红 ÷ 绿（以 R ÷ G 为单位）", en: "Red ÷ green at the eye (in units of R ÷ G)" } },
    { id: "ray", label: { zh: "瑞利看到", en: "Rayleigh sees" }, cls: "gold" },
    { id: "bal", label: { zh: "F. M. 鲍尔弗看到", en: "F. M. Balfour sees" }, cls: "gold" },
    { id: "hart", label: { zh: "哈特看到", en: "Hart sees" }, cls: "gold" },
    { id: "sv", label: { zh: "瑞利测的 23 位男性", en: "The 23 men Rayleigh tested" } },
  ],
  read(s) {
    const n = +s.n;
    return {
      th: `${n.toFixed(1)} ` + zh("格", "div") + ` = ${(n * DPD).toFixed(1)}°`,
      rg: fmtRg(n),
      ray: sees(n, N_R) + zh(`（他在 ${N_R.toFixed(2)} 格配上）`, ` (his match: ${N_R.toFixed(2)})`),
      bal: sees(n, N_B) + zh(`（他在 ${N_B.toFixed(2)} 格配上）`, ` (his match: ${N_B.toFixed(2)})`),
      hart: sees(n, N_H) + zh(`（他在 ${N_H.toFixed(2)} 格配上）`, ` (his match: ${N_H.toFixed(2)})`),
      sv: zh(`${SV.men_agree} 位同瑞利，${SV.differ_like_balfour} 位同鲍尔弗，${SV.differ_opposite} 位偏另一边`, `${SV.men_agree} like Rayleigh, ${SV.differ_like_balfour} like Balfour, ${SV.differ_opposite} the other way`),
    };
  },
  foot: {
    zh: "实测：瑞利《颜色实验》（1881），<i>Scientific Papers</i> 第 1 卷第 77 篇第 542–547 页。第 547 页：配同一个黄，F. M. 鲍尔弗要 r/g = 1.50 (R/G)，瑞利要 3.13 (R/G)，「只要我一半的红」。23 位男性里 16 位同瑞利，7 位不同，其中 5 位（三位内弟，还有 J. J. Thomson 和 Threlfall）同鲍尔弗，2 位偏另一边。7 位女性都同瑞利。偏另一边的两位里有哈特先生，他「要的红比我多得多，比例约 2.6 : 1」。这里把它读成哈特要的红是瑞利的 2.6 倍，r/g = 2.6 × 3.13 = 8.1 (R/G)，这一步是推断。第 546 页：检偏镜的刻度一圈 100 格，0 和 50 挡住绿，25 和 75 挡住红。熟练的观察者读数也会差两三个十分之一格。计算：两束偏振方向相反的光过检偏镜，按马吕斯定律 r = R cos²θ，g = G sin²θ，θ = 3.6° × 读数（原文只说「按双折射的定律算」，没写公式，这一步是推断）。读数差 0.3 格以内算配上。画出来的：颜色是示意，屏幕显示不出钠的 D 线。混合光的亮度保持和黄光一样。某人看到的颜色，按 r/g × 3.13 ÷ 他的数来画。盒子画成敞开的，各部件的位置只是大致。",
    en: "Measured: Rayleigh, 'Experiments on Colour' (1881), <i>Scientific Papers</i> vol. 1, art. 77, pp. 542–547. p. 547: to match the same yellow F. M. Balfour needs r/g = 1.50 (R/G), Rayleigh 3.13 (R/G), 'only half as much red as myself'; of 23 men 16 agree with Rayleigh, 7 differ, 5 of them (his three brothers-in-law, J. J. Thomson, Threlfall) like Balfour and 2 the other way; all 7 women agree with him. One of the two who differ the other way is Mr Hart, who 'requires much more red than I do ... in the ratio of about 2.6 : 1'; read here as Hart's red against Rayleigh's, r/g = 2.6 × 3.13 = 8.1 (R/G) (inferred). p. 546: the Nicol's circle has 100 divisions, green shut out at 0 and 50, red at 25 and 75; practised observers vary by two or three tenths. Computed: the two oppositely polarised beams pass the Nicol by Malus's law, r = R cos²θ, g = G sin²θ, θ = 3.6° × the reading (the paper says only 'calculated from the laws of double refraction'; the formula is inferred); within 0.3 division counts as a match. Drawn: the colours are a sketch, a screen cannot show the sodium D line; the mixture is held at the brightness of the yellow; an observer's view is drawn at r/g × 3.13 ÷ his number; the box is drawn open and its parts only roughly in place.",
  },

  create(ctx) {
    const { scene } = ctx, Lx = 3.6, Hb = 0.3;                  // the box: 24 x 2 x 2 inches at 0.3 units an inch
    const wood = std({ color: 0x4a2c20, roughness: 0.75 }), brass = brassMat(), dark = darkMat(), glass = glassMat(0.22);
    scene.add(mesh(new THREE.BoxGeometry(2 * Lx, 0.05, 2 * Hb), wood, 0, -Hb, 0));
    scene.add(mesh(new THREE.BoxGeometry(2 * Lx, 2 * Hb, 0.05), wood, 0, 0, -Hb));
    for (const x of [-Lx, Lx]) scene.add(mesh(new THREE.BoxGeometry(0.05, 2 * Hb, 2 * Hb), wood, x, 0, 0));
    scene.add(mesh(new THREE.BoxGeometry(2 * Lx + 1.0, 0.08, 1.2), dark, 0, -Hb - 0.06, 0.2));
    // entrance slit (brass jaws) and the gas flame in its opal globe behind it
    for (const e of [1, -1]) scene.add(mesh(new THREE.BoxGeometry(0.04, 0.12, 0.16), brass, -Lx - 0.04, 0, e * 0.1));
    const opal = std({ color: 0xf4efe4, emissive: new THREE.Color(0xffe2a8), emissiveIntensity: 0.8, roughness: 0.5 });
    scene.add(mesh(new THREE.SphereGeometry(0.26, 24, 16), opal, -Lx - 0.75, 0, 0)); const g1 = glow(0xffe2a8, 1.4, 0.7); g1.position.set(-Lx - 0.75, 0, 0); scene.add(g1);
    // double-image prism on its turntable, the mirror for the comparison light, lenses, the direct-vision prism, the eye-slit
    const xDI = -Lx + 9.5 * 0.3, xM = xDI + 0.32, xL1 = xDI + 2 * 0.3, xL2 = xL1 + 8.5 * 0.3;
    scene.add(mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), glass, xDI, 0, 0)); scene.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 24), brass, xDI, -0.11, 0));
    const mirror = mesh(new THREE.BoxGeometry(0.02, 0.2, 0.3), std({ color: 0xdfe6ee, metalness: 0.9, roughness: 0.1 }), xM, -0.12, 0); mirror.rotation.y = Math.PI / 4; scene.add(mirror);
    const side = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 16), brass, xM, -0.12, Hb + 0.3); side.rotation.x = Math.PI / 2; scene.add(side);
    scene.add(mesh(new THREE.SphereGeometry(0.2, 20, 14), opal, xM, -0.12, Hb + 1.0)); const g2 = glow(0xffd070, 1.0, 0.6); g2.position.set(xM, -0.12, Hb + 1.0); scene.add(g2);
    for (const x of [xL1, xL2]) { const l = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 32), glassMat(0.35), x, 0, 0); l.rotation.z = Math.PI / 2; scene.add(l); }
    for (let i = 0; i < 5; i++) { const p = mesh(new THREE.BoxGeometry(0.16, 0.36, 0.36), glassMat(i % 2 ? 0.3 : 0.18), xL1 + 0.5 + 0.16 * i, 0, 0); scene.add(p); }
    // the Nicol behind the eye-slit, its divided circle (100 parts) and pointer
    const nic = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 24), std({ color: 0x23242a, roughness: 0.5 }), Lx + 0.18, 0, 0); nic.rotation.z = Math.PI / 2; scene.add(nic);
    const circle = new THREE.Group(); circle.position.set(Lx + 0.36, 0, 0); circle.rotation.y = Math.PI / 2; scene.add(circle);
    circle.add(mesh(new THREE.RingGeometry(0.36, 0.46, 64), std({ color: 0xd9d2c2, roughness: 0.8, side: THREE.DoubleSide })));
    const ticks = instanced(new THREE.BoxGeometry(0.008, 0.05, 0.01), new THREE.MeshBasicMaterial({ color: 0x2a2a2a }), 100);
    for (let i = 0; i < 100; i++) { const a = i / 100 * Math.PI * 2; ticks.put(i, 0.42 * Math.sin(a), 0.42 * Math.cos(a), 0.01, 0, 0, -a, i % 5 ? 1 : 1.8); } ticks.flush(100); circle.add(ticks.obj);
    const pointer = new THREE.Group(); circle.add(pointer); pointer.add(mesh(new THREE.BoxGeometry(0.025, 0.4, 0.02), brass, 0, 0.2, 0.03));
    // light: white from the slit to the double-image prism, then a red and a green beam to the eye-slit; yellow from the side, lower half
    const beam = (col, a, b, w, op) => { const m = mesh(new THREE.BoxGeometry(1, w, w), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false }));
      const d = b.clone().sub(a); m.scale.x = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.rotation.z = Math.atan2(d.y, d.x); m.rotation.y = -Math.atan2(d.z, Math.hypot(d.x, d.y)); scene.add(m); return m; };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    beam(0xfff3dc, V(-Lx, 0, 0), V(xDI, 0, 0), 0.03, 0.55);
    beam(0xff2a1a, V(xDI, 0.03, 0.03), V(Lx, 0.0, 0.01), 0.03, 0.75); beam(0x22e050, V(xDI, -0.03, -0.03), V(Lx, 0.0, -0.01), 0.03, 0.75);
    beam(0xffc000, V(xM, -0.12, Hb + 0.9), V(xM, -0.12, 0), 0.03, 0.6); beam(0xffc000, V(xM, -0.12, 0), V(Lx, -0.02, 0), 0.03, 0.5);
    // after the Nicol: what passes to the eye
    const outR = beam(0xff2a1a, V(Lx + 0.4, 0.02, 0), V(Lx + 0.9, 0.35, 0), 0.04, 0.8), outG = beam(0x22e050, V(Lx + 0.4, -0.02, 0), V(Lx + 0.9, 0.31, 0), 0.04, 0.8);
    // the field of view, as the chosen observer sees it: upper half the mixture, lower half the yellow
    const FX = 2.55, FY = 1.75, FR = 0.8;
    const field = new THREE.Group(); field.position.set(FX, FY, 0.2); scene.add(field);
    const top = mesh(new THREE.CircleGeometry(FR, 64, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffffff })), bot = mesh(new THREE.CircleGeometry(FR, 64, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    bot.material.color.setRGB(...YEL); field.add(top); field.add(bot);
    field.add(mesh(new THREE.TorusGeometry(FR, 0.02, 8, 96), new THREE.MeshBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.6 })));
    const lg = new THREE.BufferGeometry().setFromPoints([V(Lx + 0.95, 0.38, 0), V(FX + 0.3, FY - FR - 0.05, 0.2)]);
    scene.add(new THREE.Line(lg, new THREE.LineDashedMaterial({ color: COL.CHALK, dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0.5 }))); scene.children[scene.children.length - 1].computeLineDistances();
    let shown = null;
    return {
      update(dt, t, s) {
        const n = +s.n, k = n + "|" + s.eye;
        pointer.rotation.z = -n * DPD * Math.PI / 180;
        nic.rotation.x = n * DPD * Math.PI / 180;
        if (k === shown) return; shown = k;
        const r = rOf(n), g = gOf(n);
        outR.material.opacity = 0.85 * r; outG.material.opacity = 0.85 * g;
        const ratio = g < 1e-9 ? 1e3 : r / g, obs = OBS[s.eye] || OBS.ray;
        top.material.color.setRGB(...mixColour(ratio * OBS.ray.rg / obs.rg));
      },
    };
  },
};
