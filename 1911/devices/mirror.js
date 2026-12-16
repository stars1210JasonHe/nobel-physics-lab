// 1911 lab, device "mirror": light reflected off a moving mirror (the film's C09 and C57, the Manim C10; the step in Wien's derivation that
// shortens every wave in the squeezed box).  The reader sets the mirror's speed toward the light, the angle at which the light falls on it,
// and the light's wavelength; above it, a lamp moving at the same speed toward the viewer, for comparison.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, clamp, fmt, mesh, std, glow, polyline, silverMat, brassMat, darkMat, wlRGB } from "./kit.js";

const MM = P.moving_mirror;
// exact reflection off a mirror moving along its normal toward the light at beta c (verify_lab.py derives these by Lorentz transformation)
const exact = (b, a) => { const F = (1 + 2 * b * Math.cos(a) + b * b) / (1 - b * b); const ca = ((1 + b * b) * Math.cos(a) + 2 * b) / (1 + 2 * b * Math.cos(a) + b * b); return { F, a2: Math.acos(clamp(ca, -1, 1)) }; };
const phys = (s) => { const b = clamp(s.v, -90, 90) / 100, a = (clamp(s.a, 0, 89) * Math.PI) / 180, l0 = clamp(s.l0, 1, 1e6), e = exact(b, a);
  return { b, a, l0, F: e.F, a2: e.a2, lam: l0 / e.F, w94: l0 * (1 - 2 * b * Math.cos(a)), src: l0 * (1 - b) }; };
const sgn = (x, n) => (x > 0 ? "+" : x < 0 ? "−" : "") + fmt(Math.abs(x), n);

const XM = 1.7, YH = -0.35, LR = 3.3;                       // mirror plane x, hit point height, drawn ray length
const LD = 0.5;                                              // DRAWN: 550 nm is drawn 0.5 units long (wave lengths true to each other, not to scale)

export default {
  id: "1911-mirror",
  title: { zh: "运动的镜子：迎面而来的镜子把光的波长压短", en: "A moving mirror: a mirror coming toward the light shortens its waves" },
  view: { pos: [-0.6, 1.2, 9.4], target: [0.1, 0.45, 0], fov: 32, min: 4, max: 20, half: [3.9, 2.45] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2.5">
    <rect x="300" y="60" width="12" height="150" fill="#dfe6ec" stroke="none"/><line x1="330" y1="135" x2="356" y2="135" stroke="#e8c15a"/><path d="M332 128 L322 135 L332 142" stroke="#e8c15a"/>
    <path d="M40 135 q12 -16 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t20 0" stroke="#ff9a3a"/>
    <path d="M60 175 q9 -14 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0" stroke="#c8f060" stroke-opacity="0.8"/>
    <circle cx="80" cy="45" r="8" fill="#ff9a3a" stroke="none"/><line x1="92" y1="45" x2="118" y2="45" stroke="#e8c15a"/><path d="M110 38 L120 45 L110 52" stroke="#e8c15a"/></svg>`,
  controls: [
    { type: "slider", id: "v", label: { zh: "镜子迎着光的速度（光速的百分之几，负数是退开）", en: "Speed of the mirror toward the light (% of light's; negative: moving away)" }, min: -10, max: 10, step: 0.1, value: 5, fmt: (v) => sgn(v, 1) + " %" },
    { type: "slider", id: "a", label: { zh: "入射角（光线和镜面法线的夹角）", en: "Angle of incidence (from the mirror's normal)" }, min: 0, max: 80, step: 1, value: 30, fmt: (v) => fmt(v, 0) + "°" },
    { type: "slider", id: "l0", label: { zh: "射来的光的波长", en: "Wavelength of the incoming light" }, min: 400, max: 700, step: 1, value: 600, fmt: (v) => fmt(v, 0) + zh(" 纳米", " nm") },
  ],
  readouts: [
    { id: "lam", label: { zh: "反射光的波长（精确）", en: "Reflected wavelength (exact)" }, cls: "gold" },
    { id: "w94", label: { zh: "维恩 1894 年的一阶公式 λ(1 − 2v cos α / c)", en: "Wien's 1894 first-order formula λ(1 − 2v cos α / c)" } },
    { id: "cmp", label: { zh: "波长变了多少：镜子 · 同样速度迎面来的光源", en: "Change of wavelength: the mirror · a source coming at the same speed" } },
    { id: "ang", label: { zh: "反射角", en: "Angle of reflection" } },
    { id: "F", label: { zh: "频率乘以", en: "Frequency multiplied by" } },
  ],
  read(s) {
    const p = phys(s), dm = (p.lam / p.l0 - 1) * 100, ds = (p.src / p.l0 - 1) * 100;
    return {
      lam: fmt(p.lam, 1) + zh(" 纳米", " nm") + (p.lam < 380 ? zh("，紫外", ", ultraviolet") : p.lam > 780 ? zh("，红外", ", infrared") : ""),
      w94: fmt(p.w94, 1) + zh(" 纳米", " nm"),
      cmp: `${sgn(dm, 2)} % · ${sgn(ds, 2)} %` + (Math.abs(ds) > 1e-9 ? zh(`（${fmt(dm / ds, 2)} 倍）`, ` (${fmt(dm / ds, 2)} times)`) : ""),
      ang: fmt((p.a2 * 180) / Math.PI, 2) + "°" + zh(`（入射 ${fmt((p.a * 180) / Math.PI, 0)}°）`, ` (in at ${fmt((p.a * 180) / Math.PI, 0)}°)`),
      F: fmt(p.F, 4),
    };
  },
  foot: {
    zh: "出处：维恩，《物理和化学年鉴》新辑 52 (1894) 第 152 页：光在以速度 v 运动的镜子上反射一次，λ₁ = (c + 2v cos α)/c · λ₀，α 是光线和镜面法线的夹角。页上没写 v 的方向。按加号，v 为正是镜子退开，所以迎着光的镜子 v 取负（这是推断）。维恩 1911 年诺贝尔演讲：光源运动时波长按“它的速度比光速”的比例变，“运动的镜子反射时也是这样，只是变化大一倍”。模型（精确值）：镜子沿法线以 βc 迎着光运动，频率乘以 (1 + 2β cos α + β²)/(1 − β²)，反射角满足 cos α′ = ((1 + β²) cos α + 2β)/(1 + 2β cos α + β²)，由洛伦兹变换推出（今天的写法）。维恩的公式是它的一阶近似。片子里的例子：光速的百分之一，频率乘以 1.0202，光源只乘以 1.0101。光源一栏按维恩演讲的一阶说法 λ(1 − v/c)。画出来的：镜子画在原地，它的运动用金色箭头表示。各条波的长短彼此成正确比例，但不是真实尺寸。颜色是示意，屏幕显示不出单色光。",
    en: "Source: Wien, <i>Annalen der Physik und Chemie</i> (new series) 52 (1894) p.152: light reflected once off a mirror moving with speed v, λ₁ = (c + 2v cos α)/c · λ₀, α the angle between the ray and the mirror's normal. The page gives v no direction; with the plus sign, v > 0 is a mirror moving away, so a mirror coming toward the light takes v < 0 (inferred). Wien's 1911 Nobel lecture: for a moving source the wavelength changes 'in the ratio, its velocity : the velocity of light'; 'This is also the case when a ray is reflected by a moving mirror, except that the change is twice as great.' Model (exact): the mirror moves along its normal toward the light at βc; the frequency is multiplied by (1 + 2β cos α + β²)/(1 − β²) and the angle of reflection obeys cos α′ = ((1 + β²) cos α + 2β)/(1 + 2β cos α + β²), from a Lorentz transformation (today's form); Wien's formula is its first order. The film's example: at one percent of the speed of light the frequency goes up by 1.0202, for a source only 1.0101. The source column uses the lecture's first-order λ(1 − v/c). Drawn: the mirror is drawn in place, its motion shown by the gold arrow; the waves' lengths are true to each other, not to scale; the colours are a sketch, a screen cannot show a pure colour.",
  },

  create(ctx) {
    const { scene } = ctx;
    // ---- the mirror on a rail ----
    const mir = new THREE.Group(); mir.position.set(XM, YH, 0); scene.add(mir);
    mir.add(mesh(new THREE.BoxGeometry(0.1, 2.3, 1.3), silverMat(), 0.05, 0, 0));
    const face = mesh(new THREE.PlaneGeometry(1.3, 2.3), new THREE.MeshBasicMaterial({ color: 0xc8d2dc, transparent: true, opacity: 0.55, side: THREE.DoubleSide }), -0.002, 0, 0); face.rotation.y = Math.PI / 2; mir.add(face);
    mir.add(mesh(new THREE.BoxGeometry(0.18, 2.4, 1.4), darkMat(), 0.17, 0, 0));
    mir.add(mesh(new THREE.BoxGeometry(0.5, 0.12, 0.9), brassMat(), 0.25, -1.26, 0));
    const rails = [-0.38, 0.38].map((z) => { const r = mesh(new THREE.BoxGeometry(5.2, 0.05, 0.06), brassMat(), XM - 1.0, YH - 1.36, z); scene.add(r); return r; });
    const SLEEP = 14, sleepers = [...Array(SLEEP)].map(() => { const m = mesh(new THREE.BoxGeometry(0.08, 0.04, 1.0), darkMat(), 0, YH - 1.4, 0); scene.add(m); return m; });
    // the velocity arrow on the mirror's back
    const am = new THREE.MeshBasicMaterial({ color: COL.GOLD });
    const arrow = new THREE.Group(); scene.add(arrow);
    const ash = mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), am); ash.rotation.z = Math.PI / 2; arrow.add(ash);
    const ahd = mesh(new THREE.ConeGeometry(0.1, 0.22, 12), am); arrow.add(ahd);
    // the normal at the hit point (dashed)
    const nrm = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(XM, YH, 0), new THREE.Vector3(XM - 2.6, YH, 0)]), new THREE.LineDashedMaterial({ color: COL.CHALK, dashSize: 0.1, gapSize: 0.08, transparent: true, opacity: 0.35 }));
    nrm.computeLineDistances(); scene.add(nrm);
    const hit = glow(0xffffff, 0.4, 0.7); hit.position.set(XM, YH, 0.02); scene.add(hit);
    // ---- the two waves (incoming, reflected) as wavy lines along their rays; fat by doubling ----
    const N = 240;
    const mk = () => [0, 0.012, -0.012].map((dz) => { const l = polyline(0xffffff, N, 1); l.userData.dz = dz; scene.add(l); return l; });
    const win = mk(), wout = mk();
    // ---- the source lane above: a lamp moving toward the right, its waves squeezed ahead, stretched behind ----
    const YS = 2.05;
    const lamp = glow(0xffffff, 0.55, 1); scene.add(lamp);
    const lampCore = mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); scene.add(lampCore);
    const sahead = mk(), sbehind = mk();
    const eye = mesh(new THREE.SphereGeometry(0.12, 16, 12), std({ color: COL.CHALK, roughness: 0.5 }), 2.6, YS, 0); scene.add(eye);
    const sarrow = new THREE.Group(); scene.add(sarrow);
    const ssh = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), am); ssh.rotation.z = Math.PI / 2; sarrow.add(ssh);
    const shd = mesh(new THREE.ConeGeometry(0.08, 0.18, 12), am); sarrow.add(shd);
    const wave = (lines, p0, dir, len, lamD, ph, rgb, amp) => {
      const nx = -dir[1], ny = dir[0], pts = [];
      for (let i = 0; i < N; i++) { const s = (len * i) / (N - 1), y = amp * Math.sin((2 * Math.PI * s) / lamD - ph); pts.push([p0[0] + dir[0] * s + nx * y, p0[1] + dir[1] * s + ny * y, 0]); }
      lines.forEach((l) => { l.set(pts.map((q) => [q[0], q[1] + l.userData.dz, l.userData.dz])); l.material.color.setRGB(rgb[0], rgb[1], rgb[2]); });
    };
    let tw = 0;
    return {
      update(dt, t, s) {
        const p = phys(s), lamD0 = (LD * p.l0) / 550, lamD1 = lamD0 / p.F;
        tw += dt;
        // incoming: from the upper left down to the hit point; reflected: from the hit point to the lower left (crests move along the ray)
        const din = [Math.cos(p.a), -Math.sin(p.a)], dout = [-Math.cos(p.a2), -Math.sin(p.a2)];
        const Lin = Math.min(LR, (1.45 - YH) / Math.max(1e-3, Math.sin(p.a))), Lout = Math.min(LR * 0.95, (YH + 1.95) / Math.max(1e-3, Math.sin(p.a2)));
        const start = [XM - din[0] * Lin, YH - din[1] * Lin];
        const CS = 1.2;                                             // DRAWN: crests move 1.2 units a second
        wave(win, start, din, Lin, lamD0, (2 * Math.PI * CS * tw) / lamD0, wlRGB(p.l0 / 1000), 0.17);
        // the reflected wave leaves the mirror, its crests moving out at the same drawn speed
        wave(wout, [XM, YH], dout, Lout, lamD1, (2 * Math.PI * CS * tw) / lamD1, wlRGB(p.lam / 1000), 0.17);
        for (let i = 0; i < SLEEP; i++) sleepers[i].position.set(XM - 3.4 + i * 0.4, YH - 1.4, 0);
        // velocity arrows: toward the light (-x) for a positive speed
        const L = Math.min(1.5, Math.abs(p.b) * 12);
        arrow.visible = L > 0.02; const dirx = p.b >= 0 ? -1 : 1;
        arrow.position.set(XM + 0.75 + (dirx < 0 ? L : 0), YH + 0.4, 0); ash.scale.y = Math.max(0.01, L); ash.position.x = (dirx * L) / 2; ahd.position.x = dirx * (L + 0.08); ahd.rotation.z = dirx < 0 ? Math.PI / 2 : -Math.PI / 2;
        // source lane: the lamp drawn in place at x = -1.3, waves ahead (to the eye) squeezed by (1 - beta), behind stretched by (1 + beta)
        const lx = -1.3, la = lamD0 * (1 - p.b), lb = lamD0 * (1 + p.b);
        lamp.position.set(lx, YS, 0); lampCore.position.set(lx, YS, 0);
        const c0 = wlRGB(p.l0 / 1000); lamp.material.color.setRGB(c0[0], c0[1], c0[2]);
        wave(sahead, [lx + 0.15, YS], [1, 0], 2.6 - lx - 0.32, la, (2 * Math.PI * CS * tw) / la, wlRGB(p.src / 1000), 0.12);
        wave(sbehind, [lx - 0.15, YS], [-1, 0], 1.9, lb, (2 * Math.PI * CS * tw) / lb, wlRGB((p.l0 * (1 + p.b)) / 1000), 0.12);
        sarrow.visible = L > 0.02; const sd = p.b >= 0 ? 1 : -1;
        sarrow.position.set(lx, YS + 0.38, 0); ssh.scale.y = Math.max(0.01, L * 0.6); ssh.position.x = (sd * L * 0.6) / 2; shd.position.x = sd * (L * 0.6 + 0.07); shd.rotation.z = sd > 0 ? -Math.PI / 2 : Math.PI / 2;
      },
    };
  },
};
