// 1913 lab, device "coil": the lead coil of 1914 in liquid helium, between the poles of a magnet (the film's C27 copper coil, C28 lead coil,
// C29 the 600 gauss wall, C36's superconducting magnet).  The reader sets the current in the coil, the field of the magnet around it, and
// the helium's temperature; the lead stays without resistance below the threshold field and loses it above.  Its own field at the centre
// is computed from the printed dimensions.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py, section 3).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, darkMat, glow, label, poly, tubeAlong, dots, dewar, heat, rod } from "./kit.js";

const CO = P.coil_1914, MF = P.magnet_footnote_1913, MU0 = P.constants.mu0_H_per_m;
const N = CO.turns, R1 = CO.tube_diameter_mm / 2e3, R2 = R1 + CO.layer_thick_mm / 1e3, HL = CO.layer_long_mm / 2e3;
// field at the centre per ampere, thick solenoid (verify_lab.py b_centre): 602 G/A
const G_PER_A = 1e4 * MU0 * N / (2 * (R2 - R1)) * Math.log((R2 + Math.hypot(R2, HL)) / (R1 + Math.hypot(R1, HL)));
const THR = { "4.2": { g: P.threshold_lecture.gauss, src: { zh: "讲稿脚注：液氦沸点下的铅", en: "lecture footnote: lead at helium's boiling point" } },
  "1.8": { g: CO.threshold_1_8K_gauss, src: { zh: "1914 年这只线圈，1.8 K", en: "this coil in 1914, at 1.8 K" } } };
function physics(s) {
  const I = clamp(+s.I || 0, 0, 100), Bx = clamp(+s.B || 0, 0, 5000), th = THR[s.T] || THR["4.2"];
  const sc = Bx < th.g;
  return { I, Bx, th, sc, own: G_PER_A * I, Proom: I * I * CO.R_room_ohm, need: MF.target_gauss / G_PER_A };
}

export default {
  id: "1913-coil",
  title: { zh: "铅线圈的墙：磁场超过几百高斯，电阻回来了", en: "The lead coil's wall: a few hundred gauss and the resistance is back" },
  view: { pos: [1.0, 1.6, 11], target: [0.75, 0.0, 0], fov: 32, min: 4.5, max: 22, half: [4.4, 2.6] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="30" y="80" width="80" height="80" fill="#6a6f76" stroke="none"/><rect x="290" y="80" width="80" height="80" fill="#6a6f76" stroke="none"/>
    <rect x="140" y="40" width="120" height="180" rx="8" stroke="#cfe2ee" stroke-opacity="0.5"/><rect x="146" y="90" width="108" height="125" fill="#7fc8ff" fill-opacity="0.28" stroke="none"/>
    <g stroke="#e8c15a" stroke-opacity="0.8"><line x1="110" y1="100" x2="290" y2="100"/><line x1="110" y1="120" x2="290" y2="120"/><line x1="110" y1="140" x2="290" y2="140"/></g>
    <path d="M170 120 q6 -26 12 0 q6 26 12 0 q6 -26 12 0 q6 26 12 0 q6 -26 12 0 q6 26 12 0" stroke="#8a909a" stroke-width="5"/>
    <line x1="385" y1="40" x2="385" y2="220" stroke="#5f5b53"/><line x1="375" y1="120" x2="395" y2="120" stroke="#ee5a4a" stroke-width="3"/></svg>`,
  controls: [
    { type: "slider", id: "I", label: { zh: "线圈里的电流", en: "Current in the coil" }, min: 0, max: 1, step: 0.01, value: 0.5, fmt: (v) => num(v, 2) + " A" },
    { type: "slider", id: "B", label: { zh: "外面磁铁加的磁场", en: "Field of the magnet around it" }, min: 0, max: 1500, step: 10, value: 300, fmt: (v) => num(v, 0) + zh(" 高斯", " gauss") },
    { type: "seg", id: "T", label: { zh: "液氦的温度", en: "Helium temperature" }, value: "4.2",
      options: [{ v: "4.2", label: { zh: "沸点（约 4.2 K）", en: "boiling (about 4.2 K)" } }, { v: "1.8", label: { zh: "抽气到 1.8 K", en: "pumped to 1.8 K" } }] },
  ],
  readouts: [
    { id: "st", label: { zh: "铅线圈（看外加磁场过没过门槛）", en: "The lead (applied field against the threshold)" }, cls: "gold" },
    { id: "heat", label: { zh: "线圈每秒发的热", en: "Heat given off in the coil" } },
    { id: "room", label: { zh: "要是还有常温的 734 欧", en: "If it still had its 734 Ω of room temperature" } },
    { id: "own", label: { zh: "这电流在线圈中心的磁场", en: "This current's own field at the centre" } },
    { id: "need", label: { zh: "这只线圈要出十万高斯，需要的电流", en: "Current this coil would need for 100,000 gauss" } },
  ],
  read(s) {
    const ph = physics(s);
    return {
      st: ph.sc ? zh(`超导：${num(ph.Bx, 0)} 高斯低于门槛 ${num(ph.th.g, 0)} 高斯`, `superconducting: ${num(ph.Bx, 0)} G is below the ${num(ph.th.g, 0)} G threshold`)
        : zh(`电阻回来了：${num(ph.Bx, 0)} 高斯超过门槛 ${num(ph.th.g, 0)} 高斯`, `resistance back: ${num(ph.Bx, 0)} G is above the ${num(ph.th.g, 0)} G threshold`),
      heat: ph.sc ? "0 W" : ph.I === 0 ? "0 W" : zh("不再是零（液氦里的电阻值，论文没印）", "no longer zero (the resistance in helium is not printed)"),
      room: `${num(ph.Proom, ph.Proom < 10 ? 1 : 0)} W`,
      own: zh(`${num(ph.own, 0)} 高斯，是地磁的 ${num(ph.own / MF.earth_gauss, 0)} 倍`, `${num(ph.own, 0)} G, ${num(ph.own / MF.earth_gauss, 0)} times the Earth's`),
      need: zh(`${num(ph.need, 0)} 安（${ph.I > 0 ? "现在的 " + num(ph.need / ph.I, 0) + " 倍" : "现在是零"}）`, `${num(ph.need, 0)} A (${ph.I > 0 ? num(ph.need / ph.I, 0) + " times this current" : "this current is zero"})`),
    };
  },
  foot: {
    zh: "线圈：Kamerlingh Onnes, Comm. 140b, <i>Proc. KNAW</i> 17 (1914) 第 13 页：1000 匝、截面 1/70 平方毫米的铅线，绕在直径 8 毫米的黄铜管上，绕层厚 1.1 厘米、长 1.1 厘米，常温电阻 734 欧，电感 10 毫亨。第 17 页：通过 0.5 到 0.6 安。门槛：液氦沸点下的铅 600 高斯（诺贝尔讲稿第 334 页脚注）。这只线圈在 1.8 K 约 1000 高斯（140b）。门槛只按外加磁场算，线圈自己电流的磁场没算进去，论文也是这样写的。十万高斯：<i>Proc. KNAW</i> 16 (1913) 第 686 页脚注（直径 25 厘米的铅线圈，泡在液氦里）。线圈中心的磁场按印出的尺寸用厚螺线管公式算出（每安 602 高斯），地磁按 0.5 高斯。常温发热 = 电流² × 734 欧。线圈画得比实物大几十倍，磁力线和电流点是示意。",
    en: "The coil: Kamerlingh Onnes, Comm. 140b, <i>Proc. KNAW</i> 17 (1914) p. 13: 1000 turns of lead wire of 1/70 mm² on a brass tube 8 mm across, in a layer 1.1 cm thick and 1.1 cm long, 734 Ω at room temperature, 10 mH; p. 17: it carried 0.5 to 0.6 A. Threshold: 600 gauss for lead at the boiling point of helium (Nobel lecture, footnote p. 334); about 1000 gauss for this coil at 1.8 K (140b). The threshold is taken on the applied field only, as the papers state it; the coil's own field is not added. 100,000 gauss: <i>Proc. KNAW</i> 16 (1913) p. 686, footnote (a lead coil 25 cm across, in liquid helium). The field at the centre is computed from the printed dimensions with the thick-solenoid formula (602 gauss per ampere); the Earth's field is taken as 0.5 gauss. Heat at room temperature = current² × 734 Ω. The coil is drawn tens of times larger than it was; the field lines and the current dots are a sketch.",
  },

  create(ctx) {
    const { scene } = ctx;
    // magnet poles (iron) left and right, a dewar of liquid helium between them
    const iron = std({ color: COL.IRON, metalness: 0.6, roughness: 0.5 });
    for (const sx of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.1, 40).rotateZ(Math.PI / 2), iron, sx * 2.25, 0, 0); scene.add(p);
      scene.add(mesh(new THREE.BoxGeometry(0.5, 2.6, 0.9), darkMat(), sx * 3.05, -0.9, 0)); }
    scene.add(mesh(new THREE.BoxGeometry(6.6, 0.35, 0.9), darkMat(), 0, -2.3, 0));
    const dw = dewar(1.15, 3.6); dw.position.set(0, -2.1, 0); scene.add(dw); dw.set(0.8);
    // the coil along x, drawn enlarged
    const NT = 9, CR = 0.42, CL = 1.1;
    const cf = (u) => [-CL / 2 + CL * u, CR * Math.cos(2 * Math.PI * NT * u), CR * Math.sin(2 * Math.PI * NT * u)];
    const pbM = std({ color: COL.PB, metalness: 0.6, roughness: 0.4, emissive: new THREE.Color(0xff3020), emissiveIntensity: 0 });
    scene.add(tubeAlong(cf, 0.05, pbM, 500));
    scene.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, CL + 0.2, 24).rotateZ(Math.PI / 2), brassMat(), 0, 0, 0));
    for (const sx of [-1, 1]) scene.add(tubeAlong((u) => [sx * CL / 2, CR + 1.9 * u, 0], 0.03, pbM, 8));
    const ND = [14, 20, 27][ctx.tier] ?? 20;
    const cur = dots(cf, ND, 0.07); scene.add(cur);
    const hot = heat(cf, [20, 35, 50][ctx.tier] ?? 35); scene.add(hot);
    // field lines of the magnet: straight between the poles, more and brighter with the field
    const NL = 9, lines = [], RANK = [...Array(NL).keys()].sort((p, q) => Math.abs(p - 4) - Math.abs(q - 4) || p - q).reduce((r, idx, k) => { r[idx] = k; return r; }, []);
    for (let i = 0; i < NL; i++) { const l = rod(new THREE.MeshBasicMaterial({ color: COL.GOLD, transparent: true, depthWrite: false }), 0.014); l.renderOrder = 5; const yy = -0.6 + 1.2 * i / (NL - 1); l.set([-1.7, yy, 0.05 * (i % 3 - 1)], [1.7, yy, 0.05 * (i % 3 - 1)]); scene.add(l); lines.push(l); }
    // the gauge: applied field 0 to 1500 G, the threshold as a red bar
    const GX = 4.1, G0 = -2.0, G1 = 1.9, gy = (b) => G0 + (G1 - G0) * clamp(b / 1500, 0, 1);
    const gax = poly(2, COL.DIM, 1); gax.set((i) => [GX, i ? G1 : G0, 0]); scene.add(gax);
    const thr = mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: COL.RED }), GX, 0, 0); scene.add(thr);
    const thrL = label("", COL.RED, 0.2); scene.add(thrL);
    const mk = mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: COL.GOLD }), GX, 0, 0); scene.add(mk);
    const mkL = label("", COL.GOLD, 0.2); scene.add(mkL);
    const gl = glow(0xff5a30, 1.6, 0); scene.add(gl);
    let phase = 0, nrm = 0, ymk = 0, ythr = 0;
    return {
      update(dt, t, s) {
        const ph = physics(s);
        nrm += ((ph.sc ? 0 : 1) - nrm) * Math.min(1, dt * 3);
        pbM.emissiveIntensity = 0.8 * nrm; pbM.color.setHex(nrm > 0.5 ? 0x9a6a64 : COL.PB);
        gl.material.opacity = 0.45 * nrm * Math.min(1, ph.I * 2);
        phase += dt * 0.35 * ph.I; cur.put(phase, ph.I > 0.001 ? 1 : 0);
        hot.put(nrm * Math.min(1, ph.I * 1.6), t);
        const nOn = Math.round(NL * clamp(ph.Bx / 1500, 0, 1) + (ph.Bx > 0 ? 0.5 : 0));
        lines.forEach((l, i) => { l.material.opacity = 0.3 + 0.6 * clamp(ph.Bx / 1500, 0, 1); l.visible = RANK[i] < nOn; });
        ymk += (gy(ph.Bx) - ymk) * Math.min(1, dt * 5); ythr += (gy(ph.th.g) - ythr) * Math.min(1, dt * 5);
        mk.position.y = ymk; mkL.set(num(ph.Bx, 0) + " G"); mkL.position.set(GX + 0.6, Math.abs(ymk - ythr) < 0.28 ? ythr + (ymk < ythr ? -0.28 : 0.28) : ymk, 0);
        thr.position.y = ythr; thrL.set(num(ph.th.g, 0) + " G"); thrL.position.set(GX + 0.6, ythr, 0);
      },
    };
  },
};
