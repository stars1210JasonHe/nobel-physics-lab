// 1912 lab, device "rail": thermal expansion on a steel rail (the film's C12).  Metal gets longer when it warms: the extension equals the
// coefficient of linear expansion times the length times the rise in temperature.  The reader sets the rail's length and how much warmer
// it is than on the day it was laid; the joint gap closes as it lengthens.  Numbers: ../physics.js (built from ../physics.json, checked
// by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, clamp, fmt, glow } from "./kit.js";

const E = P.expansion, A = E.alpha_steel_per_K;
const phys = (s) => ({ mm: A * s.L * s.dT * 1000, perM: A * s.dT * 1000, rod: A * 0.1 * s.dT * 1e6 });
const sgn = (x, n) => (x >= 0 ? "+" : "−") + fmt(Math.abs(x), n);
const GAP = 0.3;                                   // DRAWN: the joint gap at the laying temperature (no source gives its width)
const DRAW_PER_MM = 0.05;                          // DRAWN: 1 mm of lengthening shown as 0.05 units, unless "true size"

export default {
  id: "1912-rail",
  title: { zh: "铁轨热了会变长：伸长 = 系数 × 原长 × 升温", en: "A rail grows in the heat: extension = coefficient × length × rise" },
  view: { pos: [0.6, 3.0, 8.6], target: [0, 0.2, 0], fov: 32, min: 4, max: 18, half: [3.6, 1.6] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <g fill="#3a3630" stroke="none"><rect x="40" y="150" width="30" height="40"/><rect x="120" y="150" width="30" height="40"/><rect x="250" y="150" width="30" height="40"/><rect x="330" y="150" width="30" height="40"/></g>
    <rect x="20" y="140" width="172" height="14" fill="#8d939b" stroke="none"/><rect x="208" y="140" width="172" height="14" fill="#8d939b" stroke="none"/>
    <line x1="200" y1="110" x2="200" y2="176" stroke="#e8c15a" stroke-dasharray="4 4"/>
    <rect x="300" y="40" width="10" height="70" rx="5" stroke="#ede6d6"/><rect x="302" y="62" width="6" height="46" fill="#ee5a4a" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "L", label: { zh: "铁轨长度", en: "Rail length" }, min: 5, max: 30, step: 1, value: 10, fmt: (v) => v + zh(" 米", " m") },
    { type: "slider", id: "dT", label: { zh: "比铺轨那天热多少", en: "Warmer than on the day it was laid" }, min: -30, max: 40, step: 1, value: 30, fmt: (v) => (v > 0 ? "+" : "") + String(v).replace("-", "−") + " °C" },
    { type: "toggle", id: "real", value: false, label: { zh: "按真实大小画伸长", en: "Show the lengthening at true size" },
      labelOn: { zh: "真实大小（再点一下放大）", en: "True size (tap to magnify)" } },
  ],
  readouts: [
    { id: "dL", label: { zh: "铁轨长度的变化", en: "Change in the rail's length" }, cls: "gold" },
    { id: "calc", label: { zh: "算式", en: "Worked out" } },
    { id: "perM", label: { zh: "每米", en: "Per metre" } },
    { id: "rod", label: { zh: "同样升温，一根 10 厘米的钢棒", en: "The same rise on a 10 cm steel rod" } },
  ],
  read(s) {
    const r = phys(s);
    return {
      dL: sgn(r.mm, 2) + zh(" 毫米", " mm"),
      calc: `1.2 × 10⁻⁵ × ${s.L} ${zh("米", "m")} × ${s.dT < 0 ? `(−${-s.dT} °C)` : `${s.dT} °C`}`,
      perM: sgn(r.perM, 3) + zh(" 毫米", " mm"),
      rod: sgn(r.rod, 0) + zh(" 微米", " µm"),
    };
  },
  foot: {
    zh: "出处：钢的线膨胀系数 α = 12 × 10<sup>−6</sup> 每度（100 度以下），欧洲钢结构规范 EN 1993-1-1:2005 第 3.2.6 节，第 28 页。片子和博文：十米长的钢轨，热了三十度，大约长出三毫米半，所以铁轨接头要留一道缝（1.2 × 10<sup>−5</sup> × 10 × 30 = 3.6 毫米）。计算：伸长 = α × 原长 × 升温。画出来的：铁轨画得很短，伸长按长度不同放大 80 到 500 倍（可以切到真实大小）。接头的缝多宽没有出处，只是示意，只画左边那根的端头在动。缝合上以后再热，铁轨就顶在一起了。今天的无缝线路把钢轨焊起来、拉紧，不留缝。",
    en: "Source: steel's coefficient of linear expansion α = 12 × 10<sup>−6</sup> per degree (up to 100 °C), the European steel design standard EN 1993-1-1:2005, section 3.2.6, p. 28. The film and the post: a steel rail ten metres long, warmed by thirty degrees, gets about three and a half millimetres longer, which is why rails have a gap at each joint (1.2 × 10<sup>−5</sup> × 10 × 30 = 3.6 mm). Computed: extension = α × length × rise. Drawn: the rail shortened, its lengthening magnified 80 to 500 times depending on the length (switch to true size); the width of the joint gap has no source and is a sketch: only the left rail's end is shown moving; once the gap closes, further warming makes the rails press on each other. Today's continuous welded track has no gaps: the rails are welded and held in tension.",
  },

  create(ctx) {
    const { scene } = ctx;
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const LD = 3.0;                                 // drawn length of each rail
    const steelM = std({ color: COL.STEEL, metalness: 0.3, roughness: 0.5, emissive: new THREE.Color(0xff5a2a), emissiveIntensity: 0 });
    // a rail = foot + web + head, one unit long along +x, then scaled
    const make = () => {
      const g = new THREE.Group();
      const add = (w, h, y) => { const b = new THREE.BoxGeometry(1, h, w); b.translate(0.5, y, 0); g.add(new THREE.Mesh(b, steelM)); };
      add(0.34, 0.05, 0.025); add(0.08, 0.2, 0.15); add(0.18, 0.09, 0.295);
      scene.add(g); return g;
    };
    const left = make(), right = make();
    const sleeperM = std({ color: 0x3a3630, roughness: 0.95 });
    for (let i = -6; i <= 6; i++) scene.add(mesh(new THREE.BoxGeometry(0.28, 0.12, 1.3), sleeperM, i * 0.55, -0.07, 0));
    scene.add(mesh(new THREE.BoxGeometry(7.6, 0.06, 1.8), std({ color: 0x24211d, roughness: 1 }), 0, -0.16, 0));
    // fixed ends (anchored to the sleepers), the joint fishplate
    const brass = brassMat();
    scene.add(mesh(new THREE.BoxGeometry(0.08, 0.36, 0.42), brass, -LD - GAP / 2 - 0.04, 0.18, 0));
    const mark = mesh(new THREE.BoxGeometry(0.012, 0.7, 0.012), std({ color: COL.GOLD, emissive: COL.GOLD, emissiveIntensity: 0.6 }), -GAP / 2, 0.35, 0.25); scene.add(mark);
    const hot = glow(COL.RED, 0.8, 0); hot.position.set(0, 0.3, 0.1); scene.add(hot);
    // thermometer
    const TX = 2.6, TY = 0.9;
    scene.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 12, 1, true), std({ color: COL.GLASS, transparent: true, opacity: 0.3, depthWrite: false }), TX, TY + 0.6, -0.5));
    const colG = new THREE.CylinderGeometry(0.03, 0.03, 1, 10); colG.translate(0, 0.5, 0);
    const column = mesh(colG, std({ color: COL.RED, emissive: COL.RED, emissiveIntensity: 0.4 }), TX, TY - 0.05, -0.5); scene.add(column);
    scene.add(mesh(new THREE.SphereGeometry(0.1, 16, 12), std({ color: COL.RED, emissive: COL.RED, emissiveIntensity: 0.4 }), TX, TY - 0.1, -0.5));
    const zero = mesh(new THREE.BoxGeometry(0.16, 0.015, 0.015), std({ color: COL.CHALK, emissive: COL.CHALK, emissiveIntensity: 0.8 }), TX + 0.1, TY - 0.05 + 1.3 * 30 / 70, -0.5); scene.add(zero);
    let shown = 0, dTs = ctx.state.dT;
    return {
      update(dt, t, s) {
        const r = phys(s);
        // the left rail is anchored at its far end and grows into the joint gap; the gold mark is where its end was on the laying day
        const want = r.mm * (s.real ? LD / (s.L * 1000) : DRAW_PER_MM);
        shown += (want - shown) * Math.min(1, dt * 3); dTs += (s.dT - dTs) * Math.min(1, dt * 3);
        const grow = Math.min(shown, GAP);                         // the gap closes; beyond that the rails press on each other
        left.position.set(-LD - GAP / 2, 0, 0); left.scale.set(LD + grow, 1, 1);
        right.position.set(GAP / 2, 0, 0); right.scale.set(LD, 1, 1);
        const press = shown > GAP ? clamp((shown - GAP) / 0.1, 0, 1) : 0;
        hot.position.x = GAP / 2; hot.material.opacity = 0.8 * press; hot.scale.setScalar(0.6 + 0.6 * press);
        steelM.emissiveIntensity = clamp(dTs / 500, 0, 0.08);
        steelM.color.setHex(dTs < 0 ? 0x9fb0c8 : COL.STEEL);
        column.scale.set(1, clamp(1.3 * (dTs + 30) / 70, 0.02, 1.3), 1);
      },
    };
  },
};
