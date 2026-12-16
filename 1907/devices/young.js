// 1907 lab, device "young": Young's two slits (the film's B24; B03's two-source ripples).  Light from one small hole falls on two narrow
// slits; on the screen beyond, the two waves give bright bands where their paths differ by whole wavelengths and dark bands where they
// differ by half a wavelength.  The reader sets the slit gap, the distance to the screen and the light, and can cover one slit.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, darkMat, glow, fmt, lines, nmRGB } from "./kit.js";

const LINES = lines(P);
const lineOf = (v) => LINES.find((l) => l.v === v) || LINES[0];
const OPTS = LINES.map((l) => ({ v: l.v, label: { zh: `${l.label.zh}（${l.nm.toFixed(1)} 纳米）`, en: `${l.label.en} (${l.nm.toFixed(1)} nm)` } }));
const XB = -1.3, XH = -3.5;                                            // barrier with the two slits, the small hole
const ANG = 110;                                                       // DRAWN: the angle between bands is drawn about 110 times larger
const geo = (s) => { const l = lineOf(s.line), dD = 0.45 + 1.3 * (Math.min(1, Math.max(0.1, s.d)) - 0.1) / 0.9; return { l, dD, lamD: ANG * (l.nm * 1e-9) / (s.d * 1e-3) * dD, LD: 1.4 + 2.4 * (Math.min(3, Math.max(0.5, s.L)) - 0.5) / 2.5 }; };

export default {
  id: "1907-young",
  title: { zh: "杨的双缝：两束光叠在一起，有的地方反而变暗", en: "Young's two slits: where two beams overlap, some places grow darker" },
  view: { pos: [-4.4, 5.0, 6.6], target: [-0.4, 0.3, 0], fov: 32, min: 4, max: 20, half: [4.6, 2.8] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <circle cx="40" cy="120" r="7" fill="#ff7a6a" stroke="none"/><rect x="120" y="30" width="8" height="74" fill="#2c2d33" stroke="none"/><rect x="120" y="114" width="8" height="12" fill="#2c2d33" stroke="none"/><rect x="120" y="136" width="8" height="74" fill="#2c2d33" stroke="none"/>
    <g stroke="#ff7a6a" stroke-width="2" opacity="0.7"><path d="M60 100 a28 28 0 0 1 0 40"/><path d="M80 90 a40 40 0 0 1 0 60"/><path d="M140 95 a24 24 0 0 1 0 30"/><path d="M160 85 a44 44 0 0 1 0 50"/><path d="M140 115 a24 24 0 0 1 0 30"/><path d="M160 105 a44 44 0 0 1 0 50"/></g>
    <g stroke="none" fill="#ff5a4a"><rect x="340" y="40" width="14" height="14"/><rect x="340" y="72" width="14" height="14"/><rect x="340" y="104" width="14" height="14"/><rect x="340" y="136" width="14" height="14"/><rect x="340" y="168" width="14" height="14"/></g></svg>`,
  controls: [
    { type: "slider", id: "d", label: { zh: "两条缝相距", en: "Gap between the slits" }, min: 0.1, max: 1, step: 0.01, value: 0.3, fmt: (v) => v.toFixed(2) + zh(" 毫米", " mm") },
    { type: "slider", id: "L", label: { zh: "缝到屏的距离", en: "Slits to screen" }, min: 0.5, max: 3, step: 0.05, value: 1.5, fmt: (v) => v.toFixed(2) + zh(" 米", " m") },
    { type: "select", id: "line", label: { zh: "用哪种光", en: "Which light" }, value: "red", options: () => OPTS },
    { type: "toggle", id: "one", value: false, label: { zh: "挡住一条缝", en: "Cover one slit" }, labelOn: { zh: "只剩一条缝（再点一下打开）", en: "One slit only (tap to open it)" } },
  ],
  readouts: [
    { id: "sp", label: { zh: "相邻两条亮纹相距（屏中间）", en: "Bright band to bright band (middle of the screen)" }, cls: "gold" },
    { id: "cm", label: { zh: "屏中间一厘米里的亮纹", en: "Bright bands in the middle centimetre" } },
    { id: "dark", label: { zh: "第一条暗纹：两路相差半个波长", en: "First dark band: paths differ by half a wavelength" } },
    { id: "bright", label: { zh: "第一条亮纹（中间那条以外）：相差一个波长", en: "First bright band beside the middle: paths differ by one wavelength" } },
  ],
  read(s) {
    const l = lineOf(s.line), lam = l.nm * 1e-9, sp = lam * s.L / (s.d * 1e-3);
    if (s.one) return { sp: zh("没有条纹：只有一束光", "no bands: one beam only"), cm: "0", dark: "–", bright: "–" };
    return {
      sp: fmt(sp * 1000, 3) + zh(" 毫米", " mm"),
      cm: fmt(0.01 / sp, 1),
      dark: zh(`离中间 ${fmt(sp * 500, 2)} 毫米，相差 ${fmt(l.nm / 2, 1)} 纳米`, `${fmt(sp * 500, 2)} mm from the middle, ${fmt(l.nm / 2, 1)} nm apart`),
      bright: zh(`离中间 ${fmt(sp * 1000, 2)} 毫米，相差 ${fmt(l.nm, 1)} 纳米`, `${fmt(sp * 1000, 2)} mm from the middle, ${fmt(l.nm, 1)} nm apart`),
    };
  },
  foot: {
    zh: "出处：杨在 1807 年出版的讲义里描述了这样的实验：一束光照在开有两个很小的孔或两条窄缝的屏上，远处的屏上出现一排明暗条纹。他没有给出这里用到的数字。光的波长：镉的三条线，第二届国际计量大会报告（1895）第 27 页（一米里的波长数取倒数，15 °C、760 毫米汞柱的空气中）。黄光 550 纳米，迈克尔逊和莫雷 1887 年论文第 341 页。计算：两束等强的光，屏上亮度 ∝ cos²(π × 缝距 × 位置 ÷ (波长 × 到缝的距离))。屏中间亮纹间距 = 波长 × 屏距 ÷ 缝距。没有计入缝本身的宽度。画出来的：地面上的水波一样的波纹，缝距、波长和屏距都放大了，条纹之间的角度画得比真实大约 110 倍。颜色只是示意。",
    en: "Source: in lectures published in 1807 Young described such an experiment: a beam of light falls on a screen with two very small holes, or two narrow slits, and a row of bright and dark bands appears on a far screen. He gives none of the numbers used here. Wavelengths: the three cadmium lines, report of the 2nd General Conference on Weights and Measures (1895) p. 27 (the reciprocals of the counts of waves in a metre, in air at 15 °C and 760 mm of mercury); yellow 550 nm, Michelson and Morley 1887, p. 341. Computed: two equal beams, brightness on the screen ∝ cos²(π × gap × position ÷ (wavelength × distance)); band spacing in the middle = wavelength × distance ÷ gap. The width of each slit is left out. Drawn: the ripples on the floor; gap, wavelength and distance are scaled up, and the angle between bands is drawn about 110 times larger than real; the colours only suggest the lines.",
  },

  create(ctx) {
    const { scene } = ctx;
    const dark = darkMat();
    const U = { k: { value: 1 }, t: { value: 0 }, s1: { value: new THREE.Vector2() }, s2: { value: new THREE.Vector2() }, hole: { value: new THREE.Vector2(XH, 0) },
      xb: { value: XB }, xs: { value: 2 }, one: { value: 0 }, col: { value: new THREE.Color(1, 0.3, 0.25) }, ph1: { value: 0 }, ph2: { value: 0 } };
    const vs = "varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }";
    const fs = `uniform float k,t,xb,xs,one,ph1,ph2; uniform vec2 s1,s2,hole; uniform vec3 col; varying vec2 vP;
      void main(){
        if (vP.x > xs) discard;
        float f; float rh = distance(vP, hole);
        if (vP.x < xb) { f = cos(k*rh - t) / sqrt(0.3 + rh); }
        else { float r1 = distance(vP, s1), r2 = distance(vP, s2);
          float a1 = cos(k*r1 + ph1 - t) / sqrt(0.3 + r1), a2 = one > 0.5 ? 0.0 : cos(k*r2 + ph2 - t) / sqrt(0.3 + r2); f = 0.8*(a1 + a2); }
        float edge = smoothstep(2.3, 1.8, abs(vP.y)) * smoothstep(-3.75, -3.4, vP.x);
        vec3 c = col * (0.10 + 0.55 * max(f, 0.0)) + vec3(0.05,0.055,0.07) * (1.0 + f);
        gl_FragColor = vec4(c * edge, 1.0); }`;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.8, 1, 1), new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0.2, 0, 0); scene.add(floor);
    // the hole plate and the lamp
    scene.add(mesh(new THREE.BoxGeometry(0.08, 0.9, 1.9), dark, XH, 0.45, 1.05)); scene.add(mesh(new THREE.BoxGeometry(0.08, 0.9, 1.9), dark, XH, 0.45, -1.05));
    const lamp = glow(0xffffff, 0.8, 0.9); lamp.position.set(XH - 0.35, 0.3, 0); scene.add(lamp);
    // the barrier with two slits: three blocks, rebuilt in position as the gap changes
    const bar = [0, 1, 2].map(() => { const m = mesh(new THREE.BoxGeometry(0.08, 0.9, 1), dark); scene.add(m); return m; });
    const cover = mesh(new THREE.BoxGeometry(0.1, 0.92, 0.2), std({ color: COL.BRASS, metalness: 0.6, roughness: 0.4 })); scene.add(cover);
    // the screen: a shader showing the bands from the drawn geometry
    const SU = { lam: { value: 1 }, dd: { value: 1 }, LL: { value: 2 }, one: { value: 0 }, col: { value: new THREE.Color() } };
    const sfs = `uniform float lam,dd,LL,one; uniform vec3 col; varying vec2 vU;
      void main(){ float z = (vU.x - 0.5) * 4.4; float I = one > 0.5 ? 0.35 : pow(cos(3.14159265 * dd * z / (lam * sqrt(LL*LL + z*z))), 2.0);
        float e = smoothstep(0.0, 0.06, vU.y) * smoothstep(1.0, 0.94, vU.y); gl_FragColor = vec4(col * (0.05 + 0.95 * I) * e + vec3(0.04) * (1.0 - e), 1.0); }`;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.ShaderMaterial({ uniforms: SU, vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }", fragmentShader: sfs, side: THREE.DoubleSide }));
    screen.rotation.y = -Math.PI / 2; scene.add(screen);
    const frame = mesh(new THREE.BoxGeometry(0.06, 1.2, 4.55), dark); scene.add(frame);
    let ph = 0;
    return {
      update(dt, t, s) {
        const g = geo(s), c = nmRGB(g.l.nm), xs = XB + g.LD;
        U.k.value = 2 * Math.PI / g.lamD; ph += dt * 4.0; U.t.value = ph;
        U.s1.value.set(XB, g.dD / 2); U.s2.value.set(XB, -g.dD / 2); U.xb.value = XB; U.xs.value = xs; U.one.value = s.one ? 1 : 0;
        const r0 = Math.hypot(XB - XH, g.dD / 2); U.ph1.value = U.k.value * r0; U.ph2.value = U.k.value * r0;   // both slits fed in phase by the hole
        U.col.value.setRGB(c[0], c[1], c[2]); lamp.material.color.setRGB(c[0], c[1], c[2]);
        // barrier blocks around the two slits (each slit 0.07 wide)
        const h = g.dD / 2, w = 0.035;
        bar[0].scale.set(1, 1, 2.3 - (h + w)); bar[0].position.set(XB, 0.45, (h + w + 2.3) / 2);
        bar[1].scale.set(1, 1, 2.3 - (h + w)); bar[1].position.set(XB, 0.45, -(h + w + 2.3) / 2);
        bar[2].scale.set(1, 1, Math.max(0.01, 2 * (h - w))); bar[2].position.set(XB, 0.45, 0);
        cover.visible = !!s.one; cover.position.set(XB - 0.05, 0.45, -h);
        screen.position.set(xs, 0.6, 0); frame.position.set(xs + 0.05, 0.6, 0);
        SU.lam.value = g.lamD; SU.dd.value = g.dD; SU.LL.value = g.LD; SU.one.value = s.one ? 1 : 0; SU.col.value.setRGB(c[0], c[1], c[2]);
      },
    };
  },
};
