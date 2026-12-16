// 1907 lab, device "drift": the 1887 experiment of Michelson and Morley (the film's B09 and B21; B05's ether wind, B06/B22's two round
// trips).  The stone slab floats on mercury and turns; each arm is folded between the mirrors on two opposite corners to about 11 m.
// The reader turns the slab, sets the ether wind, picks the 1887 or the 1881 arm, and can shrink the arm along the wind (FitzGerald,
// Lorentz).  The eyepiece shows the bands where the 1887 readings put them, and a gold mark where an ether wind would put them; the chart
// shows their noon or evening readings against the expected curve.  Numbers: ../physics.js (checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, darkMat, silverMat, glassMat, beamMat, glow, rod, panel, fmt, clamp } from "./kit.js";

const M = P.mm1887, C = P.constants.c_m_per_s;
const LAM = M.arm_m / M.arm_waves;                                  // the paper's yellow, 550 nm
const V_ORB = 2 * Math.PI * P.constants.au_m / (P.constants.sidereal_year_d * 86400);
const LIM_C = M.expected_fringe / M.limit_fraction_certain, LIM_P = M.expected_fringe / M.limit_fraction_probable;
// one arm's round trip (units c = 1, arm 1): exact, ether at rest, wind beta along +x; shrink = FitzGerald-Lorentz contraction
function trip(phi, b, shrink) {
  let x = Math.cos(phi); const y = Math.sin(phi);
  if (shrink) x *= Math.sqrt(1 - b * b);
  return 2 * Math.sqrt(x * x * b * b + (1 - b * b) * (x * x + y * y)) / (1 - b * b);
}
const diff = (th, b, sh) => trip(th, b, sh) - trip(th + Math.PI / 2, b, sh);
// bands moved from the start position (positive number = how far), arm L metres, slab turned th radians
const shiftOf = (s, th) => { const L = s.arm === "1881" ? M.arm_m / M.ten_times_1881 : M.arm_m, b = s.v * 1000 / C; return (diff(0, b, s.shrink) - diff(th, b, s.shrink)) * L / LAM; };
// their readings: 'Final mean' minus the straight line through its first and last value (marks 16 and 8, half a turn apart)
const RES = {};
for (const k of ["noon", "evening"]) { const f = M.readings[k].final_mean_printed; RES[k] = f.map((v, i) => v - (f[0] + (f[8] - f[0]) * i / 8)); }
const seenAt = (k, deg) => { const u = ((deg % 180) + 180) % 180 / 22.5, i = Math.min(7, Math.floor(u)), f = u - i; return RES[k][i] * (1 - f) + RES[k][i + 1] * f; };
const sup = (n) => String(n).replace(/-/g, "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);

export default {
  id: "1907-drift",
  title: { zh: "浮在水银上的石板：1887 年找以太风", en: "The slab on mercury: looking for the ether wind, 1887" },
  view: { pos: [0.4, 6.6, 9.6], target: [0, 1.2, -0.3], fov: 32, min: 5, max: 26, half: [4.2, 3.5] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="3">
    <ellipse cx="200" cy="170" rx="150" ry="40" fill="#3a3b40" stroke="none"/><ellipse cx="200" cy="164" rx="138" ry="34" fill="#9fb0c2" stroke="none" opacity="0.7"/>
    <polygon points="200,92 310,140 200,188 90,140" fill="#8c826c" stroke="none"/>
    <polyline points="200,140 300,138 104,142 296,144 108,146 292,148" stroke="#ffd27a" stroke-width="2"/>
    <polyline points="200,140 202,98 198,182 204,102 196,178" stroke="#ffd27a" stroke-width="2"/>
    <g stroke="#cfd8e2" stroke-width="2" opacity="0.6"><line x1="20" y1="40" x2="80" y2="40"/><line x1="40" y1="60" x2="110" y2="60"/><line x1="10" y1="80" x2="60" y2="80"/></g>
    <rect x="250" y="20" width="120" height="50" fill="#0c0d10" stroke="#c9a44c"/><g stroke="#ffd27a" stroke-width="6" opacity="0.8"><line x1="275" y1="24" x2="275" y2="66"/><line x1="300" y1="24" x2="300" y2="66"/><line x1="325" y1="24" x2="325" y2="66"/><line x1="350" y1="24" x2="350" y2="66"/></g></svg>`,
  controls: [
    { type: "slider", id: "v", label: { zh: "以太风的速度", en: "Speed of the ether wind" }, min: 0, max: 30, step: 0.01, value: +(V_ORB / 1000).toFixed(2),
      fmt: (v) => v.toFixed(1) + zh(" 千米/秒", " km/s") },
    { type: "slider", id: "turn", label: { zh: "石板转过的角度", en: "How far the slab has turned" }, min: 0, max: 360, step: 1, value: 0, fmt: (v) => v + "°" },
    { type: "seg", id: "arm", label: { zh: "臂长", en: "Arm length" }, value: "1887",
      options: [{ v: "1887", label: { zh: "1887 年：约 11 米", en: "1887: about 11 m" } }, { v: "1881", label: { zh: "1881 年：它的十分之一", en: "1881: a tenth of it" } }] },
    { type: "seg", id: "data", label: { zh: "他们的读数", en: "Their readings" }, value: "noon",
      options: [{ v: "noon", label: { zh: "中午", en: "Noon" } }, { v: "evening", label: { zh: "傍晚", en: "Evening" } }] },
    { type: "toggle", id: "shrink", value: false, label: { zh: "让顺风的臂缩短一点（菲茨杰拉德、洛伦兹）", en: "Shrink the arm along the wind (FitzGerald, Lorentz)" },
      labelOn: { zh: "顺风的臂已缩短（再点一下复原）", en: "Arm along the wind shrunk (tap to undo)" } },
  ],
  readouts: [
    { id: "exp", label: { zh: "这个角度预期的移动", en: "Expected shift at this angle" }, cls: "gold" },
    { id: "seen", label: { zh: "他们在这里的读数（去掉漂移）", en: "Their reading here (drift removed)" } },
    { id: "quarter", label: { zh: "转四分之一圈时最多", en: "Most expected (quarter turn)" } },
    { id: "dt", label: { zh: "两路往返的时间差", en: "Round-trip time difference" } },
    { id: "limit", label: { zh: "他们的结论", en: "What they concluded" } },
  ],
  read(s) {
    const th = s.turn * Math.PI / 180, e = shiftOf(s, th), q = shiftOf(s, Math.PI / 2);
    const L = s.arm === "1881" ? M.arm_m / M.ten_times_1881 : M.arm_m, b = s.v * 1000 / C;
    const dts = Math.abs(diff(th, b, s.shrink)) * L / C;
    const sci = (x) => { if (x < 1e-24) return "0"; const ex = Math.floor(Math.log10(x)); return (x / 10 ** ex).toFixed(1) + " × 10" + sup(ex) + zh(" 秒", " s"); };
    const band = zh(" 条", " band");
    return {
      exp: fmt(Math.abs(e), 3) + band,
      seen: (seenAt(s.data, s.turn) >= 0 ? "+" : "−") + fmt(Math.abs(seenAt(s.data, s.turn)), 3) + band,
      quarter: fmt(Math.abs(q), 3) + band + (Math.abs(q) < 1e-9 ? "" : zh(`，是上限的 ${fmt(Math.abs(q) / LIM_C, 1)} 倍`, ` = ${fmt(Math.abs(q) / LIM_C, 1)} × their limit`)),
      dt: sci(dts),
      limit: zh(`移动不到 ${fmt(LIM_C, 2)} 条，以太风慢于 ${fmt(V_ORB / 1000 * Math.sqrt(1 / M.limit_fraction_certain), 1)} 千米/秒`,
        `under ${fmt(LIM_C, 2)} band: wind under ${fmt(V_ORB / 1000 * Math.sqrt(1 / M.limit_fraction_certain), 1)} km/s`),
    };
  },
  foot: {
    zh: "实测：迈克尔逊和莫雷，《美国科学杂志》第 3 辑 34 卷（1887）。第 337 页：石板约 1.5 米见方、0.3 米厚，浮在铸铁槽的水银上，光路比 1881 年长约十倍。第 339 页：槽边 16 个记号，6 分钟转一圈。第 339–340 页：中午和傍晚两张表，每格螺丝刻度是 0.02 个波长。第 341 页：每臂约 11 米，即 2×10⁷ 个黄光波长，预期 0.4 条，实际一定不到二十分之一，很可能不到四十分之一，以太风一定小于地球公转速度的四分之一。图上的读数是表中的「Final mean」减去首尾两点连成的直线（这两点隔半圈）。计算：以太静止时两臂光往返时间的精确公式，地球公转平均速度 29.78 千米/秒。缩短的臂按 √(1−v²/c²)。画出来的：石板的大小比例、折叠光路、风的线条。预期曲线的峰落在哪个记号是示意，真实要看时刻和季节。1881 年的臂按「十倍」取 11 米的十分之一。",
    en: "Measured: Michelson and Morley, American Journal of Science (3) 34 (1887). p. 337: the stone about 1.5 m square and 0.3 m thick, floating on mercury in a cast-iron trough; the light path about ten times that of 1881. p. 339: sixteen marks round the trough, one turn in six minutes. pp. 339–340: the noon and evening tables, one screw division = 0.02 wavelength. p. 341: each arm about 11 m, 2×10⁷ wavelengths of yellow light; 0.4 band expected; the actual shift certainly less than a twentieth of this, probably less than a fortieth; the ether wind certainly less than a quarter of the Earth's orbital speed. The chart's readings are the tables' 'Final mean' minus the straight line through their first and last points (half a turn apart). Computed: exact round-trip times with the ether at rest; the Earth's mean orbital speed 29.78 km/s; the shrunk arm by √(1 − v²/c²). Drawn: the slab's proportions, the folded paths, the wind streaks; where the expected curve peaks among the marks is a sketch (it depends on the hour and the season). The 1881 arm is a tenth of 11 m, from 'about ten times'.",
  },

  create(ctx) {
    const { scene, cam } = ctx;
    const brass = brassMat(), dark = darkMat(), silver = silverMat();
    // trough, mercury (after the film's B09)
    scene.add(mesh(new THREE.CylinderGeometry(2.55, 2.45, 0.7, 64, 1, true), std({ color: COL.IRON, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide }), 0, -0.55, 0));
    scene.add(mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.08, 64), dark, 0, -0.9, 0));
    scene.add(mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.04, 64), std({ color: COL.HG, metalness: 0.35, roughness: 0.22, emissive: 0x2a2e33, emissiveIntensity: 0.5 }), 0, -0.3, 0));
    // sixteen marks round the trough
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; const m = mesh(new THREE.BoxGeometry(0.05, 0.05, 0.22), brass, 2.62 * Math.cos(a), -0.18, -2.62 * Math.sin(a)); m.rotation.y = a; scene.add(m); }
    // the turning part: slab (diagonals along the group's x and z), mirrors, beams, lamp, plate, telescope
    const G = new THREE.Group(); scene.add(G);
    const A = 1.5, SH = 0.42, top = SH - 0.25, Y = top + 0.16;
    const slab = mesh(new THREE.BoxGeometry(2 * A, SH, 2 * A), std({ color: COL.STONE, roughness: 0.9 }), 0, SH / 2 - 0.25, 0); slab.rotation.y = Math.PI / 4; G.add(slab);
    const pointer = mesh(new THREE.ConeGeometry(0.09, 0.3, 12), brass, 2.25, top - 0.05, 0); pointer.rotation.z = -Math.PI / 2; G.add(pointer);
    const D = A * Math.SQRT2 - 0.22;                                // corner mirror groups along each diagonal
    const corners = [[D, 0], [-D, 0], [0, D], [0, -D]];
    for (const [x, z] of corners) for (let k = 0; k < 4; k++) {
      const off = (k - 1.5) * 0.17, mm = mesh(new THREE.BoxGeometry(0.035, 0.24, 0.14), silver);
      const along = x !== 0 ? [1, 0] : [0, 1]; mm.position.set(x + along[1] * off, Y, z + along[0] * off); if (x === 0) mm.rotation.y = Math.PI / 2; G.add(mm);
    }
    const plate = mesh(new THREE.BoxGeometry(0.3, 0.26, 0.025), glassMat(0.5), 0, Y, 0); plate.rotation.y = Math.PI / 4; G.add(plate);
    G.add(mesh(new THREE.BoxGeometry(0.3, 0.26, 0.3), dark, -0.85, top + 0.13, 0.85));
    const lg = glow(0xffc35a, 0.6, 0.8); lg.position.set(-0.7, Y, 0.7); G.add(lg);
    const tel = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 14), brass, 0.65, Y, 0.65); tel.rotation.set(Math.PI / 2, 0, Math.PI / 4); G.add(tel);
    // folded paths: each arm zig-zags between its two corner groups (drawn, not traced from the paper)
    const bm = beamMat(), rods = [];
    const zig = (axis) => { const pts = [[0, 0]]; const offs = [-0.255, -0.085, 0.085, 0.255]; for (let k = 0; k < 4; k++) { const s = k % 2 ? -1 : 1, o = offs[k]; pts.push(axis === "x" ? [s * D, o] : [o, s * D]); } return pts; };
    for (const ax of ["x", "z"]) { const p = zig(ax); for (let i = 0; i + 1 < p.length; i++) { const r = rod(bm, 0.012); r.set([p[i][0], Y, p[i][1]], [p[i + 1][0], Y, p[i + 1][1]]); G.add(r); rods.push(r); } }
    const feed = rod(bm, 0.015); feed.set([-0.7, Y, 0.7], [0, Y, 0]); G.add(feed);
    // the ether wind: streaks flowing along +x (drawn)
    const NW = [60, 120, 200][ctx.tier];
    const wpos = new Float32Array(NW * 6), wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.BufferAttribute(wpos, 3));
    const wind = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0xcfd8e2, transparent: true, opacity: 0.35 })); wind.frustumCulled = false; scene.add(wind);
    let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const W = []; for (let i = 0; i < NW; i++) W.push([-4 + 8 * rnd(), 0.4 + 1.4 * rnd(), -3 + 6 * rnd(), 0.6 + 0.6 * rnd()]);
    // panels: the eyepiece view and the chart of their readings
    const eye = panel(1.9, 1.05, 384), chart = panel(3.2, 1.9, 640);
    scene.add(eye); scene.add(chart);
    let last = "", turnNow = ctx.state.turn;
    const paint = (s, turn) => {
      const key = [turn.toFixed(1), s.v, s.arm, s.data, s.shrink, LANG].join("|"); if (key === last) return; last = key;
      const th = turn * Math.PI / 180, e = shiftOf(s, th), seen = seenAt(s.data, turn);
      eye.draw((g, w, h) => {
        g.fillStyle = "#0c0d10"; g.fillRect(0, 0, w, h);
        const P0 = w / 4.2;                                            // one band = P0 px (drawn)
        for (let x = 0; x < w; x++) { const k = Math.cos(Math.PI * ((x - w / 2) / P0 - seen)) ** 2; g.fillStyle = `rgba(255,${Math.round(190 + 40 * k)},${Math.round(90 + 60 * k)},${(0.08 + 0.85 * k).toFixed(3)})`; g.fillRect(x, 10, 1.2, h - 20); }
        g.strokeStyle = "rgba(237,230,214,0.95)"; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, 26); g.moveTo(w / 2, h); g.lineTo(w / 2, h - 26); g.stroke();
        const xe = w / 2 + Math.abs(e) * P0;
        g.strokeStyle = "rgba(201,164,76,0.95)"; g.setLineDash([10, 8]); g.lineWidth = 4; g.beginPath(); g.moveTo(xe, 6); g.lineTo(xe, h - 6); g.stroke(); g.setLineDash([]);
        g.strokeStyle = "rgba(201,164,76,0.7)"; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
      });
      chart.draw((g, w, h) => {
        g.fillStyle = "rgba(16,17,20,0.92)"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(201,164,76,0.6)"; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
        const x0 = 70, x1 = w - 20, y0 = 84, y1 = h - 46, ymax = 0.42;
        const X = (deg) => x0 + (x1 - x0) * deg / 360, Yv = (b) => y1 - (y1 - y0) * (b + 0.05) / (ymax + 0.05);
        g.font = "22px sans-serif"; g.fillStyle = "#ede6d6"; g.textAlign = "left";
        g.fillText(zh("条纹移动了几条", "bands moved"), 12, 28);
        g.strokeStyle = "rgba(237,230,214,0.35)"; g.lineWidth = 1;
        for (const b of [0, 0.1, 0.2, 0.3, 0.4]) { g.beginPath(); g.moveTo(x0, Yv(b)); g.lineTo(x1, Yv(b)); g.stroke(); g.fillStyle = "rgba(237,230,214,0.7)"; g.textAlign = "right"; g.fillText(b.toFixed(1), x0 - 8, Yv(b) + 7); }
        g.textAlign = "center";
        for (let k = 0; k <= 16; k += 4) { g.fillText(k * 22.5 + "°", X(k * 22.5), h - 14); }
        // expected (gold)
        g.strokeStyle = "#c9a44c"; g.lineWidth = 4; g.beginPath();
        for (let d = 0; d <= 360; d += 3) { const y = Yv(Math.abs(shiftOf(s, d * Math.PI / 180))); d ? g.lineTo(X(d), y) : g.moveTo(X(d), y); } g.stroke();
        // their readings: 9 points over half a turn, drawn again for the second half (the table folds the two halves)
        g.fillStyle = "#ede6d6";
        for (let half = 0; half < 2; half++) RES[s.data].forEach((r, i) => { g.globalAlpha = half ? 0.45 : 1; g.beginPath(); g.arc(X(i * 22.5 + 180 * half), Yv(r), 6, 0, 7); g.fill(); });
        g.globalAlpha = 1;
        g.strokeStyle = "rgba(237,230,214,0.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(turn), y0 - 6); g.lineTo(X(turn), y1 + 4); g.stroke();
        g.textAlign = "right"; g.fillStyle = "#c9a44c"; g.fillText(zh("金线：有以太风时的预期", "gold line: expected with an ether wind"), x1 - 6, 28);
        g.fillStyle = "#ede6d6"; g.fillText(zh(s.data === "noon" ? "白点：1887 年 7 月中午的读数" : "白点：1887 年 7 月傍晚的读数", s.data === "noon" ? "dots: their noon readings, July 1887" : "dots: their evening readings, July 1887"), x1 - 6, 58);
      });
    };
    let lastAsp = 0;
    const place = () => {                                               // panels side by side; on a narrow stage the chart larger, the eyepiece smaller
      const a = cam.aspect; if (Math.abs(a - lastAsp) < 0.01) return; lastAsp = a;
      if (a >= 1.05) { chart.position.set(-1.45, 2.75, -2.6); chart.scale.setScalar(1); eye.position.set(2.35, 2.75, -2.6); eye.scale.setScalar(1); }
      else { chart.position.set(-1.05, 2.85, -2.4); chart.scale.setScalar(1.15); eye.position.set(2.5, 2.85, -2.4); eye.scale.setScalar(0.85); }
    };
    let tier = ctx.tier;
    return {
      setTier(t) { tier = t; },
      update(dt, t, s) {
        place();
        turnNow += (s.turn - turnNow) * Math.min(1, dt * 4); if (Math.abs(s.turn - turnNow) < 0.05) turnNow = s.turn;
        G.rotation.y = turnNow * Math.PI / 180;
        paint(s, turnNow);
        // wind streaks, speed and brightness with the wind
        const n = [60, 120, 200][tier], sp = 0.25 + 0.08 * s.v;
        wind.material.opacity = 0.05 + 0.4 * s.v / 30;
        for (let i = 0; i < NW; i++) {
          const w = W[i]; w[0] += sp * dt * w[3]; if (w[0] > 4) w[0] -= 8;
          const o = 6 * i, len = i < n ? 0.25 + 0.03 * s.v * w[3] : 0;
          wpos[o] = w[0]; wpos[o + 1] = w[1]; wpos[o + 2] = w[2]; wpos[o + 3] = w[0] + len; wpos[o + 4] = w[1]; wpos[o + 5] = w[2];
        }
        wg.attributes.position.needsUpdate = true;
        lg.material.opacity = 0.7 + 0.15 * Math.sin(t * 3);
      },
      dispose() { eye.dispose(); chart.dispose(); },
    };
  },
};
