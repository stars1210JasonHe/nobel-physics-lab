// 1908 lab, device "wiener": Otto Wiener's experiment of 1890, the film's N2: a very thin sensitive film laid on a silver mirror at a
// tiny tilt cuts through the standing light wave above the mirror, and comes out striped.  The reader picks the light and the tilt,
// and can look at the wedge in sodium light, which is how Wiener set the tilt.
// Numbers: ../physics.js (wiener_1890, sodium_D_nm), checked by ../verify_lab.py.
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, darkMat, glassMat, glow, rod, beamMat, panel, clamp, fmt, nmRGB, css, FONT, GLSL_WL } from "./kit.js";

const W = P.wiener_1890, NA = (P.sodium_D_nm.D1 + P.sodium_D_nm.D2) / 2;
function physics(s) {
  const lam = s.na ? NA : clamp(s.lam, 400, 700), a = clamp(s.a, 0.3, 5) / 60 * Math.PI / 180;
  const sp = lam * 1e-6 / (2 * Math.sin(a));                       // mm between stripes along the film
  return { lam, a, sp, first: sp / 2, mag: 1 / Math.sin(a) };
}
const FL = 4.4, MX = -2.2;                                          // drawn film length; contact line x
const drawnDeg = (am) => 4 + 2.4 * am;                              // drawn tilt (degrees) for a real tilt in minutes: exaggerated
const drawnHalf = (lam) => 0.2 * lam / 550;                         // drawn spacing of the planes (units): exaggerated

export default {
  id: "1908-wiener",
  title: { zh: "维纳 1890：斜放在镜子上的薄膜切过驻波，冲出一条条纹", en: "Wiener, 1890: a film tilted on a mirror cuts through the standing wave and comes out striped" },
  view: { pos: [0.6, 2.6, 8.6], target: [0, 0.55, 0], fov: 34, min: 4, max: 20, half: [3.6, 2.2] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="40" y="180" width="320" height="16" fill="#dfe6ec" stroke="none"/><g stroke="#5be05b" opacity="0.5"><path d="M40 160 H360"/><path d="M40 130 H360"/><path d="M40 100 H360"/><path d="M40 70 H360"/></g>
    <path d="M60 180 L340 80" stroke="#ede6d6" stroke-width="4"/><g fill="#ede6d6" stroke="none"><circle cx="117" cy="160" r="5"/><circle cx="201" cy="130" r="5"/><circle cx="285" cy="100" r="5"/></g>
    <path d="M200 10 L200 60" stroke="#5be05b" stroke-width="5"/></svg>`,
  controls: [
    { type: "slider", id: "lam", label: { zh: "照射的光（波长）", en: "Light shone on it (wavelength)" }, min: 400, max: 700, step: 5, value: 550, fmt: (v) => v + zh(" 纳米", " nm") },
    { type: "slider", id: "a", label: { zh: "薄膜的倾角（角分）", en: "Tilt of the film (minutes of arc)" }, min: 0.3, max: 5, step: 0.01, value: 1.5, fmt: (v) => v.toFixed(2) + "′" },
    { type: "toggle", id: "na", value: false, label: { zh: "改用钠光看这个楔形空隙", en: "Look at the wedge in sodium light instead" },
      labelOn: { zh: "钠光：看到的是干涉条纹（再点一下回到感光）", en: "Sodium light: interference fringes (tap: back to the exposure)" } },
  ],
  readouts: [
    { id: "sp", label: { zh: "薄膜上条纹的间距", en: "Stripes on the film, apart" }, cls: "gold" },
    { id: "half", label: { zh: "驻波亮面的间距 λ/2", en: "Bright planes of the standing wave, λ/2 apart" } },
    { id: "first", label: { zh: "第一条离接触线", en: "First stripe from the contact line" } },
    { id: "mag", label: { zh: "放大倍数 1/sin α · 维纳的 ½–2 毫米", en: "Magnified 1/sin α · Wiener's ½–2 mm" } },
  ],
  read(s) {
    const p = physics(s), inW = p.sp >= W.stripes_mm[0] - 1e-9 && p.sp <= W.stripes_mm[1] + 1e-9;
    return {
      sp: fmt(p.sp, 2) + zh(" 毫米", " mm") + (s.na ? zh("（钠光条纹）", " (sodium fringes)") : ""),
      half: fmt(p.lam / 2, 1) + zh(" 纳米", " nm"),
      first: fmt(p.first, 2) + (s.na ? zh(" 毫米（接触线上是暗的）", " mm (dark on the contact line)") : zh(" 毫米（接触线上没有感光）", " mm (none on the contact line)")),
      mag: `${fmt(p.mag, 0)} × · ${inW ? zh("在范围内", "inside") : zh("在范围外", "outside")}`,
    };
  },
  foot: {
    zh: "出处：O. Wiener，Annalen der Physik und Chemie 新编 40 (1890)，第 203–243 页。第 210–211 页和图 1：镀银的玻璃镜，另一块玻璃上涂一层极薄的感光膜，膜面朝银面放上去，倾角极小。倾角靠按压玻璃、同时看钠光下的干涉条纹来调。条纹间距常在 ½ 到 2 毫米。第 239 页：化学作用最强的地方在波腹。钠 D 线 588.995 和 589.592 纳米（空气中，NIST 原子光谱数据库），这里用平均值。计算：镜面上方的驻波，暗面在镜面上和每隔 λ/2 的高度，亮面在两者之间。倾角为 α 的薄膜，沿着膜每隔 (λ/2)/sin α 穿过一个亮面，第一条在离接触线 (λ/4)/sin α 处。钠光下空气楔的干涉条纹间距 λ/(2 sin α)，规律相同，所以看钠光条纹就能定出间距（第 211 页原文：在这样一段长度内，空隙变化半个钠光波长）。维纳照射用的光没有从论文里取，由读者自选。画出来的：倾角和层间距都大大夸张。底下那张是真实尺寸的冲洗后胶片，毫米刻度。",
    en: "Sources: O. Wiener, Annalen der Physik und Chemie N.F. 40 (1890), pp. 203–243; pp. 210–211 and Fig. 1: a silvered glass mirror; a very thin sensitive film on a second glass, laid film side toward the silver at a very small tilt; the tilt set by pressing on the glass while watching interference fringes in sodium light; stripes often ½ to 2 mm apart. p. 239: the chemical action is strongest at the antinodes. Sodium D lines 588.995 and 589.592 nm (in air, NIST Atomic Spectra Database); their mean is used. Computed: above the mirror the standing wave has dark planes on the silver and every λ/2 up, bright planes between; a film tilted by α crosses a bright plane every (λ/2)/sin α along its length, the first (λ/4)/sin α from the contact line. The air wedge seen in sodium light has fringes λ/(2 sin α) apart, the same rule, so the sodium fringes give the spacing (p. 211: over such a stretch the gap changes by half a wavelength of sodium light). The light Wiener exposed with is not taken from the paper: the reader picks it. Drawn: tilt and plane spacing hugely exaggerated; the strip below is the developed film at true size, in millimetres.",
  },

  create(ctx) {
    const { scene } = ctx;
    scene.add(mesh(new THREE.BoxGeometry(5.6, 0.16, 1.8), std({ color: COL.SILVER, metalness: 0.3, roughness: 0.25, emissive: 0x6a7078, emissiveIntensity: 0.6 }), 0, -0.08, 0));
    scene.add(mesh(new THREE.BoxGeometry(5.8, 0.3, 2.0), darkMat(), 0, -0.32, 0));
    // the standing wave above the mirror: horizontal sheets at the bright planes (drawn spacing)
    const U = { uHalf: { value: 0.2 }, uLam: { value: 550 }, uOn: { value: 1 } };
    const sheetM = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float uHalf, uLam, uOn; varying vec3 vP; ${GLSL_WL}
        void main(){ float I = pow(sin(3.14159265 * vP.y / uHalf), 2.0); float e = smoothstep(2.9, 2.2, abs(vP.x)) * smoothstep(1.0, 0.6, abs(vP.z));
          gl_FragColor = vec4(wl(uLam) * I * 0.55 * e * uOn, 1.0); }` });
    const box = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.6), sheetM); box.position.set(0, 0.8, -0.85); scene.add(box);
    // the tilted film (on its glass), hinged at the contact line; its face shows where it crosses the bright planes
    const hinge = new THREE.Group(); hinge.position.set(MX, 0.0, 0); scene.add(hinge);
    const FU = { uHalf: U.uHalf, uLam: U.uLam, uSin: { value: 0.1 } };
    const filmM = new THREE.ShaderMaterial({ uniforms: FU, side: THREE.DoubleSide,
      vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float uHalf, uLam, uSin; varying vec2 vU; ${GLSL_WL}
        void main(){ float h = vU.x * ${FL.toFixed(2)} * uSin; float I = pow(sin(3.14159265 * h / uHalf), 2.0);
          vec3 c = vec3(0.13, 0.13, 0.15) + wl(uLam) * I * 0.95;
          gl_FragColor = vec4(c, 1.0); }` });
    const film = new THREE.Mesh(new THREE.PlaneGeometry(FL, 1.5), filmM); film.rotation.x = -Math.PI / 2; film.position.set(FL / 2, 0.012, 0); hinge.add(film);
    const glass = mesh(new THREE.BoxGeometry(FL, 0.08, 1.5), glassMat(0.2), FL / 2, 0.06, 0); hinge.add(glass);
    // light from above
    const bM = beamMat(0xffffff, 0.45), beams = [-1.2, 0.2, 1.6].map((x) => { const b = rod(bM, 0.035); b.set([x, 2.7, 0.3], [x, 1.7, 0.3]); scene.add(b); return b; });
    const src = glow(0xffffff, 0.8, 0.8); src.position.set(0.2, 2.8, 0.3); scene.add(src);
    // the developed film at true size (or the sodium fringes), with a millimetre ruler
    const strip = panel(5.6, 1.1, 900); strip.position.set(0, -1.15, 1.0); strip.rotation.x = -0.35; scene.add(strip);
    let key = "", shownDeg = drawnDeg(1.5);
    function drawStrip(s, p) {
      strip.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.9)"; g.fillRect(0, 0, w, h);
        const MM = 6, x0 = 30, x1 = w - 30, px = (mm) => x0 + (x1 - x0) * mm / MM, top = 44, bot = h - 52;
        const rgb = nmRGB(p.lam);
        for (let X = x0; X < x1; X++) {
          const mm = (X - x0) / (x1 - x0) * MM, I = Math.sin(Math.PI * mm / p.sp) ** 2;
          g.fillStyle = s.na ? css(rgb, 0.12 + 0.88 * I) : css([0.92, 0.9, 0.85], 1 - 0.8 * I);   // developed: the silver darkens where light was
          g.fillRect(X, top, 1.2, bot - top);
        }
        g.fillStyle = "#ede6d6"; g.font = FONT(26); g.textAlign = "center";
        for (let m = 0; m <= MM; m++) { g.fillRect(px(m) - 1, bot, 2, 14); g.fillText(String(m), px(m), bot + 40); }
        for (let m = 0; m <= MM * 2; m++) g.fillRect(px(m / 2) - 1, bot, 2, 7);
        g.textAlign = "left"; g.fillText(s.na ? zh("钠光下看到的条纹，真实尺寸（毫米，从接触线起）", "fringes seen in sodium light, true size (mm from the contact line)")
          : zh("冲洗后的薄膜，真实尺寸（毫米，从接触线起）", "the film once developed, true size (mm from the contact line)"), x0, 32);
      });
    }
    return {
      update(dt, t, s) {
        const p = physics(s), k = Math.min(1, dt * 3);
        const kk = JSON.stringify([p.lam, p.a, !!s.na]); if (kk !== key) { key = kk; drawStrip(s, p); }
        shownDeg += (drawnDeg(clamp(s.a, 0.3, 5)) - shownDeg) * k;
        hinge.rotation.z = shownDeg * Math.PI / 180;
        U.uHalf.value = drawnHalf(p.lam); U.uLam.value = p.lam; U.uOn.value += ((s.na ? 0 : 1) - U.uOn.value) * k;
        FU.uSin.value = Math.sin(shownDeg * Math.PI / 180);
        const rgb = nmRGB(p.lam); bM.color.setRGB(rgb[0], rgb[1], rgb[2]); src.material.color.setRGB(rgb[0], rgb[1], rgb[2]);
      },
      dispose() { strip.disposeTex(); },
    };
  },
};
