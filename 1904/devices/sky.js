// 1904 lab, device "sky": why the sky is blue and the setting sun red (film beats k3, k4, k5, sky, sky2, sky_a; Rayleigh 1871 and 1899).
// A dome of sky over one observer, cut open toward the reader: every point of the dome shows what the observer sees in that direction,
// computed for 650, 550 and 450 nm by single scattering in the air.  The reader sets the height of the sun, and can make every colour
// scatter alike to see what the inverse fourth power does.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, glow } from "./kit.js";

const K = P.sky, TAU = K.tau_rayleigh.values, TO = K.ozone.tau_values, AM = K.air_mass, OZ = K.ozone, LAM = K.lambda_nm;
const D2R = Math.PI / 180, AZ = 200;                     // the sun's azimuth: on the far side of the dome as the page opens
const mass = (el) => { const z = 90 - el; return 1 / (Math.cos(z * D2R) + AM.a * Math.pow(AM.b - z, AM.c)); };
const massO = (el) => { const h = OZ.layer_km / OZ.earth_radius_km, s = Math.sin(el * D2R); return (1 + h) / Math.sqrt(s * s + 2 * h); };
const taus = (s) => (s.scat === "alike" ? { t: [TAU[1], TAU[1], TAU[1]], o: [TO[1], TO[1], TO[1]] } : { t: TAU, o: TO });
const dir = (el, az) => [Math.cos(el * D2R) * Math.sin(az * D2R), Math.sin(el * D2R), Math.cos(el * D2R) * Math.cos(az * D2R)];

// what the observer sees looking at height el, azimuth az (the same formula as the shader below)
function skyL(el, az, s) {
  const { t, o } = taus(s), v = dir(el, az), u = dir(s.el, AZ), ca = v[0] * u[0] + v[1] * u[1] + v[2] * u[2], Pf = 0.75 * (1 + ca * ca);
  const mv = mass(el), ms = mass(s.el), d = ms - mv, mo = massO(s.el);
  return t.map((tt, i) => Pf * Math.exp(-o[i] * mo) * (Math.abs(d) < 0.02 ? tt * mv * Math.exp(-tt * mv) : mv / d * (Math.exp(-tt * mv) - Math.exp(-tt * ms))));
}
const sunLeft = (s) => { const { t, o } = taus(s), m = mass(s.el), mo = massO(s.el); return t.map((tt, i) => Math.exp(-tt * m - o[i] * mo)); };
// exposure: the screen is told what an eye would partly adapt to (a dimmer sky is brightened, but not all the way back); DRAWN
function meanY(s) {
  let sum = 0, n = 0;
  for (const el of [3, 10, 25, 45, 70]) for (let az = 0; az < 360; az += 45) { const L = skyL(el, az, s); sum += 0.2126 * L[0] + 0.7152 * L[1] + 0.0722 * L[2]; n++; }
  return sum / n;
}
let Y50 = null;
function exposure(s) { Y50 = Y50 ?? meanY({ el: 50, scat: "air" }); const y = meanY(s); return Math.min(400, Math.max(1, 0.6 / Y50 * Math.pow(Y50 / y, 0.6))); }
const pc = (x) => { const v = 100 * x; return v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v >= 0.01 ? v.toFixed(2) : "<0.01"; };

export default {
  id: "1904-sky",
  title: { zh: "天为什么是蓝的，落日为什么是红的", en: "Why the sky is blue and the setting sun red" },
  view: { pos: [0, 1.7, 9.5], target: [0, 1.05, 0], fov: 34, min: 4, max: 16, half: [3.5, 2.1], maxPolar: 1.52 },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d6fb5"/><stop offset="1" stop-color="#bcd8ef"/></linearGradient></defs>
    <path d="M60 200 A140 140 0 0 1 340 200 Z" fill="url(#sk)" opacity="0.85"/><line x1="40" y1="200" x2="360" y2="200" stroke="#555" stroke-width="2"/>
    <circle cx="265" cy="95" r="12" fill="#fff6dc"/><line x1="265" y1="95" x2="200" y2="196" stroke="#fff6dc" stroke-opacity="0.6" stroke-width="2"/>
    <circle cx="200" cy="192" r="5" fill="#ede6d6"/></svg>`,
  controls: [
    { type: "slider", id: "el", label: { zh: "太阳的高度", en: "Height of the sun" }, min: 0, max: 90, step: 0.5, value: 50, fmt: (v) => v + "°" },
    { type: "seg", id: "scat", label: { zh: "散射", en: "Scattering" }, value: "air",
      options: [{ v: "air", label: { zh: "空气分子（约与波长的四次方成反比）", en: "air molecules (about 1/λ⁴)" } }, { v: "alike", label: { zh: "假如各种颜色散射得一样多", en: "if every colour scattered alike" } }] },
  ],
  readouts: [
    { id: "m", label: { zh: "阳光穿过的空气（头顶方向为 1）", en: "Air on the sun's road (straight up = 1)" } },
    { id: "left", label: { zh: "到地面还剩的阳光：红 · 绿 · 蓝", en: "Sunlight left at the ground: red · green · blue" }, cls: "gold" },
    { id: "zen", label: { zh: "头顶的天空：蓝 ÷ 红", en: "Sky straight up: blue ÷ red" } },
    { id: "law", label: { zh: "散射掉的：蓝 ÷ 红", en: "Scattered: blue ÷ red" } },
  ],
  read(s) {
    const L = skyL(89.5, 0, s), T = sunLeft(s), alike = s.scat === "alike";
    return {
      m: mass(s.el).toFixed(2),
      left: `${pc(T[0])} · ${pc(T[1])} · ${pc(T[2])} %`,
      zen: (L[2] / L[0]).toFixed(2),
      law: alike ? "1.00" : (TAU[2] / TAU[0]).toFixed(2) + zh(`（单按 λ⁻⁴：${((LAM[0] / LAM[2]) ** 4).toFixed(2)}）`, ` (λ⁻⁴ alone: ${((LAM[0] / LAM[2]) ** 4).toFixed(2)})`),
    };
  },
  foot: {
    zh: "定律：瑞利 1871 年（<i>Phil. Mag.</i> 41 第 107–120 页、第 274–279 页和第 447–454 页）：比光波小得多的微粒散射光，与波长的四次方成反比。1899 年（<i>Phil. Mag.</i> 47 第 375–384 页）他算出单是空气分子就够让天变蓝。计算：红绿蓝三色分别取 650、550 和 450 纳米。整层空气的散射光学厚度取 Bucholtz 1995 年的表（0.049、0.097 和 0.221）。斜着穿过的空气用 Kasten–Young 1989 年的公式。臭氧层取 300 DU，只挡太阳来的那一路。只算一次散射，没算多次散射、尘埃和水汽，真实的日落比这更红更宽。画出来的：天穹朝你这边切开，每一点的颜色是中间那个人朝那个方向看到的。屏幕的亮度像眼睛一样会调节，但只调回一部分，所以日落时天还是暗下来。",
    en: "The law: Rayleigh 1871 (<i>Phil. Mag.</i> 41 pp. 107–120, 274–279, 447–454): particles much smaller than a light wave scatter it as the inverse fourth power of the wavelength; in 1899 (<i>Phil. Mag.</i> 47 pp. 375–384) he showed that the molecules of air alone give the blue. Computed: red, green, blue at 650, 550, 450 nm; scattering depth of the whole air column from Bucholtz's 1995 table (0.049, 0.097, 0.221); the slant road through the air by Kasten and Young's 1989 formula; an ozone layer of 300 DU that dims only the sun's road. Light scattered once only; light scattered again, dust and water are left out, and they make real sunsets redder and wider. Drawn: the dome is cut open toward you, each point coloured as the person in the middle sees that direction; the screen's brightness adapts as an eye does, but only part of the way, so the sky still darkens at sunset.",
  },

  create(ctx) {
    const { scene } = ctx, RD = 3.2;
    const ground = mesh(new THREE.CircleGeometry(RD + 0.25, 64), std({ color: 0x1b1c21, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const rim = mesh(new THREE.TorusGeometry(RD, 0.02, 8, 128), new THREE.MeshBasicMaterial({ color: COL.CHALK, transparent: true, opacity: 0.35 })); rim.rotation.x = Math.PI / 2; scene.add(rim);
    const U = { uSun: { value: new THREE.Vector3() }, uSunEl: { value: 45 }, uTau: { value: new THREE.Vector3(...TAU) }, uTauO: { value: new THREE.Vector3(...TO) }, uK: { value: 4 } };
    const mat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide,
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `precision highp float; varying vec3 vD; uniform vec3 uSun, uTau, uTauO; uniform float uSunEl, uK;
        const float DEG = 0.01745329252;
        float mass(float el){ float z = 90.0 - el; return 1.0 / (cos(z * DEG) + ${AM.a} * pow(${AM.b} - z, ${AM.c})); }
        float massO(float el){ float h = ${OZ.layer_km}.0 / ${OZ.earth_radius_km}.0, s = sin(el * DEG); return (1.0 + h) / sqrt(s * s + 2.0 * h); }
        void main(){
          vec3 v = normalize(vD); float el = max(asin(clamp(v.y, 0.0, 1.0)) / DEG, 0.05);
          float ca = dot(v, uSun), Pf = 0.75 * (1.0 + ca * ca), mv = mass(el), ms = mass(uSunEl), d = ms - mv;
          vec3 L = abs(d) < 0.02 ? uTau * mv * exp(-uTau * mv) : mv / d * (exp(-uTau * mv) - exp(-uTau * ms));
          L *= Pf * exp(-uTauO * massO(uSunEl));
          gl_FragColor = vec4(1.0 - exp(-uK * L), 1.0);
          #include <colorspace_fragment>
        }` });
    const dome = mesh(new THREE.SphereGeometry(RD, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2), mat); scene.add(dome);
    // the observer: a chalk figure in the middle
    const chalk = std({ color: COL.CHALK, roughness: 0.8 });
    scene.add(mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.36, 16), chalk, 0, 0.18, 0)); scene.add(mesh(new THREE.SphereGeometry(0.075, 16, 12), chalk, 0, 0.44, 0));
    // the sun on the dome, and its road to the observer in the colour that is left of it
    const sun = glow(0xffffff, 0.7, 1), core = glow(0xffffff, 0.28, 1); sun.material.depthTest = core.material.depthTest = false; core.material.blending = THREE.NormalBlending; sun.renderOrder = core.renderOrder = 5; scene.add(sun); scene.add(core);
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
    const road = new THREE.Line(rg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); road.frustumCulled = false; scene.add(road);
    let key = "";
    return {
      update(dt, t, s) {
        const k2 = s.el + "|" + s.scat; if (k2 === key) return; key = k2;
        const { t: tt, o } = taus(s), u = dir(s.el, AZ);
        U.uSun.value.set(...u); U.uSunEl.value = Math.max(s.el, 0.05); U.uTau.value.set(...tt); U.uTauO.value.set(...o); U.uK.value = exposure(s);
        const T = sunLeft(s), mx = Math.max(...T), c = new THREE.Color(T[0] / mx, T[1] / mx, T[2] / mx);
        const pos = u.map((x) => x * RD * 0.985); sun.position.set(...pos); core.position.set(...pos);
        sun.material.color.copy(c); core.material.color.copy(c); road.material.color.copy(c);
        const a = rg.attributes.position; a.setXYZ(0, pos[0], pos[1], pos[2]); a.setXYZ(1, 0, 0.44, 0); a.needsUpdate = true;
      },
    };
  },
};
