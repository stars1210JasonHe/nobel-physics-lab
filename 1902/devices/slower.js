// 1902 lab, device "slower": a Zeeman slower for sodium (the film's section 9; Phillips, Nobel lecture 1997, pp. 204-205, "Zeeman cooling").
// Atoms leave an oven and fly into a laser beam that pushes against them.  A falling magnetic field shifts the atoms' line (the Zeeman
// effect) so that it follows the Doppler shift as they slow down, and the laser keeps pushing.  The reader sets the entry speed, the exit
// speed, how hard the design pushes (a fraction of the largest possible push) and can switch the field off.
// Numbers: ./zeeman.js, ../physics.js (built from ../physics.json, checked by ../verify_lab.py, part 7).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { lambdaVac, landeG } from "./zeeman.js";

const zh = () => LANG === "zh";
const K = P.constants, NA = P.sodium_atom, CY = P.slower_cycle;
const M = NA.atomic_weight * NA.u_kg, LAM = lambdaVac("Na_D2") * 1e-9, A = P.lines.Na_D2.A_per_s;
const DG = landeG(CY.upper.L, CY.upper.S, CY.upper.J) * CY.upper.mJ - landeG(CY.lower.L, CY.lower.S, CY.lower.J) * CY.lower.mJ;   // = 1
const AMAX = K.h_J_s * A / (2 * M * LAM), VREC = K.h_J_s / (M * LAM), CAP = A * LAM / (4 * Math.PI);
function physics(s) {
  const vf = Math.min(s.vf, s.v0 - 10), a = s.eta * AMAX;
  const L = (s.v0 ** 2 - vf ** 2) / (2 * a), T = (s.v0 - vf) / a;
  const B0 = (s.v0 - vf) / LAM / (K.muB_over_h_Hz_per_T * DG);
  return { vf, a, L, T, B0, dop: (s.v0 - vf) / LAM, N: (s.v0 - vf) / VREC };
}
const grp = (n) => Math.round(n).toLocaleString("en-US").replace(/,/g, " ");

export default {
  id: "1902-slower",
  title: { zh: "塞曼减速器：用磁场追上多普勒效应", en: "Zeeman slower: a magnetic field keeps up with the Doppler shift" },
  view: { pos: [1.0, 3.2, 13], target: [0.45, 0.5, 0], fov: 32, min: 5, max: 34, half: [7.2, 2.6] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <rect x="20" y="95" width="50" height="50" fill="#3a2e24" stroke="#ff8a3a"/><rect x="80" y="108" width="250" height="24" fill="#cfe2ee" fill-opacity="0.08" stroke="#cfe2ee" stroke-opacity="0.4"/>
    <g stroke="#b87333" stroke-width="3">${[86, 92, 98, 104, 111, 118, 126, 135, 145, 156, 169, 184, 202, 224, 252, 290].map((x) => `<line x1="${x}" y1="100" x2="${x}" y2="140"/>`).join("")}</g>
    <line x1="80" y1="120" x2="380" y2="120" stroke="#ff5040" stroke-width="3" stroke-opacity="0.6"/><rect x="340" y="104" width="44" height="32" fill="#2c2d33"/>
    <g fill="#c9a44c">${[100, 140, 175, 205, 232, 255, 275, 292, 306].map((x) => `<circle cx="${x}" cy="120" r="4"/>`).join("")}</g>
    <path d="M85 70 Q 200 70 300 95" stroke="#c9a44c" stroke-width="2"/></svg>`,
  controls: [
    { type: "slider", id: "v0", label: { zh: "原子进来的速度", en: "Speed of the atoms going in" }, min: 200, max: 1200, step: 10, value: 900, fmt: (v) => `${v} m/s` },
    { type: "slider", id: "vf", label: { zh: "出来的速度（定了激光的频率）", en: "Speed coming out (sets the laser's frequency)" }, min: 10, max: 150, step: 5, value: 30, fmt: (v) => `${v} m/s` },
    { type: "slider", id: "eta", label: { zh: "推力用到最大推力的几成", en: "Push used, as a share of the largest push" }, min: 0.2, max: 0.9, step: 0.05, value: 0.5, fmt: (v) => `${Math.round(v * 100)} %` },
    { type: "toggle", id: "field", value: true, label: { zh: "打开磁场", en: "Switch the field on" },
      labelOn: { zh: "磁场开着（点一下关掉）", en: "Field on (tap to switch off)" } },
  ],
  readouts: [
    { id: "L", label: { zh: "减速器的长度", en: "Length of the slower" }, cls: "gold" },
    { id: "B", label: { zh: "入口处的磁场（出口处为 0）", en: "Field at the entrance (0 at the exit)" } },
    { id: "dop", label: { zh: "磁场要补上的多普勒频移", en: "Doppler shift the field makes up" } },
    { id: "n", label: { zh: "每个原子吸收的光子 · 用时", en: "Photons per atom · time inside" } },
    { id: "what", label: { zh: "激光做了什么", en: "What the laser does" } },
  ],
  read(s) {
    const ph = physics(s);
    return {
      L: `${ph.L.toFixed(2)} m`,
      B: `${(ph.B0 * 1e4).toFixed(0)} G (${ph.B0.toFixed(3)} T)`,
      dop: `${(ph.dop / 1e9).toFixed(2)} GHz`,
      n: `${grp(ph.N)} · ${(ph.T * 1e3).toFixed(2)} ms`,
      what: s.field ? (zh() ? `每个原子从 ${s.v0} 减到 ${ph.vf} m/s` : `slows every atom from ${s.v0} to ${ph.vf} m/s`)
        : (zh() ? `只推得动 ${ph.vf} ± ${CAP.toFixed(1)} m/s 的原子，其余以 ${s.v0} m/s 飞过` : `pushes only atoms at ${ph.vf} ± ${CAP.toFixed(1)} m/s; the rest fly through at ${s.v0} m/s`),
    };
  },
  foot: {
    zh: "原理：菲利普斯 1997 年诺贝尔演讲第 204–205 页（用磁场改变原子能级的间隔，让它和固定频率的激光一直共振，即塞曼冷却）。图 4 是塞曼减速器的示意图。演讲里的数没有用。这里的数都是算的：钠 D₂ 线（NIST 原子光谱数据库：真空波长 589.158 nm，跃迁速率 A = 6.16 × 10⁷ s⁻¹），用两端都是最大磁量子数的那对能级，谱线每特斯拉移动 (g′m′ − gm)·μ<sub>B</sub>/h = 1 × 14.0 GHz（CODATA 2022）。最大推力 hA/(2mλ) = 9.07 × 10⁵ m/s²，每吸收一个光子速度减 h/(mλ) = 2.95 cm/s。钠原子的质量取 IUPAC 原子量（未核）。共振条件：磁场引起的频移 = (v − v<sub>出</sub>)/λ，匀减速时 v(x) = √(v<sub>入</sub>² − 2ax)。没磁场时激光只推得动速度在 v<sub>出</sub> ± Aλ/4π 之内的原子。没有算超精细结构，也没有算原子速度的分布和横向的散开。管子画成固定长度，线圈的疏密按 B(x) 的形状画，上方金线是 B(x)。原子的个数、大小和速度（按真实时间放慢）都是示意。",
    en: "Principle: Phillips, Nobel lecture 1997, pp. 204–205 (use a magnetic field to change the atoms' level separation so as to keep them in resonance with the fixed-frequency laser: Zeeman cooling); Fig. 4 is a sketch of a Zeeman slower. No number is taken from the lecture; all are computed here: sodium D₂ (NIST Atomic Spectra Database: vacuum wavelength 589.158 nm, transition rate A = 6.16 × 10⁷ s⁻¹), on the pair of levels with the largest magnetic quantum numbers, whose line moves by (g′m′ − gm)·μ<sub>B</sub>/h = 1 × 14.0 GHz per tesla (CODATA 2022). The largest push hA/(2mλ) = 9.07 × 10⁵ m/s²; each photon slows the atom by h/(mλ) = 2.95 cm/s; the sodium mass from its IUPAC atomic weight (not yet checked). Resonance: the field's shift = (v − v<sub>out</sub>)/λ; at constant deceleration v(x) = √(v<sub>in</sub>² − 2ax). Without the field the laser pushes only atoms within v<sub>out</sub> ± Aλ/4π. Not included: hyperfine structure, the spread of speeds from the oven, the beam spreading sideways. The tube is drawn at a fixed length, the coil spacing follows the shape of B(x), the gold line above is B(x); the number, size and speed of the atoms (slowed from real time) are a sketch.",
  },

  create(ctx) {
    const { scene } = ctx;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
    const X0 = -4, X1 = 4, LD = X1 - X0;
    // oven, tube, laser
    scene.add(mesh(new THREE.BoxGeometry(1.2, 1.4, 1.4), std({ color: 0x3a2e24, roughness: 0.8 }), X0 - 1.3, 0, 0));
    const ovenGlow = mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ color: 0xff8a3a }), X0 - 0.69, 0, 0); ovenGlow.rotation.y = Math.PI / 2; scene.add(ovenGlow);
    const nozzle = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 16), std({ color: 0x55565c, metalness: 0.7, roughness: 0.4 }), X0 - 0.45, 0, 0); nozzle.rotation.z = Math.PI / 2; scene.add(nozzle);
    const tube = mesh(new THREE.CylinderGeometry(0.32, 0.32, LD, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfe2ee, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0);
    tube.rotation.z = Math.PI / 2; scene.add(tube);
    scene.add(mesh(new THREE.BoxGeometry(1.0, 0.7, 0.7), std({ color: 0x2c2d33, roughness: 0.7 }), X1 + 2.3, 0, 0));
    const laser = mesh(new THREE.CylinderGeometry(0.09, 0.09, X1 + 1.8 - (X0 - 0.2), 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xff5040, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }), (X1 + 1.8 + X0 - 0.2) / 2, 0, 0);
    laser.rotation.z = Math.PI / 2; scene.add(laser);
    // coils: NC rings, spaced so that their density follows B(x); and B(x) drawn as a gold line above the tube
    const NC = [24, 36, 48][ctx.tier];
    const copper = std({ color: 0xb87333, metalness: 0.8, roughness: 0.45 }), copperOff = std({ color: 0x4a3828, metalness: 0.5, roughness: 0.7 });
    const rings = []; for (let i = 0; i < NC; i++) { const r = mesh(new THREE.TorusGeometry(0.5, 0.04, 6, 32), copper); r.rotation.y = Math.PI / 2; scene.add(r); rings.push(r); }
    const NB = 80, bGeo = new THREE.BufferGeometry(); bGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NB * 3), 3));
    const bLine = new THREE.Line(bGeo, new THREE.LineBasicMaterial({ color: 0xc9a44c })); bLine.frustumCulled = false; scene.add(bLine);
    const bLab = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d"); g.font = "italic 40px Georgia, serif"; g.fillStyle = "#c9a44c"; g.textBaseline = "middle"; g.fillText("B(x)", 8, 34);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.set(0.9, 0.45, 1); sp.position.set(X0 - 0.55, 1.85, 0); scene.add(sp); return sp; })();
    const bAxis = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(X0, 0.85, 0), new THREE.Vector3(X1, 0.85, 0)]), new THREE.LineBasicMaterial({ color: 0xc9a44c, transparent: true, opacity: 0.3 })); scene.add(bAxis);
    // atoms
    const NAT = [40, 70, 100][ctx.tier];
    const atomsOn = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 10, 8), std({ color: 0xc9a44c, emissive: 0xffd070, emissiveIntensity: 1.0 }), NAT);
    const atomsDim = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 10, 8), std({ color: 0x8a7a50, emissive: 0x000000, roughness: 0.6 }), NAT);
    atomsOn.frustumCulled = atomsDim.frustumCulled = false; scene.add(atomsOn); scene.add(atomsDim);
    let seed = 1902; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const off = Array.from({ length: NAT }, () => rnd()), jy = Array.from({ length: NAT }, () => (rnd() - 0.5) * 0.3), jz = Array.from({ length: NAT }, () => (rnd() - 0.5) * 0.3);
    const m4 = new THREE.Matrix4();
    let key = "";
    const TD = 4.0, PD = 6.5;                    // drawn seconds for the slowing (field on); one cycle of the drawn stream
    return {
      update(dt, t, s) {
        const ph = physics(s), v0 = s.v0, vf = ph.vf;
        const Bx = (u) => { const v = Math.sqrt(Math.max(vf * vf, v0 * v0 - 2 * ph.a * u * ph.L)); return (v - vf) / (v0 - vf); };   // B(x)/B0 at u = x/L
        const k = JSON.stringify([v0, vf, s.eta, s.field]);
        if (k !== key) {
          key = k;
          // ring positions: equal steps of the integral of B(x)
          const cum = [0]; const n = 400; for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + Bx((i - 0.5) / n));
          for (let j = 0; j < NC; j++) { const want = cum[n] * (j + 0.5) / NC; let i = 1; while (i < n && cum[i] < want) i++; rings[j].position.x = X0 + LD * i / n; rings[j].material = s.field ? copper : copperOff; }
          const a = bGeo.attributes.position; for (let i = 0; i < NB; i++) { const u = i / (NB - 1); a.setXYZ(i, X0 + LD * u, 0.85 + 1.0 * Bx(u), 0); } a.needsUpdate = true;
          bLine.visible = bAxis.visible = bLab.visible = !!s.field;
        }
        const tauEnd = ph.T, scale = tauEnd / TD;                  // real seconds per drawn second
        let nOn = 0, nDim = 0;
        for (let i = 0; i < NAT; i++) {
          const td = ((t + off[i] * PD) % PD), tau = td * scale;
          let xr;
          if (s.field) xr = tau < tauEnd ? v0 * tau - 0.5 * ph.a * tau * tau : ph.L + vf * (tau - tauEnd);
          else xr = v0 * tau;
          const xd = X0 + LD * xr / ph.L;
          if (xd > X1 + 1.6) continue;
          m4.makeTranslation(xd, jy[i], jz[i]);
          if (s.field && xd < X1) atomsOn.setMatrixAt(nOn++, m4); else atomsDim.setMatrixAt(nDim++, m4);
        }
        atomsOn.count = nOn; atomsDim.count = nDim; atomsOn.instanceMatrix.needsUpdate = true; atomsDim.instanceMatrix.needsUpdate = true;
      },
    };
  },
};
