// 1908 lab, device "electrometer": Lippmann's capillary electrometer, the film's N1 (his thesis of 1875: mercury in a conical capillary
// dipping into acid, its meniscus moving with a voltage too small to see otherwise).  The reader sets the voltage between the capillary's
// mercury and the pool, can reverse it, and sets the pressure on the column; the meniscus settles where the bore fits the tension.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).  Gouy 1908 for the tension, Lippmann's thesis for 0.9 Daniell and the 1.47 rise.
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, darkMat, glassMat, hgMat, glow, rod, beamMat, panel, clamp, fmt, FONT } from "./kit.js";

const E = P.electrometer, CP = E.capillary;
const gam = (V) => E.gamma_max_N_per_m - E.C_F_per_m2 * (V - E.V_max_V) ** 2 / 2;
const COS = Math.abs(Math.cos(E.contact_deg * Math.PI / 180));
const RG = E.rho_Hg_kg_per_m3 * E.g_m_per_s2;                       // Pa per metre of mercury
const H0 = 2 * gam(0) * COS / (CP.r_rest_um * 1e-6) / RG * 1000;    // mm of mercury that hold the meniscus at the mark with no voltage
const XTIP = -10, XTOP = 30;                                        // the drawn cone: from 10 mm below the mark (the tip) to 30 mm above
function physics(s) {
  const V = clamp(s.V, 0, 1.2) * (s.rev ? -1 : 1), H = clamp(s.H, 150, 250), g = gam(V);
  const r = 2 * g * COS / (H / 1000 * RG) * 1e6;                    // um: bore radius where the pressure balances the tension
  const x = (r - CP.r_rest_um) / CP.taper_um_per_mm;                // mm above the mark
  return { V, H, g, sig: E.C_F_per_m2 * (E.V_max_V - V), r, x, back: 2 * g * COS / (CP.r_rest_um * 1e-6) / RG * 1000 };
}
const Y0 = 0.15, SC = 0.06;                                          // drawn height of the mark; drawn units per mm along the capillary
const ymm = (x) => Y0 + SC * x;

export default {
  id: "1908-electrometer",
  title: { zh: "毛细管静电计：电压改变水银的表面张力，弯月面就移动", en: "The capillary electrometer: a voltage changes mercury's surface tension, and the meniscus moves" },
  view: { pos: [0.6, 2.4, 11.5], target: [-0.35, 0.65, 0], fov: 34, min: 5, max: 24, half: [3.9, 2.6] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <path d="M120 80 L120 220 L240 220 L240 80" stroke="#cfe2ee" opacity="0.6"/><rect x="122" y="120" width="116" height="98" fill="#9fd8c8" opacity="0.18" stroke="none"/>
    <rect x="122" y="200" width="116" height="18" fill="#c4ccd6" stroke="none"/><path d="M172 20 L172 110 L178 150 L182 150 L188 110 L188 20" stroke="#cfe2ee"/>
    <rect x="174" y="20" width="12" height="105" fill="#c4ccd6" stroke="none"/><rect x="280" y="100" width="60" height="40" fill="#2c2d33" stroke="#cfa64e"/>
    <path d="M186 30 L310 30 L310 100 M230 210 L330 210 L330 140" stroke="#c9a44c"/></svg>`,
  controls: [
    { type: "slider", id: "V", label: { zh: "加在毛细管水银上的负电压", en: "Voltage making the capillary's mercury negative" }, min: 0, max: 1.2, step: 0.01, value: 0, fmt: (v) => v.toFixed(2) + zh(" 伏", " V") },
    { type: "slider", id: "H", label: { zh: "压在水银柱上的压强（毫米汞柱）", en: "Pressure on the mercury column (mm of mercury)" }, min: 150, max: 250, step: 0.1, value: +H0.toFixed(1), fmt: (v) => v.toFixed(1) + zh(" 毫米", " mm") },
    { type: "toggle", id: "rev", value: false, label: { zh: "电池反接（毛细管接正极）", en: "Reverse the battery (capillary positive)" },
      labelOn: { zh: "已反接：毛细管是正极（再点一下接回）", en: "Reversed: the capillary is positive (tap: back)" } },
  ],
  readouts: [
    { id: "x", label: { zh: "弯月面离刻线", en: "Meniscus from the mark" }, cls: "gold" },
    { id: "g", label: { zh: "水银和酸之间的表面张力", en: "Surface tension, mercury against acid" } },
    { id: "sig", label: { zh: "水银表面每平方厘米带的电荷", en: "Charge on the mercury surface per cm²" } },
    { id: "back", label: { zh: "把弯月面推回刻线要的压强", en: "Pressure that brings it back to the mark" } },
  ],
  read(s) {
    const p = physics(s);
    const x = p.x < XTIP ? zh("水银被压出管口，滴进酸里", "pushed out of the tip, dripping into the acid")
      : p.x > XTOP ? zh("退到锥管上方，看不见了", "drawn up out of sight in the cone")
      : Math.abs(p.x) < 0.005 ? zh("在刻线上", "on the mark")
      : (p.x >= 0 ? zh("上方 ", "") : zh("下方 ", "")) + fmt(Math.abs(p.x), 2) + zh(" 毫米", p.x >= 0 ? " mm above" : " mm below");
    return {
      x,
      g: fmt(p.g, 3) + zh(" 牛/米", " N/m"),
      sig: (Math.abs(p.sig) < 0.0005 ? "" : p.sig > 0 ? "+" : "−") + fmt(Math.abs(p.sig) * 100, 1) + zh(" 微库", " µC"),
      back: fmt(p.back, 1) + zh(" 毫米汞柱", " mm of mercury"),
    };
  },
  foot: {
    zh: "出处：李普曼在海德堡屈内的实验室里想到这台静电计，1875 年 7 月 24 日以它取得博士学位（《Les Prix Nobel en 1908》。科学院的悼词，Comptes rendus 173，第 113 页）。1887 年沃勒用“一台李普曼毛细管静电计”记录心跳：水银柱随每次心跳轻微而清楚地移动（J. Physiol. 8，第 229 页）。计算：李普曼方程，表面张力随电压的变化率等于水银表面的电荷密度。电容取为常数，张力随电压画成抛物线。最大张力 0.425 牛/米，是古伊 1908 年在李普曼用的六分之一稀硫酸里量的（Comptes rendus 146，第 1375 页）。最大值在 0.9 个丹尼尔电池处（李普曼 1875 年博士论文第 16 页），按一个丹尼尔 1.08 伏（教科书值，未核）约 0.972 伏。同一页说最大张力是不加电压时的 1.47 倍，电容 28.8 微法/平方厘米就是按这个倍数算出来的。接触角 140° 是压汞法的惯例值，水银密度 13 546 千克/立方米。管子画成锥形：静止时弯月面在半径 20 微米处，每往上 1 毫米半径增加 1 微米，这是为了画图选的。压强固定时，弯月面停在孔半径 r = 2γ|cosθ|/p 的地方。画出来的：显微镜里的放大图，导线和电池，旁边的水银压强柱。",
    en: "Sources: Lippmann thought of the instrument in Kühne's laboratory in Heidelberg and took his doctorate on it on 24 July 1875 (Les Prix Nobel en 1908; the Academy's eulogy, Comptes rendus 173, p. 113). In 1887 Waller recorded the heartbeat with 'a Lippmann's capillary electrometer': the mercury moves slightly but sharply at each beat (J. Physiol. 8, p. 229). Computed: Lippmann's equation, the rate at which the surface tension changes with the voltage equals the charge per area on the mercury; with a constant capacity the tension is a parabola in the voltage. Its greatest value, 0.425 N/m, is Gouy's for mercury in the one-sixth acid Lippmann used (Comptes rendus 146 (1908), p. 1375). It falls at 0.9 Daniell (Lippmann's thesis, 1875, p. 16), about 0.972 V with a Daniell cell taken as 1.08 V (a textbook value, unverified). The same page gives the greatest tension as 1.47 times the tension with no voltage; the capacity, 28.8 µF/cm², is computed from that. Contact angle 140° (the usual porosimetry value), mercury 13 546 kg/m³. The tube is drawn conical: at rest the meniscus sits where the bore is 20 µm in radius, widening 1 µm per mm upward, a choice for the drawing. At a fixed pressure the meniscus stops where the bore radius is r = 2γ|cosθ|/p. Drawn: the magnified view in the microscope, the wires and the battery, the pressure column beside.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), dark = darkMat(), glass = glassMat(0.12), hgM = hgMat();
    // beaker: acid over a mercury pool
    scene.add(mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.2, 48, 1, true), glass, 0, -0.1, 0));
    scene.add(mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.04, 48), glass, 0, -1.2, 0));
    scene.add(mesh(new THREE.CylinderGeometry(1.12, 1.12, 1.7, 48), std({ color: COL.ACID, transparent: true, opacity: 0.16, depthWrite: false, roughness: 0.2 }), 0, -0.33, 0));
    scene.add(mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.22, 48), hgM, 0, -1.07, 0));
    scene.add(mesh(new THREE.BoxGeometry(4.8, 0.1, 2.4), dark, 0.1, -1.28, 0));
    // the capillary: straight glass tube above, a cone below, dipping into the acid; mercury inside down to the meniscus
    const top = 2.9, yTip = ymm(XTIP), yCone = ymm(XTOP);
    scene.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, top - yCone, 20, 1, true), glass, 0, (top + yCone) / 2, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.11, 0.035, yCone - yTip, 20, 1, true), glass, 0, (yCone + yTip) / 2, 0));
    const colTop = mesh(new THREE.CylinderGeometry(0.085, 0.085, top - yCone, 16), hgM, 0, (top + yCone) / 2, 0); scene.add(colTop);
    const cone = mesh(new THREE.CylinderGeometry(1, 1, 1, 16), hgM); scene.add(cone);
    const men = mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), hgM); scene.add(men);
    const mark = mesh(new THREE.TorusGeometry(0.075, 0.008, 6, 24), new THREE.MeshBasicMaterial({ color: COL.GOLD }), 0, Y0, 0); mark.rotation.x = Math.PI / 2; scene.add(mark);
    const drop = mesh(new THREE.SphereGeometry(0.035, 12, 8), hgM); scene.add(drop);
    // microscope looking at the mark from the front left
    const scope = new THREE.Group(); scope.position.set(-1.9, Y0, 1.1); scope.lookAt(0, Y0, 0); scene.add(scope);
    const tube = mesh(new THREE.CylinderGeometry(0.13, 0.16, 1.2, 20), dark); tube.rotation.x = Math.PI / 2; scope.add(tube);
    const eyeP = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.25, 16), brass, 0, 0, -0.7); eyeP.rotation.x = Math.PI / 2; scope.add(eyeP);
    // pressure column beside: an open mercury manometer whose height is the pressure
    const MX = 2.2, MB = -1.15, MS = 0.012;                          // x, base, drawn units per mm of mercury
    scene.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 16, 1, true), glass, MX, MB + 1.8, 0));
    const man = mesh(new THREE.CylinderGeometry(0.065, 0.065, 1, 16), hgM); scene.add(man);
    const manTop = glow(0xffffff, 0.25, 0.6); scene.add(manTop);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, top, 0), new THREE.Vector3(0, top + 0.35, 0), new THREE.Vector3(1.1, top + 0.45, 0), new THREE.Vector3(1.7, -0.4, 0.0), new THREE.Vector3(MX, MB - 0.05, 0)]), 40, 0.04, 8), std({ color: 0x55504a, roughness: 0.7 }));
    scene.add(hose);
    // battery and wires (gold): one to the capillary's mercury, one to the pool
    const bat = mesh(new THREE.BoxGeometry(0.7, 0.45, 0.45), dark, -1.7, -1.0, -0.7); scene.add(bat);
    const term = [mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), brass, -1.9, -0.73, -0.7), mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), brass, -1.5, -0.73, -0.7)];
    term.forEach((t) => scene.add(t));
    const wM = beamMat(COL.GOLD, 0.9), w1 = rod(wM, 0.015), w2 = rod(wM, 0.015), w3 = rod(wM, 0.015), w4 = rod(wM, 0.015);
    [w1, w2, w3, w4].forEach((w) => scene.add(w));
    w1.set([-1.9, -0.68, -0.7], [-1.9, 2.6, -0.7]); w2.set([-1.9, 2.6, -0.7], [-0.08, 2.6, 0]);
    w3.set([-1.5, -0.68, -0.7], [-0.9, -0.68, -0.5]); w4.set([-0.9, -0.68, -0.5], [-0.6, -1.05, -0.4]);
    const plus = glow(0xff7a5a, 0.25, 0.9), minus = glow(0x6ab0ff, 0.25, 0.9); scene.add(plus); scene.add(minus);
    // the view in the microscope
    const view = panel(1.7, 2.2, 360); view.position.set(-3.1, 1.3, 0.3); scene.add(view);
    let shownX = 0, key = "";
    function drawView(p, xs) {
      view.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.92)"; g.beginPath(); g.arc(w / 2, h / 2 + 10, w / 2 - 6, 0, 2 * Math.PI); g.fill();
        g.save(); g.beginPath(); g.arc(w / 2, h / 2 + 10, w / 2 - 6, 0, 2 * Math.PI); g.clip();
        const cy = h / 2 + 10, k = 28;                                // px per mm in the view (spanning about -6 .. +6 mm)
        const yv = (x) => cy - k * x, half = (x) => 22 + 1.6 * (x + 10);
        g.fillStyle = "rgba(159,216,200,0.20)"; g.fillRect(0, 0, w, h);
        const xm = clamp(xs, -7, 7);
        g.fillStyle = "#c4ccd6"; g.beginPath(); g.moveTo(w / 2 - half(8), yv(8)); g.lineTo(w / 2 + half(8), yv(8));
        g.lineTo(w / 2 + half(xm), yv(xm)); g.quadraticCurveTo(w / 2, yv(xm) + 18, w / 2 - half(xm), yv(xm)); g.closePath(); g.fill();
        g.strokeStyle = "#cfe2ee"; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2 - half(-8), yv(-8)); g.lineTo(w / 2 - half(8), yv(8)); g.moveTo(w / 2 + half(-8), yv(-8)); g.lineTo(w / 2 + half(8), yv(8)); g.stroke();
        g.fillStyle = "#ede6d6"; g.font = FONT(20); g.textAlign = "right";
        for (let m = -6; m <= 6; m++) { const L = m % 5 === 0 ? 22 : 12; g.fillRect(w - 46 - L, yv(m) - 1, L, 2); if (m % 2 === 0) g.fillText(String(m), w - 14, yv(m) + 6); }
        g.fillStyle = "#c9a44c"; g.fillRect(40, yv(0) - 1.5, w - 100, 3);
        g.restore();
        g.fillStyle = "#ede6d6"; g.font = FONT(24); g.textAlign = "center"; g.fillText(zh("显微镜里（毫米）", "in the microscope (mm)"), w / 2, 22);
      });
    }
    return {
      update(dt, t, s) {
        const p = physics(s), k = Math.min(1, dt * 3);
        shownX += (clamp(p.x, XTIP, XTOP) - shownX) * k;
        const kk = Math.round(shownX * 200); if (kk + "" !== key) { key = kk + ""; drawView(p, shownX); }
        const ym = ymm(shownX), rad = (y) => 0.025 + (0.075 * (y - yTip)) / (yCone - yTip);
        cone.scale.set(rad((ym + yCone) / 2) * 1.0, Math.max(0.001, yCone - ym), rad((ym + yCone) / 2));
        cone.position.set(0, (ym + yCone) / 2, 0);
        const rm = rad(ym); men.scale.set(rm, rm * 0.7, rm); men.position.set(0, ym, 0);
        // a drop falling from the tip when the mercury is pushed out
        drop.visible = p.x < XTIP; if (drop.visible) { const f = (t * 0.8) % 1; drop.position.set(0, yTip - f * 1.3, 0); }
        const H = clamp(s.H, 150, 250); man.scale.set(1, H * MS, 1); man.position.set(MX, MB + H * MS / 2, 0); manTop.position.set(MX, MB + H * MS, 0);
        const pos = s.rev ? [-1.9, -0.64, -0.7] : [-1.5, -0.64, -0.7], neg = s.rev ? [-1.5, -0.64, -0.7] : [-1.9, -0.64, -0.7];
        plus.position.fromArray(pos); minus.position.fromArray(neg);
        wM.opacity = 0.35 + 0.55 * clamp(s.V, 0, 1.2) / 1.2;
      },
      dispose() { view.disposeTex(); },
    };
  },
};
