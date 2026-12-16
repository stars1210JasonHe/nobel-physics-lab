// 1907 lab, device "star": the stellar interferometer on the 100-inch telescope, Mount Wilson, 13 December 1920 (the film's B23).  Two
// mirrors on a 20-foot beam take light from the star at two places; inner mirrors send both into the telescope, where they make bands.
// The wider the star looks, the sooner the bands fade as the outer mirrors are drawn apart.  The reader sets the separation and the star's
// angular size (or aims at a small test star).  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, darkMat, silverMat, beamMat, glow, rod, panel, fmt, clamp } from "./kit.js";

const B = P.betelgeuse_1921, K = P.constants;
const LAM = B.lambda_eff_nm * 1e-9, X0 = B.uniform_disc_first_zero_x, IN = K.inch_m, ASR = K.arcsec_per_rad;
const DIST = K.au_m / Math.tan(B.parallax_arcsec / ASR);   // the paper's parallax 0.018'' = 55.6 pc
const MARS = 2 * B.mars_orbit_semimajor_au * K.au_m;
const TEST = 0.005;                                                   // a small test star, arc seconds (chosen)
function J1(x) { let s = 0, term = x / 2; for (let k = 0; Math.abs(term) > 1e-17 && k < 200;) { s += term; k++; term *= -((x / 2) ** 2) / (k * (k + 1)); } return s; }
const visOf = (Bin, asec) => { const x = Math.PI * Bin * IN * (asec / ASR) / LAM; return x < 1e-9 ? 1 : Math.abs(2 * J1(x) / x); };
const angle = (s) => (s.test ? TEST : s.ang);

export default {
  id: "1907-star",
  title: { zh: "量一颗星有多宽：1920 年的参宿四", en: "How wide a star looks: Betelgeuse, 1920" },
  view: { pos: [0.8, 4.2, 9.6], target: [0.2, 3.0, 0], fov: 32, min: 5, max: 24, half: [3.7, 3.5] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <circle cx="200" cy="26" r="12" fill="#ffb070" stroke="none"/>
    <rect x="160" y="110" width="80" height="120" fill="#2c2d33" stroke="#cfa64e"/><rect x="60" y="96" width="280" height="12" fill="#cfa64e" stroke="none"/>
    <g stroke="#ffd27a" stroke-width="2"><line x1="90" y1="40" x2="90" y2="94"/><line x1="310" y1="40" x2="310" y2="94"/><line x1="90" y1="94" x2="186" y2="94"/><line x1="310" y1="94" x2="214" y2="94"/><line x1="186" y1="94" x2="186" y2="150"/><line x1="214" y1="94" x2="214" y2="150"/></g>
    <rect x="84" y="86" width="12" height="12" fill="#dfe6ec" stroke="none"/><rect x="304" y="86" width="12" height="12" fill="#dfe6ec" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "sep", label: { zh: "两面外侧镜子的间距（英寸）", en: "Separation of the two outer mirrors (inches)" }, min: B.min_separation_in, max: 12 * B.beam_ft, step: 1, value: 80,
      fmt: (v) => v + zh(" 英寸（", " in (") + (v * IN).toFixed(2) + zh(" 米）", " m)") },
    { type: "slider", id: "ang", label: { zh: "星在天上看起来的宽度（角秒）", en: "How wide the star looks (arc seconds)" }, min: 0.01, max: 0.1, step: 0.001, value: B.theta_arcsec,
      fmt: (v) => v.toFixed(3) + "″" },
    { type: "toggle", id: "test", value: false, label: { zh: "换一颗看起来很小的星（检查装置）", en: "Aim at a star that looks very small (a test)" },
      labelOn: { zh: "对准小星（再点一下回到上面的星）", en: "Small test star (tap to go back)" } },
  ],
  readouts: [
    { id: "vis", label: { zh: "条纹的明暗对比", en: "Contrast of the bands" }, cls: "gold" },
    { id: "zero", label: { zh: "这颗星的条纹在这个间距消失", en: "This star's bands vanish at a separation of" } },
    { id: "meas", label: { zh: "1920 年 12 月 13 日，参宿四", en: "13 December 1920, Betelgeuse" } },
    { id: "coin", label: { zh: "一枚 2.5 厘米的硬币要放多远才这么宽", en: "A 2.5 cm coin looks this wide from" } },
    { id: "size", label: { zh: "按论文的视差 0.018″（55.6 秒差距），它的直径", en: "Its diameter at the paper's parallax 0.018″ (55.6 parsecs)" } },
  ],
  read(s) {
    const a = angle(s), th = a / ASR, Bz = X0 / Math.PI * LAM / th / IN;
    return {
      vis: fmt(100 * visOf(s.sep, a), 0) + " %",
      zero: Bz > 12 * B.beam_ft ? zh(`${fmt(Bz, 0)} 英寸，比 20 英尺的梁还长`, `${fmt(Bz, 0)} in, longer than the 20-ft beam`) : zh(`${fmt(Bz, 0)} 英寸（${fmt(Bz * IN, 2)} 米）`, `${fmt(Bz, 0)} in (${fmt(Bz * IN, 2)} m)`),
      meas: zh(`${B.vanish_in} 英寸处找不到条纹，得出 ${B.theta_arcsec}″`, `no bands at ${B.vanish_in} in, giving ${B.theta_arcsec}″`),
      coin: fmt(P.betelgeuse_1921.coin_m / th / 1000, 0) + zh(" 千米", " km"),
      size: zh(`${fmt(th * DIST / K.mile_m / 1e6, 0)} 百万英里（火星轨道 ${fmt(MARS / K.mile_m / 1e6, 0)} 百万英里）`, `${fmt(th * DIST / K.mile_m / 1e6, 0)} million miles (Mars' orbit: ${fmt(MARS / K.mile_m / 1e6, 0)} million)`),
    };
  },
  foot: {
    zh: "实测：迈克尔逊和皮斯，《天体物理杂志》第 53 卷（1921）第 249–259 页：1920 年 12 月 13 日，视宁度很好，两束光相距 121 英寸时找不到条纹，在别的星上检查过，装置没有问题。由此角直径 0.047″，误差 10 % 以内。直径约 2.4 亿英里，比火星轨道略小。计算：均匀亮的圆盘，条纹对比 = |2J₁(x)/x|，x = π × 间距 × 角宽 ÷ 波长，第一次为零在 x = 3.8317。波长 575 纳米和系数 1.22（α = 1.22 λ/b）都是论文第 259 页的原文。距离用论文给的视差 0.018″，即 55.6 秒差距。外侧镜子最近只能相距 45 英寸（第 259 页）。火星轨道直径 2 × 1.5237 天文单位（今天的值）。没有计入星面边缘较暗，论文第 259 页说，算上它直径还要大约 17 %。画出来的：梁和镜子，望远镜和星。目镜里条纹的间距由内侧镜子决定，是示意，条纹的轻微抖动表示大气。",
    en: "Measured: Michelson and Pease, Astrophysical Journal 53 (1921) pp. 249–259: on 13 December 1920, with very good seeing, no fringes could be found with the beams 121 inches apart, although tests on other stars showed the instrument in perfect adjustment; hence an angular diameter of 0.047″ within 10 %; a diameter of about 240 million miles, slightly less than the orbit of Mars. Computed: a uniformly bright disc gives band contrast |2J₁(x)/x|, x = π × separation × angular width ÷ wavelength, first zero at x = 3.8317; the wavelength 575 nm and the factor 1.22 (α = 1.22 λ/b) are the paper's own, p. 259; the distance is the paper's parallax 0.018″, 55.6 parsecs; the outer mirrors could come no closer than 45 inches (p. 259); Mars' orbit 2 × 1.5237 AU across (today's value). A star's darker edge is left out; p. 259 says allowing for it makes the diameter about 17 % larger. Drawn: the beam, mirrors, telescope and star; the band spacing in the eyepiece is set by the inner mirrors and is a sketch; the slight shimmer of the bands stands for the air.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), dark = darkMat(), silver = silverMat();
    const U = 40;                                                      // DRAWN: 40 inches to a unit
    const TOP = 3.35, HALF = 12 * B.beam_ft / 2 / U;
    // telescope: an open tube of rings and rods, on a dark pier
    const tube = new THREE.Group(); scene.add(tube);
    for (const y of [0.5, 1.6, 2.7, 3.1]) { const r = mesh(new THREE.TorusGeometry(0.85, 0.05, 8, 40), brass, 0, y, 0); r.rotation.x = Math.PI / 2; tube.add(r); }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; tube.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6), brass, 0.85 * Math.cos(a), 1.8, 0.85 * Math.sin(a))); }
    tube.add(mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 40), std({ color: COL.SILVER, metalness: 0.9, roughness: 0.2 }), 0, 0.5, 0));
    scene.add(mesh(new THREE.BoxGeometry(1.6, 0.5, 1.6), dark, 0, 0.1, 0));
    const ep = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 12), brass, 1.05, 0.95, 0); ep.rotation.z = Math.PI / 2; scene.add(ep);
    // the 20-foot beam across the top, with two fixed inner mirrors and two outer mirrors on carriages
    scene.add(mesh(new THREE.BoxGeometry(2 * HALF + 0.3, 0.14, 0.3), std({ color: 0x4a4b52, metalness: 0.5, roughness: 0.5 }), 0, TOP, 0));
    const mirror = () => { const g = new THREE.Group(); const m = mesh(new THREE.BoxGeometry(0.26, 0.03, 0.26), silver); m.rotation.z = Math.PI / 4; g.add(m); g.add(mesh(new THREE.BoxGeometry(0.18, 0.14, 0.32), brass, 0, -0.1, 0)); return g; };
    const inner = [-0.42, 0.42].map((x) => { const m = mirror(); m.position.set(x, TOP + 0.2, 0); m.children[0].rotation.z = x < 0 ? -Math.PI / 4 : Math.PI / 4; scene.add(m); return m; });
    const outer = [-1, 1].map((sg) => { const m = mirror(); m.children[0].rotation.z = sg < 0 ? -Math.PI / 4 : Math.PI / 4; scene.add(m); return m; });
    // the star (a glow; drawn far nearer than it is)
    const star = glow(COL.STAR, 0.9, 1); star.position.set(0, 6.2, -1.2); scene.add(star);
    const halo = glow(COL.STAR, 2.2, 0.25); halo.position.copy(star.position); scene.add(halo);
    const bm = beamMat(0xffd0a0, 0xffb070, 0.8), R = []; for (let i = 0; i < 6; i++) { const r = rod(bm, 0.016); scene.add(r); R.push(r); }
    // eyepiece view
    const eye = panel(1.9, 1.15, 384); eye.position.set(2.45, 1.25, 0.6); scene.add(eye);
    let shownSep = ctx.state.sep, last = -1, lastA = -1, wob = 0;
    const rowC = document.createElement("canvas"); rowC.width = 384; rowC.height = 1;
    const rowG = rowC.getContext("2d"), img = rowG.createImageData(384, 1);
    const paint = (V, a, w0) => {
      eye.draw((g, w, h) => {
        g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h);
        const cx = w / 2, P0 = w / 7;
        for (let x = 0; x < 384; x++) {                                  // one row of the pattern, then stretched and faded top and bottom
          const xx = x * w / 384, env = Math.exp(-(((xx - cx) / (w * 0.32)) ** 2));
          const k = env * (1 + V * Math.cos(2 * Math.PI * (xx - cx) / P0 + w0)) / 2, o = 4 * x;
          img.data[o] = 255; img.data[o + 1] = 170 + 60 * k; img.data[o + 2] = 110 + 40 * k; img.data[o + 3] = 255 * k;
        }
        rowG.putImageData(img, 0, 0); g.drawImage(rowC, 0, 10, w, h - 20);
        g.globalCompositeOperation = "destination-in";
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0.05, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(0,0,0,1)"); gr.addColorStop(0.95, "rgba(0,0,0,0)");
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = "destination-over"; g.fillStyle = "#0c0d10"; g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = "source-over"; g.strokeStyle = "rgba(201,164,76,0.7)"; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
      });
    };
    return {
      update(dt, t, s) {
        shownSep += (s.sep - shownSep) * Math.min(1, dt * 4);
        const xo = Math.max(0.6, shownSep / 2 / U);
        outer[0].position.set(-xo, TOP + 0.2, 0); outer[1].position.set(xo, TOP + 0.2, 0);
        // two parallel rays from the star onto the outer mirrors, inward to the inner ones, down the tube
        const yS = 5.6, yM = TOP + 0.2;
        R[0].set([-xo, yS, 0], [-xo, yM, 0]); R[1].set([xo, yS, 0], [xo, yM, 0]);
        R[2].set([-xo, yM, 0], [-0.42, yM, 0]); R[3].set([xo, yM, 0], [0.42, yM, 0]);
        R[4].set([-0.42, yM, 0], [-0.42, 0.62, 0]); R[5].set([0.42, yM, 0], [0.42, 0.62, 0]);
        const a = angle(s), V = visOf(shownSep, a);
        star.scale.setScalar(0.5 + 8 * a); halo.material.opacity = 0.18 + 0.1 * Math.sin(t * 1.3);
        wob = 0.35 * Math.sin(t * 2.1) + 0.2 * Math.sin(t * 5.3);   // the air: the bands shimmer a little (drawn)
        if (Math.abs(V - last) > 0.003 || a !== lastA || Math.floor(t * 12) !== Math.floor((t - dt) * 12)) { paint(V, a, wob); last = V; lastA = a; }
      },
      dispose() { eye.dispose(); },
    };
  },
};
