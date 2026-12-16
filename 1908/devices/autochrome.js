// 1908 lab, device "autochrome": the Lumières' plate of 1904, the film's C28 (the other road to colour: dyed starch grains as tiny filters,
// the emulsion behind them, the image reversed).  The reader looks at one small square of a picture on the plate, picks how many grains
// and how big, and steps back: past the eye's limit the grains add up to one colour.
// Numbers: ../physics.js (autochrome_1904; eye_limit_arcmin is UNVERIFIED there), checked by ../verify_lab.py.
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, darkMat, glassMat, glow, panel, clamp, fmt, css, FONT } from "./kit.js";

const A = P.autochrome_1904, EL = P.eye_limit_arcmin.value / 60 * Math.PI / 180;
const DYE = [[1.0, 0.38, 0.12], [0.22, 0.85, 0.28], [0.5, 0.25, 1.0]];        // orange-red, green, violet (drawn primaries)
const REGIONS = [
  { v: "sky", label: { zh: "天空", en: "Sky" }, c: [0.25, 0.55, 0.95] },
  { v: "leaf", label: { zh: "树叶", en: "Leaves" }, c: [0.25, 0.8, 0.2] },
  { v: "apple", label: { zh: "苹果", en: "Apple" }, c: [0.95, 0.2, 0.12] },
  { v: "cloth", label: { zh: "白布", en: "White cloth" }, c: [0.95, 0.95, 0.95] },
];
const FIELD = 0.25, GAIN = 2.2;                                      // GAIN: drawn brighter, as a plate lit from behind                                                   // mm: side of the square looked at
function physics(s) {
  const D = clamp(s.D, 2, 40), n = clamp(s.n, A.per_mm2[0], A.per_mm2[1]), d = clamp(s.d, A.grain_um[0], A.grain_um[1]);
  const cover = n * Math.PI * (d * 1e-3) ** 2 / 4;                     // BY AREA
  const spot = D * 10 * Math.tan(EL);                                  // mm: the finest spot the eye separates at D
  return { D, n, d, cover, ang: d * 1e-3 / (D * 10) / EL, merge: d * 1e-3 / Math.tan(EL) / 10, spot, inSpot: n * Math.PI * spot * spot / 4 };
}
function rng(seed) { let x = seed >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }

export default {
  id: "1908-autochrome",
  title: { zh: "卢米埃尔的天然彩色片：染色的淀粉粒，远看才合成一种颜色", en: "The Lumières' autochrome: dyed starch grains that merge into one colour only from afar" },
  view: { pos: [1.2, 1.4, 9.0], target: [0.1, 0.35, 0], fov: 34, min: 4, max: 20, half: [3.9, 2.3] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="30" y="40" width="150" height="150" fill="#1a1a1e" stroke="#cfa64e" stroke-width="4"/><rect x="34" y="44" width="142" height="60" fill="#5a8ad0" stroke="none"/><rect x="34" y="104" width="142" height="82" fill="#4a9a40" stroke="none"/><circle cx="110" cy="140" r="22" fill="#d84030" stroke="none"/>
    <circle cx="290" cy="115" r="80" fill="#141418" stroke="#ede6d6"/><g stroke="none"><circle cx="260" cy="90" r="12" fill="#ff6020"/><circle cx="290" cy="80" r="12" fill="#38d848"/><circle cx="320" cy="100" r="12" fill="#8040ff"/><circle cx="270" cy="125" r="12" fill="#38d848"/><circle cx="305" cy="135" r="12" fill="#ff6020"/><circle cx="280" cy="160" r="12" fill="#8040ff"/><circle cx="330" cy="140" r="12" fill="#38d848"/></g></svg>`,
  controls: [
    { type: "slider", id: "D", label: { zh: "看的距离（10 厘米以内要用放大镜）", en: "Viewing distance (closer than 10 cm needs a magnifier)" }, min: 2, max: 40, step: 0.5, value: 4, fmt: (v) => v.toFixed(1) + zh(" 厘米", " cm") },
    { type: "slider", id: "n", label: { zh: "每平方毫米的淀粉粒数", en: "Starch grains per mm²" }, min: A.per_mm2[0], max: A.per_mm2[1], step: 50, value: 2500, fmt: (v) => String(v) },
    { type: "slider", id: "d", label: { zh: "淀粉粒直径", en: "Grain diameter" }, min: A.grain_um[0], max: A.grain_um[1], step: 0.5, value: 17.5, fmt: (v) => v.toFixed(1) + zh(" 微米", " µm") },
    { type: "seg", id: "reg", label: { zh: "放大看画面的哪一块", en: "Which part of the picture to look at" }, value: "sky", options: REGIONS },
    { type: "toggle", id: "neg", value: false, label: { zh: "看反转之前的样子", en: "Show it before the reversal" },
      labelOn: { zh: "反转之前：颜色都反了（再点一下反转）", en: "Before the reversal: the colours are wrong (tap: reverse)" } },
  ],
  readouts: [
    { id: "cover", label: { zh: "淀粉粒面积之和 ÷ 底板面积", en: "Grains\u2019 total area ÷ plate area" }, cls: "gold" },
    { id: "ang", label: { zh: "一粒在眼里的大小（眼睛极限 1′）", en: "One grain as the eye sees it (eye's limit 1′)" } },
    { id: "merge", label: { zh: "这么大的粒，多远就看不出来", en: "Grains this size vanish beyond" } },
    { id: "spot", label: { zh: "眼睛分得清的最小一点里有几粒", en: "Grains inside the finest spot the eye separates" } },
  ],
  read(s) {
    const p = physics(s);
    return {
      cover: fmt(100 * p.cover, 0) + " %",
      ang: fmt(p.ang, 2) + "′ " + (p.ang >= 1 ? zh("（看得见单粒）", "(single grains visible)") : zh("（看不出单粒）", "(too small to see)")),
      merge: fmt(p.merge, 1) + zh(" 厘米", " cm"),
      spot: fmt(p.inSpot, 1),
    };
  },
  foot: {
    zh: "出处：A. 和 L. 卢米埃尔，Comptes rendus 138（1904 年 5 月 30 日），第 1337–1338 页：马铃薯淀粉粒，直径千分之十五到二十毫米，分三批染色，一批橙红，一批绿，一批紫，撒在玻璃板上，上面盖感光层。每平方毫米有两三千个小滤色片。从背面曝光，让光先穿过淀粉粒，冲洗后把影像反转。计算：淀粉粒面积之和占底板的比例 = 每平方毫米粒数 × π d²/4（按面积算）。一粒在眼里的角度 = d/D，眼睛的极限取 1 角分（常用的数，未核实）。画出来的：三种染料画成三种原色，真正的透射曲线没有用。粒子按每粒一小格撒放，稍有错位，真片子上粒子会挤成团，粒间的黑色填料也没画。看的距离用模糊表示，画面按背后打光调亮了 2.2 倍。左边的小画是示意。",
    en: "Sources: A. and L. Lumière, Comptes rendus 138 (30 May 1904), pp. 1337–1338: potato-starch grains fifteen to twenty thousandths of a millimetre across, three lots dyed orange-red, green and violet, spread on a glass plate and covered with the sensitive layer; two to three thousand tiny filters to the square millimetre; exposed through the back so the light crosses the grains first, developed, and the image reversed. Computed: the grains\u2019 total area as a share of the plate = grains per mm² × π d²/4 (by area); a grain's angle at the eye = d/D, the eye's limit taken as 1 minute of arc (the usual figure, UNVERIFIED). Drawn: the three dyes as three primaries, their real transmission curves not used; grains placed one to a small cell with a little jitter, while on real plates they clump, and the black filler between them is left out; the viewing distance is shown by blurring, and the view is brightened 2.2 times as for a plate lit from behind; the little picture on the left is a sketch.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), dark = darkMat();
    // the plate on a light box, a small picture on it
    scene.add(mesh(new THREE.BoxGeometry(3.0, 0.25, 2.2), dark, -2.0, -1.35, 0));
    const box = mesh(new THREE.BoxGeometry(2.6, 2.6, 0.12), brass, -2.0, 0.2, -0.08); scene.add(box);
    scene.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 10), dark, -2.0, -1.05, 0));
    const pic = panel(2.4, 2.4, 384); pic.position.set(-2.0, 0.2, 0.0); scene.add(pic);
    scene.add(mesh(new THREE.BoxGeometry(2.4, 2.4, 0.03), glassMat(0.12), -2.0, 0.2, 0.03));
    const marker = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.3, 0.3)), new THREE.LineBasicMaterial({ color: COL.GOLD })); scene.add(marker);
    const POS = { sky: [-2.5, 1.0], leaf: [-2.7, -0.35], apple: [-1.62, -0.33], cloth: [-1.25, 0.85] };
    // the magnified square
    const mag = panel(3.0, 3.25, 520); mag.position.set(1.9, 0.35, 0.0); scene.add(mag);
    const ring = mesh(new THREE.TorusGeometry(1.5, 0.06, 10, 64), brass, 1.9, 0.474, 0.01); scene.add(ring);
    const lineM = new THREE.LineBasicMaterial({ color: COL.GOLD, transparent: true, opacity: 0.5 });
    const link = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), lineM); link.frustumCulled = false; scene.add(link);
    const grains = document.createElement("canvas"); grains.width = grains.height = 520;
    const regionOf = (v) => REGIONS.find((r) => r.v === v) || REGIONS[0];
    // the picture: sky, a cloth hanging, leaves, an apple; each place gets the colour the grains average to
    function avgColour(c, neg, cover) {
      const out = [0, 0, 0];
      for (let i = 0; i < 3; i++) { const t = neg ? 1 - c[i] : c[i]; for (let j = 0; j < 3; j++) out[j] += DYE[i][j] * t * cover / 3 * GAIN; }
      return out;
    }
    function drawPic(p, neg) {
      pic.draw((g, w, h) => {
        const col = (v) => css(avgColour(regionOf(v).c, neg, p.cover));
        g.fillStyle = col("sky"); g.fillRect(0, 0, w, h * 0.45);
        g.fillStyle = col("leaf"); g.fillRect(0, h * 0.45, w, h * 0.55);
        g.fillStyle = col("cloth"); g.fillRect(w * 0.68, h * 0.08, w * 0.26, h * 0.3);
        g.fillStyle = col("apple"); g.beginPath(); g.arc(w * 0.66, h * 0.72, w * 0.12, 0, 2 * Math.PI); g.fill();
      });
    }
    function drawGrains(p, reg, neg) {
      const g = grains.getContext("2d"), w = grains.width, sc = w / FIELD, r = rng(1908), c = regionOf(reg).c;
      g.fillStyle = "#0d0d0f"; g.fillRect(0, 0, w, w);
      const a = 1 / Math.sqrt(p.n) * sc, rad = p.d * 1e-3 / 2 * sc;        // one grain per a x a cell, jittered
      for (let y = -a; y < w + a; y += a) for (let x = -a; x < w + a; x += a) {
        const k = Math.floor(r() * 3), t = neg ? 1 - c[k] : c[k], jx = (r() - 0.5) * 0.35 * a, jy = (r() - 0.5) * 0.35 * a;
        g.fillStyle = css(DYE[k], 0.1 + 0.9 * t); g.beginPath(); g.arc(x + jx, y + jy, rad, 0, 2 * Math.PI); g.fill();
      }
      const blurPx = p.spot / FIELD * w * 0.5;
      mag.draw((m, W, H) => {
        m.clearRect(0, 0, W, H);
        const cx = W / 2, cy = W / 2, R = W / 2 - 4;
        m.save(); m.beginPath(); m.arc(cx, cy, R, 0, 2 * Math.PI); m.clip();
        m.filter = `blur(${Math.min(200, blurPx).toFixed(1)}px) brightness(${GAIN})`; m.drawImage(grains, -40, -40, W + 80, W + 80); m.filter = "none"; m.restore();
        m.fillStyle = "#ede6d6"; m.font = FONT(26); m.textAlign = "center";
        m.fillText(zh(`${FIELD} 毫米见方，在 ${fmt(p.D, 1)} 厘米处看`, `a ${FIELD} mm square, seen from ${fmt(p.D, 1)} cm`), W / 2, H - 14);
      });
    }
    let key = "";
    return {
      update(dt, t, s) {
        const p = physics(s), reg = regionOf(s.reg).v;
        const kk = JSON.stringify([p.D, p.n, p.d, reg, !!s.neg]);
        if (kk !== key) { key = kk; drawPic(p, !!s.neg); drawGrains(p, reg, !!s.neg); }
        const q = POS[reg]; marker.position.set(q[0], q[1], 0.06);
        const a = link.geometry.attributes.position; a.setXYZ(0, q[0] + 0.15, q[1], 0.06); a.setXYZ(1, 1.9 - 1.5, 0.474, 0.02); a.needsUpdate = true;
      },
      dispose() { pic.disposeTex(); mag.disposeTex(); },
    };
  },
};
