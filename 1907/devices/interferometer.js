// 1907 lab, device "interferometer": Michelson's interferometer (the film's B01, B08 and B20).  A half-silvered plate splits one beam;
// the halves run out along two arms at right angles to their end mirrors and back, recombine, and give bands on the screen.  The reader
// moves one end mirror by a fraction of a micron and picks the light: the three cadmium lines with which the metre was measured in
// 1892-93, the 1887 paper's yellow, or white light.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, darkMat, silverMat, glassMat, beamMat, glow, rod, panel, nmRGB, css, fmt, lines, clamp } from "./kit.js";

const CD = P.cadmium_1895;
const LINES = lines(P);
const OPTS = [...LINES.map((l) => ({ v: l.v, label: { zh: `${l.label.zh}（${l.nm.toFixed(3)} 纳米）`, en: `${l.label.en} (${l.nm.toFixed(3)} nm)` } })),
  { v: "white", label: { zh: "白光（所有颜色一起）", en: "white light (all colours at once)" } }];
const lineOf = (v) => LINES.find((l) => l.v === v);
const ARM = 1.9, DRAW_PER_UM = 0.22;          // DRAWN: 1 um of the end mirror's travel is drawn as 0.22 of 1.9 units of arm
const TILT_UM = 3.3;                          // DRAWN: path difference across the screen (a slightly tilted mirror gives straight bands)

export default {
  id: "1907-interferometer",
  title: { zh: "迈克尔逊干涉仪：挪动镜子，数条纹", en: "Michelson's interferometer: move a mirror, count the bands" },
  view: { pos: [3.2, 5.2, 8.2], target: [0.1, 0.65, -0.2], fov: 32, min: 4, max: 20, half: [3.8, 2.6] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <rect x="20" y="150" width="360" height="26" fill="#3a3630" stroke="none"/>
    <rect x="34" y="112" width="34" height="30" fill="#2c2d33" stroke="none"/><circle cx="74" cy="127" r="8" fill="#ff5a4a" stroke="none"/>
    <line x1="80" y1="127" x2="330" y2="127" stroke="#ff7a6a"/><line x1="200" y1="127" x2="200" y2="40" stroke="#ff7a6a"/>
    <line x1="200" y1="127" x2="200" y2="200" stroke="#ff7a6a"/>
    <line x1="186" y1="141" x2="214" y2="113" stroke="#cfe2ee" stroke-width="5"/>
    <rect x="330" y="108" width="8" height="38" fill="#dfe6ec" stroke="none"/><rect x="181" y="32" width="38" height="8" fill="#dfe6ec" stroke="none"/>
    <g stroke="none" fill="#ff5a4a"><rect x="160" y="200" width="10" height="34" opacity="0.9"/><rect x="180" y="200" width="10" height="34" opacity="0.9"/><rect x="200" y="200" width="10" height="34" opacity="0.9"/><rect x="220" y="200" width="10" height="34" opacity="0.9"/></g></svg>`,
  controls: [
    { type: "slider", id: "move", label: { zh: "挪动一面端镜（微米）", en: "Move one end mirror (micrometres)" }, min: 0, max: 3, step: 0.005, value: 0,
      fmt: (v) => v.toFixed(3) + (LANG === "zh" ? " 微米" : " µm") },
    { type: "select", id: "line", label: { zh: "用哪种光", en: "Which light" }, value: "red", options: () => OPTS },
  ],
  readouts: [
    { id: "n", label: { zh: "走过的条纹数", en: "Bands that have passed" }, cls: "gold" },
    { id: "path", label: { zh: "两路光程差变了（镜子挪动量的两倍）", en: "Change in path difference (twice the mirror's move)" } },
    { id: "lam", label: { zh: "这种光的波长（空气中）", en: "Wavelength of this light (in air)" } },
    { id: "perM", label: { zh: "一米里有几个这样的波", en: "Waves of it in one metre" } },
    { id: "mm", label: { zh: "镜子挪 1 毫米，要数的条纹", en: "Bands to count if the mirror moves 1 mm" } },
  ],
  read(s) {
    const l = lineOf(s.line), path = 2 * s.move;
    if (!l) return { n: zh("白光的条纹只在两臂等长附近出现", "white-light bands appear only near equal arms"), path: fmt(path, 3) + zh(" 微米", " µm"),
      lam: zh("各种波长混在一起", "all wavelengths mixed"), perM: "–", mm: "–" };
    const lam_um = l.nm / 1000;
    const perM = l.v === "yellow" ? fmt(l.perM, 0) + zh("（由 11 米 = 2×10⁷ 个波长算出）", " (from 11 m = 2×10⁷ waves)")
      : fmt(l.perM, 1) + zh("（1892–93 年实测）", " (measured 1892–93)");
    return {
      n: fmt(path / lam_um, 2),
      path: fmt(path, 3) + zh(" 微米", " µm"),
      lam: fmt(l.nm, 3) + zh(" 纳米", " nm"),
      perM,
      mm: fmt(2000 / lam_um, 1),
    };
  },
  foot: {
    zh: "实测：一米等于 1,553,163.5 个镉红光波长，绿线 1,966,249.7 个，蓝线 2,083,372.1 个（15 °C、760 毫米汞柱的空气中）。三次测定最大相差 1.6 个波长，约一米差 1 微米。出处：第二届国际计量大会报告（1895）第 27 页，迈克尔逊和 Benoît 1892–93 年在塞夫尔的国际计量局所做。波长就是这些数的倒数。黄光 550 纳米：迈克尔逊和莫雷 1887 年论文第 341 页，「约 11 米，即 2×10⁷ 个黄光波长」。计算：光往返，镜子挪半个波长，条纹走过一条。画出来的：镜子的挪动画得大了很多，挪 1 微米画成臂长的约九分之一。屏上的颜色只是示意，屏幕显示不了光谱线。条纹是直的，是把一面镜子画成微微倾斜。白光正中那条画成亮的，真实装置里也可能是暗的。",
    en: "Measured: one metre is 1,553,163.5 wavelengths of the red cadmium line, 1,966,249.7 of the green, 2,083,372.1 of the blue (in air at 15 °C, 760 mm of mercury); the three determinations differed by at most 1.6 wavelengths, about 1 micron on the metre. Source: report of the 2nd General Conference on Weights and Measures (1895) p. 27, the work of Michelson and Benoît at Breteuil in 1892–93. The wavelengths are the reciprocals of these counts. Yellow 550 nm: Michelson and Morley 1887, p. 341, 'about eleven meters, or 2×10⁷ wave-lengths of yellow light'. Computed: the light goes out and back, so moving the mirror half a wavelength moves the bands by one. Drawn: the mirror's travel is drawn hugely enlarged, 1 micrometre as about a ninth of the arm; the colours only suggest the lines (a screen cannot show a spectral line); the bands are straight because one mirror is drawn slightly tilted; the central white-light band is drawn bright, in a real instrument it can be dark.",
  },

  create(ctx) {
    const { scene } = ctx;
    const stone = std({ color: COL.STONE, roughness: 0.9 }), brass = brassMat(), dark = darkMat(), silver = silverMat();
    scene.add(mesh(new THREE.BoxGeometry(5.6, 0.22, 4.6), stone, 0.15, -0.11, -0.15));
    const Y = 0.32;                                                  // beam height
    // lamp
    const lamp = new THREE.Group(); lamp.position.set(-2.25, 0, 0); scene.add(lamp);
    lamp.add(mesh(new THREE.BoxGeometry(0.42, 0.5, 0.42), dark, 0, 0.25, 0));
    const lg = glow(0xffffff, 0.75, 0.9); lg.position.set(0.24, Y, 0); lamp.add(lg);
    // half-silvered plate at 45 deg on a small brass foot
    const plate = mesh(new THREE.BoxGeometry(0.5, 0.42, 0.035), glassMat(0.5), 0, Y, 0); plate.rotation.y = Math.PI / 4; scene.add(plate);
    scene.add(mesh(new THREE.CylinderGeometry(0.06, 0.09, Y - 0.1, 12), brass, 0, (Y - 0.1) / 2, 0));
    // fixed end mirror (arm 2, toward -z) and the movable one (arm 1, +x) on a brass rail with a screw
    const m2 = new THREE.Group(); m2.position.set(0, 0, -ARM); scene.add(m2);
    m2.add(mesh(new THREE.BoxGeometry(0.5, 0.46, 0.05), silver, 0, Y, 0)); m2.add(mesh(new THREE.BoxGeometry(0.56, Y - 0.08, 0.16), brass, 0, (Y - 0.08) / 2, -0.06));
    scene.add(mesh(new THREE.BoxGeometry(1.3, 0.06, 0.2), brass, ARM + 0.45, 0.03, 0));
    const screw = mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 10), brass, ARM + 0.45, 0.12, 0); screw.rotation.z = Math.PI / 2; scene.add(screw);
    const knob = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 20), brass, ARM + 1.12, 0.12, 0); knob.rotation.z = Math.PI / 2; scene.add(knob);
    const m1 = new THREE.Group(); scene.add(m1);
    m1.add(mesh(new THREE.BoxGeometry(0.05, 0.46, 0.5), silver, 0, Y, 0)); m1.add(mesh(new THREE.BoxGeometry(0.16, Y - 0.08, 0.56), brass, 0.06, (Y - 0.08) / 2 + 0.06, 0));
    const ghost = mesh(new THREE.BoxGeometry(0.05, 0.46, 0.5), new THREE.MeshBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.18, wireframe: true }), ARM, Y, 0); scene.add(ghost);
    // the eyepiece (a short brass telescope in front of the plate) and what is seen in it, shown on a panel above the apparatus
    const tel = mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.7, 16), brass, 0, Y, ARM * 0.62); tel.rotation.x = Math.PI / 2; scene.add(tel);
    scene.add(mesh(new THREE.BoxGeometry(0.1, Y - 0.1, 0.1), brass, 0, (Y - 0.1) / 2, ARM * 0.62));
    const scr = panel(2.2, 1.3, 384); scr.position.set(-1.75, 1.95, -1.7); scene.add(scr);
    const frame = mesh(new THREE.BoxGeometry(2.3, 1.4, 0.04), dark, -1.75, 1.95, -1.73); scene.add(frame);
    // beams
    const bm = beamMat(0xffffff, 0xffffff, 0.75), R = [rod(bm), rod(bm), rod(bm), rod(bm)]; R.forEach((r) => scene.add(r));
    // light running along the paths: small glows (count by tier)
    const NP = [8, 16, 24][ctx.tier];
    const dots = []; for (let i = 0; i < NP; i++) { const g = glow(0xffffff, 0.16, 0.9); scene.add(g); dots.push(g); }
    let draw = "", ph = 0, tier = ctx.tier;
    const paint = (s) => {
      const l = lineOf(s.line), key = s.line + "|" + s.move.toFixed(4);
      if (key === draw) return; draw = key;
      scr.draw((g, w, h) => {
        g.fillStyle = "#0c0d10"; g.fillRect(0, 0, w, h);
        const x0 = 18, x1 = w - 18, y0 = 18, y1 = h - 18;
        const nm = l ? [l.nm] : null;
        for (let px = x0; px < x1; px++) {
          const u = (px - x0) / (x1 - x0) - 0.5, p_um = 2 * clamp(s.move, 0, 40) + TILT_UM * u;
          let rgb;
          if (nm) { const k = Math.cos(Math.PI * p_um / (nm[0] / 1000)) ** 2, c = nmRGB(nm[0]); rgb = [c[0] * k, c[1] * k, c[2] * k]; }
          else {                                               // white: add up the visible wavelengths, each with its own bands
            rgb = [0, 0, 0]; let wsum = [0, 0, 0];
            for (let q = 420; q <= 680; q += 10) { const k = Math.cos(Math.PI * p_um / (q / 1000)) ** 2, c = nmRGB(q); for (let j = 0; j < 3; j++) { rgb[j] += c[j] * k; wsum[j] += c[j]; } }
            rgb = rgb.map((v, j) => v / wsum[j]);
          }
          g.fillStyle = css(rgb, 0.95); g.fillRect(px, y0, 1.2, y1 - y0);
        }
        g.strokeStyle = "rgba(237,230,214,0.9)"; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, y0 - 10); g.lineTo(w / 2, y0 + 14); g.moveTo(w / 2, y1 + 10); g.lineTo(w / 2, y1 - 14); g.stroke();
        g.strokeStyle = "rgba(201,164,76,0.8)"; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8);
      });
      const c = l ? nmRGB(l.nm) : [1, 1, 1], col = new THREE.Color(c[0], c[1], c[2]);
      bm.color.copy(col); bm.emissive.copy(col).multiplyScalar(0.8); lg.material.color.copy(col); dots.forEach((d) => d.material.color.copy(col));
    };
    paint(ctx.state);
    let xs = ARM;
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        paint(s);
        const want = ARM + DRAW_PER_UM * clamp(s.move, 0, 3.4);
        xs += (want - xs) * Math.min(1, dt * 6);
        m1.position.set(xs, 0, 0); knob.rotation.x = -xs * 40;
        const A = [-2.0, Y, 0], O = [0, Y, 0], M1 = [xs - 0.03, Y, 0], M2 = [0, Y, -ARM + 0.03], S = [0, Y, ARM * 0.62 - 0.35];
        R[0].set(A, O); R[1].set(O, M1); R[2].set(O, M2); R[3].set(O, S);
        // glows: lamp -> plate -> (each arm out and back) -> screen; a loop of about 2.5 s
        ph = (ph + dt * 0.4) % 1;
        const n = [8, 16, 24][tier];
        dots.forEach((d, i) => {
          d.visible = i < n; if (!d.visible) return;
          const u = (ph + i / n) % 1, arm = i % 2;
          let p;
          const lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
          if (u < 0.25) p = lerp(A, O, u / 0.25);
          else if (u < 0.5) p = lerp(O, arm ? M1 : M2, (u - 0.25) / 0.25);
          else if (u < 0.75) p = lerp(arm ? M1 : M2, O, (u - 0.5) / 0.25);
          else p = lerp(O, S, (u - 0.75) / 0.25);
          d.position.fromArray(p);
        });
      },
      dispose() { scr.dispose(); },
    };
  },
};
