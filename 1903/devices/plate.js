// 1903 lab, device "plate": Becquerel's photographic plate (1896).  Film clips 1a/1/1b (the salt on a plate wrapped in black paper, in
// the sun and in the drawer, the copper cross), the black paper in cross-section (seg 5 beat 10), the uranium chain (beat 11) and the
// silver grains (beat 12) are one apparatus here: the parcel cut open, the salt on top, the rays going down, the developed plate behind.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, sci, fix, mats, mesh, box, glow, points, segments, rng } from "./kit.js";

const N = P.nuclides, C = P.constants, PL = P.plate, LN2 = Math.LN2;
// alphas per second from 1 g of natural uranium, U-238 alone (abundances are atom fractions)
const M_NAT = ["U238", "U234", "U235"].reduce((m, k) => m + N[k].abundance_pct / 100 * N[k].mass_u, 0);
const A238 = (LN2 / N.U238.T_s) * C.N_A * (N.U238.abundance_pct / 100) / M_NAT;
const grown = (days) => 1 - Math.pow(2, -(days * C.day_s) / N.Th234.T_s);            // Th-234 (and Pa-234m with it) back after purification
const E_A = N.U238.Qa_MeV * N.Th234.mass_u / (N.Th234.mass_u + N.He4.mass_u);          // 4.198 MeV
const E_B = N.Pa234m.Qb_ground_MeV + N.Pa234m.isomer_MeV;                              // 2.268 MeV
const R_air = (E) => 0.31 * Math.pow(E, 1.5);                                          // Bragg-Kleeman (INFERRED)
const R_alpha = (E, A) => 0.56 * Math.cbrt(A) * R_air(E);                              // mg/cm2
const R_beta = (E) => 0.412 * Math.pow(E, 1.265 - 0.0954 * Math.log(E));               // Katz-Penfold, g/cm2 (INFERRED)
const AL = PL.aluminium_mm / 10 * PL.aluminium_density_g_cm3 * 1000;                   // 540 mg/cm2
const WRAP = { paper: PL.paper_mg_cm2, al: PL.paper_mg_cm2 + AL };

function physics(s) {
  const f = grown(Math.max(0, s.days)), beta = A238 * f;
  return { f, beta, total: beta * Math.max(0, s.h) * 3600, ra: s.wrap === "al" ? R_alpha(E_A, PL.alpha_range_rule.A_Al) : R_alpha(E_A, PL.alpha_range_rule.A_paper),
    rb: R_beta(E_B), wrap: WRAP[s.wrap] ?? WRAP.paper };
}

export default {
  id: "1903-plate",
  title: { zh: "贝克勒尔的底片：黑纸挡住了什么", en: "Becquerel's plate: what the black paper stops" },
  view: { pos: [0, 4.2, 17], target: [0, 3.3, 0], fov: 32, min: 6, max: 40, half: [8.6, 4.7] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none">
    <rect x="70" y="150" width="260" height="14" fill="#cfe2ee" opacity="0.25"/><rect x="70" y="140" width="260" height="10" fill="#e8e0c8" opacity="0.6"/>
    <rect x="70" y="126" width="260" height="14" fill="#1b1b20" stroke="#55555d"/>
    <rect x="150" y="104" width="100" height="22" fill="#d8e27a" opacity="0.85"/>
    <g stroke="#7ec8ff" stroke-width="2"><line x1="170" y1="126" x2="166" y2="146"/><line x1="200" y1="126" x2="204" y2="146"/><line x1="228" y1="126" x2="224" y2="146"/></g>
    <g fill="#ffa64d"><circle cx="185" cy="130" r="3"/><circle cx="214" cy="131" r="3"/></g>
    <rect x="120" y="30" width="160" height="56" fill="#e8e0c8" opacity="0.7"/><rect x="160" y="44" width="80" height="28" fill="#2a2620"/></svg>`,
  controls: [
    { type: "seg", id: "light", label: { zh: "放在哪里", en: "Where the parcel lies" }, value: "drawer",
      options: [{ v: "sun", label: { zh: "太阳下", en: "In the sun" } }, { v: "drawer", label: { zh: "抽屉里", en: "In the drawer" } }] },
    { type: "seg", id: "wrap", label: { zh: "底片包着什么", en: "What covers the plate" }, value: "paper",
      options: [{ v: "paper", label: { zh: "黑纸", en: "Black paper" } }, { v: "al", label: { zh: "黑纸加 2 毫米铝板", en: "Black paper + 2 mm aluminium" } }] },
    { type: "slider", id: "h", label: { zh: "放了多久", en: "Exposure" }, min: 1, max: 120, step: 1, value: 72, fmt: (v) => v + (LANG === "zh" ? " 小时" : " h") },
    { type: "slider", id: "days", label: { zh: "铀盐提纯以后过了几天", en: "Days since the salt was purified" }, min: 0, max: 365, step: 1, value: 365,
      fmt: (v) => v + (LANG === "zh" ? " 天" : " d") },
    { type: "toggle", id: "cross", value: true, label: { zh: "放上薄铜十字", en: "Put the thin copper cross under the salt" },
      labelOn: { zh: "铜十字在盐下面（再点一下拿走）", en: "Copper cross under the salt (tap to remove)" } },
  ],
  readouts: [
    { id: "beta", label: { zh: "1 克铀每秒放出的 β", en: "β per second from 1 g of uranium" }, cls: "gold" },
    { id: "total", label: { zh: "这段时间里一共（每克铀）", en: "In this exposure (per gram of uranium)" } },
    { id: "grown", label: { zh: "钍-234、镤-234m 长回来多少", en: "Th-234 and Pa-234m grown back" } },
    { id: "alpha", label: { zh: "铀的 α（4.2 MeV）", en: "Uranium's α (4.2 MeV)" } },
    { id: "betar", label: { zh: "最硬的 β（镤-234m，2.27 MeV）", en: "Hardest β (Pa-234m, 2.27 MeV)" } },
    { id: "sun", label: { zh: "阳光", en: "Sunlight" } },
  ],
  read(s) {
    const ph = physics(s), al = s.wrap === "al";
    return {
      beta: sci(ph.beta, 2) + zh(" 个", " /s"),
      total: sci(ph.total, 2),
      grown: fix(100 * ph.f, 1) + " %",
      alpha: al ? zh(`射程 ${fix(ph.ra, 1)} mg/cm²，铝 ${AL.toFixed(0)}：停在铝里`, `range ${fix(ph.ra, 1)} mg/cm², aluminium ${AL.toFixed(0)}: stopped in it`)
        : zh(`射程 ${fix(ph.ra, 1)} mg/cm²，纸 ${PL.paper_mg_cm2}：停在纸里`, `range ${fix(ph.ra, 1)} mg/cm², paper ${PL.paper_mg_cm2}: stopped in it`),
      betar: zh(`射程 ${fix(ph.rb, 2)} g/cm²，包层 ${fix(ph.wrap / 1000, 3)} g/cm²：穿过去`, `range ${fix(ph.rb, 2)} g/cm², cover ${fix(ph.wrap / 1000, 3)} g/cm²: gets through`),
      sun: s.light === "sun" ? zh("停在黑纸表面", "stopped at the black paper") : zh("没有，在抽屉里", "none, in the drawer"),
    };
  },
  foot: {
    zh: "实测与原话：贝克勒尔诺贝尔演讲（1903）第 52 页，铀钾复硫酸盐放在黑纸包好的底片上，射线穿过黑纸和一片薄铜十字。第 58 页，铀「即使在真空里也只发 β 射线」。他也用 2 毫米铝板挡过。底片上他的手记：2 月 26 日见过散射光，27 日晒过太阳，3 月 1 日冲洗。算的：1 克天然铀里铀-238 每秒衰变 1.23 万次（IAEA 半衰期）。放久的铀盐里钍-234（24.2 天）和镤-234m（1.16 分钟）跟着铀一起衰变，每次放一个 β。提纯会把它们分走，按 1 − 2<sup>−t/24.2 天</sup> 长回来。射程用两条经验公式（α：Bragg–Kleeman。β：Katz–Penfold），只准到一两成。纸按 80 克每平方米算，黑包装纸更厚。示意：包层画得很厚，粒子和颗粒也放大了很多。底片发黑的深浅是画的，没有计算。铜十字有多厚原文没写，十字下面画得淡一些。72 小时是按手记估的整数。",
    en: "Measured and quoted: Becquerel's Nobel lecture (1903) p.52, potassium uranyl sulphate on plates wrapped in black paper, the rays passing the black paper and a thin copper cross; p.58, uranium 'even in a vacuum emits only β-rays'; he also used a 2 mm aluminium sheet. His note on the plate: diffuse light on 26 Feb, sun on the 27th, developed 1 March. Computed: in 1 g of natural uranium, U-238 decays 12 300 times a second (IAEA half-life); in an old uranium salt Th-234 (24.2 d) and Pa-234m (1.16 min) decay along with it, one β each; purifying the salt takes them away, and they grow back as 1 − 2<sup>−t/24.2 d</sup>. Ranges from two empirical rules (α: Bragg–Kleeman; β: Katz–Penfold), good to 10-20 %. Paper taken as 80 g/m²; black wrapping paper is thicker. Drawn: the layers, particles and grains are greatly enlarged; how dark the plate turns is drawn, not computed; the copper's thickness is not given, so under the cross the plate is simply drawn lighter. 72 h is a round guess from his note.",
  },

  create(ctx) {
    const { scene } = ctx, M = mats(), R = rng(1896);
    const S = (o) => new THREE.MeshStandardMaterial(o);
    const W = 12, D = 7;                                         // the parcel: width (x), depth (z); front face at z = D/2 is the cut
    // table, glass, emulsion, black paper (drawn thick)
    scene.add(box(16, 0.4, 10, M.dark, 0, -0.2, 0));
    const Y = { glass: 0.25, emu: 0.75, paper: 1.3, al: 1.85 };
    const H = { glass: 0.5, emu: 0.5, paper: 0.6, al: 0.5 };
    scene.add(box(W, H.glass, D, S({ color: 0x9fb4c0, transparent: true, opacity: 0.55, roughness: 0.15 }), 0, Y.glass, 0));
    scene.add(box(W, H.emu, D, S({ color: 0xe8e0c8, roughness: 0.8 }), 0, Y.emu, 0));
    const paper = box(W + 0.3, H.paper, D + 0.3, S({ color: 0x1a1a1f, roughness: 0.95 }), 0, Y.paper, 0); scene.add(paper);
    const alSheet = box(W, H.al, D, S({ color: 0xc9ccd2, metalness: 0.7, roughness: 0.35 }), 0, Y.al, 0); scene.add(alSheet);
    // grains along the cut face of the emulsion (the ones a beta can be seen to hit)
    const NG = [160, 260, 380][ctx.tier];
    const grains = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), S({ color: 0xffffff, roughness: 0.6 }), NG);
    const gx = new Float32Array(NG), gu = new Float32Array(NG), gdark = new Float32Array(NG), gflash = new Float32Array(NG);
    { const d = new THREE.Object3D(); for (let i = 0; i < NG; i++) { gx[i] = (R() - 0.5) * (W - 0.4); gu[i] = R(); d.position.set(gx[i], Y.emu + (R() - 0.5) * 0.3, D / 2 + 0.02); d.updateMatrix(); grains.setMatrixAt(i, d.matrix); grains.setColorAt(i, new THREE.Color(0xe8e0c8)); } }
    scene.add(grains);
    // the salt: a cluster of flat yellow-green crystals on top, and the copper cross under it
    const SALT_W = 5.2, salt = new THREE.Group(); scene.add(salt);
    const saltMat = S({ color: COL.SALT, roughness: 0.4, emissive: new THREE.Color(0x6d7a20), emissiveIntensity: 0.25, transparent: true, opacity: 0.92 });
    for (let i = 0; i < 7; i++) { const w = 1.2 + R() * 1.4, d = 1.0 + R() * 1.6; const c = box(w, 0.22, d, saltMat, (R() - 0.5) * (SALT_W - w), 0, (R() - 0.5) * (4.2 - d)); c.rotation.y = (R() - 0.5) * 0.6; salt.add(c); }
    const cross = new THREE.Group(); scene.add(cross);
    const cu = S({ color: 0xb8733e, metalness: 0.8, roughness: 0.35 });
    cross.add(box(4.4, 0.06, 0.7, cu, 0, 0, 0)); cross.add(box(0.7, 0.06, 3.4, cu, 0, 0, 0));
    // sun (a warm light and a disc) and the drawer (wooden walls, open toward the viewer)
    const sun = new THREE.DirectionalLight(0xffe2a8, 0); sun.position.set(-4, 14, 4); scene.add(sun);
    const sunDisc = glow(0xffd27a, 3.2, 0); sunDisc.position.set(-6, 9.5, -4); scene.add(sunDisc);
    const drawer = new THREE.Group(); scene.add(drawer);
    drawer.add(box(0.3, 3.0, 10.4, M.wood, -8.2, 1.5, 0)); drawer.add(box(0.3, 3.0, 10.4, M.wood, 8.2, 1.5, 0));
    drawer.add(box(16.4, 3.0, 0.3, M.wood, 0, 1.5, -5.2)); drawer.add(box(16.4, 0.9, 0.3, M.wood, 0, 0.45, 5.2));
    const knob = mesh(new THREE.SphereGeometry(0.3, 12, 8), M.brass, 0, 0.5, 5.45); drawer.add(knob);
    // sunlight falling: short warm strokes that stop at the top surface
    const NS = 26, rays = segments(NS, 0xffd27a, 0.55); scene.add(rays.obj);
    const sy = new Float32Array(NS), sxz = new Float32Array(2 * NS); for (let i = 0; i < NS; i++) { sy[i] = R() * 6; sxz[2 * i] = (R() - 0.5) * W; sxz[2 * i + 1] = (R() - 0.5) * D; }
    // the developed plate, behind: the salt's outline, lighter under the cross (a canvas texture)
    const cv = document.createElement("canvas"); cv.width = 160; cv.height = 100; const g2 = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const dev = mesh(new THREE.PlaneGeometry(6.4, 4), new THREE.MeshBasicMaterial({ map: tex }), 0, 5.6, -4.6); scene.add(dev);
    const frame = box(6.7, 4.3, 0.1, M.dark, 0, 5.6, -4.68); scene.add(frame);
    let drawn = "";
    function paint(dark, withCross) {
      const key = dark.toFixed(3) + withCross; if (key === drawn) return; drawn = key;
      g2.fillStyle = "#e3dcc6"; g2.fillRect(0, 0, 160, 100);
      const a = Math.min(0.92, dark);
      g2.fillStyle = `rgba(28,24,20,${a})`;
      const r2 = rng(7);                                                         // the same blocky outline every time
      for (let i = 0; i < 7; i++) { const w = 20 + r2() * 24, h = 16 + r2() * 26; g2.fillRect(80 - 42 + r2() * (84 - w), 50 - 32 + r2() * (64 - h), w, h); }
      if (withCross) { g2.globalCompositeOperation = "source-atop"; g2.fillStyle = "rgba(227,220,198,0.55)"; g2.fillRect(44, 44, 72, 12); g2.fillRect(74, 22, 12, 56); g2.globalCompositeOperation = "source-over"; }
      tex.needsUpdate = true;
    }
    // particles: alpha (orange) stop in the first layer; beta (blue) go down into the emulsion; gamma (faint lines) straight through
    const NA = [30, 50, 80][ctx.tier], NB = [40, 70, 110][ctx.tier];
    const pa = points(NA, COL.ALPHA, 0.22), pb = points(NB, COL.BETA, 0.2); scene.add(pa.obj); scene.add(pb.obj);
    const gam = segments(4, COL.GAMMA, 0.35); scene.add(gam.obj);
    const A = Array.from({ length: NA }, () => ({ x: 0, y: 0, stop: 0, t: R() * 2, live: false }));
    const B = Array.from({ length: NB }, () => ({ x: 0, y: 0, vx: 0, t: R() * 2, live: false }));
    const GM = Array.from({ length: 4 }, () => ({ x: 0, y: 0, t: R() * 3 }));
    const ZF = D / 2 + 0.06;                                                     // particles run on the cut face
    let light = 0, dk = 0;
    return {
      update(dt, t, s) {
        const ph = physics(s), al = s.wrap === "al";
        alSheet.visible = al;
        const top = al ? Y.al + H.al / 2 : Y.paper + H.paper / 2;
        salt.position.y = top + 0.11 + (s.cross ? 0.06 : 0); cross.position.y = top + 0.03; cross.visible = !!s.cross;
        // light: the sun warms the scene; the drawer closes around it
        light += ((s.light === "sun" ? 1 : 0) - light) * Math.min(1, dt * 2.5);
        sun.intensity = 2.2 * light; sunDisc.material.opacity = 0.9 * light; drawer.visible = light < 0.5; rays.obj.visible = light > 0.05;
        for (let i = 0; i < NS; i++) { sy[i] -= dt * 6; if (sy[i] < 0) sy[i] += 6; const x = sxz[2 * i], z = sxz[2 * i + 1], y = top + 0.3 + sy[i]; rays.seg(i, x - 0.12, y + 0.7, z, x, y, z); }
        rays.flush(NS); rays.obj.material.opacity = 0.55 * light;
        // the developed plate's darkness: grows with the betas given off (DRAWN scale), weaker through aluminium
        const want = (1 - Math.exp(-ph.total / 2.2e9)) * (al ? 0.35 : 1);
        dk += (want - dk) * Math.min(1, dt * 2); paint(dk, !!s.cross);
        // alphas: a steady stream (U-238 and U-234), stopped a little way into the first layer
        const stopY = top - (al ? 0.06 : H.paper * Math.min(1, ph.ra / PL.paper_mg_cm2));
        let k = 0;
        for (const p of A) {
          if (!p.live) { p.t -= dt; if (p.t > 0) continue; p.live = true; p.x = (Math.random() - 0.5) * SALT_W * 0.9; p.y = top + 0.15; p.hold = 0.6; }
          if (p.y > stopY) p.y = Math.max(stopY, p.y - dt * 2.2);
          else { p.hold -= dt; if (p.hold <= 0) { p.live = false; p.t = 0.4 + Math.random() * 1.6; continue; } }
          pa.set(k++, p.x, p.y, ZF);
        }
        pa.flush(k);
        // betas: as many as the daughters allow (f); fast, slightly slanted; a hit grain under the salt flashes, then holds its darkness
        let j = 0;
        for (const p of B) {
          p.t -= dt;
          if (!p.live && p.t <= 0) { if (Math.random() < Math.max(0.02, ph.f)) { p.live = true; p.x = (Math.random() - 0.5) * SALT_W * 0.9; p.y = top + 0.15; p.vx = (Math.random() - 0.5) * 1.2; } else p.t = 0.3 + Math.random(); }
          if (p.live) {
            p.y -= dt * 7; p.x += p.vx * dt;
            if (p.y < Y.emu) { p.live = false; p.t = 0.2 + Math.random() * 1.2; let best = -1, bd = 0.5; for (let i = 0; i < NG; i++) { const d = Math.abs(gx[i] - p.x); if (d < bd) { bd = d; best = i; } } if (best >= 0) gflash[best] = 1; }
            else pb.set(j++, p.x, p.y, ZF);
          }
        }
        pb.flush(j);
        let m = 0;
        for (const q of GM) { q.t -= dt; if (q.t < 0) { q.t = 1.5 + Math.random() * 3; q.x = (Math.random() - 0.5) * SALT_W; } if (q.t > 1.2 + 0.8) gam.seg(m++, q.x, top + 0.2, ZF, q.x, -0.3, ZF); }
        gam.flush(m);
        // grains: under the salt a grain is dark when its own threshold is below the plate's darkness; flashes fade
        const c = new THREE.Color();
        for (let i = 0; i < NG; i++) {
          const under = Math.abs(gx[i]) < SALT_W / 2, inCross = s.cross && Math.abs(gx[i]) < 0.35;
          const target = under && gu[i] < dk * (inCross ? 0.45 : 1) ? 1 : 0;
          gdark[i] += (target - gdark[i]) * Math.min(1, dt * 3); gflash[i] = Math.max(0, gflash[i] - dt * 2.5);
          c.setRGB(0.91, 0.88, 0.78).lerp(new THREE.Color(0.1, 0.09, 0.08), gdark[i]);
          if (gflash[i] > 0) c.lerp(new THREE.Color(0.5, 0.8, 1.0), gflash[i]);
          grains.setColorAt(i, c);
        }
        grains.instanceColor.needsUpdate = true;
      },
    };
  },
};
