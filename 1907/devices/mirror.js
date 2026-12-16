// 1907 lab, device "mirror": Michelson's revolving mirror, Annapolis 1879 (the film's B25).  Light from the slit falls on the turning
// mirror R, runs through the long lens to the far mirror 1986.23 ft away and back; meanwhile R has turned a little, so the light comes
// back beside the slit.  The reader sets how fast R turns and which of his two measuring radii is used; the eyepiece scale shows where
// the light lands in millimetres.  Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, darkMat, silverMat, glassMat, beamMat, glow, rod, panel, fmt, clamp } from "./kit.js";

const L = P.light_1879, K = P.constants, C = K.c_m_per_s, FT = K.foot_m;
const D1 = L.distance_printed_ft * FT;                              // 605.4 m, mirror to mirror
const SEC = 10 ** L.log_sec_alpha;
const ROWS = L.rows.list;   // the July 2 96.48 row uses d_used: the book misprints its d
const RADII = [{ v: "28.172", ft: 28.172 }, { v: "33.345", ft: 33.345 }];
const physics = (n, rft) => { const t = 2 * D1 / C, th = 2 * Math.PI * n * t; return { t, th, d: rft * FT * Math.tan(2 * th) * 1000 }; };
const nearest = (n, rft) => { const pool = ROWS.filter((r) => Math.abs(r.r_ft - rft) < 1); return pool.reduce((a, b) => (Math.abs(b.n - n) < Math.abs(a.n - n) ? b : a), pool[0]); };
const deg = (x) => x * 180 / Math.PI;
const EXAG = 40;                                                      // DRAWN: angles shown 40 times larger unless "true angle" is on

export default {
  id: "1907-mirror",
  title: { zh: "1879 年的转镜：光跑一个来回，镜子转了多少", en: "The revolving mirror of 1879: how far the mirror turns while light goes and returns" },
  view: { pos: [0, 7.2, 7.6], target: [0.2, 0.7, -0.3], fov: 32, min: 4, max: 22, half: [4.1, 2.4] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <rect x="10" y="168" width="380" height="16" fill="#3a3630" stroke="none"/>
    <rect x="40" y="110" width="8" height="54" fill="#2c2d33" stroke="none"/><rect x="90" y="120" width="26" height="26" fill="#dfe6ec" stroke="none" transform="rotate(20 103 133)"/>
    <ellipse cx="210" cy="133" rx="6" ry="34" fill="#cfe2ee" stroke="none" opacity="0.6"/><rect x="360" y="105" width="8" height="56" fill="#dfe6ec" stroke="none"/>
    <line x1="48" y1="133" x2="364" y2="133" stroke="#ffd27a"/><line x1="103" y1="133" x2="44" y2="150" stroke="#ffd27a" stroke-dasharray="6 5"/>
    <path d="M300 120 l10 26 M312 120 l10 26" stroke="#ede6d6" stroke-width="2"/></svg>`,
  controls: [
    { type: "slider", id: "n", label: { zh: "转镜每秒转几圈", en: "Turns of the mirror per second" }, min: 0, max: 260, step: 0.01, value: 257.39, fmt: (v) => v.toFixed(2) },
    { type: "seg", id: "r", label: { zh: "量偏移的距离（转镜到刻度）", en: "Radius of measurement (mirror to scale)" }, value: "33.345",
      options: RADII.map((o) => ({ v: o.v, label: { zh: `${o.ft} 英尺（${(o.ft * FT).toFixed(2)} 米）`, en: `${o.ft} ft (${(o.ft * FT).toFixed(2)} m)` } })) },
    { type: "toggle", id: "real", value: false, label: { zh: "显示真实大小的角度", en: "Show the angle at its true size" },
      labelOn: { zh: "真实角度（再点一下放大）", en: "True angle (tap to magnify)" } },
  ],
  readouts: [
    { id: "defl", label: { zh: "回来的光落在狭缝旁边（模型）", en: "The light comes back beside the slit (model)" }, cls: "gold" },
    { id: "his", label: { zh: "他表中最接近这个转速的一行", en: "His table: the row nearest this speed" } },
    { id: "trip", label: { zh: "光到远镜再回来（1,210.8 米）", en: "Light out to the far mirror and back (1,210.8 m)" } },
    { id: "turn", label: { zh: "这段时间里转镜转过", en: "Meanwhile the mirror turns" } },
    { id: "twice", label: { zh: "回来的光被转过两倍", en: "The returning light is turned by twice that" } },
    { id: "final", label: { zh: "他最后的光速", en: "His final speed of light" } },
  ],
  read(s) {
    const rft = +s.r, ph = physics(s.n, rft), row = nearest(s.n, rft);
    const dl = (row.d_used ?? row.d) * row.T * 10 ** (row.log_sec_alpha ?? L.log_sec_alpha);
    return {
      defl: fmt(ph.d, 1) + zh(" 毫米", " mm"),
      his: zh(`${row.date === "June 20" ? "6 月 20 日" : "7 月 2 日"}，每秒 ${fmt(row.n, 2)} 圈，${row.r_ft} 英尺：${fmt(dl, 1)} 毫米`,
        `${row.date}, ${fmt(row.n, 2)} turns/s, ${row.r_ft} ft: ${fmt(dl, 1)} mm`),
      trip: fmt(ph.t * 1e6, 3) + zh(" 微秒", " µs"),
      turn: fmt(deg(ph.th), 4) + "°",
      twice: fmt(deg(2 * ph.th), 4) + "°",
      final: zh(`每秒 ${fmt(L.final_km_s, 0)} 千米（今天 ${fmt(C / 1000, 3)}）`, `${fmt(L.final_km_s, 0)} km/s (today ${fmt(C / 1000, 3)})`),
    };
  },
  foot: {
    zh: "出处：迈克尔逊，《Experimental Determination of the Velocity of Light》，美国星历《天文论文集》第 1 卷（1880）。两镜相距 1986.23 英尺（五次丈量平均 1985.082 英尺，加三项修正）。公式 tan φ = d′/r。他表中的读数（螺丝转数 d 乘每转毫米数 T，再乘 sec α）。第 141 页：真空中 299,944 ± 51，最后取 299,940 千米/秒。1879 年摘要（《美国科学杂志》第 3 辑 18 卷第 392 页）：偏移超过 133 毫米，约是傅科的 200 倍。计算：往返时间 = 2 × 605.4 米 ÷ 今天的光速（空气中慢万分之三，未计）。转镜转过 360° × 每秒圈数 × 往返时间。反射光转过两倍。落点 = r × tan(两倍角)。画出来的：距离大大缩短，远镜画在断开记号之后。角度放大 40 倍，除非打开「真实大小」。转镜的转动画得很慢。",
    en: "Source: Michelson, 'Experimental Determination of the Velocity of Light', Astronomical Papers of the American Ephemeris 1 (1880). The mirrors 1986.23 ft apart (mean of five tapings 1985.082 ft, plus three corrections); tan φ = d′/r; the readings in his table (screw turns d times millimetres per turn T, times sec α); p. 141: 299,944 ± 51 in vacuum, final value 299,940 km/s. The 1879 abstract (Am. J. Sci. (3) 18, p. 392): the deflection exceeded 133 mm, about 200 times Foucault's. Computed: round trip = 2 × 605.4 m ÷ today's speed of light (0.03 % slower in air, left out); the mirror turns 360° × turns per second × that time; the reflected light turns twice as far; the spot lands r × tan(twice the angle) from the slit. Drawn: the distances greatly shortened, the far mirror beyond a break mark; angles 40 times larger unless 'true size' is on; the mirror's spin drawn slow.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), dark = darkMat(), silver = silverMat();
    const Y = 0.55;
    scene.add(mesh(new THREE.BoxGeometry(7.6, 0.16, 3.0), std({ color: 0x3a3630, roughness: 0.95 }), 0.0, -0.08, 0));
    // slit S with the scale beside it (along -z), and the eyepiece
    const SX = -3.1, RX = -1.95, LX = 0.25, MX = 3.4, BRK = 1.9;
    scene.add(mesh(new THREE.BoxGeometry(0.06, 0.9, 0.5), dark, SX, 0.45, 0.32));
    scene.add(mesh(new THREE.BoxGeometry(0.04, 0.05, 1.5), brass, SX + 0.05, Y - 0.12, -0.55));
    for (let i = 0; i <= 15; i++) scene.add(mesh(new THREE.BoxGeometry(0.02, i % 5 ? 0.05 : 0.1, 0.012), brass, SX + 0.08, Y - 0.08, -0.06 - i * 0.09));
    const hel = glow(0xfff0c8, 0.9, 0.9); hel.position.set(SX - 0.5, Y, 0.06); scene.add(hel);
    // revolving mirror R on its brass frame
    const RG = new THREE.Group(); RG.position.set(RX, Y, 0); scene.add(RG);
    const rmir = mesh(new THREE.BoxGeometry(0.03, 0.34, 0.34), silver); RG.add(rmir);
    scene.add(mesh(new THREE.BoxGeometry(0.06, 0.06, 0.7), brass, RX, Y + 0.25, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, Y - 0.17, 10), brass, RX, (Y - 0.17) / 2, 0));
    const blur = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 32, 1, true), new THREE.MeshBasicMaterial({ color: COL.SILVER, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }), RX, Y, 0); scene.add(blur);
    // the lens (150 ft focal length), the break mark, the far mirror M
    const lens = mesh(new THREE.SphereGeometry(0.62, 32, 16), glassMat(0.3), LX, Y, 0); lens.scale.set(0.12, 1, 1); scene.add(lens);
    const ring = mesh(new THREE.TorusGeometry(0.62, 0.03, 8, 48), brass, LX, Y, 0); ring.rotation.y = Math.PI / 2; scene.add(ring);
    for (const dx of [-0.08, 0.08]) { const b = mesh(new THREE.BoxGeometry(0.035, 0.7, 0.035), std({ color: COL.CHALK }), BRK + dx, 0.35, 0.95); b.rotation.z = 0.35; scene.add(b); }
    scene.add(mesh(new THREE.BoxGeometry(0.05, 0.6, 0.6), silver, MX, Y, 0)); scene.add(mesh(new THREE.BoxGeometry(0.2, Y - 0.2, 0.3), dark, MX + 0.08, (Y - 0.2) / 2, 0));
    // beams: in S -> R -> L -> M (gold), back M -> L -> R (gold), R -> the scale (bright)
    const inM = beamMat(), backM = beamMat(0xfff0c8, 0xffd58a, 0.9);
    const b0 = rod(inM), b1 = rod(inM, 0.022), b2 = rod(backM, 0.014), b3 = rod(backM, 0.02); [b0, b1, b2, b3].forEach((b) => scene.add(b));
    b0.set([SX, Y, 0], [RX, Y, 0]); b1.set([RX, Y, 0], [MX - 0.04, Y, 0]);
    const spot = glow(0xffe2a0, 0.32, 1); scene.add(spot);
    // eyepiece scale panel: the real millimetres
    const eye = panel(2.8, 1.1, 640); eye.position.set(-0.9, 2.05, -1.3); scene.add(eye);
    let last = "", spin = 0, shown = 0;
    const paint = (s, d_mm) => {
      const key = d_mm.toFixed(2) + s.r + LANG; if (key === last) return; last = key;
      eye.draw((g, w, h) => {
        g.fillStyle = "rgba(12,13,16,0.94)"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(201,164,76,0.7)"; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
        const x0 = 48, x1 = w - 58, X = (mm) => x0 + (x1 - x0) * mm / 150;
        g.strokeStyle = "#cfa64e"; g.fillStyle = "#ede6d6"; g.font = "22px sans-serif"; g.textAlign = "center";
        for (let mm = 0; mm <= 150; mm += 5) { const tall = mm % 50 === 0 ? 34 : mm % 10 === 0 ? 22 : 12; g.lineWidth = mm % 10 ? 1.5 : 2.5; g.beginPath(); g.moveTo(X(mm), h - 40); g.lineTo(X(mm), h - 40 - tall); g.stroke(); if (mm % 50 === 0) g.fillText(mm + zh(" 毫米", " mm"), X(mm), h - 12); }
        g.fillStyle = "rgba(255,240,200,0.9)"; g.fillRect(X(0) - 3, 22, 6, h - 92);
        const xs = X(clamp(d_mm, 0, 152));
        const grd = g.createRadialGradient(xs, 52, 0, xs, 52, 30); grd.addColorStop(0, "rgba(255,226,160,1)"); grd.addColorStop(1, "rgba(255,226,160,0)");
        g.fillStyle = grd; g.fillRect(xs - 30, 18, 60, 70);
        g.textAlign = "left"; g.fillStyle = "#ede6d6"; g.fillText(zh("狭缝", "slit"), X(0) + 8, 30);
      });
    };
    return {
      update(dt, t, s) {
        const ph = physics(s.n, +s.r);
        paint(s, ph.d);
        spin += dt * (0.6 + 9 * s.n / 260); rmir.rotation.y = spin; blur.material.opacity = 0.04 + 0.16 * s.n / 260;
        // the beam that comes back has been turned by 2 theta (exaggerated unless 'real'); it lands on the scale beside the slit
        const want = 2 * ph.th * (s.real ? 1 : EXAG); shown += (want - shown) * Math.min(1, dt * 5);
        const rr = RX - SX, zl = -rr * Math.tan(Math.min(shown, 1.2));
        b2.set([MX - 0.04, Y + 0.03, 0], [RX, Y + 0.03, 0]); b3.set([RX, Y + 0.03, 0], [SX + 0.1, Y + 0.03, zl]);
        spot.position.set(SX + 0.1, Y + 0.03, zl);
        b2.material.opacity = 0.7 + 0.2 * Math.sin(t * 7);
      },
      dispose() { eye.dispose(); },
    };
  },
};
