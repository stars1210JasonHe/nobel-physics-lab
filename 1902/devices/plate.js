// 1902 lab, device "plate": the quarter-wave plate and the Nicol (Zeeman 1897 §20-§24; Hale 1908 used a Fresnel rhomb and a Nicol on
// sunspots).  Looking along the field, the two edges of the line are circularly polarized, turning opposite ways.  The plate turns each
// into straight-line light, the two at right angles; the Nicol lets one through.  Which way the light turned is read off the marks on the
// plate, and with it the sign of the charge: marks the wrong way round give "positive", Zeeman's slip of March 1897.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py, part 6).  Look: the 1902 film (higher-frequency edge blue,
// lower orange, gold for the field and the Nicol's axis, dark ground).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";

const zh = () => LANG === "zh";
// Jones vectors in the observer's frame (x to the observer's right, y up, the light coming toward the observer; e^{-i w t} convention).
// counterclockwise as the observer sees it = (1, i); the plate (fast axis along x) delays y by a quarter period: (a, b) -> (a, i b).
const out = (sense) => (sense === "ccw" ? [1, -1] : [1, 1]);            // after the plate: a straight line at 135° (ccw) or 45° (cw)
const through = (v, th) => { const t = th * Math.PI / 180, a = Math.cos(t) * v[0] + Math.sin(t) * v[1]; return (a * a) / (v[0] * v[0] + v[1] * v[1]); };
const believedCcwAt = (ret) => (ret === "wrong" ? 45 : 135);           // where the marks say counterclockwise light comes out
const near = (a, b) => Math.abs((((a - b) % 180) + 270) % 180 - 90) < 10;
function physics(s) {
  const hiSense = s.rev ? "cw" : "ccw";                                // an electron: with the field toward you the higher-frequency edge turns counterclockwise
  const loSense = hiSense === "ccw" ? "cw" : "ccw";
  const Thi = through(out(hiSense), s.theta), Tlo = through(out(loSense), s.theta);
  const bc = believedCcwAt(s.ret), saysCcw = near(s.theta, bc), saysCw = near(s.theta, bc + 90);
  let verdict = null;
  if ((Thi > 0.9 || Tlo > 0.9) && (saysCcw || saysCw)) {
    const hiBelievedCcw = Thi > 0.9 ? saysCcw : !saysCcw;
    verdict = hiBelievedCcw === !s.rev ? "neg" : "pos";                // rule: field toward you, higher frequency counterclockwise -> negative
  }
  return { Thi, Tlo, saysCcw, saysCw, verdict };
}

export default {
  id: "1902-plate",
  title: { zh: "四分之一波片和尼科耳：电荷是正是负", en: "Quarter-wave plate and Nicol: is the charge positive or negative?" },
  view: { pos: [6.5, 3.4, 10.5], target: [0.2, 0, 0], fov: 32, min: 6, max: 34, half: [6.4, 3.3] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2.5">
    <path d="M20 90 q10 -20 20 0 t20 0 t20 0 t20 0 t20 0" stroke="#7ec8ff"/><path d="M20 150 q10 20 20 0 t20 0 t20 0 t20 0 t20 0" stroke="#ffa64d"/>
    <rect x="128" y="50" width="12" height="140" fill="#9fb8c8" fill-opacity="0.3" stroke="#9fb8c8"/>
    <path d="M150 90 l60 0" stroke="#7ec8ff"/><path d="M150 150 l60 0" stroke="#ffa64d"/>
    <rect x="215" y="60" width="50" height="120" fill="#cfe2ee" fill-opacity="0.12" stroke="#cfe2ee"/><line x1="225" y1="160" x2="255" y2="80" stroke="#c9a44c" stroke-width="5"/>
    <path d="M270 150 l60 0" stroke="#ffa64d"/><rect x="340" y="70" width="44" height="100" fill="#0b0b0e" stroke="#ede6d6" stroke-opacity="0.4"/><line x1="362" y1="80" x2="362" y2="160" stroke="#ffa64d" stroke-width="5"/></svg>`,
  controls: [
    { type: "slider", id: "theta", label: { zh: "尼科耳的方向（透光轴，从水平量起）", en: "Nicol's direction (its axis, from horizontal)" }, min: 0, max: 180, step: 1, value: 45, fmt: (v) => `${v}°` },
    { type: "select", id: "ret", label: { zh: "放在尼科耳前面的", en: "In front of the Nicol" }, value: "plate",
      options: () => [{ v: "plate", label: { zh: "四分之一波片，快慢轴标对了", en: "Quarter-wave plate, axes marked right" } },
                      { v: "wrong", label: { zh: "四分之一波片，快慢轴标反了（1896）", en: "Quarter-wave plate, axes marked the wrong way round (1896)" } },
                      { v: "rhomb", label: { zh: "菲涅耳菱体（海尔 1908，太阳黑子）", en: "Fresnel rhomb (Hale 1908, sunspots)" } }] },
    { type: "toggle", id: "rev", value: false, label: { zh: "把磁场反过来", en: "Reverse the field" },
      labelOn: { zh: "磁场已反向（再点一下复原）", en: "Field reversed (tap to put it back)" } },
  ],
  readouts: [
    { id: "hi", label: { zh: "频率高的那条边透过", en: "Higher-frequency edge let through" }, cls: "gold" },
    { id: "lo", label: { zh: "频率低的那条边透过", en: "Lower-frequency edge let through" } },
    { id: "says", label: { zh: "按晶片上的标记，透过的光在转", en: "By the marks, the light let through turns" } },
    { id: "sign", label: { zh: "于是判定发光的粒子带", en: "So the light-giving particle is" } },
    { id: "field", label: { zh: "量到的磁场", en: "Field measured" } },
  ],
  read(s) {
    const ph = physics(s), pc = (x) => `${Math.round(100 * x)} %`;
    return {
      hi: pc(ph.Thi), lo: pc(ph.Tlo),
      says: ph.saysCcw ? (zh() ? "逆时针（迎着光看）" : "counterclockwise (facing the light)") : ph.saysCw ? (zh() ? "顺时针（迎着光看）" : "clockwise (facing the light)")
        : (zh() ? "两条都透过一部分，转动尼科耳" : "both partly: turn the Nicol"),
      sign: !ph.verdict ? "–" : ph.verdict === "neg" ? (zh() ? "负电（对）" : "negative (right)") : (zh() ? "正电（错，塞曼 1897 年 3 月）" : "positive (wrong: Zeeman, March 1897)"),
      field: s.ret === "rhomb" ? (zh() ? "黑子里约 2900 高斯（铁线），2600 高斯（铬线）" : "sunspot: about 2900 G (iron), 2600 G (chromium)")
        : (zh() ? "约 10⁴ 高斯 = 1 特斯拉（塞曼 1897）" : "about 10⁴ G = 1 T (Zeeman 1897)"),
    };
  },
  foot: {
    zh: "实测：塞曼，<i>Phil. Mag.</i> 43 (1897)：磁极打孔，顺着磁场看，光栅和目镜之间放四分之一波片和尼科耳（第 234 页 §20）。尼科耳转 90°，原先消掉的那条边透过来。电流一反向，看到的线跳了（第 235 页 §20）。尼科耳转一圈，线「两次宽、两次细」（§21）。§24 判为正离子。改正：<i>Phil. Mag.</i> 44 (1897) 第 58 页脚注，「大概是所用四分之一波片的轴标错了」。海尔：<i>Astrophysical Journal</i> 28 (1908) 第 327 页（铁的双线，约 2900 高斯）、第 330 页（铬的双线，2600 高斯），图版 XXVI 用菲涅耳菱体和尼科耳拍黑子光谱。计算：琼斯矩阵。波片的快轴取水平，慢的那个分量落后四分之一周期。尼科耳透过振幅在它轴上的投影，强度按余弦平方。粒子是电子：磁场指着你时，频率高的那条边逆时针转。画面上两条边上下分开画（实际在目镜里左右排开），光的螺旋是示意，几件光学元件的形状也是示意。",
    en: "Measured: Zeeman, <i>Phil. Mag.</i> 43 (1897): pierced poles to look along the field, the quarter-wave plate and a Nicol between the grating and the eyepiece (p. 234 §20); turning the Nicol 90° lets through the edge that was quenched; at the reversal of the current 'the visible line moved!' (p. 235 §20); in one turn of the Nicol the line is 'twice wide and twice fine' (§21); §24 concluded positive ions. Correction: <i>Phil. Mag.</i> 44 (1897) p. 58, footnote: 'Probably my mistake arose from a faulty indication of the axis of the λ/4-plate used.' Hale: <i>Astrophysical Journal</i> 28 (1908) p. 327 (iron doublets, about 2900 gausses), p. 330 (chromium doublets, 2600 gausses); Plate XXVI, sunspot spectra through a Fresnel rhomb and a Nicol. Computed: Jones matrices; the plate's fast axis horizontal, the slow component a quarter period behind; the Nicol passes the projection on its axis, the intensity as the cosine squared. The particle is an electron: with the field pointing at you, the higher-frequency edge turns counterclockwise. The two edges are drawn one above the other (in the eyepiece they lie side by side); the light's spirals and the shapes of the plate, rhomb and Nicol are a sketch.",
  },

  create(ctx) {
    const { scene } = ctx;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
    const iron = std({ color: 0x55565c, roughness: 0.55, metalness: 0.7 });
    const glassM = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide });
    const label = (text, col, h = 0.42) => { const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"); g.font = "40px Georgia, serif"; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 128, 34);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(h * 4, h, 1); return sp; };
    const X0 = -5.0, XP = -1.9, XN = 0.9, XE = 4.4, YH = 0.85, YL = -0.85, AMP = 0.5;
    // the pierced pole of the magnet (light comes out of its hole toward the observer on the right), and the field arrow
    const pole = mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.4, 32), iron, X0 - 0.7, 0, 0); pole.rotation.z = Math.PI / 2; scene.add(pole);
    const hole = mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: 0x050506 }), X0 + 0.001, 0, 0); hole.rotation.y = Math.PI / 2; scene.add(hole);
    const arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(X0 - 1.2, 1.9, 0), 2.4, 0xc9a44c, 0.5, 0.3); scene.add(arrow);
    const bLab = label("B", "#c9a44c", 0.5); bLab.position.set(X0 - 1.6, 1.9, 0); scene.add(bLab);
    // the retarder: a thin plate with its two axes marked, or a Fresnel rhomb
    const plate = new THREE.Group(); plate.position.x = XP; scene.add(plate);
    plate.add(mesh(new THREE.BoxGeometry(0.1, 3.4, 2.4), glassM(0x9fb8c8, 0.22)));
    const axM = new THREE.LineBasicMaterial({ color: 0xede6d6, transparent: true, opacity: 0.8 });
    plate.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.07, 0, -1.1), new THREE.Vector3(0.07, 0, 1.1), new THREE.Vector3(0.07, -1.6, 0), new THREE.Vector3(0.07, 1.6, 0)]), axM));
    const labFast = { zh: "快", en: "fast" }, labSlow = { zh: "慢", en: "slow" };
    const lh = label(zh() ? labFast.zh : labFast.en, "#ede6d6", 0.36), lv = label(zh() ? labSlow.zh : labSlow.en, "#ede6d6", 0.36);
    const lh2 = label(zh() ? labSlow.zh : labSlow.en, "#ede6d6", 0.36), lv2 = label(zh() ? labFast.zh : labFast.en, "#ede6d6", 0.36);
    for (const [l, y, z] of [[lh, -0.25, 1.35], [lv, 1.95, 0], [lh2, -0.25, 1.35], [lv2, 1.95, 0]]) { l.position.set(0.1, y, z); plate.add(l); }
    const rhomb = new THREE.Group(); rhomb.position.x = XP; scene.add(rhomb);
    { const sh = new THREE.Shape(); sh.moveTo(-0.9, -1.7); sh.lineTo(0.3, -1.7); sh.lineTo(0.9, 1.7); sh.lineTo(-0.3, 1.7); sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 2.0, bevelEnabled: false }); g.translate(0, 0, -1.0); rhomb.add(new THREE.Mesh(g, glassM(0xcfe2ee, 0.18)));
      rhomb.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0xcfe2ee, transparent: true, opacity: 0.5 }))); }
    // the Nicol: a long prism with its axis as a gold bar on the front face
    const nicol = new THREE.Group(); nicol.position.x = XN; scene.add(nicol);
    nicol.add(mesh(new THREE.BoxGeometry(1.3, 3.2, 2.2), glassM(0xcfe2ee, 0.12)));
    nicol.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.3, 3.2, 2.2)), new THREE.LineBasicMaterial({ color: 0xcfe2ee, transparent: true, opacity: 0.45 })));
    const bars = []; for (const y of [YH, YL]) { const b = mesh(new THREE.BoxGeometry(0.06, 0.09, 1.5), std({ color: 0xc9a44c, emissive: 0x6a5020, metalness: 0.6, roughness: 0.4 }), 0.68, y, 0); nicol.add(b); bars.push(b); }
    // the eyepiece: the two edges of the line, side by side, as bright as what the Nicol lets through
    const PW = 512, PH = 300, ec = document.createElement("canvas"); ec.width = PW; ec.height = PH; const eg = ec.getContext("2d");
    const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace;
    const eye = mesh(new THREE.PlaneGeometry(2.0, 2.0 * PH / PW), new THREE.MeshBasicMaterial({ map: et, transparent: true }), XE + 0.4, 0, 0.3); scene.add(eye);
    eye.lookAt(ctx.cam.position);
    let ekey = "";
    const drawEye = (ph) => {
      const k = Math.round(ph.Thi * 100) + "," + Math.round(ph.Tlo * 100); if (k === ekey) return; ekey = k;
      eg.clearRect(0, 0, PW, PH); eg.fillStyle = "#0b0b0e"; eg.beginPath(); eg.arc(PW / 2, PH / 2, PH / 2 - 4, 0, 2 * Math.PI); eg.fill(); eg.strokeStyle = "rgba(237,230,214,0.4)"; eg.lineWidth = 4; eg.stroke();
      const ln = (x, col, a) => { const g = eg.createLinearGradient(x - 22, 0, x + 22, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, col); g.addColorStop(1, "rgba(0,0,0,0)"); eg.globalAlpha = Math.max(0.03, a); eg.fillStyle = g; eg.fillRect(x - 22, 40, 44, PH - 80); eg.globalAlpha = 1; };
      ln(PW / 2 - 50, "#7ec8ff", ph.Thi); ln(PW / 2 + 50, "#ffa64d", ph.Tlo);
      et.needsUpdate = true;
    };
    // the light: for each edge a spiral (circular) up to the retarder, a flat wave (straight line) to the Nicol, then what passes
    const N = [60, 90, 120][ctx.tier], NS = [14, 20, 28][ctx.tier];
    const beam = (col, y) => {
      const mk = (n) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; };
      const m = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.95 }), ms = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.35 });
      const parts = [0, 1, 2].map(() => { const c = new THREE.Line(mk(N), m.clone()), sp = new THREE.LineSegments(mk(2 * NS), ms.clone()); c.frustumCulled = sp.frustumCulled = false; scene.add(c); scene.add(sp); return { c, sp }; });
      const axis = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(X0, y, 0), new THREE.Vector3(XE, y, 0)]), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.2 })); scene.add(axis);
      return { parts, y };
    };
    const BH = beam(0x7ec8ff, YH), BL = beam(0xffa64d, YL);
    // E at (x, t) for a section: 'ccw'/'cw' circles, or a straight line along angle a (observer's frame: right = -z, up = +y), amplitude A
    const setPart = (part, x0, x1, y, t, f) => {
      const a = part.c.geometry.attributes.position, s = part.sp.geometry.attributes.position;
      for (let i = 0; i < N; i++) { const x = x0 + (x1 - x0) * i / (N - 1), e = f(x, t); a.setXYZ(i, x, y + e[0], e[1]); }
      for (let i = 0; i < NS; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / NS, e = f(x, t); s.setXYZ(2 * i, x, y, 0); s.setXYZ(2 * i + 1, x, y + e[0], e[1]); }
      a.needsUpdate = true; s.needsUpdate = true;
    };
    const K = 2 * Math.PI / 1.1, W = 2 * Math.PI / 1.6;
    // returns [dy, dz] for an observer looking back along -x: right = -z, up = +y; a vector at angle al: right*cos + up*sin
    const vec = (al, amp) => [amp * Math.sin(al), -amp * Math.cos(al)];
    const circ = (sense) => (x, t) => vec((sense === "ccw" ? 1 : -1) * (W * t - K * x), AMP);
    const lin = (ang, amp) => (x, t) => vec(ang, amp * Math.cos(W * t - K * x));
    let th = 45;
    return {
      update(dt, t, s) {
        const ph = physics(s);
        plate.visible = s.ret !== "rhomb"; rhomb.visible = s.ret === "rhomb";
        const wrong = s.ret === "wrong"; lh.visible = lv.visible = !wrong; lh2.visible = lv2.visible = wrong;
        arrow.setDirection(new THREE.Vector3(s.rev ? -1 : 1, 0, 0)); arrow.position.x = s.rev ? X0 + 1.2 : X0 - 1.2;
        th += (s.theta - th) * Math.min(1, dt * 6);
        for (const b of bars) b.rotation.x = th * Math.PI / 180;      // the bar along the Nicol axis: angle th from the observer horizontal (-z) toward +y
        const hiS = s.rev ? "cw" : "ccw", loS = s.rev ? "ccw" : "cw";
        for (const [B, sense, T] of [[BH, hiS, ph.Thi], [BL, loS, ph.Tlo]]) {
          const o = sense === "ccw" ? 135 : 45, oa = o * Math.PI / 180, na = th * Math.PI / 180;
          setPart(B.parts[0], X0, XP - 0.1, B.y, t, circ(sense));
          setPart(B.parts[1], XP + (s.ret === "rhomb" ? 0.9 : 0.1), XN - 0.7, B.y, t, lin(oa, AMP));
          setPart(B.parts[2], XN + 0.7, XE, B.y, t, lin(na, AMP * Math.cos(oa - na)));
          B.parts[2].c.material.opacity = 0.25 + 0.7 * T;
        }
        drawEye(ph);
      },
    };
  },
};
