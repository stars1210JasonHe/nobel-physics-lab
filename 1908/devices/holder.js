// 1908 lab, device "holder": the plate in Lippmann's mercury holder, the film's N3 (mercury poured in behind the sensitive layer) with the
// derivation clips C06-C10, C15-C21, D1-D3, P1-P5 and C29 (the 2021 remake: mercury pushes the colour toward red, air toward blue).
// The reader picks the colour that exposes the plate, the thickness of the emulsion and what lies behind it (mercury, air, an ideal
// mirror), sees the standing wave in the layer, then develops the plate and lights it with white light: what comes back is computed.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py; the closed-form integral is checked there against
// Simpson's rule).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, darkMat, glassMat, hgMat, glow, rod, beamMat, panel, clamp, fmt, nameOf, nmRGB, css, NG, VIS, FONT } from "./kit.js";

const T = P.mercury.inagaki_um_n_k;
function hgIndex(nm) {
  const u = nm / 1000;
  for (let i = 0; i < T.length - 1; i++) if (u >= T[i][0] && u <= T[i + 1][0]) { const t = (u - T[i][0]) / (T[i + 1][0] - T[i][0]); return [T[i][1] + t * (T[i + 1][1] - T[i][1]), T[i][2] + t * (T[i + 1][2] - T[i][2])]; }
  return null;
}
// complex helpers [re, im]
const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
function refl(kind, nm) {                                   // field reflection, emulsion -> behind, normal incidence
  if (kind === "ideal") return [-1, 0];
  const N2 = kind === "mercury" ? hgIndex(nm) : [1, 0];
  return cdiv([NG - N2[0], -N2[1]], [NG + N2[0], N2[1]]);
}
const F = (a, Z) => (Math.abs(a) < 1e-12 ? [Z, 0] : [Math.sin(a * Z) / a, (1 - Math.cos(a * Z)) / a]);   // integral 0..Z of e^{i a z}
function mirrorOf(kind, l0) { const r = refl(kind, l0); return { rho: Math.hypot(r[0], r[1]), phi: Math.atan2(r[1], r[0]) }; }
function power(lp, l0, m, Z) {                              // |integral of I(z) e^{2 i q z}|^2: the light the developed layers send back
  const k = 2 * Math.PI * NG / l0, q = 2 * Math.PI * NG / lp, a = F(2 * q, Z), b = F(2 * q + 2 * k, Z), c = F(2 * q - 2 * k, Z);
  const A = 1 + m.rho * m.rho, cp = Math.cos(m.phi), sp = Math.sin(m.phi);
  const re = A * a[0] + m.rho * (cp * b[0] - sp * b[1]) + m.rho * (cp * c[0] + sp * c[1]);
  const im = A * a[1] + m.rho * (cp * b[1] + sp * b[0]) + m.rho * (cp * c[1] - sp * c[0]);
  return re * re + im * im;
}
function physics(s) {
  const l0 = clamp(s.l0, 400, 700), Z = clamp(s.Z, 1, 10) * 1000, m = mirrorOf(s.mir, l0), d = l0 / (2 * NG);
  const spec = []; let pk = 0, pl = l0;
  for (let lp = 380; lp <= 780; lp += 1) { const p = power(lp, l0, m, Z); spec.push(p); if (p > pk) { pk = p; pl = lp; } }
  for (let lp = pl - 1.5; lp <= pl + 1.5; lp += 0.02) { const p = power(lp, l0, m, Z); if (p > pk) { pk = p; pl = lp; } }
  const half = (dir) => { let a = pl, pa = pk; for (let st = 0.05; ; ) { const b = a + dir * st, pb = power(b, l0, m, Z); if (pb < pk / 2) return a + dir * st * (pa - pk / 2) / (pa - pb); a = b; pa = pb; if (Math.abs(a - pl) > 300) return a; } };
  const fw = half(1) - half(-1);
  const q0 = 2 * Math.PI * NG / l0; let red = 0, blue = 0;
  for (let i = -400; i <= 400; i++) { if (!i) continue; const lp = 2 * Math.PI * NG / (q0 * (1 + 0.1 * i / 400)); const p = power(lp, l0, m, Z); if (i < 0) red += p; else blue += p; }
  const vis = 2 * m.rho / (1 + m.rho * m.rho), face = (1 + m.rho * m.rho + 2 * m.rho * Math.cos(m.phi)) / (1 + m.rho) ** 2;
  const k = 2 * Math.PI * NG / l0, zd = (((Math.PI - m.phi) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / (2 * k);
  return { l0, Z, m, d, N: Z / d, spec, pk, pl, fw, lean: red / blue, vis, face, zd, adv: ((-m.phi * 180 / Math.PI) % 360 + 360) % 360 };
}
const MIRRORS = [{ v: "mercury", label: { zh: "水银", en: "Mercury" } }, { v: "air", label: { zh: "空气（不用水银）", en: "Air (no mercury)" } }, { v: "ideal", label: { zh: "理想镜子", en: "Ideal mirror" } }];
const X0 = -2.3, X1 = 0.0, H = 2.4, DZ = 1.6;                // emulsion slab drawn from x = X0 (glass side) to X1 (the mirror), height H

export default {
  id: "1908-holder",
  title: { zh: "水银片匣：光在胶层里站住，冲洗后把原来的颜色送回", en: "The mercury holder: light stands still in the layer, and once developed sends its colour back" },
  view: { pos: [1.6, 2.2, 9.6], target: [-1.0, 0.55, 0], fov: 32, min: 4, max: 22, half: [3.6, 2.6] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <rect x="96" y="40" width="10" height="150" fill="#cfe2ee" opacity="0.35" stroke="none"/><rect x="106" y="40" width="150" height="150" fill="#1c1d22" stroke="#cfa64e"/>
    <g fill="#5be05b" stroke="none" opacity="0.85"><rect x="116" y="40" width="5" height="150"/><rect x="140" y="40" width="5" height="150"/><rect x="164" y="40" width="5" height="150"/><rect x="188" y="40" width="5" height="150"/><rect x="212" y="40" width="5" height="150"/><rect x="236" y="40" width="5" height="150"/></g>
    <rect x="256" y="40" width="40" height="150" fill="#c4ccd6" stroke="none"/><path d="M20 115 L96 115" stroke="#5be05b" stroke-width="5"/><path d="M60 105 L80 115 L60 125" stroke="#5be05b" stroke-width="3"/></svg>`,
  controls: [
    { type: "slider", id: "l0", label: { zh: "拍摄用的光（波长）", en: "Light that exposes the plate (wavelength)" }, min: 400, max: 700, step: 5, value: 550, fmt: (v) => v + zh(" 纳米", " nm") },
    { type: "slider", id: "Z", label: { zh: "感光层的厚度", en: "Thickness of the sensitive layer" }, min: 1, max: 10, step: 0.1, value: 5, fmt: (v) => v.toFixed(1) + zh(" 微米", " µm") },
    { type: "seg", id: "mir", label: { zh: "胶层后面贴着", en: "Behind the layer" }, value: "mercury", options: MIRRORS },
    { type: "toggle", id: "dev", value: false, label: { zh: "冲洗，倒掉水银，用白光照", en: "Develop, pour out the mercury, light it white" },
      labelOn: { zh: "已冲洗，白光照着（再点一下回到拍摄）", en: "Developed, in white light (tap: back to the exposure)" } },
  ],
  readouts: [
    { id: "back", label: { zh: "送回来的光：峰值 · 半高宽", en: "Light sent back: peak · width at half height" }, cls: "gold" },
    { id: "lean", label: { zh: "送回的颜色偏向", en: "The colour sent back leans" } },
    { id: "d", label: { zh: "亮面间距（银层间距）λ/2n", en: "Bright planes (silver layers) apart, λ/2n" } },
    { id: "N", label: { zh: "胶层里的银层数", en: "Silver layers in the emulsion" } },
    { id: "mir", label: { zh: "镜面：反射率 · 相位提前", en: "The mirror: reflects · phase advance" } },
    { id: "st", label: { zh: "驻波：明暗对比 · 第一暗面离镜面", en: "Standing wave: contrast · first dark plane from the mirror" } },
  ],
  read(s) {
    const ph = physics(s);
    const lean = Math.abs(ph.lean - 1) < 0.003 ? zh("几乎不偏", "hardly at all") : ph.lean > 1 ? zh(`偏红（红侧 ÷ 蓝侧 = ${fmt(ph.lean, 3)}）`, `toward red (red side ÷ blue side ${fmt(ph.lean, 3)})`)
      : zh(`偏蓝（红侧 ÷ 蓝侧 = ${fmt(ph.lean, 3)}）`, `toward blue (red side ÷ blue side ${fmt(ph.lean, 3)})`);
    return {
      back: `${fmt(ph.pl, 1)} ${zh("纳米", "nm")} (${nameOf(ph.pl)}) · ${fmt(ph.fw, 1)} ${zh("纳米", "nm")}`,
      lean,
      d: fmt(ph.d, 1) + zh(" 纳米", " nm"),
      N: fmt(ph.N, 1),
      mir: `${fmt(100 * ph.m.rho * ph.m.rho, 1)} % · ${fmt(ph.adv, 0)}°`,
      st: `${fmt(ph.vis, 3)} · ${s.mir === "ideal" ? zh("在镜面上", "on the mirror") : s.mir === "air" ? zh(`${fmt(ph.zd, 0)} 纳米（镜面处最亮）`, `${fmt(ph.zd, 0)} nm (brightest at the face)`) : fmt(ph.zd, 0) + zh(" 纳米", " nm") + zh(`（理想镜子 0 或 ${fmt(ph.d, 0)}）`, ` (ideal: 0 or ${fmt(ph.d, 0)})`)}`,
    };
  },
  foot: {
    zh: "出处：李普曼 1891 年 2 月 2 日的短文（Comptes rendus 112，第 274–275 页）：两个条件，连续（看不出颗粒）的感光层，和贴在它后面的反射面，他用的是水银。入射光和水银反射回来的光在层里干涉，银落在亮处，层间距是半个波长，正好能把原来的颜色反射回去。明胶折射率约 1.52，常见的胶层 4–10 微米，水银使颜色偏红、空气使颜色偏蓝：Baechler 等，PNAS 118 (2021) e2008819118。水银的光学常数：Inagaki 等，Phys. Rev. B 23 (1981) 5246（refractiveindex.info 的表）。计算：入射 e^(−ikz) 加反射 r·e^(ikz)，r 由菲涅耳公式得出。曝光 I(z) = 1 + ρ² + 2ρcos(2kz + φ)。银的多少按与曝光成正比算。送回的光是 I(z)·e^(2ik′z) 在整层上积分再平方（PNAS 用的同一近似），以它自己的峰值为 1。“偏向”是峰两侧 ±10 % 波数范围内能量之比。在这个模型里，空气在任何厚度下都偏蓝。水银在 1 到 10 微米的 91 个厚度里有 70 个偏红，在 5.5 和 7.5 微米这样的厚度会稍稍偏蓝，把 4 到 10 微米的厚度合起来算是偏红。没有计入银的吸收和多次反射，也没有计入胶面的反光（当年粘一块棱镜把它引开）和染料。画出来的：胶层厚度画成固定的宽度，层间距按比例放大。颜色只是示意。",
    en: "Sources: Lippmann's note of 2 February 1891 (Comptes rendus 112, pp. 274–275): two conditions, a continuous (grainless) sensitive layer and a reflecting surface behind it, for which he used mercury; the incoming light and the light the mercury sends back interfere in the layer, silver is left at the bright places, and the layers, half a wavelength apart, have exactly the thickness needed to reflect the colour back. Gelatin index about 1.52, emulsions 4–10 µm, mercury skewing colours toward red and air toward blue: Baechler et al., PNAS 118 (2021) e2008819118. Mercury's optical constants: Inagaki et al., Phys. Rev. B 23 (1981) 5246 (the refractiveindex.info table). Computed: incident e^(−ikz) plus reflected r·e^(ikz), r from Fresnel's formula; exposure I(z) = 1 + ρ² + 2ρcos(2kz + φ); silver taken proportional to the exposure; the light sent back is the integral of I(z)·e^(2ik′z) over the layer, squared (the approximation PNAS uses), shown against its own peak. 'Leans' is the ratio of the power on the two sides of the peak within ±10 % in wavenumber. In this model air leans blue at every thickness; mercury leans red at 70 of 91 thicknesses from 1 to 10 µm and slightly blue at some (5.5 and 7.5 µm, for instance), and red when thicknesses from 4 to 10 µm are summed. Left out: absorption in the silver, multiple reflections, the reflection at the gelatin's surface (a glass prism was cemented on to send it aside), the dyes. Drawn: the layer is drawn at one width whatever its thickness, so the spacing is scaled up; the colours only suggest the light.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), dark = darkMat();
    // holder: back wall behind the mercury, floor, top; glass plate in front (light comes from the left, -x)
    scene.add(mesh(new THREE.BoxGeometry(0.12, H + 0.5, DZ + 0.3), dark, X1 + 0.78, 0, 0));
    scene.add(mesh(new THREE.BoxGeometry(3.6, 0.12, DZ + 0.3), dark, -0.95, -H / 2 - 0.31, 0));
    scene.add(mesh(new THREE.BoxGeometry(0.9, 0.1, DZ + 0.3), dark, X1 + 0.35, H / 2 + 0.25, 0));
    scene.add(mesh(new THREE.BoxGeometry(0.14, 0.14, DZ + 0.3), brass, X0 - 0.22, H / 2 + 0.07, 0));
    scene.add(mesh(new THREE.BoxGeometry(0.14, 0.14, DZ + 0.3), brass, X0 - 0.22, -H / 2 - 0.07, 0));
    const glass = mesh(new THREE.BoxGeometry(0.28, H, DZ), glassMat(0.22), X0 - 0.14, 0, 0); scene.add(glass);
    // the emulsion: a slab whose front face (toward the reader, +z) shows the light in the layer
    const U = { uK: { value: 1 }, uRho: { value: 1 }, uPhi: { value: Math.PI }, uT: { value: 0 }, uDev: { value: 0 }, uCol: { value: new THREE.Color(0, 1, 0) } };
    const slabM = new THREE.ShaderMaterial({ uniforms: U, transparent: false,
      vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float uK, uRho, uPhi, uT, uDev; uniform vec3 uCol; varying vec2 vU;
        void main(){
          float z = (1.0 - vU.x);                                   // 0 at the mirror (right), 1 at the glass (left), in units of the layer
          float a = uK * z;                                         // k z
          vec2 E = vec2(cos(a), -sin(a)) + uRho * vec2(cos(a + uPhi), sin(a + uPhi));     // e^{-ikz} + r e^{ikz}
          float avg = dot(E, E) / ((1.0 + uRho) * (1.0 + uRho));
          float inst = pow(E.x * cos(uT) + E.y * sin(uT), 2.0) / ((1.0 + uRho) * (1.0 + uRho));
          float I = 0.55 * avg + 0.9 * inst;
          float aa = clamp(1.6 - uK * fwidth(z) * 0.5, 0.0, 1.0);          // too many layers for the pixels: show the mean
          float Iv = mix(0.5 * (1.0 + uRho * uRho) / ((1.0 + uRho) * (1.0 + uRho)) + 0.25, I, aa);
          float Sv = mix(0.5, avg, aa);
          vec3 rec = vec3(0.07, 0.07, 0.08) + uCol * Iv;
          vec3 dev = vec3(0.10, 0.09, 0.08) + vec3(0.80, 0.80, 0.78) * pow(Sv, 1.4);
          gl_FragColor = vec4(mix(rec, dev, uDev), 1.0); }` });
    const side = std({ color: 0x3a3a3e, roughness: 0.8 });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, H, DZ), [side, side, side, side, slabM, side]);
    slab.position.set((X0 + X1) / 2, 0, 0); scene.add(slab);
    // the mercury behind the layer: drains away when developed
    const hg = mesh(new THREE.BoxGeometry(0.66, 1, DZ), hgMat()); scene.add(hg);
    // light: recording beam (its colour) from the left; when developed, white in and coloured back out
    const inM = beamMat(0xffffff, 0.9), outM = beamMat(0xffffff, 0.9);
    const rIn = rod(inM, 0.05), rOut = rod(outM, 0.05); scene.add(rIn); scene.add(rOut);
    const src = glow(0xffffff, 0.9, 0.9); src.position.set(X0 - 2.3, 0.35, 0.2); scene.add(src);
    // the chart of the light sent back (above the holder)
    const chart = panel(4.2, 1.3, 640); chart.position.set(-1.2, H / 2 + 1.25, 0); scene.add(chart);
    let key = "", hgLevel = 1, devU = 0, ph = 0, last = null;
    function drawChart(p) {
      chart.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.85)"; g.fillRect(0, 0, w, h);
        const x = (nm) => 24 + (w - 48) * (nm - 380) / 400, y0 = h - 40, yh = h - 72;
        for (let i = 0; i < p.spec.length; i++) { const nm = 380 + i, v = p.spec[i] / p.pk; const rgb = nmRGB(nm); g.fillStyle = css(rgb.some((c) => c > 0) ? rgb : [0.35, 0.2, 0.2], 0.9); g.fillRect(x(nm), y0 - yh * v, Math.max(1.5, (w - 48) / 400 + 0.5), yh * v); }
        g.strokeStyle = "#ede6d6"; g.lineWidth = 2; g.beginPath(); g.moveTo(x(380), y0); g.lineTo(x(780), y0); g.stroke();
        g.fillStyle = "#ede6d6"; g.font = FONT(20); g.textAlign = "center";
        for (const nm of [400, 500, 600, 700]) { g.fillRect(x(nm) - 1, y0, 2, 8); g.fillText(String(nm), x(nm), y0 + 28); }
        g.textAlign = "left"; g.fillText(zh("送回来的光（纳米）", "light sent back (nm)"), 24, 26);
        g.strokeStyle = "#c9a44c"; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x(p.l0), y0); g.lineTo(x(p.l0), 34); g.stroke(); g.setLineDash([]);
        g.fillStyle = "#c9a44c"; g.textAlign = "right"; g.fillText(zh("拍摄的光", "exposing light"), w - 24, 26);
      });
    }
    return {
      update(dt, t, s) {
        const k = Math.min(1, dt * 3), l0 = clamp(s.l0, 400, 700), Z = clamp(s.Z, 1, 10) * 1000, m = mirrorOf(s.mir, l0);
        const kk = JSON.stringify([s.l0, s.Z, s.mir]); if (kk !== key) { key = kk; last = physics(s); drawChart(last); }
        devU += ((s.dev ? 1 : 0) - devU) * k; U.uDev.value = devU;
        const rgb = nmRGB(l0);
        U.uK.value = 2 * Math.PI * NG / l0 * Z; U.uRho.value = m.rho; U.uPhi.value = m.phi; U.uCol.value.setRGB(rgb[0], rgb[1], rgb[2]);
        ph += dt * 3.0; U.uT.value = ph;
        // mercury: full while exposing (none if 'air': the back is open), drains when developed
        const want = s.dev || s.mir === "air" ? 0 : 1; hgLevel += (want - hgLevel) * k;
        hg.visible = hgLevel > 0.01; hg.scale.set(1, Math.max(0.01, hgLevel * H), 1); hg.position.set(X1 + 0.35, -H / 2 + hgLevel * H / 2, 0);
        hg.material.color.setHex(s.mir === "ideal" ? 0xdfe6ec : COL.HG);
        // beams
        const yIn = 0.35;
        rIn.set([X0 - 2.3, yIn, 0.2], [X0 - 0.28, yIn - 0.08, 0.2]);
        if (devU < 0.5) inM.color.setRGB(rgb[0], rgb[1], rgb[2]); else inM.color.setRGB(1, 0.97, 0.9);
        src.material.color.copy(inM.color);
        const out = nmRGB(last.pl);
        outM.color.setRGB(out[0], out[1], out[2]); outM.opacity = 0.9 * devU;
        rOut.set([X0 - 0.28, yIn - 0.16, 0.2], [X0 - 2.3, yIn - 0.85, 0.2]); rOut.visible = devU > 0.05;
      },
      dispose() { chart.disposeTex(); },
    };
  },
};
