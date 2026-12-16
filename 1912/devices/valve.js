// 1912 lab, device "valve": Dalén's sun valve (the film's C03, C16, C17, C24, C25).  Four metal rods in a glass tube: the lowest blackened,
// three gilded and polished.  The gilded rods carry the black rod's base, so the valve feels only how much MORE the black rod warms in the
// sun; the air temperature lengthens all four alike and cancels (US 939,986).  The reader sets the sunlight, the air temperature, the
// sunlight at which the valve shuts, the air temperature at which it was adjusted, and can swap in a single black rod to see why one rod
// fails over a year.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, copperMat, darkMat, glassMat, clamp, fmt, glow, stick, rayMat, flame, push, rods } from "./kit.js";

const SP = P.speech_1912, VP = P.valve_patent, VM = P.valve_model, HV = VM.h_valve_W_m2K, RATIO = VP.lever_ratio_drawing;
const PER = SP.flash_period_s, ON = SP.flash_length_s;
const L = 3.8, F = 1.0;                         // drawn rod length (stands for 10 cm), the fixed plate at x = F
const UNIT_PER_UM = L / 1e5;                    // true size: 10 cm = 1e5 um drawn as L
const EXAG = 100;                               // DRAWN: lengthening shown 100 times larger unless "true size" is on
const state0 = (s) => {
  const now = push(s.design, s.G, s.Tair, s.Tset, HV), need = push(s.design, s.Gset, s.Tset, s.Tset, HV);
  return { now, need, shut: now.p >= need.p };
};
const um = (m) => m * 1e6;
const sgn = (x, n = 1) => (x >= 0 ? "+" : "−") + fmt(Math.abs(x), n);

export default {
  id: "1912-valve",
  title: { zh: "达伦的太阳阀：黑棒和亮棒比着伸长", en: "Dalén's sun valve: a black rod against bright ones" },
  view: { pos: [0.2, 2.2, 10.5], target: [-0.1, 1.05, 0], fov: 32, min: 4, max: 20, half: [3.7, 2.0] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <circle cx="52" cy="44" r="20" fill="#fff1b8" stroke="none" opacity="0.85"/>
    <g stroke="#ffe9a0" opacity="0.6"><line x1="66" y1="58" x2="150" y2="140"/><line x1="70" y1="52" x2="210" y2="128"/><line x1="72" y1="46" x2="260" y2="110"/></g>
    <rect x="60" y="92" width="240" height="70" rx="34" stroke="#cfe2ee" stroke-opacity="0.6"/>
    <line x1="80" y1="108" x2="290" y2="108" stroke="#e8c15a" stroke-width="6"/><line x1="80" y1="122" x2="290" y2="122" stroke="#e8c15a" stroke-width="6"/>
    <line x1="80" y1="136" x2="290" y2="136" stroke="#e8c15a" stroke-width="6"/><line x1="80" y1="150" x2="300" y2="150" stroke="#1c1c20" stroke-width="7"/>
    <line x1="305" y1="144" x2="318" y2="210" stroke="#d8dce4" stroke-width="6"/><circle cx="305" cy="144" r="4" fill="#cfa64e" stroke="none"/>
    <path d="M330 212 h40 v-120" stroke="#d08a52" stroke-width="5"/><circle cx="370" cy="78" r="9" fill="#ffd27a" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "G", label: { zh: "照在管上的阳光", en: "Sunlight on the tube" }, min: 0, max: 1000, step: 10, value: 800, fmt: (v) => v + " W/m²" },
    { type: "slider", id: "Tair", label: { zh: "气温", en: "Air temperature" }, min: -20, max: 35, step: 1, value: 15, fmt: (v) => String(v).replace("-", "−") + " °C" },
    { type: "seg", id: "design", label: { zh: "怎么做", en: "Design" }, value: "four",
      options: [{ v: "four", label: { zh: "四根棒（达伦）", en: "Four rods (Dalén)" } }, { v: "one", label: { zh: "只有一根黑棒", en: "One black rod only" } }] },
    { type: "slider", id: "Gset", label: { zh: "调成阳光超过多少就关", en: "Set to shut above this sunlight" }, min: 50, max: 600, step: 10, value: 250, fmt: (v) => v + " W/m²" },
    { type: "slider", id: "Tset", label: { zh: "调校那天的气温", en: "Air temperature on the day it was set" }, min: -20, max: 35, step: 1, value: 0, fmt: (v) => String(v).replace("-", "−") + " °C" },
    { type: "toggle", id: "real", value: false, label: { zh: "按真实大小画伸长", en: "Show the lengthening at true size" },
      labelOn: { zh: "真实大小（再点一下放大）", en: "True size (tap to magnify)" } },
  ],
  readouts: [
    { id: "valve", label: { zh: "阀门和灯", en: "Valve and lamp" }, cls: "gold" },
    { id: "warm", label: { zh: "比空气热：黑棒 · 镀金棒", en: "Above the air: black rod · gilded rods" } },
    { id: "push", label: { zh: "黑棒顶阀板（每 10 厘米钢棒）", en: "Black rod's push on the plate (per 10 cm of steel rod)" } },
    { id: "need", label: { zh: "顶到多少阀门关上（调定的）", en: "Push that shuts the valve (as set)" } },
    { id: "air", label: { zh: "单是气温变化，每根棒伸长", en: "From the air temperature alone, each rod" } },
    { id: "far", label: { zh: "阀板远端走多少（按专利图约 20 倍）", en: "The plate's far end moves (about 20 times, from the patent drawing)" } },
  ],
  read(s) {
    const { now, need, shut } = state0(s);
    const r = now.r, air = 0.1 * P.expansion.alpha_steel_per_K * (s.Tair - s.Tset) * 1e6;
    return {
      valve: shut ? (s.G >= s.Gset ? zh("关着：有太阳，灯灭，小火苗还亮", "Shut: sun up, lamp out, the pilot flame burns")
        : zh("关着：太阳不够亮，灯却灭了", "Shut: too little sun, yet the lamp is out"))
        : (s.G >= s.Gset ? zh("开着：太阳很亮，灯还在白白地闪", "Open: bright sun, yet the lamp flashes for nothing") : zh("开着：灯在闪", "Open: the lamp flashes")),
      warm: s.design === "four" ? `${sgn(r.b)} · ${sgn(r.g)} °C` : `${sgn(r.b)} °C · ${zh("没有", "none")}`,
      push: sgn(um(now.p)) + zh(" 微米", " µm"),
      need: sgn(um(need.p)) + zh(" 微米", " µm"),
      air: s.design === "four" ? zh(`${sgn(air)} 微米，四根一样，阀门不动`, `${sgn(air)} µm, all four alike: the valve does not move`)
        : zh(`${sgn(air)} 微米，全都顶在阀板上`, `${sgn(air)} µm, all of it counts in the push`),
      far: sgn(RATIO * um(now.p) / 1000, 2) + zh(" 毫米（推断）", " mm (inferred)"),
    };
  },
  foot: {
    zh: "出处：达伦的美国专利 US 939,986（1907 年申请）：气温变化让黑棒和亮棒伸缩得「一样多、一样快」，阀门不受影响。黑棒顶在阀板上「靠近悬挂点」的地方，弹簧把阀板拉开。1912 年颁奖演说：四根金属棒，最下面一根涂黑，另三根镀金抛光。调得很灵，雾或云一遮住太阳，灯就亮。灯旁一直烧着一朵小火苗，灯每 3 秒闪一次，每次 0.3 秒。吸收比和发射率：NASA RP-1121（1984）第 7、11 页，黑漆 0.96 和 0.88，电镀金 0.23 和 0.03。钢的线膨胀系数 1.2 × 10<sup>−5</sup> 每度：欧洲钢结构规范 EN 1993-1-1。计算：每根棒吸进的 = 吸收比 × 阳光 ÷ π，散出去的 = 空气带走的 + 热辐射，两边相等时温度停住（不做线性近似）。空气散热 h 取 7 W/(m²·K)，是片子和博文假设的 5 到 10 的中间，没有出处。去「两根棒」那一页可以改它。顶力按每 10 厘米钢棒算：专利和演说都没给棒的长度和金属。四根棒：顶力 = α × 长度 ×（黑棒多热的 − 镀金棒多热的），气温一项正好消掉。一根棒：顶力 = α × 长度 ×（气温比调校时高的 + 黑棒多热的）。在什么阳光下关、在什么气温下调校，都由你定，没有出处。阀板远端走的距离按专利图上约 20 倍的力臂比，这个比是从图上量的，图没有比例，算推断。画出来的：伸长放大约 100 倍（可以切到真实大小）。阀板画在「顶力 ÷ 关阀顶力」那么多的位置。升温画得很快，真的棒要慢得多。照演说，黑棒在最下面。专利图里黑棒在中间，亮棒围一圈。",
    en: "Sources: Dalén's US patent 939,986 (filed 1907): a change of the air temperature makes the black and the bright rods expand 'as large and rapid' alike, so the valve is not influenced; the black rod presses the valve plate 'near its point of suspension'; a spring opens it. The 1912 presentation speech: four metal rods, the lower one blackened, the others gilded and highly polished; set so the lamp lights as soon as mist or clouds cover the sun; a small permanent flame beside the burner; a flash every 3 s lasting 0.3 s. Absorptance and emittance: NASA RP-1121 (1984) pp. 7 and 11, black paint 0.96 and 0.88, electroplated gold 0.23 and 0.03. Steel's linear expansion coefficient 1.2 × 10<sup>−5</sup> per degree: EN 1993-1-1. Computed: each rod takes in absorptance × sunlight ÷ π and gives off air loss + thermal radiation; the temperature stops where the two are equal (solved without linearising). Air cooling h = 7 W/(m²·K), the middle of the 5 to 10 the film and the post assume, not from a source (change it in the 'rods' device). The push is per 10 cm of steel rod: neither the patent nor the speech gives the rods' length or metal. Four rods: push = α × length × (black rod's warming − gilded rods' warming): the air temperature cancels. One rod: push = α × length × (air temperature above the setting day + black rod's warming). The sunlight at which it shuts and the temperature on the day it was set are yours; no source gives them. The plate's far end uses the arm ratio of about 20 read off the patent drawing, which has no scale: inferred. Drawn: the lengthening magnified about 100 times (switch to true size); the plate drawn push ÷ shutting push of the way to the outlet; the warming drawn fast, real rods take much longer. The black rod is lowest, as in the speech; the patent drawing puts it in the middle with the bright rods round it.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), copper = copperMat(), dark = darkMat();
    const TY = 1.2, TR = 0.5, X0 = F - L;                          // tube axis height, radius; the black rod's base at X0
    const RODS = { black: { y: TY - 0.3, z: 0 }, gilt: [{ y: TY + 0.02, z: -0.24 }, { y: TY + 0.02, z: 0.24 }, { y: TY + 0.3, z: 0 }] };
    // the glass tube, its caps, the fixed plate at F (with a hole for the black rod)
    const tube = mesh(new THREE.CylinderGeometry(TR, TR, L + 0.5, 48, 1, true), glassMat(0.12), (X0 + F) / 2 - 0.05, TY, 0); tube.rotation.z = Math.PI / 2; scene.add(tube);
    for (const x of [X0 - 0.3, F + 0.2]) { const ring = mesh(new THREE.TorusGeometry(TR, 0.035, 8, 48), brass, x, TY, 0); ring.rotation.y = Math.PI / 2; scene.add(ring); }
    const fixed = mesh(new THREE.CylinderGeometry(TR - 0.04, TR - 0.04, 0.08, 40), brass, F, TY, 0); fixed.rotation.z = Math.PI / 2; scene.add(fixed);
    // the movable cap (plate 4 of the patent) the gilded rods push; the black rod hangs from it
    const cap = mesh(new THREE.CylinderGeometry(TR - 0.08, TR - 0.08, 0.08, 40), brass); cap.rotation.z = Math.PI / 2; scene.add(cap);
    const base = mesh(new THREE.CylinderGeometry(TR - 0.08, TR - 0.08, 0.08, 40), dark, X0 - 0.12, TY, 0); base.rotation.z = Math.PI / 2; scene.add(base);
    // rods: unit cylinders along +x (black from the cap toward F) and -x (gilded from F toward the cap)
    const geoP = new THREE.CylinderGeometry(0.07, 0.07, 1, 20); geoP.rotateZ(Math.PI / 2); geoP.translate(0.5, 0, 0);
    const blackM = std({ color: 0x2a2a30, roughness: 0.6, emissive: new THREE.Color(0x8a1e08), emissiveIntensity: 0 });
    const black = mesh(geoP, blackM); scene.add(black);
    const giltM = std({ color: COL.GOLD, metalness: 0.6, roughness: 0.25, emissive: new THREE.Color(0x3a2a08), emissiveIntensity: 1 });
    const gilt = RODS.gilt.map((g) => { const o = mesh(geoP, giltM, 0, g.y, g.z); o.rotation.y = Math.PI; scene.add(o); return o; });   // grows toward -x from F
    const tick = mesh(new THREE.BoxGeometry(0.02, 0.32, 0.02), std({ color: COL.CHALK, emissive: COL.CHALK, emissiveIntensity: 0.6 }), F + 0.1, RODS.black.y, 0.3); scene.add(tick);
    // the valve: hinge just above the black rod's tip; the plate hangs down to the outlet seat (arm ratio as on the patent drawing)
    const ARM = 0.07, PLEN = ARM * RATIO, HX = F + 0.12, HY = RODS.black.y + ARM;
    const SEAT_A = 0.32;                                            // DRAWN: plate angle at which its far end meets the outlet
    const hinge = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 16), brass, HX, HY, 0); hinge.rotation.x = Math.PI / 2; scene.add(hinge);
    const plate = new THREE.Group(); plate.position.set(HX, HY, 0); scene.add(plate);
    plate.add(mesh(new THREE.BoxGeometry(0.06, PLEN + 0.1, 0.34), std({ color: 0xd8dce4, metalness: 0.5, roughness: 0.3, emissive: 0x30343c }), 0.04, -(PLEN + 0.1) / 2 + 0.05, 0));
    const SEAT = new THREE.Vector3(HX + 0.04 + PLEN * Math.sin(SEAT_A) + 0.05, HY - PLEN * Math.cos(SEAT_A), 0);
    const seat = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 24), brass, SEAT.x + 0.03, SEAT.y, 0); seat.rotation.z = Math.PI / 2; scene.add(seat);
    const spring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 20), brass); spring.position.set(HX - 0.1, HY - 0.9, 0); spring.scale.set(1, 3, 1); scene.add(spring);
    const housing = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.0, PLEN + 0.5, 0.7)), new THREE.LineBasicMaterial({ color: COL.GLASS, transparent: true, opacity: 0.35 }));
    housing.position.set(HX + 0.35, HY - PLEN / 2, 0); scene.add(housing);
    // pipes: gas in from the left under the tube to the housing; out from the seat up to the burner; the pilot's own small pipe
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const BUR = V(3.0, 2.2), PIL = V(3.28, 2.12);
    const inP = new THREE.CatmullRomCurve3([V(-3.3, -0.45), V(0.4, -0.45), V(HX + 0.1, -0.4), V(HX + 0.2, SEAT.y - 0.25)]);
    const outP = new THREE.CatmullRomCurve3([V(SEAT.x + 0.06, SEAT.y), V(2.4, SEAT.y), V(BUR.x, SEAT.y + 0.4), V(BUR.x, BUR.y - 0.14)]);
    scene.add(mesh(new THREE.TubeGeometry(inP, 60, 0.05, 10, false), copper)); scene.add(mesh(new THREE.TubeGeometry(outP, 60, 0.05, 10, false), copper));
    const pilP = new THREE.CatmullRomCurve3([V(2.0, -0.42), V(PIL.x, -0.3), V(PIL.x, PIL.y - 0.1)]);
    scene.add(mesh(new THREE.TubeGeometry(pilP, 40, 0.022, 8, false), copper));
    scene.add(mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.2, 16), brass, BUR.x, BUR.y, 0));
    const lant = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.8, 40, 1, true), glassMat(0.06), BUR.x, BUR.y + 0.3, 0); scene.add(lant);
    scene.add(mesh(new THREE.ConeGeometry(0.48, 0.26, 40), brass, BUR.x, BUR.y + 0.83, 0));
    const fl = flame(scene, 10, COL.FLAME, 7), pil = flame(scene, 4, COL.PILOT, 9);
    const flash = glow(0xfff1c0, 2.6, 0); flash.position.set(BUR.x, BUR.y + 0.3, 0.1); scene.add(flash);
    const GN = [10, 16, 24][ctx.tier], GAS = [...Array(GN)].map((_, i) => { const g = glow(COL.TEAL, 0.08, 0); scene.add(g); return { u: i / GN, g, path: i % 2 ? inP : outP }; });
    // the sun and its rays (brightness from the sunlight), the air thermometer
    const SUNP = V(-2.5, 2.85, 1.2);
    const sun = glow(COL.SUN, 1.5, 0), core = glow(0xffffff, 0.5, 0); sun.position.copy(SUNP); core.position.copy(SUNP); scene.add(sun); scene.add(core);
    const sunL = new THREE.DirectionalLight(0xfff0d0, 0); sunL.position.copy(SUNP); scene.add(sunL); sunL.target.position.set(0, TY, 0); scene.add(sunL.target);
    const NR = 5, rayIn = [], rayOut = [];
    for (let i = 0; i < NR * 2; i++) { const a = stick(rayMat(COL.LIGHT, 0), 0.012); scene.add(a); rayIn.push(a); const b = stick(rayMat(COL.LIGHT, 0), 0.01); scene.add(b); rayOut.push(b); }
    const TX = X0 - 0.85;
    scene.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 12, 1, true), glassMat(0.3), TX, TY + 0.2, 0));
    const bulb = mesh(new THREE.SphereGeometry(0.1, 16, 12), std({ color: COL.RED, emissive: COL.RED, emissiveIntensity: 0.4 }), TX, TY - 0.65, 0); scene.add(bulb);
    const colG = new THREE.CylinderGeometry(0.03, 0.03, 1, 10); colG.translate(0, 0.5, 0);
    const column = mesh(colG, std({ color: COL.RED, emissive: COL.RED, emissiveIntensity: 0.4 }), TX, TY - 0.58, 0); scene.add(column);
    for (let i = 0; i <= 11; i++) scene.add(mesh(new THREE.BoxGeometry(i % 2 ? 0.06 : 0.12, 0.01, 0.01), brass, TX + 0.1, TY - 0.55 + i * 1.4 / 11, 0));
    const zeroMark = mesh(new THREE.BoxGeometry(0.18, 0.016, 0.016), std({ color: COL.CHALK, emissive: COL.CHALK, emissiveIntensity: 0.8 }), TX + 0.12, TY - 0.55 + 1.4 * 20 / 55, 0); scene.add(zeroMark);
    const D = { b: 0, g: 0, lb: 0, lg: 0, frac: 0, T: ctx.state.Tair };
    return {
      update(dt, t, s) {
        const { now, need, shut } = state0(s), r = now.r;
        const k = Math.min(1, dt * 1.8);                          // DRAWN: the rods settle in about a second
        D.b += (r.b - D.b) * k; D.g += (r.g - D.g) * k; D.lb += (um(now.lb) - D.lb) * k; D.lg += (um(now.lg) - D.lg) * k; D.T += (s.Tair - D.T) * k;
        const fr = need.p > 0 ? clamp(now.p / need.p, -0.4, 1) : (shut ? 1 : 0); D.frac += (fr - D.frac) * k;
        const sc = UNIT_PER_UM * (s.real ? 1 : EXAG);
        const four = s.design === "four";
        // positions: four rods: gilded from F back to the cap, the black rod from the cap forward; one rod: the base is fixed
        const capX = four ? F - (L + D.lg * sc) : X0;
        cap.position.set(capX - 0.04, TY, 0); cap.visible = four; base.visible = !four;
        black.position.set(capX, RODS.black.y, RODS.black.z); black.scale.set(L + D.lb * sc, 1, 1);
        gilt.forEach((o) => { o.visible = four; o.position.x = F; o.scale.set(L + D.lg * sc, 1, 1); });
        blackM.emissiveIntensity = clamp(D.b / 40, 0, 0.9);
        plate.rotation.z = SEAT_A * clamp(D.frac, -0.4, 1);
        // sunlight: brightness, rays to the black rod end in it; rays to the gilded rods bounce off
        const g = s.G / 1000;
        sun.material.opacity = 0.9 * g; core.material.opacity = g; sun.scale.setScalar(1.0 + 0.8 * g); sunL.intensity = 1.6 * g;
        for (let i = 0; i < NR * 2; i++) {
          const toBlack = i < NR, u = (i % NR + 0.5) / NR, x = X0 + 0.4 + u * (L - 0.6);
          const y = toBlack ? RODS.black.y + 0.07 : RODS.gilt[2].y + 0.07, p = [x, y, 0.08];
          rayIn[i].set([SUNP.x + 0.3, SUNP.y - 0.2, SUNP.z * 0.6], p); rayIn[i].material.opacity = 0.45 * g;
          if (toBlack) { rayOut[i].visible = false; continue; }
          rayOut[i].set(p, [x + 1.3, y + 1.0, 0.9]); rayOut[i].material.opacity = 0.35 * g * (1 - P.surfaces.gold_plated.a);
        }
        // the lamp: flashes while the valve is open; the pilot always burns; gas moves while open
        const open = !shut, ph = t % PER, on = open && ph < ON;
        fl(BUR.x, BUR.y + 0.12, 0, on ? 1 : 0, t); pil(PIL.x, PIL.y, 0, 0.12, t);
        flash.material.opacity = on ? 0.8 : 0;
        GAS.forEach((q) => { const u = ((q.u + t * 0.35) % 1 + 1) % 1; q.g.position.copy(q.path.getPointAt(u)); q.g.position.z = 0.07; q.g.material.opacity = open ? 0.75 * Math.min(1, 6 * u, 6 * (1 - u)) : 0; });
        column.scale.set(1, clamp(1.4 * (D.T + 20) / 55, 0.02, 1.4), 1);
      },
    };
  },
};
