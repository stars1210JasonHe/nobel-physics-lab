// 1902 lab: shared physics of the Zeeman effect (not a device; imported by the devices).  Numbers: ../physics.js (built from ../physics.json,
// checked by ../verify_lab.py, which recomputes the same quantities in Python).
import P from "../physics.js";

export const K = P.constants;
export const STEP_HZ_PER_T = K.muB_over_h_Hz_per_T;                 // one normal step per tesla: muB/h = eB/(4 pi m) per T
export const AIR_N = (1e7 / P.lines.Na_D2.E_upper_cm) / P.lines.Na_D2.lambda_air_nm;   // vacuum / air wavelength at the D lines

// wavelength in air (nm) of a line: from the line table when it has one, else from the two level energies (vacuum) / the air index
export function lambdaAir(key) {
  const L = P.lines[key];
  return L.lambda_air_nm ?? 1e7 / (L.E_upper_cm - L.E_lower_cm) / AIR_N;
}
export const lambdaVac = (key) => 1e7 / (P.lines[key].E_upper_cm - P.lines[key].E_lower_cm);

// Lande g of a level (L, S, J); gs = the spin's g (2.0023 today, 1 = "no spin magnetism")
export function landeG(L, S, J, gs = K.g_s) {
  if (J === 0) return 0;
  const a = J * (J + 1), b = S * (S + 1), c = L * (L + 1);
  return (a - b + c) / (2 * a) + gs * (a + b - c) / (2 * a);
}

const fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-9;
// Wigner 3j symbol (j1 j2 j3; m1 m2 m3), Racah's formula; half-integers allowed
export function threeJ(j1, j2, j3, m1, m2, m3) {
  if (Math.abs(m1 + m2 + m3) > 1e-9) return 0;
  if (j3 < Math.abs(j1 - j2) - 1e-9 || j3 > j1 + j2 + 1e-9) return 0;
  if (Math.abs(m1) > j1 + 1e-9 || Math.abs(m2) > j2 + 1e-9 || Math.abs(m3) > j3 + 1e-9) return 0;
  if (!isInt(j1 + j2 + j3) || !isInt(j1 + m1) || !isInt(j2 + m2) || !isInt(j3 + m3)) return 0;
  const R = (x) => Math.round(x);
  const tri = Math.sqrt(fact(R(j1 + j2 - j3)) * fact(R(j1 - j2 + j3)) * fact(R(-j1 + j2 + j3)) / fact(R(j1 + j2 + j3 + 1)));
  const pre = Math.sqrt(fact(R(j1 + m1)) * fact(R(j1 - m1)) * fact(R(j2 + m2)) * fact(R(j2 - m2)) * fact(R(j3 + m3)) * fact(R(j3 - m3)));
  let s = 0;
  const kmin = Math.max(0, R(j2 - j3 - m1), R(j1 - j3 + m2)), kmax = Math.min(R(j1 + j2 - j3), R(j1 - m1), R(j2 + m2));
  for (let k = kmin; k <= kmax; k++)
    s += (k % 2 ? -1 : 1) / (fact(k) * fact(R(j1 + j2 - j3 - k)) * fact(R(j1 - m1 - k)) * fact(R(j2 + m2 - k)) * fact(R(j3 - j2 + m1 + k)) * fact(R(j3 - j1 - m2 + k)));
  const sign = R(j1 - j2 - m3) % 2 ? -1 : 1;
  return sign * tri * pre * s;
}

// today's pattern of one line: components { s (shift in normal steps: + = higher frequency), q (mu - ml: 0 along B, +1 counterclockwise
// seen from the side B points to, -1 clockwise), S (strength, 3j squared; all components of a line add up to 1) }
export function pattern(key, gs = K.g_s) {
  const L = P.lines[key], u = L.upper, l = L.lower;
  const gu = landeG(u.L, u.S, u.J, gs), gl = landeG(l.L, l.S, l.J, gs), out = [];
  for (let mu = -u.J; mu <= u.J + 1e-9; mu++) for (let ml = -l.J; ml <= l.J + 1e-9; ml++) {
    const q = Math.round(mu - ml); if (Math.abs(q) > 1) continue;
    const w = threeJ(l.J, 1, u.J, ml, q, -mu) ** 2; if (w < 1e-12) continue;
    out.push({ s: gu * mu - gl * ml, q, S: w });
  }
  return out;
}
// how bright each component looks: from the side (across B) the vibration along B counts fully and the circles half; along B only the circles
export const seen = (c, view) => (view === "along" ? (c.q === 0 ? 0 : c.S) : (c.q === 0 ? c.S : c.S / 2));
// distinct positions (rounded) of a pattern, for "how many components"
export function positions(pat) {
  const xs = [...new Set(pat.map((c) => Math.round(c.s * 1000) / 1000))].sort((a, b) => a - b);
  return xs;
}
// one normal step in wavelength (nm) at B tesla on a line of air wavelength lam (nm)
export const stepNm = (lam, B) => (lam * 1e-9) ** 2 * STEP_HZ_PER_T * B / K.c_m_per_s * 1e9;

// the spectrum a spectroscope of resolving power R shows: each component a Gaussian of full width lam/R, at lam - s * step
// lines: [{ key, weight }]; returns { x: [nm], y: [], comps: [{ lam, I, q, key }] }
export function spectrum(lines, B, view, R, gs, lo, hi, n = 1400) {
  const comps = [];
  for (const { key, weight } of lines) {
    const lam = lambdaAir(key), st = stepNm(lam, B);
    for (const c of pattern(key, gs)) { const I = weight * seen(c, view); if (I > 1e-9) comps.push({ lam: lam - c.s * st, I, q: c.q, key, s: c.s }); }
  }
  const x = new Float64Array(n), y = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const L = lo + (hi - lo) * i / (n - 1); x[i] = L; let v = 0;
    for (const c of comps) { const sig = c.lam / R / 2.3548; const d = (L - c.lam) / sig; if (d * d < 60) v += c.I * Math.exp(-0.5 * d * d); }
    y[i] = v;
  }
  return { x, y, comps };
}
// maxima of a profile that a reader would count as separate lines: a dip of at least 5 % below the lower of two neighbouring peaks
export function countPeaks(y, from = 0, to = y.length) {
  let max = 0; for (let i = from; i < to; i++) max = Math.max(max, y[i]);
  const pk = [];
  for (let i = Math.max(1, from); i < Math.min(to, y.length - 1); i++) if (y[i] > y[i - 1] && y[i] >= y[i + 1] && y[i] > 0.04 * max) pk.push(i);
  const kept = [];
  for (const i of pk) {
    if (!kept.length) { kept.push(i); continue; }
    const j = kept[kept.length - 1]; let m = Infinity; for (let k = j; k <= i; k++) m = Math.min(m, y[k]);
    if (m < 0.95 * Math.min(y[i], y[j])) kept.push(i); else if (y[i] > y[j]) kept[kept.length - 1] = i;
  }
  return kept.length;
}
// full width at half maximum of the profile between indices (outermost half-maximum crossings), in nm
export function fwhm(x, y, from = 0, to = y.length) {
  let max = 0; for (let i = from; i < to; i++) max = Math.max(max, y[i]);
  let a = -1, b = -1; for (let i = from; i < to; i++) if (y[i] >= max / 2) { if (a < 0) a = i; b = i; }
  if (a < 0) return 0;
  const h = max / 2;                                   // the half-maximum crossings, interpolated between samples
  const xl = a > from ? x[a - 1] + (x[a] - x[a - 1]) * (h - y[a - 1]) / (y[a] - y[a - 1]) : x[a];
  const xr = b < to - 1 ? x[b] + (x[b + 1] - x[b]) * (y[b] - h) / (y[b] - y[b + 1]) : x[b];
  return xr - xl;
}
// the colours of the film: along B chalk, counterclockwise (seen from the side B points to) blue, clockwise orange
export const QCOL = { 0: "#ede6d6", 1: "#7ec8ff", "-1": "#ffa64d" };
export const fmtSig = (x, d = 3) => {
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e;
  return `${m.toFixed(d - 1)} × 10${sup(e)}`;
};
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
export const sup = (e) => String(e).split("").map((ch) => SUP[ch]).join("");
