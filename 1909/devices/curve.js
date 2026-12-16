// 1909 lab, device "curve": two stations on the curved sea (the film's C02, C09, C17; the derivation 5b).  Isle of Wight to the Lizard,
// 186 miles, January 1901: how high must each mast be to see the other in a straight line, and how much does a wave lose bending round
// the bulge?  The reader sets the distance, the mast height, the wave (or light) and whether air bends the line.  Numbers: ../physics.js
// (built from ../physics.json, checked by ../verify_lab.py).  Look: the film's C09 (sea blue curve, wave-blue fronts on the surface).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, woodMat, darkMat, glow, rod, front } from "./kit.js";

const CU = P.curve_1901, K = P.constants, FK = CU.fock, R = K.earth_radius_km, RF = CU.refraction_factor;
const D0 = CU.distance_miles * K.mile_km;                       // 299.34 km
const WAVES = {
  light: { lam: CU.light_m, label: { zh: "光（约 0.5 微米）", en: "light (about 0.5 µm)" } },
  w300: { lam: 300, label: { zh: "300 米", en: "300 m" } },
  w1000: { lam: 1000, label: { zh: "1,000 米", en: "1,000 m" } },
  w3658: { lam: CU.wavelength_1905_ft * K.foot_m, label: { zh: "3,658 米（12,000 英尺）", en: "3,658 m (12,000 ft)" } },
};
function fock(lam, dkm) {                                        // first-mode diffraction round a conducting sphere, vs a flat earth (field)
  const k = 2 * Math.PI / lam, a = R * 1000, x = (k * a / 2) ** (1 / 3) * dkm * 1000 / a;
  const f = (u) => 20 * Math.log10(Math.sqrt(Math.PI * u) / FK.t1) - u * FK.t1 * Math.sin(Math.PI / 3) * 20 / Math.LN10;
  return { x, dB: x >= 1 ? f(x) : f(1) * x };                    // x < 1: a straight bridge to 0 dB at x = 0 (rough; the formula needs x >= 1)
}
function physics(s) {
  const D = clamp(+s.D || 0, 1, 20000), h = clamp(+s.h || 0, 0, 20000), Re = s.refr ? R * RF : R;
  const need = Re * (1 / Math.cos(D / (2 * Re)) - 1) * 1000;   // D along the sea (an arc)
  const sees = 2 * Math.sqrt(2 * Re * h / 1000);
  const clear = ((Re + h / 1000) * Math.cos(D / (2 * Re)) - Re) * 1000;
  const w = WAVES[s.wave] || WAVES.w1000, g = fock(w.lam, D), g3 = fock(w.lam, 300);
  return { D, h, Re, need, sees, clear, w, g, g3, vs300: 20 * Math.log10(300 / D) + g.dB - g3.dB, light: w === WAVES.light };
}
const fmtM = (m) => (Math.abs(m) >= 10000 ? num(m / 1000, 1) + " km" : num(m, 0) + " m");
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const big = (n) => { const e = Math.floor(Math.log10(n)), m = n / 10 ** e; return num(m, 1) + " × 10" + String(e).split("").map((d) => SUP[+d]).join(""); };
const ratio = (dB) => { const n = 10 ** (Math.abs(dB) / 20), t = n >= 1e4 ? "(" + big(n) + ")" : num(n, n < 10 ? (dB >= 0 ? 2 : 1) : 0); return dB >= 0 ? "× " + t : "× 1/" + t; };

// drawing (DRAWN): the stations sit at x = -W and +W; the bulge and the masts share one vertical scale (their ratio is true), which is far
// larger than the horizontal one
const W = 3.3, NS = 72;

export default {
  id: "1909-curve",
  title: { zh: "地球的弯：怀特岛到利泽德的 299 公里", en: "The Earth's curve: 299 km from the Isle of Wight to the Lizard" },
  view: { pos: [0, 2.2, 12], target: [0, -0.55, 0], fov: 32, min: 5, max: 24, half: [4.3, 2.75] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <path d="M20 190 Q200 90 380 190 L380 240 L20 240 Z" fill="#2f6f8f" stroke="none" opacity="0.8"/>
    <line x1="60" y1="170" x2="60" y2="150" stroke="#8a7a5a" stroke-width="5"/><line x1="340" y1="170" x2="340" y2="150" stroke="#8a7a5a" stroke-width="5"/>
    <line x1="60" y1="150" x2="340" y2="150" stroke="#ee5a4a" stroke-dasharray="8 6"/>
    <g stroke="#9fd8ff" stroke-width="2"><path d="M120 140 q8 -25 0 -50"/><path d="M180 122 q8 -25 0 -50"/><path d="M240 122 q8 -25 0 -50"/><path d="M290 136 q8 -25 0 -50"/></g></svg>`,
  controls: [
    { type: "slider", id: "D", label: { zh: "两站相距（沿海面）", en: "Distance between the stations (along the sea)" }, min: 20, max: 3500, step: 0.01, value: D0,
      fmt: (v) => num(v, 0) + zh(" 公里", " km") },
    { type: "slider", id: "h", label: { zh: "每一头的杆高（海面以上）", en: "Mast height at each end (above the sea)" }, min: 10, max: 2000, step: 10, value: 100, fmt: (v) => num(v, 0) + " m" },
    { type: "seg", id: "wave", label: { zh: "发出去的是", en: "What is sent" }, value: "w1000",
      options: Object.entries(WAVES).map(([v, w]) => ({ v, label: w.label })) },
    { type: "toggle", id: "refr", value: false, label: { zh: "算上空气让直线往下弯（地球半径乘 4/3）", en: "Let the air bend the line down (Earth's radius × 4/3)" },
      labelOn: { zh: "已算上空气的弯（再点一下去掉）", en: "Air's bending counted (tap to leave it out)" } },
  ],
  readouts: [
    { id: "need", label: { zh: "两头各要多高，直线才能互相看见", en: "Height each end needs to see the other in a straight line" }, cls: "gold" },
    { id: "sees", label: { zh: "两根这么高的杆，直线最远看到", en: "Two masts this high see each other up to" } },
    { id: "line", label: { zh: "两个杆顶之间的直线", en: "The straight line between the two tops" } },
    { id: "ground", label: { zh: "贴着海面过来的波，比平的海面弱", en: "The wave along the sea, against a flat sea" } },
    { id: "far", label: { zh: "这里的电场，比 300 公里处", en: "The field here, against 300 km away" } },
    { id: "marc", label: { zh: "马可尼（演讲第 207 页）", en: "Marconi (lecture p.207)" } },
  ],
  read(s) {
    const ph = physics(s);
    const g = ph.g, rough = g.x < 1;
    return {
      need: fmtM(ph.need),
      sees: num(ph.sees, ph.sees < 100 ? 1 : 0) + zh(" 公里", " km"),
      line: ph.clear >= 0 ? zh(`高出海面 ${fmtM(ph.clear)}，看得见`, `clears the sea by ${fmtM(ph.clear)}: in sight`) : zh(`从海面下 ${fmtM(-ph.clear)} 穿过，被挡住`, `runs ${fmtM(-ph.clear)} under the sea: blocked`),
      ground: ph.light ? zh("光过不去（弱几千分贝以上）", "light does not get round (thousands of dB)")
        : `${num(g.dB, 1)} dB (${ratio(g.dB)})` + (rough ? zh("，x < 1，粗估", "; x < 1, rough") : ""),
      far: ph.light ? "–" : `${ratio(ph.vs300)} (${num(ph.vs300, 0)} dB)` + (rough || ph.g3.x < 1 ? zh("，粗估", "; rough") : ""),
      marc: zh("要 1,600 多米，他的两站不到 100 米", "over 1,600 m needed; his stations under 100 m"),
    };
  },
  foot: {
    zh: "实测：马可尼的诺贝尔演讲（1909）第 207 页：1901 年 1 月，怀特岛的圣凯瑟琳角到康沃尔的利泽德，相距 186 英里（299 公里）。两站连地势带天线不超过 100 米，要越过地球的弯，两头各要 1,600 多米。计算：两杆顶连线在中点离海面 (R + h) cos(D/2R) − R。要的高度 √(R² + (D/2)²) − R，地球半径 R = 6,371 公里（今天的值），算上空气的弯取 4R/3。两根 h 高的杆直线最远看到 2√(2Rh)。电波绕过去：把地球当成导电的球，只取第一个绕射模式，两头都在海面上，和平的导电海面比（片子物理核对里的同一个式子，只是数量级，x 到 1 以上才可信。x 小于 1 时，从 x = 0 的 0 分贝到 x = 1 的值连一条直线，是粗估）。12,000 英尺是马可尼 1905 年跨洋天线的波长（演讲第 214 页）。1901 年用的波长演讲里没有。画法：地球的弯和杆高放大了很多倍，两者的比例是对的。沿海面的长度用另一个比例。波前的亮度是示意。",
    en: "Measured: Marconi's Nobel lecture (1909), p.207: January 1901, St. Catherine's Point (Isle of Wight) to the Lizard (Cornwall), 186 miles (299 km); the stations, ground and aerial together, under 100 m above the sea, where clearing the Earth's curve would have needed more than 1,600 m at each end. Computed: the line between the two tops passes the midpoint at (R + h) cos(D/2R) − R above the sea; the height needed is √(R² + (D/2)²) − R with R = 6,371 km (today's value), 4R/3 when the air's bending is counted; two masts of h see each other up to 2√(2Rh). The wave round the bulge: the Earth as a conducting sphere, the first diffraction mode only, both ends at sea level, against a flat conducting sea (the formula of the film's physics check; an order of magnitude, sound from x of about 1 up; below x = 1 a straight line from 0 dB at x = 0 to its value at x = 1, a rough guess). 12,000 ft is the wavelength of Marconi's 1905 transatlantic aerial (lecture p.214); the lecture gives none for 1901. Drawn: the curve and the masts are enlarged many times with their ratio kept true; the length along the sea is on its own scale; the brightness of the fronts is a sketch.",
  },

  create(ctx) {
    const { scene } = ctx;
    // the sea: a curved sheet (top) and the cut face of the Earth (front), rebuilt when the distance or the height changes
    const N = NS + 1, top = new THREE.BufferGeometry(), face = new THREE.BufferGeometry();
    top.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3)); face.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
    const idx = []; for (let i = 0; i < NS; i++) { const a = 2 * i, b = 2 * i + 1, c = 2 * i + 2, d = 2 * i + 3; idx.push(a, c, b, b, c, d); }
    top.setIndex(idx); face.setIndex(idx);
    const sea = new THREE.Mesh(top, std({ color: COL.SEA, roughness: 0.4, metalness: 0.1, side: THREE.DoubleSide, emissive: 0x0c2230 }));
    const rock = new THREE.Mesh(face, std({ color: COL.EARTH, roughness: 0.95, side: THREE.DoubleSide }));
    sea.frustumCulled = rock.frustumCulled = false; scene.add(sea, rock);
    const wood = woodMat(), dark = darkMat();
    const mastL = rod(wood, 0.05), mastR = rod(wood, 0.05); scene.add(mastL, mastR);
    const hutL = mesh(new THREE.BoxGeometry(0.3, 0.18, 0.3), dark), hutR = mesh(new THREE.BoxGeometry(0.3, 0.18, 0.3), dark); scene.add(hutL, hutR);
    const sparkG = glow(COL.SPARK, 0.5, 0), rxG = glow(COL.GOLD, 0.9, 0); scene.add(sparkG, rxG);
    const lineMat = new THREE.MeshBasicMaterial({ color: COL.GOLD, transparent: true, opacity: 0.85 }), sight = rod(lineMat, 0.018); scene.add(sight);
    const ray = rod(new THREE.MeshBasicMaterial({ color: COL.LIGHT, transparent: true, opacity: 0.95 }), 0.03), hit = glow(COL.LIGHT, 0.5, 0); scene.add(ray, hit);
    const crown = glow(COL.RED, 0.35, 0); scene.add(crown);
    const NF = [5, 7, 9][ctx.tier] ?? 7, fronts = [...Array(NF)].map(() => { const f = front(COL.WAVE, 0, 1, 16); scene.add(f); return f; });
    let key = "";
    const geo = { sy: 1, B: 0, sag: (x) => 0 };
    function rebuild(ph) {
      const half = ph.D / 2, B = half * half / (2 * ph.Re) * 1000;            // the bulge between the stations, metres (parabola)
      const sy = 1.9 / Math.max(B, ph.h, 1);
      const sag = (x) => sy * B * (x / W) ** 2;                                // drawn depth below the crown
      const tp = top.attributes.position, fp = face.attributes.position, X0 = -1.22 * W;
      for (let i = 0; i < N; i++) {
        const x = X0 + (2 * -X0) * i / NS, y = -sag(x);
        tp.setXYZ(2 * i, x, y, -1.3); tp.setXYZ(2 * i + 1, x, y, 0.6);
        fp.setXYZ(2 * i, x, y, 0.6); fp.setXYZ(2 * i + 1, x, y - 0.55, 0.6);
      }
      tp.needsUpdate = fp.needsUpdate = true; top.computeVertexNormals(); face.computeVertexNormals();
      top.computeBoundingSphere(); face.computeBoundingSphere();
      Object.assign(geo, { sy, B, sag });
    }
    return {
      update(dt, t, s) {
        const ph = physics(s), k = [ph.D, ph.h, ph.Re].join("|");
        if (k !== key) { key = k; rebuild(ph); }
        const yb = -geo.sag(W), yt = yb + geo.sy * ph.h;
        mastL.set([-W, yb, 0], [-W, yt, 0]); mastR.set([W, yb, 0], [W, yt, 0]);
        hutL.position.set(-W - 0.25, yb + 0.06, 0.15); hutR.position.set(W + 0.25, yb + 0.06, 0.15);
        const blocked = ph.clear < 0;
        lineMat.color.setHex(blocked ? COL.RED : COL.GOLD); lineMat.opacity = ph.light ? 0.35 : 0.7;
        sight.set([-W, yt, 0.05], [W, yt, 0.05]);
        crown.position.set(0, 0.02, 0.3); crown.material.opacity = blocked ? 0.85 : 0;
        // a spark, three times a cycle (the letter S)
        const c0 = t % 2.4; sparkG.position.set(-W, yt, 0.1); sparkG.material.opacity = c0 < 1.2 && c0 % 0.4 < 0.2 ? 0.9 : 0;
        if (ph.light) {
          // light runs straight: it reaches the other top, or meets the sea where the line dips below the drawn surface
          const xh = blocked ? -W * Math.sqrt(Math.max(0, 1 - ph.h / geo.B)) : W;
          ray.visible = true; ray.set([-W, yt, 0.08], [xh, yt, 0.08]); hit.position.set(xh, yt, 0.12); hit.material.opacity = blocked ? 0.9 : 0;
          fronts.forEach((f) => (f.visible = false));
          rxG.position.set(W, yt, 0.1); rxG.material.opacity = blocked ? 0 : 0.9;
          return;
        }
        ray.visible = false; hit.material.opacity = 0;
        // radio: fronts standing on the sea, running from left to right; their height and brightness follow the computed loss (DRAWN scale)
        const amp = (u) => { const sk = Math.max(1, (u + 1) / 2 * ph.D); return clamp(10 ** (fock(ph.w.lam, sk).dB / 40), 0, 1); };
        fronts.forEach((f, i) => {
          const u = -1 + 2 * (((t * 0.33 + i / NF) % 1));                       // position between the stations, -1 .. 1
          const x = u * W, y = -geo.sag(x), a = amp(u), Hf = 0.25 + 0.75 * a, slope = -2 * geo.sy * geo.B * x / (W * W);
          const nx = -slope / Math.hypot(1, slope), ny = 1 / Math.hypot(1, slope);
          f.set((j) => { const v = j / 15; return [x + nx * Hf * v + 0.12 * Math.sin(Math.PI * v), y + ny * Hf * v, 0.1]; });
          f.material.opacity = clamp(0.15 + 0.85 * a, 0, 1) * clamp((u + 1) * 6, 0, 1); f.visible = true;
        });
        rxG.position.set(W, yt, 0.1); rxG.material.opacity = 0.9 * amp(1) * (0.75 + 0.25 * Math.sin(t * 6));
      },
    };
  },
};
