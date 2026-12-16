// 1909 lab, device "pole": Marconi's poles of 1895 (the film's C05, C06, C08; the coherer of C23 is the receiver).  A spark transmitter
// earthed at the foot, a tin cube on a pole; the same pole, cube and earth at the receiver, with a coherer and a bell.  The reader sets the
// pole height (both ends), the cube, and how far off the receiver stands.  Numbers: ../physics.js (built from ../physics.json, checked
// by ../verify_lab.py).  Look: the film's pole stage (wooden pole, tin cube, gold distance bar, wave-blue fronts, dark ground).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, darkMat, tinMat, woodMat, copperMat, glassMat, glow, rod, label, front } from "./kit.js";

const PO = P.pole_1895, C30 = PO.cube_30cm, C100 = PO.cube_100cm;
function fit(hs, ds) {
  const lx = hs.map(Math.log), ly = ds.map(Math.log), mx = lx.reduce((a, b) => a + b) / lx.length, my = ly.reduce((a, b) => a + b) / ly.length;
  let sxy = 0, sxx = 0; lx.forEach((x, i) => { sxy += (x - mx) * (ly[i] - my); sxx += (x - mx) ** 2; });
  const b = sxy / sxx; return { A: Math.exp(my - b * mx), b };
}
const F = fit(C30.h_m, C30.d_m);                                  // d = 7.970 h^1.8685 (verify_lab.py)
const BIG = C100.d_m / (F.A * C100.h_m ** F.b);                    // the 1 m cube: x 6.185 (INFERRED: same exponent)
const CUBES = { s30: { side: C30.side_m, k: 1, h0: C30.h_m[0], d0: C30.d_m[0] }, s100: { side: C100.side_m, k: BIG, h0: C100.h_m, d0: C100.d_m } };
function physics(s) {
  const h = clamp(+s.h || 0, 0.5, 60), c = CUBES[s.cube] || CUBES.s30, d = 10 ** clamp(+s.ld || 0, 0, 5);
  const reach = c.k * F.A * h ** F.b;                             // his own points, fitted
  const sq = c.d0 * (h / c.h0) ** 2, lin = c.d0 * (h / c.h0);
  let meas = null;
  if (s.cube === "s100") { if (Math.abs(h - C100.h_m) < 1e-9) meas = C100.d_m; }
  else { const i = C30.h_m.findIndex((v) => Math.abs(v - h) < 1e-9); if (i >= 0) meas = C30.d_m[i]; }
  return { h, c, d, reach, sq, lin, meas, ratio: reach / d };
}
const fmtD = (m) => (m >= 1000 ? num(m / 1000, m >= 10000 ? 0 : 2) + " km" : num(m, 0) + " m");

// drawing scales (DRAWN): heights 0.27 units a metre, the cube 0.75 units a metre, distance on a log ruler
const GY = -1.55, XT = -3.9, VS = 0.27, CS = 0.75;
const xOf = (d) => XT + 0.85 + 2.35 * Math.log10(Math.max(1, d) / 10);

export default {
  id: "1909-pole",
  title: { zh: "马可尼的杆子：越高越远", en: "Marconi's poles: the higher, the farther" },
  view: { pos: [0.4, 1.4, 11], target: [-0.45, 0.25, 0], fov: 32, min: 4.5, max: 22, half: [4.5, 2.3] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <line x1="20" y1="200" x2="380" y2="200" stroke="#5f5b53"/>
    <line x1="60" y1="200" x2="60" y2="70" stroke="#8a7a5a" stroke-width="6"/><rect x="44" y="44" width="32" height="32" fill="#d2d6dc" stroke="none"/>
    <line x1="300" y1="200" x2="300" y2="70" stroke="#8a7a5a" stroke-width="6"/><rect x="284" y="44" width="32" height="32" fill="#d2d6dc" stroke="none"/>
    <line x1="60" y1="210" x2="300" y2="210" stroke="#e8c15a" stroke-width="4"/>
    <g stroke="#9fd8ff" stroke-width="2"><path d="M100 200 A40 40 0 0 0 100 120"/><path d="M140 200 A80 80 0 0 0 140 40"/><path d="M180 200 A120 120 0 0 0 150 30"/></g>
    <rect x="316" y="186" width="40" height="10" fill="#cfe2ee" opacity="0.5" stroke="none"/><circle cx="350" cy="170" r="9" fill="#cfa64e" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "h", label: { zh: "杆高（两头一样高）", en: "Pole height (both ends alike)" }, min: 1, max: 12, step: 0.5, value: 8, fmt: (v) => num(v, 1) + " m" },
    { type: "seg", id: "cube", label: { zh: "杆顶的锡皮立方体", en: "Tin cube on top" }, value: "s30",
      options: [{ v: "s30", label: { zh: "边长约 30 厘米", en: "about 30 cm side" } }, { v: "s100", label: { zh: "边长 1 米", en: "1 m side" } }] },
    { type: "slider", id: "ld", label: { zh: "接收机离多远", en: "How far off the receiver stands" }, min: 1, max: 3.5, step: 0.01, value: Math.log10(300),
      fmt: (v) => fmtD(10 ** v) },
  ],
  readouts: [
    { id: "reach", label: { zh: "能收到的最远距离（他三组数的拟合）", en: "Farthest reach (fit to his three points)" }, cls: "gold" },
    { id: "meas", label: { zh: "马可尼量到的（演讲第 198 页）", en: "What Marconi measured (lecture p.198)" } },
    { id: "sq", label: { zh: "照高度的平方算", en: "If reach went as height squared" } },
    { id: "lin", label: { zh: "照高度的一次方算", en: "If reach went as height" } },
    { id: "rx", label: { zh: "接收机收到的信号比门槛", en: "Signal at the receiver over the threshold" } },
  ],
  read(s) {
    const ph = physics(s);
    return {
      reach: fmtD(ph.reach),
      meas: ph.meas != null ? fmtD(ph.meas) : zh("这个高度他没给数", "no figure for this height"),
      sq: fmtD(ph.sq),
      lin: fmtD(ph.lin),
      rx: "× " + num(ph.ratio, ph.ratio < 10 ? 2 : 0) + (ph.ratio >= 1 ? zh("，粉末粘住，电铃响", ": filings cling, the bell rings") : zh("，不够，没有反应", ": too weak, no response")),
    };
  },
  foot: {
    zh: "实测：马可尼的诺贝尔演讲（1909）第 198 页：边长约 30 厘米的锡皮立方体放在 2 米高的杆顶，30 米外收到信号。4 米，100 米。8 米，400 米。换成边长 100 厘米的立方体，8 米高，2,400 米。同一页的图 2、图 3 是这里画的装置：发射机一头接地，一头接到高处的导体。接收端的检波器（金属粉末管）也是一头接地，一头接天线。模型：两头一样高，收到的电压正比于两根天线高度的乘积除以距离，到检波器的门槛为止，所以最远距离随高度的平方涨。这里用他自己三组数的拟合（指数 1.87）。1 米的立方体只有一组数，假定指数相同（推断）。旁边两行是从他的第一组数出发，按平方和按一次方算的。画法：高度和距离用两把不同的尺，地面上的距离是对数刻度。立方体放大画。电波和粉末是示意。",
    en: "Measured: Marconi's Nobel lecture (1909), p.198: tin cubes of about 30 cm side on poles 2 m high, signals received at 30 m; 4 m, 100 m; 8 m, 400 m; with cubes of 100 cm side at 8 m, 2,400 m. Figs. 2 and 3 on the same page are the set drawn here: one side of the transmitter earthed, the other to a raised conductor; the receiver's coherer (a tube of metal filings) the same way. Model: both ends alike, the received voltage goes as the product of the two heights over the distance, up to the coherer's threshold, so the farthest reach goes as height squared; the lab uses the fit to his own three points (exponent 1.87). The 1 m cube has one point only; the same exponent is assumed (inferred). The two rows beside it start from his first point and scale as height squared and as height. Drawn: heights and distances on different rulers, the ground distance on a log scale; the cube enlarged; the waves and the filings are a sketch.",
  },

  create(ctx) {
    const { scene } = ctx;
    const wood = woodMat(), tin = tinMat(), brass = brassMat(), dark = darkMat(), copper = copperMat();
    scene.add(mesh(new THREE.BoxGeometry(9.6, 0.08, 2.2), std({ color: COL.EARTH, roughness: 0.95 }), -0.4, GY - 0.04, 0));
    // the log ruler along the ground, with Marconi's measured distances as gold ticks
    const tickMat = new THREE.MeshBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.6 });
    for (const [d, t] of [[10, "10 m"], [30, "30 m"], [100, "100 m"], [300, "300 m"], [1000, "1 km"], [3000, "3 km"]]) {
      scene.add(mesh(new THREE.BoxGeometry(0.02, 0.16, 0.02), tickMat, xOf(d), GY + 0.02, 0.95));
      const l = label(t, COL.CHALK, 0.22); l.position.set(xOf(d), GY - 0.25, 0.95); scene.add(l);
    }
    for (let d = 10; d <= 3000; d *= 10) for (let m = 2; m < 10; m++) if (d * m <= 3000) scene.add(mesh(new THREE.BoxGeometry(0.012, 0.07, 0.012), tickMat, xOf(d * m), GY, 0.95));
    const measTicks = [...C30.d_m.map((d) => ({ d, cube: "s30" })), { d: C100.d_m, cube: "s100" }].map((m) => {
      const o = mesh(new THREE.BoxGeometry(0.05, 0.3, 0.05), new THREE.MeshBasicMaterial({ color: COL.GOLD, transparent: true, opacity: 0.9 }), xOf(m.d), GY + 0.12, 0.95);
      scene.add(o); return { ...m, o };
    });
    const reachBar = rod(new THREE.MeshBasicMaterial({ color: COL.GOLD }), 0.025); scene.add(reachBar);
    const reachDot = glow(COL.GOLD, 0.45, 0.9); scene.add(reachDot);
    // a pole: mast, copper wire, tin cube, earth plate (a group moved as a whole)
    function pole() {
      const g = new THREE.Group(); scene.add(g);
      const mast = mesh(new THREE.CylinderGeometry(0.055, 0.065, 1, 12), wood), wire = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), copper), cube = mesh(new THREE.BoxGeometry(1, 1, 1), tin);
      g.add(mast, wire, cube, mesh(new THREE.BoxGeometry(0.5, 0.04, 0.5), dark, 0, GY - 0.3, 0));
      g.set = (x, h, side) => {
        const H = VS * h, cs = CS * side; g.position.x = x;
        mast.scale.y = H; mast.position.set(0, GY + H / 2, -0.08); wire.scale.y = H + 0.3; wire.position.set(0.07, GY - 0.3 + (H + 0.3) / 2, 0.02);
        cube.scale.setScalar(cs); cube.position.set(0, GY + H + cs / 2, 0); cube.rotation.y = 0.5;
      };
      return g;
    }
    const tx = pole(), rx = pole();
    // transmitter (Fig. 2): induction coil and its spark gap
    scene.add(mesh(new THREE.BoxGeometry(0.55, 0.32, 0.4), dark, XT - 0.55, GY + 0.16, 0.3));
    const coilM = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 16), copper, XT - 0.55, GY + 0.4, 0.3); coilM.rotation.z = Math.PI / 2; scene.add(coilM);
    scene.add(mesh(new THREE.SphereGeometry(0.06, 16, 12), brass, XT - 0.2, GY + 0.42, 0.3), mesh(new THREE.SphereGeometry(0.06, 16, 12), brass, XT - 0.04, GY + 0.42, 0.3));
    const sp = glow(COL.SPARK, 0.5, 0); sp.position.set(XT - 0.12, GY + 0.42, 0.33); scene.add(sp);
    // receiver (Fig. 3): the coherer (glass tube, two silver plugs, filings between) and a bell, at the foot of the receiving pole
    const rxG = new THREE.Group(); scene.add(rxG);
    const silver = std({ color: 0xc9ccd2, metalness: 0.75, roughness: 0.3 });
    const tube = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.8, 20, 1, true), glassMat(0.3)); tube.rotation.z = Math.PI / 2; rxG.add(tube);
    for (const x of [-0.2, 0.2]) { const p = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.28, 16), silver, x, 0, 0); p.rotation.z = Math.PI / 2; rxG.add(p); }
    const NF = 27, fil = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.014, 0.014), std({ color: 0x9a9da3, metalness: 0.7, roughness: 0.45 }), NF); rxG.add(fil);
    const bell = mesh(new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), brass, 0.65, 0.22, 0); rxG.add(bell);
    const bellGlow = glow(COL.GOLD, 0.8, 0); bellGlow.position.set(0.65, 0.3, 0.05); rxG.add(bellGlow);
    const loose = [], chain = []; let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < NF; i++) { loose.push([-0.05 + 0.1 * rnd(), -0.058 + 0.02 * rnd(), -0.04 + 0.08 * rnd(), rnd() * 3]); chain.push([-0.055 + 0.11 * ((i % 9) / 8), -0.03 + 0.03 * Math.floor(i / 9), 0, 0]); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pv = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), ax = new THREE.Vector3(0, 0, 1);
    // wavefronts: quarter circles standing on the ground, moving out at a constant speed on the log ruler (DRAWN)
    const NFR = [6, 9, 12][ctx.tier] ?? 9, fronts = [...Array(NFR)].map(() => { const f = front(COL.WAVE, 0.02, 0.95, 32); scene.add(f); return f; });
    const emits = [], emitT = new Map(); let cohere = 0, ring = 0, lastHit = -1;
    const DOT = 0.2, CYC = 6 * DOT + 1.6, SPEED = 1.25;         // Morse S: three dots, then a pause; each dot is a spark and one front
    return {
      update(dt, t, s) {
        const ph = physics(s), xr = xOf(ph.d);
        const hd = Math.min(ph.h, 12); tx.set(XT, hd, ph.c.side); rx.set(xr, hd, ph.c.side);
        rxG.position.set(xr + 0.6, GY + 0.16, 0.45); rxG.scale.setScalar(1.35);
        const xR = Math.min(xOf(ph.reach), 3.7); reachBar.set([XT, GY + 0.05, 0.95], [xR, GY + 0.05, 0.95]); reachDot.position.set(xR, GY + 0.05, 0.95);
        const cube = s.cube === "s100" ? "s100" : "s30";
        for (const m of measTicks) { const on = m.cube === cube; m.o.material.opacity = on ? (ph.meas === m.d ? 1 : 0.55) : 0.1; m.o.scale.y = on && ph.meas === m.d ? 1.7 : 1; }
        const c0 = t % CYC, k = Math.floor(c0 / (2 * DOT)), on = k < 3 && c0 % (2 * DOT) < DOT;
        sp.material.opacity = on ? 0.6 + 0.4 * Math.sin(t * 90) ** 2 : 0;
        const id = Math.floor(t / CYC) * 3 + k;
        if (on && emits[emits.length - 1] !== id) { emits.push(id); emitT.set(id, t); }
        while (emits.length > NFR) emitT.delete(emits.shift());
        fronts.forEach((f, i) => {
          const e = emits[i]; if (e == null) { f.visible = false; return; }
          const r = 0.15 + SPEED * (t - emitT.get(e)), xF = XT + r;
          const dist = 10 ** ((xF - XT - 0.85) / 2.35 + 1), strength = ph.reach / Math.max(dist, 1);
          f.put(XT, GY, r, xF > 4.2 ? 0 : clamp(0.65 + 0.35 * Math.log10(strength), 0.06, 0.95) * clamp((7.5 - r) / 2.5, 0, 1));
          if (xF >= xr && e > lastHit) { lastHit = e; if (ph.ratio >= 1) { cohere = 1; ring = 1; } }
        });
        // coherer: the filings chain while a signal holds, then the tapper shakes them loose again
        cohere = Math.max(0, cohere - dt * 0.9); ring = Math.max(0, ring - dt * 2.2);
        const u = clamp(cohere * 1.6, 0, 1);
        for (let i = 0; i < NF; i++) {
          const a = loose[i], b = chain[i];
          pv.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u); q.setFromAxisAngle(ax, a[3] * (1 - u)); m4.compose(pv, q, one); fil.setMatrixAt(i, m4);
        }
        fil.instanceMatrix.needsUpdate = true;
        bellGlow.material.opacity = 0.9 * ring; bell.rotation.z = 0.25 * ring * Math.sin(t * 40);
      },
    };
  },
};
