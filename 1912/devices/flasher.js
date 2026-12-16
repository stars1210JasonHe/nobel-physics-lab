// 1912 lab, device "flasher": Dalén's flasher in a buoy's lantern (the film's C04, C05, C09, C19).  Gas fills a chamber under a membrane;
// at the top of its stroke a valve lets one portion through to the burner, the small permanent flame lights it: one short flash.  The
// reader sets the time between flashes, how much of the year a sun valve keeps the gas off, whose apparatus it is, and day or night;
// the readouts give the gas saved, the gas a buoy burns in a year and the cylinder that holds it.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py).
import { THREE, LANG } from "../lab.js";
import P from "../physics.js";
import { COL, zh, mesh, std, brassMat, copperMat, glassMat, clamp, fmt, glow, flame, panel } from "./kit.js";

const SP = P.speech_1912, FM = P.flasher_model, YEAR = P.constants.year_s;
const ON = SP.flash_length_s, PET = SP.petroleum_flashes_per_litre_max, DAL = FM.dalen_flashes_per_litre_min, VOL = SP.store_volumes;
function phys(s) {
  const lit = Math.min(1, ON / s.P), d = s.d / 100;
  const save = 1 - lit, saveSun = 1 - lit * (1 - d), need93 = 1 - (1 - SP.saving_combined) / lit;
  const n = (YEAR / s.P) * (1 - d), per = s.app === "dalen" ? DAL : PET, gasL = n / per;
  return { lit, d, save, saveSun, need93, n, gasL, cylL: gasL / VOL };
}
const big = (x) => (LANG === "zh" ? (x >= 1e4 ? fmt(x / 1e4, 0) + " 万" : fmt(x, 0)) : (x >= 1e6 ? fmt(x / 1e6, 2) + " million" : fmt(x, 0)));
const litres = (L) => (L >= 1000 ? fmt(L / 1000, 1) + zh(" 立方米", " m³") : fmt(L, 0) + zh(" 升", " L"));

export default {
  id: "1912-flasher",
  title: { zh: "达伦的闪光器：一升气分成几千次闪光", en: "Dalén's flasher: one litre of gas, thousands of flashes" },
  view: { pos: [0, 1.8, 10.5], target: [0.1, 1.15, 0], fov: 32, min: 4, max: 20, half: [3.6, 2.2] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <path d="M120 200 h100 v-40 a50 30 0 0 0 -100 0 z" fill="#cfa64e" stroke="none" opacity="0.8"/>
    <path d="M128 168 a42 22 0 0 1 84 0" fill="#7a3b2a" stroke="none"/>
    <line x1="170" y1="146" x2="170" y2="70" stroke="#d08a52" stroke-width="5"/>
    <rect x="140" y="40" width="60" height="60" rx="6" stroke="#cfe2ee" stroke-opacity="0.6"/><circle cx="170" cy="62" r="16" fill="#ffd27a" stroke="none"/>
    <g fill="#e8c15a" stroke="none"><rect x="250" y="150" width="8" height="30"/><rect x="290" y="150" width="8" height="30"/><rect x="330" y="150" width="8" height="30"/><rect x="370" y="150" width="8" height="30"/></g>
    <line x1="240" y1="180" x2="390" y2="180" stroke="#7d786b"/></svg>`,
  controls: [
    { type: "slider", id: "P", label: { zh: "两次闪光相隔", en: "Time from one flash to the next" }, min: 1, max: 10, step: 0.5, value: 3, fmt: (v) => fmt(v, 1) + zh(" 秒", " s") },
    { type: "slider", id: "d", label: { zh: "一年里太阳阀关着气的时间", en: "Share of the year the sun valve keeps the gas off" }, min: 0, max: 60, step: 1, value: 0, fmt: (v) => v + " %" },
    { type: "seg", id: "app", label: { zh: "谁的闪光装置", en: "Whose flashing apparatus" }, value: "dalen",
      options: [{ v: "dalen", label: { zh: "达伦的", en: "Dalén's" } }, { v: "petroleum", label: { zh: "烧石油气的", en: "Petroleum gas" } }] },
    { type: "toggle", id: "day", value: false, label: { zh: "白天：太阳出来", en: "Daytime: the sun is up" },
      labelOn: { zh: "白天（再点一下到夜里）", en: "Daytime (tap for night)" } },
  ],
  readouts: [
    { id: "lit", label: { zh: "灯亮着的时间", en: "Time the light is lit" }, cls: "gold" },
    { id: "save", label: { zh: "比一直亮着省下的气", en: "Gas saved against a light that burns all the time" } },
    { id: "n93", label: { zh: "演说说两样合起来省 93 %，要太阳阀关掉", en: "The speech's 93 % with the sun valve needs it shut for" } },
    { id: "n", label: { zh: "一年闪多少次", en: "Flashes in a year" } },
    { id: "gas", label: { zh: "一年烧的气（按常压体积）", en: "Gas burnt in a year (at ordinary pressure)" } },
    { id: "cyl", label: { zh: "装下一年的气要多大的瓶（装 100 倍）", en: "Cylinder for a year's gas (holding 100 times its volume)" } },
  ],
  read(s) {
    const f = phys(s), dal = s.app === "dalen";
    return {
      lit: `${fmt(100 * f.lit, 1)} %` + zh(`（每 ${fmt(s.P, 1)} 秒亮 ${ON} 秒）`, ` (${ON} s of every ${fmt(s.P, 1)} s)`),
      save: f.d > 0 ? zh(`${fmt(100 * f.saveSun, 1)} %（只闪光：${fmt(100 * f.save, 1)} %）`, `${fmt(100 * f.saveSun, 1)} % (flashing alone: ${fmt(100 * f.save, 1)} %)`)
        : `${fmt(100 * f.save, 1)} %`,
      n93: f.need93 > 0 ? zh(`一年里 ${fmt(100 * f.need93, 0)} % 的时间`, `${fmt(100 * f.need93, 0)} % of all hours`) : zh("不用，闪光一样就省过 93 %", "none: flashing alone saves more than 93 %"),
      n: big(f.n) + zh(" 次", ""),
      gas: (dal ? zh("至多 ", "at most ") : zh("至少 ", "at least ")) + litres(f.gasL),
      cyl: (dal ? zh("至多 ", "at most ") : zh("至少 ", "at least ")) + litres(f.cylL),
    };
  },
  foot: {
    zh: "出处：1912 年颁奖演说（诺贝尔奖官网的英译）：灯旁一直烧着一朵小火苗，最常用的设置是每 3 秒闪一次，每次 0.3 秒。石油气的装置一升气最多分成 50 次闪光，达伦的装置让一升气闪几千次。太阳阀加上闪光，省气 93 %。把两次闪光隔得更久，还能更省。气瓶在 10 个大气压、15 度时装下自身容积 100 倍的乙炔（同一篇演说）。计算：灯只在闪的时候烧气，亮的时间 = 0.3 秒 ÷ 间隔，省下 = 1 − 这个比。太阳阀在一年里关掉 d 那么长的时间，省下 = 1 − 亮的比 ×（1 − d）。一年按 365.25 天。一年烧的气 = 一年的闪光次数 ÷ 每升闪几次。「几千次」这里按至少 2000 次算，所以达伦那一栏是上限。石油气「最多 50 次」，那一栏是下限。演说的「几千次」和「50 次」是各自装置的闪光，所以这里闪光长短固定在演说的 0.3 秒。没有出处、没算进去的：小火苗自己烧的气。d 演说和专利都没给，由你定。画出来的：薄膜、阀和火焰示意。下面的时间条是最近 12 秒。",
    en: "Sources: the 1912 presentation speech (the English translation on nobelprize.org): a small permanent flame beside the burner; in the most usual arrangement a flash every 3 s lasting 0.3 s; with a petroleum gas apparatus one litre of gas gave not more than 50 flashes, Dalén's apparatus several thousand; the sun valve with the flashing light saves 93 % of the gas; longer intervals would save more. The cylinder holds 100 times its own volume of acetylene at 10 atm and 15 °C (the same speech). Computed: the lamp burns gas only while it flashes, so the lit share = 0.3 s ÷ the interval and the saving = 1 − that share; with the sun valve shut a share d of the year, the saving = 1 − lit share × (1 − d). A year is 365.25 days. Gas in a year = flashes in a year ÷ flashes per litre. 'Several thousand' is taken here as at least 2,000, so Dalén's figures are upper bounds; the petroleum apparatus gave 'not more than 50', so its figures are lower bounds. The speech's 'several thousand' and '50' belong to each apparatus's own flash, so the flash length stays at the speech's 0.3 s. Not in any source and left out: the gas the small permanent flame burns; d is given by neither the speech nor the patent, so you set it. Drawn: the membrane, the valve and the flames are a sketch; the strip below shows the last 12 seconds.",
  },

  create(ctx) {
    const { scene } = ctx;
    const brass = brassMat(), copper = copperMat();
    const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
    const X = 0.4, HR = 0.95, HH = 0.62, HB = 0.0;
    const housing = mesh(new THREE.CylinderGeometry(HR, HR, HH, 64, 1, true, Math.PI * 0.15, Math.PI * 1.7), std({ color: COL.BRASS, metalness: 0.75, roughness: 0.32, side: THREE.DoubleSide }), X, HB + HH / 2, 0); scene.add(housing);
    const floor = mesh(new THREE.CircleGeometry(HR, 64), brass, X, HB + 0.01, 0); floor.rotation.x = -Math.PI / 2; scene.add(floor);
    const mem = mesh(new THREE.SphereGeometry(HR * 0.95, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0x7a3b2a, roughness: 0.8, side: THREE.DoubleSide }), X, HB + 0.18, 0); scene.add(mem);
    const vrod = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 12), std({ color: 0xc8ccd4, metalness: 0.7, roughness: 0.3 })); scene.add(vrod);
    scene.add(mesh(new THREE.BoxGeometry(0.34, 0.26, 0.3), brass, X, HB + HH + 0.42, 0));
    const BUR = V(X, 2.05), PIL = V(X + 0.28, 2.03);
    scene.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, BUR.y - (HB + HH + 0.55), 12), copper, X, (BUR.y + HB + HH + 0.55) / 2, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.18, 16), brass, BUR.x, BUR.y, 0));
    const inP = new THREE.CatmullRomCurve3([V(-2.4, 0.25), V(-1.0, 0.25), V(X - HR - 0.05, 0.25)]);
    scene.add(mesh(new THREE.TubeGeometry(inP, 40, 0.06, 12, false), copper));
    scene.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, PIL.y - 0.9, 8), copper, PIL.x, (PIL.y + 0.9) / 2 - 0.05, 0));
    // the cylinder the gas comes from (drawn short), the lantern glass and its roof
    scene.add(mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.3, 32), std({ color: 0x5a5f68, metalness: 0.6, roughness: 0.45 }), -2.6, 0.55, 0));
    scene.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.0, 48, 1, true), glassMat(0.06), X, BUR.y + 0.35, 0));
    const tor = mesh(new THREE.TorusGeometry(0.55, 0.03, 8, 48), brass, X, BUR.y - 0.15, 0); tor.rotation.x = Math.PI / 2; scene.add(tor);
    scene.add(mesh(new THREE.ConeGeometry(0.62, 0.32, 48), brass, X, BUR.y + 1.0, 0));
    const fl = flame(scene, 14, COL.FLAME, 3), pil = flame(scene, 5, COL.PILOT, 5);
    const flash = glow(0xfff1c0, 3.4, 0), fcore = glow(0xffffff, 0.8, 0); flash.position.set(BUR.x, BUR.y + 0.3, 0.1); fcore.position.copy(flash.position); scene.add(flash); scene.add(fcore);
    const GN = [8, 12, 16][ctx.tier], GAS = [...Array(GN)].map((_, i) => { const g = glow(COL.TEAL, 0.08, 0); scene.add(g); return { u: i / GN, g }; });
    const SUNP = V(-3.0, 3.1, -1.2), sun = glow(COL.SUN, 2.2, 0), glare = glow(0xfff6dc, 6, 0); sun.position.copy(SUNP); glare.position.copy(SUNP); scene.add(sun); scene.add(glare);
    const sunL = new THREE.DirectionalLight(0xfff0d0, 0); sunL.position.copy(SUNP); scene.add(sunL);
    // the time strip: the last 12 s, a gold bar for each flash
    const strip = panel(5.2, 0.9, 768); strip.position.set(-0.2, -0.75, 0.2); scene.add(strip);
    const WIN = 12;
    let clock = 0, phase = 0, lastFlash = -1e9, history = [], gate = 1, skey = "";
    const paint = (s, now) => {
      strip.draw((g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = "rgba(16,17,20,0.85)"; g.fillRect(0, 0, w, h);
        const x0 = 20, x1 = w - 20, y = h * 0.62, X_ = (tt) => x1 - (x1 - x0) * (now - tt) / WIN;
        g.strokeStyle = "#7d786b"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
        g.fillStyle = "#e8c15a"; for (const a of history) { const xa = X_(a), xb = Math.min(x1, X_(a + ON)); if (xb > x0) g.fillRect(Math.max(x0, xa), y - 44, Math.max(3, xb - Math.max(x0, xa)), 44); }
        g.fillStyle = "#ede6d6"; g.font = "26px sans-serif"; g.textAlign = "left";
        g.fillText(zh(`最近 ${WIN} 秒`, `last ${WIN} s`), x0, h - 14); g.textAlign = "right"; g.fillText(zh("现在", "now"), x1, h - 14);
        for (let k = 0; k <= WIN; k++) { const xx = X_(now - k); g.fillStyle = "#7d786b"; g.fillRect(xx - 1, y, 2, k % 3 ? 8 : 16); }
      });
    };
    return {
      update(dt, t, s) {
        clock += dt;
        const valveShut = s.day && s.d > 0;                       // a sun valve fitted (d > 0) shuts the gas by day
        gate += ((valveShut ? 0 : 1) - gate) * Math.min(1, dt * 3);
        phase += valveShut ? 0 : dt;
        const tau = phase % s.P, on = !valveShut && tau < ON, f = on ? 1 : 0;
        if (on && clock - lastFlash > ON + 0.05) { lastFlash = clock; history.push(clock); }
        history = history.filter((a) => clock - a < WIN + 1);
        const b = tau < ON ? 1 - tau / ON : (tau - ON) / Math.max(0.01, s.P - ON);   // membrane: fills, empties at the flash
        mem.scale.set(1, 0.03 + 0.4 * b, 1);
        vrod.position.set(X, HB + 0.18 + HR * 0.95 * (0.03 + 0.4 * b) + 0.35, 0);
        const day = s.day ? 1 : 0, vis = day ? 0.3 : 1;
        fl(BUR.x, BUR.y + 0.12, 0, f, t); pil(PIL.x, PIL.y, 0, 0.12, t);
        flash.material.opacity = 0.75 * f * vis; fcore.material.opacity = f * (day ? 0.45 : 1);
        GAS.forEach((q) => { const u = ((q.u + t * 0.5) % 1 + 1) % 1; q.g.position.copy(inP.getPointAt(u)); q.g.position.z = 0.08; q.g.material.opacity = 0.7 * gate * Math.min(1, 6 * u, 6 * (1 - u)); });
        sun.material.opacity = 0.9 * day; glare.material.opacity = 0.2 * day; sunL.intensity = 2.0 * day;
        const key = history.join(",") + "|" + Math.floor(clock * 10);
        if (key !== skey) { skey = key; paint(s, clock); }
      },
      dispose() { strip.dispose(); },
    };
  },
};
