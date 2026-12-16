// 1903 lab, device "magnet": Becquerel's magnet experiment and why alpha hardly bends (film seg 5 beats 8 and 9).  A few grains on a
// wrapped plate between the poles of an electromagnet, field lines PARALLEL to the plate (script check item 8): electrons curl back onto
// the plate on one side, alpha bends the other way thirty-odd times less, gamma goes straight.  The reader sets the field and the beta
// energy.  Numbers: ../physics.js (from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, fix, mats, mesh, box, cyl, points, polyline, rng } from "./kit.js";

const C = P.constants, N = P.nuclides, MG = P.magnet;
const pc = (T, m) => Math.sqrt(T * T + 2 * T * m);                                     // MeV, relativistic
const radius = (T, m, z, B) => pc(T, m) / (z * (C.c_m_s / 1e8) * B);                  // cm: r = p / (|q| B); c/1e8 = 2.998 (MeV/c, T, cm)
const beta = (T, m) => pc(T, m) / (T + m);                                             // v / c
const EA = N.Ra226.alpha_line_MeV;                                                     // 4.784 MeV
const END = { ra: MG.beta_ends.Bi214, u: MG.beta_ends.Pa234m };

function physics(s) {
  const B = Math.max(0.001, s.B), T = Math.max(0.01, s.T);
  const rb = radius(T, C.me_MeV, 1, B), ra = radius(EA, C.malpha_MeV, 2, B);
  return { B, T, rb, ra, land: 2 * rb, ratio: ra / rb, vb: beta(T, C.me_MeV), va: beta(EA, C.malpha_MeV), over: T > END[s.src] + 1e-9 };
}

export default {
  id: "1903-magnet",
  title: { zh: "贝克勒尔的磁铁：三种射线，弯得不一样", en: "Becquerel's magnet: three rays, bent differently" },
  view: { pos: [20, 15, 19], target: [0, 3, 1.5], fov: 30, min: 12, max: 90, half: [15, 9] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2.5">
    <rect x="30" y="60" width="60" height="120" fill="#3a3a42"/><rect x="310" y="60" width="60" height="120" fill="#3a3a42"/>
    <rect x="100" y="180" width="200" height="12" fill="#e3dcc6"/><circle cx="200" cy="178" r="5" fill="#d8e27a"/>
    <path d="M200 178 A 34 34 0 0 1 268 178" stroke="#7ec8ff"/><path d="M200 178 A 22 22 0 0 1 244 178" stroke="#7ec8ff"/>
    <line x1="200" y1="178" x2="200" y2="40" stroke="#e9e2ff" stroke-opacity="0.6"/><path d="M200 178 Q 196 110 180 50" stroke="#ffa64d"/>
    <rect x="236" y="180" width="40" height="12" fill="#2a2620"/></svg>`,
  controls: [
    { type: "seg", id: "src", label: { zh: "放在底片上的", en: "On the plate" }, value: "ra",
      options: [{ v: "ra", label: { zh: "镭盐（三种射线都有）", en: "Radium salt (α, β, γ)" } }, { v: "u", label: { zh: "铀盐，底片包着黑纸（β、γ）", en: "Uranium salt, plate in black paper (β, γ)" } }] },
    { type: "slider", id: "B", label: { zh: "磁场", en: "Magnetic field" }, min: 0.05, max: 1, step: 0.01, value: 0.2, fmt: (v) => v.toFixed(2) + " T" },
    { type: "slider", id: "T", label: { zh: "这一个 β 的能量", en: "Energy of this β" }, min: 0.05, max: 3.27, step: 0.01, value: 2.27, fmt: (v) => v.toFixed(2) + " MeV" },
  ],
  readouts: [
    { id: "rb", label: { zh: "β 的半径", en: "β radius" }, cls: "gold" },
    { id: "land", label: { zh: "竖直飞出的 β 落回底片，离源", en: "A β fired straight up lands back at" } },
    { id: "ra", label: { zh: "α 的半径（镭-226，4.78 MeV）", en: "α radius (Ra-226, 4.78 MeV)" } },
    { id: "ratio", label: { zh: "α 的半径是 β 的几倍", en: "α radius ÷ β radius" } },
    { id: "v", label: { zh: "速度（光速的几分之几）：β · α", en: "Speed as a fraction of c: β · α" } },
  ],
  read(s) {
    const ph = physics(s), cm = (x) => (x >= 100 ? (x / 100).toFixed(2) + " m" : fix(x, x < 10 ? 2 : 1) + " cm");
    return {
      rb: cm(ph.rb) + (ph.over ? zh("（铀盐的 β 最高 2.27 MeV）", " (uranium's β stop at 2.27 MeV)") : ""),
      land: cm(ph.land) + zh("，在源的一侧", ", on one side of the source"),
      ra: s.src === "u" ? zh("铀的 α 停在黑纸里", "uranium's α stop in the paper") : cm(ph.ra) + zh("，往另一侧弯", ", bending the other way"),
      ratio: fix(ph.ratio, 0),
      v: `${ph.vb.toFixed(3)} · ${ph.va.toFixed(3)}`,
    };
  },
  foot: {
    zh: "原话与核对：贝克勒尔把几粒放射性物质放在包好的底片上，底片放在磁铁两极之间，冲出来只在源的一侧多出一大片曝光（演讲。剧本核对第 8 条：磁力线平行于底片，电子才会弯回底片）。贝克勒尔演讲第 58 页：铀「即使在真空里也只发 β」。算的（附录 A.3）：半径 r = p ÷ (|q|B)，β 要用相对论动量。竖直飞出的电子落在离源 2r 的地方，斜着飞出的落得近一些，所以一侧是一大片。α 用镭-226 最强的那条线 4.784 MeV、两个正电荷：1 特斯拉里半径 31.5 厘米。对镭最硬的 β（铋-214，3.27 MeV）是 25 倍，对铀的 β（镤-234m，2.27 MeV）是 35 倍，片子里说「三十分之一左右」。软的 β 弯得更厉害，这个倍数不是一个固定的数。示意：磁场多强是读者定的，贝克勒尔用的电磁铁有多强这里没有数。路径按真空画，空气里 α 走几厘米就停了。底片上的黑斑是画的。",
    en: "Quoted and checked: Becquerel put a few grains on a wrapped plate between the poles of a magnet; developed, a broad extra exposure on one side of the source only (lecture; script check item 8: the field lines lie parallel to the plate, so the electrons curl back onto it). Becquerel's lecture p.58: uranium 'even in a vacuum emits only β-rays'. Computed (appendix A.3): radius r = p ÷ (|q|B), with the relativistic momentum for β; an electron fired straight up lands 2r from the source, a slanted one nearer, hence a broad patch on one side. α: the strongest line of Ra-226, 4.784 MeV, two positive charges: 31.5 cm in 1 tesla; 25 times radium's hardest β (Bi-214, 3.27 MeV), 35 times uranium's (Pa-234m, 2.27 MeV): the film's 'about one thirtieth'. Softer β bend more, so the ratio is not one fixed number. Drawn: the field is the reader's choice (the strength of Becquerel's electromagnet is not given here); paths are drawn as in a vacuum, in air an α stops within a few cm; the dark patch on the plate is a sketch.",
  },

  create(ctx) {
    const { scene } = ctx, M = mats(), R = rng(1899);
    const iron = new THREE.MeshStandardMaterial({ color: 0x4a4b52, metalness: 0.6, roughness: 0.5 });
    scene.add(box(30, 0.6, 24, M.dark, 0, -1.6, 1));
    // the electromagnet: two pole pieces left and right (field along x), coils, a yoke behind
    for (const sx of [-1, 1]) {
      scene.add(box(3, 6, 8, iron, sx * 9.5, 1.8, 0));
      const coil = cyl(3.2, 3.2, 3.5, new THREE.MeshStandardMaterial({ color: 0x8a4a22, metalness: 0.5, roughness: 0.45 }), sx * 12.6, 1.8, 0, 28); coil.rotation.z = Math.PI / 2; scene.add(coil);
    }
    scene.add(box(30, 3, 3, iron, 0, -0.2, -8.5));
    // field lines: faint chalk lines from pole to pole, parallel to the plate
    for (let k = 0; k < 6; k++) { const l = polyline(2, COL.DIM, 0.22); l.set(0, -8, 0.6 + (k % 3) * 1.6, -2.4 + 2.4 * Math.floor(k / 3) * 2); l.set(1, 8, 0.6 + (k % 3) * 1.6, -2.4 + 2.4 * Math.floor(k / 3) * 2); l.flush(); scene.add(l.obj); }
    // the plate: wrapped, lying flat between the poles (x from -6 to 6, z from -9 to 11); its top shows where the rays land
    const PW = 12, PD = 20, PZ = 1;
    scene.add(box(PW, 0.4, PD, new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.95 }), 0, -0.2, PZ));
    const cv = document.createElement("canvas"); cv.width = 96; cv.height = 160; const g2 = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const top = mesh(new THREE.PlaneGeometry(PW - 0.6, PD - 0.6), new THREE.MeshBasicMaterial({ map: tex, transparent: true }), 0, 0.01, PZ); top.rotation.x = -Math.PI / 2; scene.add(top);
    const clear = () => { g2.clearRect(0, 0, 96, 160); g2.fillStyle = "rgba(227,220,198,0.16)"; g2.fillRect(0, 0, 96, 160); tex.needsUpdate = true; };
    const mark = (x, z) => { const u = (x + (PW - 0.6) / 2) / (PW - 0.6) * 96, v = (z - PZ + (PD - 0.6) / 2) / (PD - 0.6) * 160; if (u < 0 || u > 96 || v < 0 || v > 160) return; g2.fillStyle = "rgba(126,200,255,0.22)"; g2.fillRect(u - 1.5, v - 1.5, 3, 3); tex.needsUpdate = true; };
    clear();
    const src = mesh(new THREE.SphereGeometry(0.35, 14, 10), new THREE.MeshStandardMaterial({ color: COL.SALT, emissive: new THREE.Color(0x5a6a20), emissiveIntensity: 0.6 }), 0, 0.3, 0); scene.add(src);
    // particles on circles: electrons (blue) land on +z, alphas (orange) bend toward -z, gammas (faint) straight up
    const NB = [10, 16, 26][ctx.tier], NA = 4, TR = 40;
    const bl = Array.from({ length: NB }, () => ({ line: polyline(TR, COL.BETA, 0.9), a0: 0, a: 0, x: 0, live: false, wait: R() }));
    const al = Array.from({ length: NA }, () => ({ line: polyline(TR, COL.ALPHA, 0.9), a0: 0, s: 0, live: false, wait: R() * 2 }));
    for (const p of [...bl, ...al]) scene.add(p.line.obj);
    const gl = polyline(2, COL.GAMMA, 0.5); gl.set(0, 0, 0.3, 0); gl.set(1, 0, 12, 0); gl.flush(); scene.add(gl.obj);
    const heads = points(NB + NA, 0xffffff, 0.35); scene.add(heads.obj);
    let sig = "";
    const posB = (r, a0, a) => [r * (Math.sin(a0) - Math.sin(a)), r * (Math.cos(a) - Math.cos(a0))];    // (z, y), electron: a decreases
    const posA = (r, a0, a) => [r * (Math.sin(a) - Math.sin(a0)), r * (Math.cos(a0) - Math.cos(a))];    // (z, y), alpha: a increases
    return {
      update(dt, t, s) {
        const ph = physics(s), r = ph.rb, rA = ph.ra, k2 = s.src + s.B + s.T;
        if (k2 !== sig) { sig = k2; clear(); }
        let h = 0;
        // electrons: angle a runs from a0 down to -a0 (they come back to the plate); drawn speed 6 cm/s along the path
        for (const p of bl) {
          if (!p.live) { p.wait -= dt; p.line.flush(0); if (p.wait > 0) continue; p.live = true; p.a0 = 0.25 + R() * (Math.PI - 0.5); p.a = p.a0; p.x = (R() - 0.5) * 0.6; }
          p.a -= dt * Math.min(4, 7 / Math.max(0.3, r));
          const end = p.a <= -p.a0;
          if (end) p.a = -p.a0;
          const n = TR;
          for (let i = 0; i < n; i++) { const a = p.a0 + (p.a - p.a0) * i / (n - 1), [z, y] = posB(r, p.a0, a); p.line.set(i, p.x, 0.3 + y, z); }
          p.line.flush(n);
          const [hz, hy] = posB(r, p.a0, p.a); heads.set(h++, p.x, 0.3 + hy, hz);
          if (end) { mark(p.x, posB(r, p.a0, -p.a0)[0]); p.live = false; p.wait = 0.1 + R() * 0.6; }
          // a path that leaves the drawn region is cut short (it would land off the plate)
          if (p.live && (Math.abs(hz) > 14 || hy > 14)) { p.live = false; p.wait = 0.3; }
        }
        // alphas (radium only): nearly straight, bending slightly to -z; drawn for 12 cm of path
        for (const p of al) {
          p.line.obj.visible = s.src === "ra";
          if (s.src !== "ra") { p.live = false; continue; }
          if (!p.live) { p.wait -= dt; p.line.flush(0); if (p.wait > 0) continue; p.live = true; p.a0 = Math.PI / 2 + (R() - 0.5) * 0.5; p.s = 0; }
          p.s += dt * 5; const L = Math.min(p.s, 12), da = L / rA;
          for (let i = 0; i < TR; i++) { const a = p.a0 + da * i / (TR - 1), [z, y] = posA(rA, p.a0, a); p.line.set(i, 0, 0.3 + y, z); }
          p.line.flush(TR);
          const [hz, hy] = posA(rA, p.a0, p.a0 + da); heads.set(h++, 0, 0.3 + hy, hz);
          if (p.s > 13) { p.live = false; p.wait = 0.3 + R() * 1.5; }
        }
        heads.flush(h);
        gl.obj.material.opacity = 0.35 + 0.25 * Math.sin(t * 9);
      },
    };
  },
};
