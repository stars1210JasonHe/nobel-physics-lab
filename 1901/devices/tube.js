// 1901 lab, device "tube": the discharge tube and the edge of its spectrum (film, section 4).  Electrons leave the cathode, gain at
// most eV from the voltage, and hit the glass at the far end; there they brake and give off X-rays.  No photon carries more than eV,
// so the spectrum stops at a sharp edge: lambda_min = hc/eV.  Numbers: ../physics.js (built from ../physics.json, checked by
// ../verify_lab.py).  Look: the film's section 4 (glass outline, blue electrons, green glow where they hit, gold photons and edge).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, sci, dots, tubeMesh, label } from "./kit.js";

const K = P.constants, VIS = P.visible_nm;
const HC = (K.h_J_s * K.c_m_s) / K.e_C * 1e9;                         // 1239.84 eV nm
const KV_MAX = 150;
const beta = (kv) => Math.sqrt(1 - 1 / (1 + kv / K.me_c2_keV) ** 2);
const newton = (kv) => Math.sqrt((2 * kv) / K.me_c2_keV);
const zh = (a, b) => (LANG === "zh" ? a : b);
const kvOf = (s) => Math.max(5, Math.min(KV_MAX, +s.kv || 30));
const round2 = (x) => { const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };

export default {
  id: "1901-tube",
  title: { zh: "管子的电压和 X 射线的最短波长", en: "The tube's voltage and the shortest X-ray wavelength" },
  view: { pos: [0.3, 1.5, 12], target: [-1.0, 0.85, 0], fov: 32, min: 4, max: 28, half: [4.5, 3.6] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <path d="M40 160 L70 160 L95 150 L300 140 Q330 160 300 180 L95 170 L70 160" stroke="#ede6d6" stroke-opacity="0.55"/>
    <g fill="#9fd3ff"><circle cx="120" cy="160" r="3"/><circle cx="170" cy="159" r="3"/><circle cx="220" cy="161" r="3"/><circle cx="265" cy="160" r="3"/></g>
    <circle cx="312" cy="160" r="9" fill="#78eb8c" opacity="0.5"/>
    <line x1="60" y1="100" x2="360" y2="100" stroke="#ede6d6" stroke-opacity="0.5"/>
    <path d="M60 100 L60 30 L200 100 Z" fill="#c9a44c" fill-opacity="0.35" stroke="#c9a44c"/><line x1="200" y1="22" x2="200" y2="104" stroke="#c9a44c" stroke-width="3"/></svg>`,
  controls: [
    { type: "slider", id: "kv", label: { zh: "管子两端的电压", en: "Voltage across the tube" }, min: 5, max: KV_MAX, step: 1, value: 30, fmt: (v) => v + " kV" },
    { type: "toggle", id: "classical", value: false, label: { zh: "换成经典物理的预期", en: "Show what classical physics expects" },
      labelOn: { zh: "经典预期：谱没有边（再点一下回来）", en: "Classical: no edge (tap to go back)" } },
  ],
  readouts: [
    { id: "lam", label: { zh: "最短波长 λ_min = hc/eV", en: "Shortest wavelength λ_min = hc/eV" }, cls: "gold" },
    { id: "nu", label: { zh: "光子最大能量 · 最高频率", en: "Largest photon energy · highest frequency" } },
    { id: "v", label: { zh: "电子打到玻璃时的速度", en: "Electron speed when it hits the glass" } },
    { id: "vis", label: { zh: "可见光（400 到 700 nm）比它长", en: "Visible light (400 to 700 nm) is longer by" } },
  ],
  read(s) {
    const kv = kvOf(s), lam = HC / (kv * 1e3), nu = (kv * 1e3 * K.e_C) / K.h_J_s, b = beta(kv), bn = newton(kv);
    const v = zh(`${b.toFixed(3)} c（按牛顿力学算是 ${bn.toFixed(3)} c，高 ${(100 * (bn / b - 1)).toFixed(1)} %）`,
      `${b.toFixed(3)} c (Newton's formula: ${bn.toFixed(3)} c, ${(100 * (bn / b - 1)).toFixed(1)} % too high)`);
    if (s.classical) return { lam: zh("没有下限", "no lower limit"), nu: zh("没有上限", "no upper limit"), v, vis: "–" };
    return {
      lam: lam.toPrecision(3) + " nm",
      nu: `${kv} keV · ${sci(nu, 3)} Hz`,
      v,
      vis: `${round2(VIS.lo / lam).toLocaleString("en-US")} – ${round2(VIS.hi / lam).toLocaleString("en-US")} ×`,
    };
  },
  foot: {
    zh: "电子从阴极出发，经过电压 V，到玻璃时的动能最多是 eV。一个光子带走的能量不会超过它，所以 hν ≤ eV，λ ≥ hc/eV。三个常数取 CODATA 2018 的值，hc = 1239.84 eV·nm。电子的速度按相对论算，K = (γ − 1)m<sub>e</sub>c<sup>2</sup>。1915 年 Duane 和 Hunt 精确量出了这道边。谱的形状画成从低能到 eV 的一条斜直线（Kramers 的厚靶规律），只是示意，没有算玻璃的吸收，也没有特征谱线，纵轴没有单位。“经典预期”那条灰线也只是示意，它没有边。伦琴 1895 年的管子没有金属靶，X 射线从阴极射线打到的那块玻璃发出（论文第 12 节）。画面上的速度和大小都不按比例。",
    en: "An electron leaves the cathode and crosses the voltage V; when it reaches the glass its kinetic energy is at most eV, and no photon can carry more, so hν ≤ eV and λ ≥ hc/eV. h, c, e from CODATA 2018, hc = 1239.84 eV·nm; the electron's speed from relativity, K = (γ − 1)m<sub>e</sub>c<sup>2</sup>. Duane and Hunt measured this edge precisely in 1915. The spectrum's shape is drawn as a straight line falling to zero at eV (Kramers' rule for a thick target), a sketch only: no absorption in the glass, no characteristic lines, no unit on the vertical axis. The grey 'classical' curve is a sketch too; it has no edge. Röntgen's 1895 tube had no metal target: the X-rays came from the glass where the cathode rays struck (his §12). The electrons' speed on screen, the dots' size and the chart's height are not to scale.",
  },

  create(ctx) {
    const { scene } = ctx;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const X0 = -4.6, KT = 0.42;                                      // the tube: neck tip at X0, scale of the film's outline
    const glass = new THREE.MeshStandardMaterial({ color: COL.CHALK, transparent: true, opacity: 0.14, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide });
    const tube = tubeMesh(KT, glass); tube.mesh.position.x = X0; scene.add(tube.mesh);
    const rim = new THREE.LineBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.45 });
    { const top = [], bot = []; for (let x = 0; x <= tube.LEN; x += tube.LEN / 120) { top.push(new THREE.Vector3(X0 + x, tube.r(x), 0)); bot.push(new THREE.Vector3(X0 + x, -tube.r(x), 0)); }
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(top), rim)); scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(bot), rim)); }
    const metal = std({ color: 0xa8a8a8, metalness: 0.85, roughness: 0.35 });
    const XC = X0 + tube.XC, XE = X0 + tube.LEN;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 24), metal); disc.rotation.z = Math.PI / 2; disc.position.x = XC; scene.add(disc);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, tube.XC + 0.2, 8), metal); rod.rotation.z = Math.PI / 2; rod.position.x = X0 + (tube.XC - 0.2) / 2; scene.add(rod);
    // the side arm with the anode, below the body
    const XS = X0 + tube.XS, rS = tube.r(tube.XS);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.75, 20, 1, true), glass); arm.position.set(XS, -rS - 0.3, 0); scene.add(arm);
    const anode = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8), metal); anode.position.set(XS, -rS - 0.4, 0); scene.add(anode);
    // high voltage: wires to a box underneath
    const wire = new THREE.LineBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.55 });
    const YB = -1.55;
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(X0 - 0.1, 0, 0), new THREE.Vector3(X0 - 0.3, 0, 0), new THREE.Vector3(X0 - 0.3, YB, 0), new THREE.Vector3(-1.9, YB, 0)]), wire));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(XS, -rS - 0.75, 0), new THREE.Vector3(XS, YB, 0), new THREE.Vector3(0.1, YB, 0)]), wire));
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.5, 0.7), std({ color: COL.DARK, roughness: 0.7 })); box.position.set(-0.9, YB - 0.05, 0); scene.add(box);
    const kvTag = label("30 kV", 0.3, "#c9a44c"); kvTag.position.set(-0.9, YB - 0.55, 0.4); scene.add(kvTag);
    // the green glow where the electrons hit
    const glowMat = new THREE.MeshBasicMaterial({ color: COL.GLASS_GLOW, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), glowMat); glow.scale.set(0.35, 1, 1); glow.position.set(XE - 0.18, 0, 0); scene.add(glow);
    // electrons (blue) and photons (gold)
    const NE_ = [40, 80, 130][ctx.tier] || 80, NEM = 130, NPH = 60;
    const el = dots(NEM, 0.12), ph = dots(NPH, 0.22); scene.add(el); scene.add(ph);
    const ep = el.geometry.attributes.position.array, ec = el.geometry.attributes.color.array, pp = ph.geometry.attributes.position.array, pc = ph.geometry.attributes.color.array;
    let seed = 1895; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const blue = new THREE.Color(COL.ELEC), gold = new THREE.Color(COL.GOLD);
    const ACC = 0.5;                                     // DRAWN: the voltage drop sits near the cathode (cathode dark space), then the electron coasts
    const E_ = [], PH = [];
    const spawnE = (k, scatter) => { const a = (rnd() - 0.5) * 2 * 0.12, b = (rnd() - 0.5) * 2 * 0.12; E_[k] = { s: scatter ? rnd() * (XE - XC) : 0, ay: Math.tan(a), az: Math.tan(b), y0: (rnd() - 0.5) * 0.2, z0: (rnd() - 0.5) * 0.2 }; };
    for (let k = 0; k < NEM; k++) spawnE(k, true);
    for (let k = 0; k < NPH; k++) PH[k] = { t: 9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    let iph = 0, nE = NE_;
    // the spectrum chart above the tube, painted on a canvas
    const CW = 1024, CH = 440, cv = document.createElement("canvas"); cv.width = CW; cv.height = CH; const g = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const chart = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8 * CH / CW), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    chart.position.set(-0.75, 2.55, 0); scene.add(chart);
    let last = "";
    function paint(kv, cl) {
      const key = kv + "|" + cl; if (key === last) return; last = key;
      g.clearRect(0, 0, CW, CH);
      const L = 70, Rr = CW - 40, B = CH - 100, Tp = 30, xs = (e) => L + ((Rr - L) * e) / KV_MAX, ys = (f) => B - (B - Tp) * f;
      const F = (px) => `${px}px Georgia, "Songti SC", "Noto Serif SC", serif`; g.font = F(34); g.textBaseline = "alphabetic";
      // axes
      g.strokeStyle = "rgba(237,230,214,0.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(L, Tp - 10); g.lineTo(L, B); g.lineTo(Rr + 10, B); g.stroke();
      g.fillStyle = "rgba(237,230,214,0.85)";
      for (let e = 0; e <= KV_MAX; e += 50) { g.beginPath(); g.moveTo(xs(e), B); g.lineTo(xs(e), B + 10); g.stroke(); g.fillText(String(e), xs(e) - (e ? 28 : 10), B + 42); }
      g.font = F(30); g.textAlign = "right"; g.fillText(zh("光子能量 hν（keV）", "photon energy hν (keV)"), Rr + 10, B + 84); g.textAlign = "left";
      g.save(); g.translate(L - 18, B); g.rotate(-Math.PI / 2); g.fillText(zh("光子数（示意）", "photons (sketch)"), 0, 0); g.restore();
      if (cl) {            // DRAWN: a smooth hump with no edge
        g.setLineDash([10, 8]); g.strokeStyle = "rgba(160,160,168,0.95)"; g.lineWidth = 3; g.beginPath();
        for (let e = 0; e <= KV_MAX; e += 1) { const f = (kv / KV_MAX) * 0.95 * Math.exp(-e / (0.45 * kv + 6)); e ? g.lineTo(xs(e), ys(f)) : g.moveTo(xs(e), ys(f)); }
        g.stroke(); g.setLineDash([]);
        g.fillStyle = "rgba(200,200,205,0.9)"; g.fillText(zh("经典预期：没有边（示意）", "classical: no edge (sketch)"), xs(Math.min(kv, 70)) + 20, Tp + 40);
        tex.needsUpdate = true; return;
      }
      // Kramers: photons per energy interval fall linearly to zero at eV (DRAWN shape; height grows with V)
      const h = (kv / KV_MAX) * 0.95;
      g.beginPath(); g.moveTo(xs(0), B); g.lineTo(xs(0), ys(h)); g.lineTo(xs(kv), B); g.closePath();
      g.fillStyle = "rgba(201,164,76,0.32)"; g.fill(); g.strokeStyle = "#c9a44c"; g.lineWidth = 3; g.stroke();
      g.strokeStyle = "#c9a44c"; g.lineWidth = 6; g.beginPath(); g.moveTo(xs(kv), Tp); g.lineTo(xs(kv), B); g.stroke();
      g.fillStyle = "#c9a44c"; g.font = F(40); const left = kv > 95, tx = left ? xs(kv) - 16 : xs(kv) + 16;
      g.textAlign = left ? "right" : "left";
      g.fillText(`eV = ${kv} keV`, tx, Tp + 36); g.fillText(`λmin = ${(HC / (kv * 1e3)).toPrecision(3)} nm`, tx, Tp + 82); g.textAlign = "left";
      tex.needsUpdate = true;
    }
    let lastKv = -1;
    return {
      setTier(t) { nE = [40, 80, 130][t] || 40; },
      update(dt, t, s) {
        const kv = kvOf(s), b = beta(kv);
        paint(kv, !!s.classical);
        if (kv !== lastKv) { lastKv = kv; kvTag.material.map.dispose(); const nt = label(`${kv} kV`, 0.3, "#c9a44c"); kvTag.material.map = nt.userData.tex; kvTag.scale.copy(nt.scale); nt.material.dispose(); }
        const vmax = 7.5 * b;                                           // DRAWN speed, proportional to the true v
        const run = XE - XC - 0.25;
        for (let k = 0; k < NEM; k++) {
          const q = E_[k], o = 3 * k;
          if (k >= nE) { ec[o] = ec[o + 1] = ec[o + 2] = 0; continue; }
          const v = q.s < ACC ? vmax * Math.sqrt(Math.max(0.04, q.s / ACC)) : vmax;
          q.s += v * dt;
          const lim = run - 2.5 * (Math.abs(q.ay) + Math.abs(q.az));
          if (q.s >= lim) {
            if (rnd() < 0.35) {            // a photon from the hit point, mostly forward (DRAWN)
              const P_ = PH[iph = (iph + 1) % NPH], th = (rnd() - 0.5) * 2.4, phi = rnd() * 2 * Math.PI;
              P_.t = 0; P_.x = XC + q.s; P_.y = q.y0 + q.ay * q.s; P_.z = q.z0 + q.az * q.s;
              P_.vx = 6 * Math.cos(th); P_.vy = 6 * Math.sin(th) * Math.cos(phi); P_.vz = 6 * Math.sin(th) * Math.sin(phi);
            }
            spawnE(k, false);
          }
          ep[o] = XC + q.s; ep[o + 1] = q.y0 + q.ay * q.s; ep[o + 2] = q.z0 + q.az * q.s;
          const a = Math.min(1, 0.35 + q.s / ACC);
          ec[o] = blue.r * a; ec[o + 1] = blue.g * a; ec[o + 2] = blue.b * a;
        }
        for (let k = 0; k < NPH; k++) {
          const P_ = PH[k], o = 3 * k;
          P_.t += dt; const a = Math.max(0, 1 - P_.t / 0.7);
          pp[o] = P_.x + P_.vx * P_.t; pp[o + 1] = P_.y + P_.vy * P_.t; pp[o + 2] = P_.z + P_.vz * P_.t;
          pc[o] = gold.r * a * 1.4; pc[o + 1] = gold.g * a * 1.4; pc[o + 2] = gold.b * a * 1.4;
        }
        el.geometry.attributes.position.needsUpdate = el.geometry.attributes.color.needsUpdate = true;
        ph.geometry.attributes.position.needsUpdate = ph.geometry.attributes.color.needsUpdate = true;
        glowMat.opacity += (Math.min(0.55, 0.25 + 0.3 * kv / KV_MAX) - glowMat.opacity) * Math.min(1, dt * 3);
      },
    };
  },
};
