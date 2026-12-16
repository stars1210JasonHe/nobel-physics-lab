// 1908 lab, device "plate": a Lippmann plate of the spectrum, the film's C01 (the wetting shown at the Nobel lecture) and C12 (turned 40
// degrees, the colours go blue), with the derivation clips C13-C14 / C23 / C25-C27.  The reader turns the plate, wets it (the gelatin swells),
// follows one spot of the band, and can light it from all around instead of from the mirror direction.
// Physics: a spot recorded at lambda0 has layers lambda0/(2n) apart; swollen f times and seen theta off the normal it sends back
// f lambda0 sqrt(1 - sin^2 theta / n^2).  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, darkMat, glow, rod, beamMat, clamp, fmt, nameOf, nmRGB, NG, VIS, GLSL_WL } from "./kit.js";

const L0 = 400, L1 = 700;                                           // the band on the plate: recorded from 700 (left) to 400 nm (right)
const geo = (s) => { const th = clamp(s.th, 0, 89) * Math.PI / 180; const k = Math.sqrt(1 - Math.sin(th) ** 2 / (NG * NG)); return { th, k, S: clamp(s.f, 1, 3) * k }; };
function visibleRange(S) {                                          // recorded wavelengths (400-700) still sent back inside 380-780 nm
  const lo = Math.max(L0, VIS[0] / S), hi = Math.min(L1, VIS[1] / S);
  return hi >= lo ? [lo, hi] : null;
}
const PW = 4.4, PH = 2.6, PY = 1.0, RL = 3.8, HE = 0.6;           // plate size and height; lamp/eye distance and their height offset (drawn)

export default {
  id: "1908-plate",
  title: { zh: "李普曼的彩色底片：斜着看变蓝，打湿就没了颜色", en: "A Lippmann plate: tilt it and it turns blue, wet it and the colour goes" },
  view: { pos: [5.5, 4.6, 9.5], target: [1.0, 0.4, 1.3], fov: 32, min: 4, max: 24, half: [4.4, 3.1] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <defs><linearGradient id="sp8" x1="0" x2="1"><stop offset="0" stop-color="#ff2a10"/><stop offset="0.3" stop-color="#ffb000"/><stop offset="0.5" stop-color="#40ff40"/><stop offset="0.7" stop-color="#20a0ff"/><stop offset="1" stop-color="#7a30ff"/></linearGradient></defs>
    <rect x="70" y="50" width="200" height="120" fill="#17171a" stroke="#cfa64e" stroke-width="5"/><rect x="82" y="92" width="176" height="36" fill="url(#sp8)"/>
    <line x1="170" y1="174" x2="170" y2="210" stroke="#2c2d33" stroke-width="6"/><ellipse cx="170" cy="214" rx="40" ry="6" fill="#2c2d33"/>
    <circle cx="350" cy="70" r="14" fill="#fff2d8" opacity="0.9"/><path d="M340 78 L175 108" stroke="#fff2d8" opacity="0.6"/>
    <path d="M175 112 L330 165" stroke="#8fe0ff" opacity="0.8"/><ellipse cx="340" cy="168" rx="16" ry="9" stroke="#ede6d6"/><circle cx="340" cy="168" r="4" fill="#ede6d6"/></svg>`,
  controls: [
    { type: "slider", id: "th", label: { zh: "眼睛偏离底片正前方的角度", en: "How far off square-on the eye looks" }, min: 0, max: 60, step: 1, value: 0, fmt: (v) => v + "°" },
    { type: "slider", id: "f", label: { zh: "明胶胀大的倍数（1 是干的）", en: "Gelatin swollen (1 = dry)" }, min: 1, max: 3, step: 0.01, value: 1, fmt: (v) => "× " + v.toFixed(2) },
    { type: "slider", id: "l0", label: { zh: "选带子上的一点：拍它的光", en: "Follow one spot: the light that made it" }, min: 400, max: 700, step: 5, value: 550, fmt: (v) => v + zh(" 纳米", " nm") },
    { type: "toggle", id: "diff", value: false, label: { zh: "改成四面八方来的光", en: "Light it from all around instead" },
      labelOn: { zh: "四面八方来的光（再点一下回到镜面方向的灯）", en: "Light from all around (tap: back to the lamp in the mirror direction)" } },
  ],
  readouts: [
    { id: "spot", label: { zh: "这一点现在送回", en: "That spot now sends back" }, cls: "gold" },
    { id: "in", label: { zh: "光在明胶里偏离法线", en: "Angle of the light inside the gelatin" } },
    { id: "d", label: { zh: "这一点的银层间距", en: "Spacing of that spot's silver layers" } },
    { id: "band", label: { zh: "还看得见的那段带子：拍它的光", en: "Part of the band still visible: light that made it" } },
  ],
  read(s) {
    const g = geo(s), l0 = clamp(s.l0, L0, L1), nm = l0 * g.S, thi = Math.asin(Math.sin(g.th) / NG) * 180 / Math.PI, vr = visibleRange(g.S);
    return {
      spot: s.diff ? zh("看不出颜色：只有银的暗褐色", "no colour: only the dark brown of the silver") : `${fmt(nm, 0)} ${zh("纳米", "nm")}, ${nameOf(nm)}`,
      in: fmt(thi, 1) + "°",
      d: fmt(clamp(s.f, 1, 3) * l0 / (2 * NG), 0) + zh(" 纳米", " nm"),
      band: s.diff ? "–" : vr ? `${fmt(vr[0], 0)}–${fmt(vr[1], 0)} ${zh("纳米", "nm")}` : zh("没有：全在红外", "none: all of it in the infrared"),
    };
  },
  foot: {
    zh: "出处：李普曼 1908 年 12 月 14 日的诺贝尔演讲（《Les Prix Nobel en 1908》，演讲第 2 页）：他当场把一张光谱底片打湿再投影，颜色没了，因为明胶胀大，层间距变成原来的两三倍。等一分钟，水分蒸发，颜色依次回来，先是红，然后是橙，接着是绿和蓝，最后是紫。明胶折射率 1.52：Baechler 等，PNAS 118 (2021) e2008819118。1893 年卢米埃尔兄弟的底片只在镜面反射的方向看得到颜色，别的方向只有照相沉淀的暗褐色（Comptes rendus 116，第 784 页）。计算：拍 λ₀ 的那一点，银层相隔 λ₀/(2n)。胀大 f 倍、偏 θ 看时送回 f·λ₀·√(1 − sin²θ/n²)。可见范围按 380–780 纳米算。画出来的：灯和眼睛放在镜面对称的方向，上下错开一点。眼睛看到的颜色画在板上。水是一层淡蓝的光泽。颜色名称是为读数选的，只是示意。",
    en: "Sources: Lippmann's Nobel lecture, 14 December 1908 (Les Prix Nobel en 1908, the lecture's p. 2): he wet a plate of the spectrum before the audience and projected it, the colour was gone, because the gelatin had swollen and the layers were two or three times too far apart; after a minute, as the water left, the colours came back in the order red, orange, green, blue, violet. Gelatin index 1.52: Baechler et al., PNAS 118 (2021) e2008819118. The Lumières' plates of 1893 showed colour only in the direction of mirror reflection, elsewhere only the dark brown of the photographic deposit (Comptes rendus 116, p. 784). Computed: the spot recorded at λ₀ has silver layers λ₀/(2n) apart; swollen f times and seen θ off the normal it sends back f·λ₀·√(1 − sin²θ/n²). Visible taken as 380–780 nm. Drawn: lamp and eye placed in the mirror directions, a little above and below; the colours the eye sees are painted on the plate; the water is a faint blue sheen. The colour names are a choice made for the readout.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), dark = darkMat();
    const stand = new THREE.Group(); stand.position.set(0, PY, 0); scene.add(stand);
    const U = { uS: { value: 1 }, uDiff: { value: 0 }, uWet: { value: 0 }, uSpot: { value: 0.5 } };
    const pM = new THREE.ShaderMaterial({ uniforms: U,
      vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float uS, uDiff, uWet, uSpot; varying vec2 vU; ${GLSL_WL}
        void main(){
          float l0 = mix(${L1.toFixed(1)}, ${L0.toFixed(1)}, clamp((vU.x - 0.06) / 0.88, 0.0, 1.0));
          float band = smoothstep(0.24, 0.31, vU.y) * (1.0 - smoothstep(0.69, 0.76, vU.y)) * smoothstep(0.03, 0.07, vU.x) * (1.0 - smoothstep(0.93, 0.97, vU.x));
          vec3 col = mix(wl(uS * l0), vec3(0.20, 0.13, 0.08), uDiff);
          vec3 c = vec3(0.09, 0.09, 0.10) + band * 0.95 * col;
          c += uWet * vec3(0.05, 0.09, 0.14) * (0.6 + 0.4 * sin(vU.x * 40.0 + vU.y * 17.0));
          gl_FragColor = vec4(c, 1.0); }` });
    stand.add(mesh(new THREE.PlaneGeometry(PW, PH), pM, 0, 0, 0.03));
    stand.add(mesh(new THREE.BoxGeometry(PW + 0.16, PH + 0.16, 0.05), brass, 0, 0, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 10), dark, 0, PY - PH / 2 - 0.85, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.12, 40), dark, 0, PY - PH / 2 - 1.72, 0));
    const ring = mesh(new THREE.TorusGeometry(0.3, 0.03, 10, 48), new THREE.MeshBasicMaterial({ color: 0xffffff })); stand.add(ring);
    // the eye (fixed, on the plate's unturned normal, a little low) and the lamp (in the mirror direction, a little high)
    const eye = new THREE.Group(); scene.add(eye);
    eye.add(mesh(new THREE.SphereGeometry(0.28, 24, 16), std({ color: COL.CHALK, roughness: 0.5 })));
    eye.add(mesh(new THREE.CircleGeometry(0.13, 24), std({ color: 0x3a6a8a, roughness: 0.4 }), 0, 0, 0.281));
    eye.add(mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ color: 0x050505 }), 0, 0, 0.283));
    eye.position.set(0, PY - HE, RL); eye.lookAt(0, PY, 0);
    const lamp = new THREE.Group(); scene.add(lamp);
    const lampBox = mesh(new THREE.BoxGeometry(0.5, 0.45, 0.45), dark); lamp.add(lampBox);
    const bulb = glow(COL.LAMP, 1.1, 0.95); lamp.add(bulb);
    const sky = glow(0xfff2d8, 30, 0.0); sky.position.set(0, PY + 2, 2); scene.add(sky);           // diffuse light: a dim wash over everything
    const inM = beamMat(0xfff2d8, 0.55), outM = beamMat(0xffffff, 0.8);
    const rIn = rod(inM, 0.025), rOut = rod(outM, 0.03); scene.add(rIn); scene.add(rOut);
    // the angle on the floor: the plate's normal turning, the line to the eye, the arc between
    const FY = PY - PH / 2 - 1.64;
    const lineM = new THREE.LineBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.55 });
    const mkLine = (m) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(41 * 3), 3)); const l = new THREE.Line(g, m); l.frustumCulled = false; scene.add(l); return l; };
    const nLine = mkLine(lineM), eLine = mkLine(lineM), arc = mkLine(new THREE.LineBasicMaterial({ color: COL.BEAM }));
    const setPts = (l, fn) => { const a = l.geometry.attributes.position; for (let i = 0; i <= 40; i++) { const p = fn(i / 40); a.setXYZ(i, p[0], p[1], p[2]); } a.needsUpdate = true; };
    let shownF = 1, shownTh = 0;
    return {
      update(dt, t, s) {
        const k = Math.min(1, dt * 4);
        shownTh += (clamp(s.th, 0, 89) * Math.PI / 180 - shownTh) * k; shownF += (clamp(s.f, 1, 3) - shownF) * k;
        const th = shownTh, S = shownF * Math.sqrt(1 - Math.sin(th) ** 2 / (NG * NG));
        stand.rotation.y = th;
        U.uS.value = S; U.uDiff.value += ((s.diff ? 1 : 0) - U.uDiff.value) * k; U.uWet.value = 0.45 * (shownF - 1);
        const u = 0.06 + 0.88 * (L1 - clamp(s.l0, L0, L1)) / (L1 - L0);
        ring.position.set((u - 0.5) * PW, 0, 0.07);
        const nm = clamp(s.l0, L0, L1) * S, rgb = nmRGB(nm), vis = !s.diff && rgb[0] + rgb[1] + rgb[2] > 0.05;
        if (vis) ring.material.color.setRGB(rgb[0], rgb[1], rgb[2]); else ring.material.color.setRGB(0.45, 0.45, 0.45);
        // lamp at azimuth 2 theta from the eye (mirror direction), height + HE; the eye at azimuth 0, height - HE
        const a = 2 * th, lp = [RL * Math.sin(a), PY + HE, RL * Math.cos(a)];
        lamp.position.fromArray(lp); lampBox.lookAt(0, PY, 0);
        const on = 1 - U.uDiff.value;
        bulb.material.opacity = 0.95 * on; inM.opacity = 0.55 * on; outM.opacity = 0.8 * on; sky.material.opacity = 0.10 * U.uDiff.value;
        const ctr = [0, PY, 0];
        rIn.set(lp, ctr); rOut.set(ctr, [eye.position.x, eye.position.y, eye.position.z]);
        if (vis) outM.color.setRGB(rgb[0], rgb[1], rgb[2]); else outM.color.setRGB(0.4, 0.4, 0.4);
        setPts(nLine, (q) => [2.8 * q * Math.sin(th), FY, 2.8 * q * Math.cos(th)]);
        setPts(eLine, (q) => [0, FY, 2.8 * q]);
        setPts(arc, (q) => [1.6 * Math.sin(th * q), FY, 1.6 * Math.cos(th * q)]);
      },
    };
  },
};
