// 1902 lab, device "oscillator": Lorentz's model, as in the film's section 4 and Zeeman's lecture model ("I will rotate the model so that the
// arrow points in your direction").  An electron held by a spring; its motion split into one vibration along the field and two circles.
// The field speeds one circle up and slows the other by eB/2m; the reader sets the field, the sign of the charge, the line (the spring), and
// turns the model to look along the field.  Numbers: ./zeeman.js, ../physics.js (checked by ../verify_lab.py).  The change of speed is
// DRAWN 4000 times larger than it is (physics.json "drawn").
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { lambdaVac, lambdaAir, sup } from "./zeeman.js";

const EM = P.constants.e_over_m_C_per_kg, C = P.constants.c_m_per_s, X4K = P.drawn.oscillator_exaggeration;
const LINES = {
  na: { key: "Na_D2", label: { zh: "钠的黄线 589.0 nm", en: "Sodium yellow line 589.0 nm" } },
  cd480: { key: "Cd_480", label: { zh: "镉的蓝线 480.0 nm", en: "Cadmium blue line 480.0 nm" } },
  cd644: { key: "Cd_644", label: { zh: "镉的红线 643.8 nm", en: "Cadmium red line 643.8 nm" } },
};
const COL = { pi: 0xede6d6, ccw: 0x7ec8ff, cw: 0xffa64d, gold: 0xc9a44c };
const zh = () => LANG === "zh";
function physics(s) {
  const lv = lambdaVac(LINES[s.line].key) * 1e-9, w0 = 2 * Math.PI * C / lv, wL = EM * s.B / 2;
  const root = Math.sqrt(w0 * w0 + wL * wL), sg = s.q === "neg" ? 1 : -1;    // the electron: counterclockwise (seen from +B) is the faster circle
  const wccw = root + sg * wL, wcw = root - sg * wL;
  return { w0, wL, wccw, wcw, ratio: wL / w0, dnu: wL / (2 * Math.PI), nu0: w0 / (2 * Math.PI), drawn: Math.min(0.35, X4K * wL / w0) * sg };
}
const sci = (x, d = 2) => { const e = Math.floor(Math.log10(x)); return `${(x / 10 ** e).toFixed(d)} × 10${sup(e)}`; };

export default {
  id: "1902-oscillator",
  title: { zh: "洛伦兹的模型：弹簧上的电子", en: "Lorentz's model: an electron on a spring" },
  view: { pos: [0, 2.0, 16], target: [-0.3, -0.6, 0], fov: 32, min: 6, max: 36, half: [6.9, 4.5] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2.5">
    <line x1="40" y1="200" x2="40" y2="50" stroke="#c9a44c"/><path d="M32 62 L40 44 L48 62" stroke="#c9a44c"/>
    <line x1="110" y1="80" x2="110" y2="170" stroke="#ede6d6" stroke-opacity="0.4"/><circle cx="110" cy="125" r="7" fill="#c9a44c" stroke="none"/><circle cx="110" cy="88" r="5" fill="#ede6d6" stroke="none"/>
    <ellipse cx="220" cy="125" rx="45" ry="12" stroke="#7ec8ff"/><circle cx="220" cy="125" r="7" fill="#c9a44c" stroke="none"/><circle cx="265" cy="125" r="5" fill="#7ec8ff" stroke="none"/>
    <ellipse cx="335" cy="125" rx="45" ry="12" stroke="#ffa64d"/><circle cx="335" cy="125" r="7" fill="#c9a44c" stroke="none"/><circle cx="290" cy="125" r="5" fill="#ffa64d" stroke="none"/></svg>`,
  controls: [
    { type: "seg", id: "view", label: { zh: "从哪个方向看", en: "Looking" }, value: "side",
      options: [{ v: "side", label: { zh: "从侧面", en: "From the side" } }, { v: "along", label: { zh: "把模型转过来，磁场对着你", en: "Turn the model: field toward you" } }] },
    { type: "seg", id: "q", label: { zh: "振动的粒子带", en: "The vibrating particle's charge" }, value: "neg",
      options: [{ v: "neg", label: { zh: "负电（电子）", en: "Negative (electron)" } }, { v: "pos", label: { zh: "正电（塞曼 1896 年的判断）", en: "Positive (Zeeman's 1896 reading)" } }] },
    { type: "select", id: "line", label: { zh: "哪条谱线（弹簧有多硬）", en: "Which line (how stiff the spring)" }, value: "na",
      options: () => Object.entries(LINES).map(([v, o]) => ({ v, label: o.label })) },
    { type: "slider", id: "B", label: { zh: "磁场", en: "Magnetic field" }, min: 0, max: 2, step: 0.05, value: 1, fmt: (v) => `${v.toFixed(2)} T` },
    { type: "toggle", id: "split", value: true, label: { zh: "拆成三种运动", en: "Split into the three motions" },
      labelOn: { zh: "已拆成三种运动（点一下看合起来的样子）", en: "Split into three (tap to see them added up)" } },
  ],
  readouts: [
    { id: "dnu", label: { zh: "每个圆的频率移动 eB/4πm", en: "Each circle's frequency moves by eB/4πm" }, cls: "gold" },
    { id: "rel", label: { zh: "相对于原来的频率", en: "Relative to the line's own frequency" } },
    { id: "fast", label: { zh: "转得快的圆（磁场对着你看）", en: "Faster circle (field pointing at you)" } },
    { id: "light", label: { zh: "这个方向上看到的光", en: "Light seen this way" } },
    { id: "lar", label: { zh: "合起来的椭圆转一圈要", en: "The added-up ellipse turns once in" } },
  ],
  read(s) {
    const ph = physics(s), none = s.B === 0;
    return {
      dnu: none ? "0" : `${(ph.dnu / 1e9).toFixed(2)} GHz`,
      rel: none ? "0" : `${sci(ph.ratio)}` + (zh() ? `（ν₀ = ${(ph.nu0 / 1e12).toFixed(0)} THz）` : ` (ν₀ = ${(ph.nu0 / 1e12).toFixed(0)} THz)`),
      fast: none ? (zh() ? "一样快（没有磁场）" : "the same (no field)") : (s.q === "neg") ? (zh() ? "逆时针的" : "the counterclockwise one") : (zh() ? "顺时针的" : "the clockwise one"),
      light: s.view === "side" ? (zh() ? "三条线，都是线偏振" : "three lines, all linearly polarized") : (zh() ? "两条线，圆偏振，转向相反" : "two lines, circular, turning opposite ways"),
      lar: none ? (zh() ? "不转" : "never") : `${(2 * Math.PI / ph.wL * 1e12).toFixed(1)} ps`,
    };
  },
  foot: {
    zh: "模型：洛伦兹 1896 年的解释（塞曼，<i>Phil. Mag.</i> 43 (1897) 第 233 页 §18。塞曼 1903 年诺贝尔演讲）。方程 mr̈ = −mω₀²r + q ṙ×B 的圆周解 ω = √(ω₀² + ω<sub>L</sub>²) ± ω<sub>L</sub>，ω<sub>L</sub> = eB/2m。e/m 取 CODATA 2022。ω₀ 取所选谱线的频率（NIST 原子光谱数据库）。沿磁场的那一份不受力，频率不变。对电子，磁场指着你时逆时针转的圆快。换成正电荷就反过来，这是塞曼 1896 年判反了的那一步。每个圆转速的变化画面里放大了 4000 倍（1 特斯拉时真实的变化只有十万分之三，画出来是 11%）。弹簧和小球是示意，圆的大小和转速也是示意，下方的谱线位置按同样的倍数放大。合起来的椭圆按 ω<sub>L</sub> 慢慢转（拉莫尔进动），转一圈的时间是真实值。",
    en: "Model: Lorentz's explanation of 1896 (Zeeman, <i>Phil. Mag.</i> 43 (1897) p. 233 §18; Zeeman's Nobel lecture, 1903). The circular solutions of m r̈ = −mω₀²r + q ṙ×B are ω = √(ω₀² + ω<sub>L</sub>²) ± ω<sub>L</sub>, ω<sub>L</sub> = eB/2m; e/m from CODATA 2022; ω₀ is the frequency of the chosen line (NIST Atomic Spectra Database). The vibration along the field feels no force and keeps its frequency. For an electron, with the field pointing at you, the counterclockwise circle is the faster one; for a positive charge it is the other way round, the step Zeeman got the wrong way round in 1896. The change in each circle's speed is drawn 4000 times larger than it is (at 1 tesla the real change is three parts in a hundred thousand; drawn, 11 %); the spring, the balls, the size and speed of the circles are a sketch, and the lines below are spread by the same factor. The added-up ellipse turns slowly at ω<sub>L</sub> (Larmor precession); the time for one turn shown is the real one.",
  },

  create(ctx) {
    const { scene } = ctx;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const seg = [16, 24, 32][ctx.tier];
    const disc = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.3, "rgba(255,255,255,0.7)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const glow = (col, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc, color: col, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(s); return sp; };
    const MODEL = new THREE.Group(); scene.add(MODEL);
    // the field: a gold arrow and faint lines (it turns with the model)
    MODEL.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-6.2, -2.6, 0), 5.6, COL.gold, 0.8, 0.45));
    { const pts = []; for (const x of [-5.0, -1.4, 2.2, 5.6]) for (const z of [-2.4, 2.4]) pts.push(new THREE.Vector3(x, -2.6, z), new THREE.Vector3(x, 2.6, z));
      MODEL.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: COL.gold, transparent: true, opacity: 0.18 }))); }
    const R = 1.6;
    function atom(col, x) {
      const g = new THREE.Group(); g.position.x = x; MODEL.add(g);
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.34, seg, seg * 0.75), std({ color: COL.gold, emissive: 0x6a5020, roughness: 0.5 })));
      const el = new THREE.Mesh(new THREE.SphereGeometry(0.2, seg, seg * 0.75), std({ color: col, emissive: col, emissiveIntensity: 0.6, roughness: 0.4 })); g.add(el);
      const eg = glow(col, 1.1); g.add(eg);
      const NS = 48, sp = new Float32Array(NS * 3), sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
      const spring = new THREE.Line(sg, new THREE.LineBasicMaterial({ color: 0xede6d6, transparent: true, opacity: 0.55 })); spring.frustumCulled = false; g.add(spring);
      const NT = 90, tp = new Float32Array(NT * 3), tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.BufferAttribute(tp, 3));
      const trail = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.5 })); trail.frustumCulled = false; g.add(trail);
      return { g, el, eg, sp, sg, tp, tg, NT, hist: [] };
    }
    const A = { pi: atom(COL.pi, -3.4), ccw: atom(COL.ccw, 0.2), cw: atom(COL.cw, 3.9), all: atom(0xede6d6, 0.2) };
    const setSpring = (a, p) => {
      const n = 48, len = p.length(), d = p.clone().normalize(), u = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      const e1 = new THREE.Vector3().crossVectors(d, u).normalize(), e2 = new THREE.Vector3().crossVectors(d, e1);
      for (let j = 0; j < n; j++) { const s = j / (n - 1), r = 0.12 * Math.sin(Math.PI * s), an = 6 * 2 * Math.PI * s;
        const q = d.clone().multiplyScalar(0.34 + (len - 0.54) * s).addScaledVector(e1, r * Math.cos(an)).addScaledVector(e2, r * Math.sin(an)); a.sp.set([q.x, q.y, q.z], 3 * j); }
      a.sg.attributes.position.needsUpdate = true;
    };
    const push = (a, p) => { a.hist.push(p.x, p.y, p.z); if (a.hist.length > 3 * a.NT) a.hist.splice(0, 3); const k = a.hist.length / 3;
      for (let j = 0; j < a.NT; j++) { const i = Math.min(j, k - 1) * 3; a.tp[3 * j] = a.hist[i]; a.tp[3 * j + 1] = a.hist[i + 1]; a.tp[3 * j + 2] = a.hist[i + 2]; } a.tg.attributes.position.needsUpdate = true; };
    // the three lines they send out (a panel that always faces you; frequency to the right; spread by the same 4000 times)
    const PW = 1024, PH = 220, pc = document.createElement("canvas"); pc.width = PW; pc.height = PH; const pg = pc.getContext("2d");
    const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(9, 9 * PH / PW), new THREE.MeshBasicMaterial({ map: pt, transparent: true })); panel.position.set(-0.3, -4.0, 0); scene.add(panel);
    let pkey = "";
    const drawPanel = (s, ph, along) => {
      const k = JSON.stringify([s.B, s.q, s.line, Math.round(along * 20)]); if (k === pkey) return; pkey = k;
      pg.clearRect(0, 0, PW, PH); pg.fillStyle = "#0b0b0e"; pg.fillRect(0, 0, PW, PH); pg.strokeStyle = "rgba(237,230,214,0.3)"; pg.lineWidth = 3; pg.strokeRect(2, 2, PW - 4, PH - 4);
      const cx = PW / 2, d = 1100 * Math.abs(ph.drawn), y0 = 150;
      const line = (x, col, a) => { const g = pg.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, col); g.addColorStop(1, "rgba(0,0,0,0)"); pg.globalAlpha = a; pg.fillStyle = g; pg.fillRect(x - 14, 24, 28, y0 - 24); pg.globalAlpha = 1; };
      const hi = s.q === "neg" ? "#7ec8ff" : "#ffa64d", lo = s.q === "neg" ? "#ffa64d" : "#7ec8ff";
      line(cx, "#ede6d6", 1 - along); line(cx + d, hi, along ? 1 : 0.55); line(cx - d, lo, along ? 1 : 0.55);
      pg.strokeStyle = "rgba(237,230,214,0.7)"; pg.lineWidth = 3; pg.beginPath(); pg.moveTo(60, y0 + 4); pg.lineTo(PW - 60, y0 + 4); pg.lineTo(PW - 80, y0 - 8); pg.moveTo(PW - 60, y0 + 4); pg.lineTo(PW - 80, y0 + 16); pg.stroke();
      pg.fillStyle = "#ede6d6"; pg.font = "38px Georgia, serif"; pg.textAlign = "right"; pg.fillText(zh() ? "频率（差别放大 4000 倍）" : "frequency (difference × 4000)", PW - 60, y0 + 52);
      pt.needsUpdate = true;
    };
    let rot = 0, phPi = 0, phC = 0, phW = 0, gen = 0;
    const WD = 2 * Math.PI / 2.4, p = new THREE.Vector3();
    return {
      update(dt, t, s) {
        const ph = physics(s), split = !!s.split;
        rot += ((s.view === "along" ? Math.PI / 2 : 0) - rot) * Math.min(1, dt * 3); MODEL.rotation.x = rot;
        const along = Math.min(1, Math.max(0, rot / (Math.PI / 2)));
        const fc = 1 + ph.drawn, fw = 1 - ph.drawn;                    // drawn speeds of the counterclockwise and clockwise circles
        phPi += WD * dt; phC += WD * fc * dt; phW += WD * fw * dt;
        for (const k of ["pi", "ccw", "cw"]) A[k].g.visible = split; A.all.g.visible = !split;
        if (split) {
          p.set(0, 1.5 * Math.cos(phPi), 0); A.pi.el.position.copy(p); A.pi.eg.position.copy(p); setSpring(A.pi, p); push(A.pi, p);
          p.set(R * Math.cos(phC), 0, -R * Math.sin(phC)); A.ccw.el.position.copy(p); A.ccw.eg.position.copy(p); setSpring(A.ccw, p); push(A.ccw, p);
          p.set(R * Math.cos(phW), 0, R * Math.sin(phW)); A.cw.el.position.copy(p); A.cw.eg.position.copy(p); setSpring(A.cw, p); push(A.cw, p);
        } else {
          // one general motion = the sum of the three: an ellipse tilted out of the plane, turning slowly when the field is on
          p.set(0.95 * Math.cos(phC) + 0.75 * Math.cos(phW), 1.1 * Math.cos(phPi + 0.6), -0.95 * Math.sin(phC) + 0.75 * Math.sin(phW));
          A.all.el.position.copy(p); A.all.eg.position.copy(p); setSpring(A.all, p); push(A.all, p);
        }
        A.ccw.eg.material.opacity = A.cw.eg.material.opacity = 0.6;
        (ph.drawn >= 0 ? A.ccw : A.cw).eg.material.opacity = s.B > 0 ? 0.95 : 0.6;   // the faster circle glows brighter
        drawPanel(s, ph, along > 0.98 ? 1 : 0);
        gen += dt;
      },
    };
  },
};
