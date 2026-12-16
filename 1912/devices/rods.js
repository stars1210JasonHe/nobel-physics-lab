// 1912 lab, device "rods": a black rod and a gilded rod in the sun (the film's C11 and the energy balance of C14/C15).  What goes in
// (sunlight x absorptance) equals what goes out (the air + the rod's own thermal radiation); the rod warms until the two are equal.  The
// reader sets the sunlight, how well the air carries heat off, the air temperature and the kind of gilding, and can pump the air out.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, glassMat, clamp, fmt, glow, stick, rayMat, panel, rods, rng, SURF } from "./kit.js";

const B = P.constants.wien_b_um_K, A = P.expansion.alpha_steel_per_K;
const phys = (s) => rods(s.G, s.vac ? 0 : s.h, s.T0, s.gold);
const sgn = (x, n = 1) => (x >= 0 ? "+" : "−") + fmt(Math.abs(x), n);

export default {
  id: "1912-rods",
  title: { zh: "两根棒晒太阳：吸进来的等于散出去的", en: "Two rods in the sun: what goes in equals what goes out" },
  view: { pos: [0.3, 1.6, 10.8], target: [0.55, 0.85, 0], fov: 32, min: 4, max: 20, half: [3.9, 2.1] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <circle cx="40" cy="36" r="18" fill="#fff1b8" stroke="none" opacity="0.85"/>
    <g stroke="#ffe9a0" opacity="0.6"><line x1="52" y1="48" x2="110" y2="88"/><line x1="56" y1="44" x2="170" y2="88"/><line x1="54" y1="52" x2="120" y2="168"/><line x1="58" y1="48" x2="180" y2="168"/></g>
    <g stroke="#ffe9a0" opacity="0.35"><line x1="120" y1="168" x2="160" y2="130"/><line x1="180" y1="168" x2="220" y2="130"/></g>
    <rect x="70" y="80" width="170" height="16" rx="8" fill="#1c1c20" stroke="#ff5a3a" stroke-opacity="0.6"/>
    <rect x="70" y="160" width="170" height="16" rx="8" fill="#e8c15a" stroke="none"/>
    <rect x="290" y="40" width="22" height="80" fill="#e8c15a" stroke="none" opacity="0.8"/><rect x="316" y="70" width="22" height="50" fill="#56d6ea" stroke="none" opacity="0.8"/><rect x="342" y="84" width="22" height="36" fill="#ee5a4a" stroke="none" opacity="0.8"/>
    <rect x="290" y="160" width="22" height="20" fill="#e8c15a" stroke="none" opacity="0.8"/><rect x="316" y="162" width="22" height="18" fill="#56d6ea" stroke="none" opacity="0.8"/></svg>`,
  controls: [
    { type: "slider", id: "G", label: { zh: "照在棒上的阳光", en: "Sunlight on the rods" }, min: 0, max: 1000, step: 10, value: 800, fmt: (v) => v + " W/m²" },
    { type: "slider", id: "h", label: { zh: "空气带走热的本事 h", en: "How well the air carries heat off, h" }, min: 2, max: 15, step: 0.5, value: 7, fmt: (v) => v + " W/(m²·K)" },
    { type: "slider", id: "T0", label: { zh: "气温", en: "Air temperature" }, min: -20, max: 40, step: 1, value: 27, fmt: (v) => String(v).replace("-", "−") + " °C" },
    { type: "seg", id: "gold", label: { zh: "亮棒的镀金", en: "The bright rod's gold" }, value: "plated",
      options: [{ v: "plated", label: { zh: "电镀金", en: "Electroplated" } }, { v: "vapour", label: { zh: "真空镀金", en: "Vapour-deposited" } }] },
    { type: "toggle", id: "vac", value: false, label: { zh: "把空气抽掉（真空）", en: "Pump the air out (vacuum)" },
      labelOn: { zh: "真空：只剩辐射（再点一下放回空气）", en: "Vacuum: radiation only (tap to let the air back)" } },
  ],
  readouts: [
    { id: "black", label: { zh: "黑棒比空气热", en: "Black rod above the air" }, cls: "gold" },
    { id: "gilt", label: { zh: "镀金棒比空气热", en: "Gilded rod above the air" } },
    { id: "diff", label: { zh: "两根差 · 每 10 厘米钢棒长出", en: "Difference · per 10 cm of steel rod" } },
    { id: "ratio", label: { zh: "黑棒是镀金棒的几倍：吸进 · 升温", en: "Black rod, times the gilded: takes in · warms" } },
    { id: "share", label: { zh: "黑棒的热：空气带走 · 辐射出去", en: "The black rod's heat goes: to the air · as radiation" } },
    { id: "peak", label: { zh: "黑棒的热辐射最强在", en: "The black rod's thermal radiation peaks at" } },
  ],
  read(s) {
    const r = phys(s), Gd = SURF[s.gold];
    const tot = r.airB + r.radB;
    return {
      black: sgn(r.b) + " °C",
      gilt: sgn(r.g) + " °C",
      diff: `${sgn(r.b - r.g)} °C · ${sgn(A * 0.1 * (r.b - r.g) * 1e6)} ${zh("微米", "µm")}`,
      ratio: s.G > 0 ? `${fmt(SURF.black.a / Gd.a, 1)} × · ${fmt(r.b / r.g, 1)} ×` : "–",
      share: tot > 0 ? `${fmt(100 * r.airB / tot, 0)} % · ${fmt(100 * r.radB / tot, 0)} %` : "–",
      peak: fmt(B / (r.T0 + r.b), 1) + zh(" 微米，看不见的红外", " µm, invisible infrared"),
    };
  },
  foot: {
    zh: "出处：吸收比和发射率是 NASA RP-1121（Henninger，1984）的实测值：黑漆 NS-7 吸 0.96、发射 0.88（第 7 页）。电镀金 0.23、0.03（第 11 页）。玻璃上真空镀金 0.19、0.02（第 12 页）。这是今天航天器表面的数，不是 1912 年的棒。斯特藩–玻尔兹曼常数、维恩常数：CODATA 2018。钢的线膨胀系数 1.2 × 10<sup>−5</sup> 每度：EN 1993-1-1。计算：一根长圆棒，阳光从侧面照来，照到的宽度是直径 d，散热的是整个周长 πd。吸收比 × 阳光 × d = πd ×（h × 升温 + 发射率 × σ ×（棒温的四次方 − 气温的四次方）），解出升温，不做线性近似，直径消掉了。周围按气温的温度往回辐射。假设的：阳光和 h 都没有出处，片子和博文取晴天透过玻璃 700 到 850 W/m²、h 5 到 10。这里由你调。散热比例按功率算。没算的：棒的支架导走的热，玻璃管里空气流动比外面弱。画出来的：光线、往上飘的热空气、红色的辐射圈只是示意，数量随功率变。棒发红的程度示意温度。",
    en: "Sources: absorptance and emittance measured in NASA RP-1121 (Henninger, 1984): black paint NS-7 absorbs 0.96 and emits 0.88 (p. 7); electroplated gold 0.23 and 0.03 (p. 11); gold vapour-deposited on glass 0.19 and 0.02 (p. 12). These are today's spacecraft surfaces, not the 1912 rods. Stefan–Boltzmann and Wien constants: CODATA 2018. Steel's linear expansion coefficient 1.2 × 10<sup>−5</sup> per degree: EN 1993-1-1. Computed: a long round rod lit from the side catches sunlight on its width d and loses heat from its whole circumference πd; absorptance × sunlight × d = πd × (h × rise + emittance × σ × (rod temperature⁴ − air temperature⁴)), solved for the rise without linearising; d cancels. The surroundings radiate back at the air temperature. Assumed: neither the sunlight nor h has a source; the film and the post take 700 to 850 W/m² through the glass on a clear day and h from 5 to 10; here you set them. Shares of heat are by power. Left out: heat lost through the rods' mounts, and the weaker air movement inside a closed tube. Drawn: the rays, the rising warm air and the red radiation rings are a sketch whose number follows the power; the rods' red glow stands for their temperature.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat();
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const X0 = -2.6, X1 = 1.4, RR = 0.13, YB = 1.55, YG = 0.0;
    const geo = new THREE.CylinderGeometry(RR, RR, X1 - X0, 32); geo.rotateZ(Math.PI / 2);
    const blackM = std({ color: 0x1b1b1f, roughness: 0.85, emissive: new THREE.Color(0x8a1e08), emissiveIntensity: 0 });
    const giltM = std({ color: COL.GOLD, metalness: 0.6, roughness: 0.25, emissive: new THREE.Color(0x3a2a08), emissiveIntensity: 1 });
    const giltHot = new THREE.Color(0x3a2a08), hotC = new THREE.Color(0x8a1e08);
    scene.add(mesh(geo, blackM, (X0 + X1) / 2, YB, 0)); scene.add(mesh(geo, giltM, (X0 + X1) / 2, YG, 0));
    for (const y of [YB, YG]) for (const x of [X0 - 0.05, X1 + 0.05]) scene.add(mesh(new THREE.BoxGeometry(0.08, 0.5, 0.3), brass, x, y - 0.12, 0));
    // the glass tube round both (the air inside it is what the vacuum switch removes)
    const tube = mesh(new THREE.CylinderGeometry(1.25, 1.25, X1 - X0 + 0.5, 48, 1, true), glassMat(0.04), (X0 + X1) / 2, (YB + YG) / 2, 0); tube.rotation.z = Math.PI / 2; scene.add(tube);
    // the sun and its rays
    const SUNP = V(-2.9, 2.75, 1.2), sun = glow(COL.SUN, 1.4, 0), core = glow(0xffffff, 0.45, 0); sun.position.copy(SUNP); core.position.copy(SUNP); scene.add(sun); scene.add(core);
    const sunL = new THREE.DirectionalLight(0xfff0d0, 0); sunL.position.copy(SUNP); scene.add(sunL);
    const NR = 6, rIn = [], rOut = [];
    for (let i = 0; i < 2 * NR; i++) { const a = stick(rayMat(), 0.012); scene.add(a); rIn.push(a); const b = stick(rayMat(), 0.01); scene.add(b); rOut.push(b); }
    // heat leaving: warm air rising (teal wisps) and thermal radiation (red rings)
    const NW = [10, 16, 24][ctx.tier], rnd = rng(1912);
    const wisps = [YB, YG].map((y) => [...Array(NW)].map(() => { const g = glow(COL.TEAL, 0.14, 0); scene.add(g); return { x: X0 + 0.2 + rnd() * (X1 - X0 - 0.4), ph: rnd(), y, g }; }));
    const ringM = () => new THREE.MeshBasicMaterial({ color: COL.IR, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const NRG = 3, rings = [YB, YG].map((y) => [...Array(NRG)].map((_, i) => { const m = mesh(new THREE.TorusGeometry(1, 0.015, 6, 48), ringM(), X0 + (i + 0.5) * (X1 - X0) / NRG, y, 0); m.rotation.y = Math.PI / 2; scene.add(m); return { m, ph: i / NRG }; }));
    // the bar chart (the film's C14): for each rod, in = to the air + radiated, in W per square metre of rod surface
    const chart = panel(2.0, 3.0, 400); chart.position.set(2.85, 0.8, 0); scene.add(chart);
    let last = "";
    const paint = (r) => {
      const key = [r.inB, r.airB, r.radB, r.inG, r.airG, r.radG].map((v) => v.toFixed(0)).join(",") + LANG; if (key === last) return; last = key;
      chart.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.85)"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(232,193,90,0.6)"; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
        const top = Math.max(300, r.inB, r.inG), Hb = h * 0.3, sc = Hb / top;
        const row = (y0, inn, air, rad, name) => {
          g.fillStyle = "#ede6d6"; g.font = "26px sans-serif"; g.textAlign = "left"; g.fillText(name, 18, y0 - Hb - 14);
          const bar = (x, v, col) => { g.fillStyle = col; g.fillRect(x, y0 - v * sc, 70, v * sc); };
          bar(30, inn, "#e8c15a"); bar(150, air, "#56d6ea"); g.fillStyle = "#ee5a4a"; g.fillRect(150, y0 - (air + rad) * sc, 70, rad * sc);
          g.fillStyle = "#ede6d6"; g.font = "22px sans-serif"; g.fillText(zh("吸进", "in"), 32, y0 + 26); g.fillText(zh("散出", "out"), 152, y0 + 26);
          g.fillStyle = "#56d6ea"; if (air * sc > 14) g.fillText(zh("空气", "air"), 245, y0 - air * sc / 2 + 8); g.fillStyle = "#ee5a4a"; if (rad * sc > 14) g.fillText(zh("辐射", "radiation"), 245, y0 - air * sc - rad * sc / 2 + 8);
        };
        row(h * 0.44, r.inB, r.airB, r.radB, zh("黑棒", "black rod")); row(h * 0.92, r.inG, r.airG, r.radG, zh("镀金棒", "gilded rod"));
      });
    };
    const D = { b: 0, g: 0 };
    return {
      update(dt, t, s) {
        const r = phys(s), k = Math.min(1, dt * 1.5);              // DRAWN: settles in about a second
        D.b += (r.b - D.b) * k; D.g += (r.g - D.g) * k;
        paint(r);
        blackM.emissiveIntensity = clamp(D.b / 40, 0, 1.5); giltM.emissive.copy(giltHot).lerp(hotC, clamp(D.g / 120, 0, 1));
        const g = s.G / 1000;
        sun.material.opacity = 0.9 * g; core.material.opacity = g; sun.scale.setScalar(1 + 0.8 * g); sunL.intensity = 1.5 * g;
        for (let i = 0; i < 2 * NR; i++) {
          const toB = i < NR, u = (i % NR + 0.5) / NR, x = X0 + 0.3 + u * (X1 - X0 - 0.6), y = (toB ? YB : YG) + RR, a = toB ? SURF.black.a : SURF[s.gold].a;
          rIn[i].set([SUNP.x + 0.4, SUNP.y - 0.3, SUNP.z * 0.5], [x, y, 0.05]); rIn[i].material.opacity = 0.5 * g;
          rOut[i].set([x, y, 0.05], [x + 1.0, y + 0.9, 0.8]); rOut[i].material.opacity = 0.5 * g * (1 - a);
        }
        const air = s.vac ? 0 : s.h;
        wisps.forEach((row, j) => { const ex = j === 0 ? air * D.b : air * D.g; row.forEach((w) => { const u = ((t * 0.45 + w.ph) % 1 + 1) % 1;
          w.g.position.set(w.x + 0.1 * Math.sin(5 * u + w.ph * 6), w.y + RR + 0.9 * u, 0); w.g.material.opacity = clamp(ex / 150, 0, 0.8) * Math.sin(Math.PI * u); }); });
        rings.forEach((row, j) => { const rad = j === 0 ? r.radB : r.radG; row.forEach((q) => { const u = ((t * 0.6 + q.ph) % 1 + 1) % 1;
          q.m.scale.set(RR + 0.5 * u, RR + 0.5 * u, 1); q.m.material.opacity = clamp(rad / 140, 0, 0.9) * (1 - u); }); });
      },
      dispose() { chart.dispose(); },
    };
  },
};
