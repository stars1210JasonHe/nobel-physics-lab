// 1913 lab, device "pendulum": a long pendulum over a floor disc (the film's C04, for the title of the 1879 thesis, "New proofs of the
// rotation of the Earth").  The reader sets the latitude, the length of the wire and how many hours have passed; the swing plane has turned
// by 15.04 deg per hour times sin(latitude).  The thesis used Foucault's pendulum, 1.2 m long (the slider's start); not drawn after it.
// Numbers: ../physics.js (built from ../physics.json, checked by ../verify_lab.py, section 5).
import { THREE } from "../lab.js";
import P from "../physics.js";
import { COL, zh, num, clamp, mesh, std, brassMat, darkMat, label, poly } from "./kit.js";

const PD = P.pendulum, G = PD.places, TH = PD.thesis_apparatus;
const OM = 360 / PD.sidereal_day_s * 3600;                          // 15.041 deg per hour
function physics(s) {
  const raw = Number(s.lat), lat = clamp(Number.isFinite(raw) ? raw : G.Groningen, -90, 90);
  const L = clamp(Number(s.len) || TH.length_m, PD.length_m[0], PD.length_m[1]), h = clamp(Number(s.h) || 0, 0, 24);
  const rate = OM * Math.sin(lat * Math.PI / 180), T = 2 * Math.PI * Math.sqrt(L / PD.g_m_per_s2);
  return { lat, L, h, rate, T, turned: rate * h, full: Math.abs(rate) > 1e-9 ? 360 / Math.abs(rate) : Infinity, perSwing: Math.abs(rate) * T / 3600 };
}

export default {
  id: "1913-pendulum",
  title: { zh: "摆的方向慢慢转：地球在它下面转", en: "The swing slowly turns: the Earth is turning under it" },
  view: { pos: [2.6, 4.4, 10.6], target: [0, -0.25, 0], fov: 32, min: 4.5, max: 22, half: [3.1, 3.3] },
  poster: `<svg class="art" viewBox="0 0 400 240" fill="none" stroke-width="2">
    <ellipse cx="200" cy="190" rx="130" ry="36" fill="#2a2b31" stroke="#cfa64e"/>
    <line x1="90" y1="178" x2="310" y2="202" stroke="#5f5b53" stroke-dasharray="5 4"/><line x1="120" y1="212" x2="280" y2="168" stroke="#e8c15a" stroke-width="3"/>
    <line x1="200" y1="18" x2="262" y2="160" stroke="#cfd4da"/><circle cx="262" cy="162" r="13" fill="#cfa64e" stroke="none"/>
    <rect x="170" y="10" width="60" height="9" fill="#3a3a40" stroke="none"/></svg>`,
  controls: [
    { type: "slider", id: "lat", label: { zh: "纬度（北纬为正）", en: "Latitude (north is positive)" }, min: -90, max: 90, step: 0.2, value: 53.2,
      fmt: (v) => v === 0 ? zh("赤道", "equator") : v > 0 ? zh(`北纬 ${num(v, 1)}°`, `${num(v, 1)}° N`) : zh(`南纬 ${num(-v, 1)}°`, `${num(-v, 1)}° S`) },
    { type: "slider", id: "h", label: { zh: "开始摆以后过了多久", en: "Time since it started swinging" }, min: 0, max: 24, step: 0.25, value: 3, fmt: (v) => num(v, 2) + zh(" 小时", " h") },
    { type: "slider", id: "len", label: { zh: "摆线的长度", en: "Length of the wire" }, min: PD.length_m[0], max: PD.length_m[1], step: 0.2, value: TH.length_m, fmt: (v) => num(v, 1) + zh(" 米", " m") },
  ],
  readouts: [
    { id: "turned", label: { zh: "摆的方向已经转了", en: "The swing has turned by" }, cls: "gold" },
    { id: "rate", label: { zh: "每小时转", en: "Turn per hour" } },
    { id: "full", label: { zh: "转满一圈要", en: "Time for a full turn" } },
    { id: "T", label: { zh: "来回摆一次", en: "One swing there and back" } },
    { id: "per", label: { zh: "每摆一次，方向只转", en: "Turn in a single swing" } },
    { id: "his", label: { zh: "他 1879 年在格罗宁根量到", en: "He measured in Groningen, 1879" } },
  ],
  read(s) {
    const ph = physics(s);
    const way = Math.abs(ph.rate) < 1e-9 ? "" : ph.rate > 0 ? zh("，从上往下看是顺时针", ", clockwise seen from above") : zh("，从上往下看是逆时针", ", anticlockwise seen from above");
    return {
      turned: `${num(Math.abs(ph.turned), 1)}°` + (Math.abs(ph.turned) < 1e-9 ? "" : way),
      rate: zh(`15.04° × sin(纬度) = ${num(Math.abs(ph.rate), 2)}°`, `15.04° × sin(latitude) = ${num(Math.abs(ph.rate), 2)}°`),
      full: ph.full === Infinity ? zh("永远不转", "it never turns") : ph.full > 1000 ? zh(`${num(ph.full / 24, 0)} 天`, `${num(ph.full / 24, 0)} days`) : zh(`${num(ph.full, 1)} 小时`, `${num(ph.full, 1)} h`),
      T: num(ph.T, 1) + zh(" 秒", " s"),
      per: num(ph.perSwing, 3) + "°",
      his: zh(`每小时 ${num(TH.measured_deg_per_h, 2)}°`, `${num(TH.measured_deg_per_h, 2)}° per hour`),
    };
  },
  foot: {
    zh: "卡末林·昂内斯 1879 年 7 月 10 日在格罗宁根答辩的博士论文，题目是《地球自转的新证明》（1879 年 7 月 11 日《新格罗宁根报》第 1 版）。论文用的就是傅科摆，只是很短：摆长 1.2 米，15 公斤的铅球，封在抽到十分之一大气压的金属罩里。他测得每小时 12.04 度，理论值 12.03 度（van Delft, <i>Heike Kamerlingh Onnes. Een biografie</i>, 2005, 第 107、115 页，论文原书没有看到）。这里演示的是同一条规律，摆的样子不是照他的装置画的。规律：摆的方向每小时转 15.04° × sin(纬度)，15.04° 是地球相对恒星每小时转过的角度（一圈 86164 秒）。格罗宁根在北纬 53.22°，每小时转 12.05°，转满一圈 29.9 小时。摆线长短只改变来回一次的时间（2π√(长度 ÷ g)，g 取 9.80665 米每二次方秒，小角度），不改变转的快慢。画出来的摆一直按同一个节奏摆，摆幅画得很大。改时间时方向很快转过去，真实的转动慢得肉眼看不出来。",
    en: "The doctoral thesis Kamerlingh Onnes defended in Groningen on 10 July 1879 was called 'New proofs of the rotation of the Earth' (Nieuwe Groninger Courant, 11 July 1879, p. 1). The thesis did use Foucault's pendulum, a very short one: 1.2 m long, with a 15 kg lead ball, in a metal case pumped down to a tenth of an atmosphere. He measured 12.04° per hour against a theoretical 12.03° (van Delft, <i>Heike Kamerlingh Onnes. Een biografie</i>, 2005, pp. 107, 115; the thesis itself was not seen). This device shows the same law; it is not drawn after his instrument. The law: the direction of the swing turns by 15.04° × sin(latitude) per hour; 15.04° is how far the Earth turns in an hour against the stars (one turn in 86,164 s). Groningen lies at 53.22° N: 12.05° per hour, a full turn in 29.9 h. The length of the wire changes only the time of one swing (2π√(length ÷ g), g = 9.80665 m/s², small swings), not how fast the direction turns. The pendulum drawn always swings at the same pace and much too widely; when the time is changed its direction turns across quickly, while the real turn is too slow to see.",
  },

  create(ctx) {
    const { scene } = ctx;
    const PY = 2.5, LW = 4.2, A0 = 0.36, PER = 2.8, FY = PY - LW - 0.4, RD = 2.1;
    scene.add(mesh(new THREE.CylinderGeometry(RD, RD, 0.08, 96), std({ color: 0x2a2b31, roughness: 0.85 }), 0, FY, 0));
    scene.add(mesh(new THREE.TorusGeometry(RD, 0.035, 8, 128).rotateX(Math.PI / 2), brassMat(), 0, FY + 0.05, 0));
    for (let i = 0; i < 36; i++) { const a = 2 * Math.PI * i / 36, r = i % 3 === 0 ? 0.2 : 0.1, k = poly(2, COL.CHALK, i % 3 === 0 ? 0.7 : 0.4);
      k.set((j) => { const q = j ? RD - 0.1 - r : RD - 0.1; return [q * Math.cos(a), FY + 0.06, q * Math.sin(a)]; }); scene.add(k); }
    scene.add(mesh(new THREE.BoxGeometry(1.1, 0.12, 0.3), darkMat(), 0, PY + 0.06, 0));
    const wire = poly(2, 0xcfd4da, 1); scene.add(wire);
    const bob = mesh(new THREE.SphereGeometry(0.22, 32, 20), brassMat()); scene.add(bob);
    // on the floor: the first direction (dim), the direction now (gold), the angle between them (a fan of gold)
    const RT = LW * Math.sin(A0), first = poly(2, COL.CHALK, 0.55), now = poly(2, COL.GOLD, 1);
    first.set((i) => [(i ? 1 : -1) * RT, FY + 0.07, 0]); scene.add(first); scene.add(now);
    const NF = 96, fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * (NF + 2)), 3));
    const ix = []; for (let i = 0; i < NF; i++) ix.push(0, i + 1, i + 2); fg.setIndex(ix);
    const fan = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: COL.GOLD, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
    fan.frustumCulled = false; scene.add(fan);
    const aL = label("", COL.GOLD, 0.3); scene.add(aL);
    let ang = null;                                                  // the angle drawn, degrees; runs after the computed one
    return {
      update(dt, t, s) {
        const ph = physics(s);
        ang = ang === null ? ph.turned : ang + (ph.turned - ang) * Math.min(1, dt * 3);
        const a = ang * Math.PI / 180, th = A0 * Math.sin(2 * Math.PI * t / PER);
        // x right, z toward the reader: +a turns clockwise seen from above (north)
        const p = [LW * Math.sin(th) * Math.cos(a), PY - LW * Math.cos(th), LW * Math.sin(th) * Math.sin(a)];
        bob.position.fromArray(p); wire.set((i) => (i ? p : [0, PY, 0]));
        now.set((i) => [(i ? 1 : -1) * RT * Math.cos(a), FY + 0.08, (i ? 1 : -1) * RT * Math.sin(a)]);
        const sweep = Math.sign(a) * Math.min(Math.abs(a), 2 * Math.PI), pos = fg.attributes.position;
        pos.setXYZ(0, 0, FY + 0.065, 0);
        for (let i = 0; i <= NF; i++) { const b = sweep * i / NF; pos.setXYZ(i + 1, 0.9 * Math.cos(b), FY + 0.065, 0.9 * Math.sin(b)); }
        pos.needsUpdate = true;
        aL.set(`${num(Math.abs(ang), 0)}°`); aL.position.set(1.25 * Math.cos(sweep / 2), FY + 0.3, 1.25 * Math.sin(sweep / 2));
      },
    };
  },
};
