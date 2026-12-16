"""Physics lock for the 1909 lab (Marconi and Braun, wireless telegraphy).  Recomputes every number the lab shows from physics.json and
checks it against the printed values (the lectures, and the episode's own derivation).  Every kind of check runs with a control that MUST
fail: a printed list with one value deleted, a wrong exponent, a wrong constant, a wrong formula.  A control that passes is a failure.
Exit 1 on any failure.  Standard library only.     python verify_lab.py"""
import cmath
import json
import math
import os
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(HERE, "physics.json"), encoding="utf-8"))
fails = 0


def check(name, ok, detail=""):
    global fails
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""))
    if not ok:
        fails += 1


def control(name, wrongly_passes, detail=""):
    global fails
    print(("CTRL ok  " if not wrongly_passes else "CTRL BROKEN ") + name + (f"  [{detail}]" if detail else ""))
    if wrongly_passes:
        fails += 1


rnd = lambda v, n: round(v + 1e-12, n)
K = P["constants"]
R_KM, C0 = K["earth_radius_km"], K["c_m_per_s"]

# ======================================================================================================================================
# 1. pole: Marconi's poles and tin cubes, 1895 (lecture p.198)
# ======================================================================================================================================
PO = P["pole_1895"]; C30, C100, FP = PO["cube_30cm"], PO["cube_100cm"], PO["film"]


def fit(hs, ds):
    lx, ly = [math.log(v) for v in hs], [math.log(v) for v in ds]
    mx, my = sum(lx) / len(lx), sum(ly) / len(ly)
    b = sum((a - mx) * (c - my) for a, c in zip(lx, ly)) / sum((a - mx) ** 2 for a in lx)
    return math.exp(my - b * mx), b


pairs = list(zip(C30["h_m"], C30["d_m"]))
ok_pole = lambda pr: len(pr) == C30["count_printed"] and rnd(fit(*zip(*pr))[1], 2) == FP["slope"]
A, B = fit(C30["h_m"], C30["d_m"])
check("p.198: three pairs (2 m, 30 m) (4 m, 100 m) (8 m, 400 m); least-squares slope of ln d on ln h prints as 1.87", ok_pole(pairs), f"n={len(pairs)}, slope {B:.4f}")
for i in range(len(pairs)):
    rest = pairs[:i] + pairs[i + 1:]
    control(f"the list with pair {i + 1} {pairs[i]} deleted is rejected", ok_pole(rest), f"n={len(rest)}, slope {fit(*zip(*rest))[1]:.4f}")
check("the slope equals the end-to-end slope ln(400/30)/ln(8/2) = 1.8685 (three points equally spaced in ln h)", abs(B - math.log(400 / 30) / math.log(4)) < 1e-12, f"{B:.6f}")
check("fit: d = 7.970 x h^1.8685; at 4 m 106.3 m, at 8 m 388.0 m (within 7 % of 100 and 400)",
      abs(A - 7.970) < 0.001 and abs(A * 4 ** B - 106.27) < 0.01 and abs(A * 8 ** B - 388.03) < 0.01 and abs(A * 8 ** B / 400 - 1) < 0.07, f"A {A:.4f}, {A * 4 ** B:.2f}, {A * 8 ** B:.2f}")
lin8 = C30["d_m"][0] * (8 / C30["h_m"][0])
check("first power from (2 m, 30 m): 30 x 8/2 = 120 m at 8 m, the film's 120", lin8 == FP["linear_at_8m_m"], f"{lin8}")
sq8 = C30["d_m"][0] * (8 / C30["h_m"][0]) ** 2
check("square from (2 m, 30 m): 30 x (8/2)^2 = 480 m at 8 m", sq8 == 480)
control("the square law would also give the film's 120 m at 8 m", sq8 == FP["linear_at_8m_m"])
check("1 m cube at 8 m: 2400 / 400 = 6, the film's 'six times'", C100["d_m"] / C30["d_m"][2] == FP["jump"] and C100["h_m"] == C30["h_m"][2])
A1, B1 = math.exp(sum(math.log(d) - math.log(h) for h, d in pairs) / 3), 1
control("a fit forced to the first power (d ~ h) would also come within 7 % of 400 m at 8 m", abs(A1 * 8 / 400 - 1) < 0.07, f"{A1 * 8:.1f} m")
big = C100["d_m"] / (A * 8 ** B)
check("1 m cube curve = 30 cm fit x 2400 / 388.03 = x 6.185 (INFERRED: same exponent)", abs(big - 6.185) < 0.001, f"{big:.4f}")

# ======================================================================================================================================
# 2. curve: the Earth's bulge, Isle of Wight to the Lizard (lecture p.207), and the ground wave
# ======================================================================================================================================
CU = P["curve_1901"]; FC = CU["film"]; RF = CU["refraction_factor"]
D = CU["distance_miles"] * K["mile_km"]
check("186 miles x 1.609344 = 299.34 km, the film's 299 km", rnd(D, 0) == FC["D_km"], f"{D:.3f} km")
need = lambda d, r=R_KM: (math.sqrt(r * r + (d / 2) ** 2) - r) * 1000
need_ap = lambda d, r=R_KM: (d / 2) ** 2 / (2 * r) * 1000
hx, ha, hr = need(D), need_ap(D), need(D, R_KM * RF)
check("height each end needs: sqrt(6371^2 + 149.67^2) - 6371 = 1757.8 m exact; (D/2)^2/2R = 1.758 km", rnd(hx, 1) == FC["h_exact_m"] and rnd(ha / 1000, 2) == FC["h_approx_km"], f"{hx:.2f} m, {ha:.2f} m")
check("the spoken 'about 1,750 m' is within 0.5 % of 1757.8", abs(hx / FC["h_spoken_m"] - 1) < 0.005)
hra = need_ap(D, R_KM * RF)
check("with 4R/3: (D/2)^2 / (2 x 4R/3) = 1,318.5 m prints as the film's 1,319; exact 1,318.4 m", rnd(hra, 0) == FC["h_refraction_m"] and abs(hr - hra) < 0.2, f"{hra:.2f} m, exact {hr:.2f} m")
check("Marconi's 'more than 1,600 m' (p.207) lies between 1,319 and 1,758", hr < CU["needed_more_than_m"] < hx)
wr, wx = need_ap(2 * D, R_KM * RF), need_ap(2 * D)          # D in place of D/2
control("D instead of D/2 in the formula would also put 1,600 between the two", wr < CU["needed_more_than_m"] < wx, f"{wr:.0f} to {wx:.0f} m")
los = lambda h_m, r=R_KM: 2 * math.sqrt(2 * r * h_m / 1000)
check("two 100 m masts: 2 sqrt(2 x 6371 x 0.1) = 71.4 km, 82.4 km with 4R/3", rnd(los(100), 0) == FC["los_100m_km"] and rnd(los(100, R_KM * RF), 0) == FC["los_100m_refraction_km"],
      f"{los(100):.2f}, {los(100, R_KM * RF):.2f} km")
control("sqrt(2 R h) without the 2 for two masts would also give 71 km", rnd(math.sqrt(2 * R_KM * 0.1), 0) == FC["los_100m_km"])
clear = lambda h_m, d: ((R_KM + h_m / 1000) * math.cos(d / (2 * R_KM)) - R_KM) * 1000
check("the line between two 100 m mast tops 299 km apart passes 1.66 km under the sea's crown", -1700 < clear(100, D) < -1600, f"{clear(100, D):.1f} m")
check("at the film's 1757.8 m (tangent geometry) the line passes within 1 m of the crown", abs(clear(hx, D)) < 1.0, f"{clear(hx, D):.3f} m")
h_arc = R_KM * (1 / math.cos(D / (2 * R_KM)) - 1) * 1000
check("D along the sea (arc): R (sec(D/2R) - 1) = 1758.4 m, the height the page uses; it grazes exactly", rnd(h_arc, 1) == FC["h_arc_m"] and abs(clear(h_arc, D)) < 1e-6, f"{h_arc:.2f} m")
control("the tangent value 1757.8 m would also graze exactly (within 1e-6 m)", abs(clear(hx, D)) < 1e-6)

# the first zero of Ai': recomputed from the power series of Ai (Ai'' = x Ai)
c1, c2 = 1 / (3 ** (2 / 3) * math.gamma(2 / 3)), 1 / (3 ** (1 / 3) * math.gamma(1 / 3))


def airy(x, deriv):
    a = [c1, -c2, 0.0]
    for n in range(3, 160):
        a.append(a[n - 3] / (n * (n - 1)))
    return sum(n * a[n] * x ** (n - 1) for n in range(1, 160)) if deriv else sum(a[n] * x ** n for n in range(160))


def zero(fn, lo, hi):
    for _ in range(90):
        m = (lo + hi) / 2
        lo, hi = (lo, m) if fn(lo) * fn(m) <= 0 else (m, hi)
    return -(lo + hi) / 2


FK = CU["fock"]; t1 = FK["t1"]
t1r = zero(lambda x: airy(x, True), -1.5, -0.5)
check("first zero of Ai'(-t) from the power series = 1.0187930 (stored 1.0187929716)", abs(t1r - t1) < 1e-9, f"{t1r:.10f}")
control("the first zero of Ai itself (2.338) would pass as t1", abs(zero(lambda x: airy(x, False), -3.0, -2.0) - t1) < 1e-6, f"{zero(lambda x: airy(x, False), -3.0, -2.0):.4f}")


def fock(lam_m, d_km, ex=1 / 3):
    k = 2 * math.pi / lam_m; a = R_KM * 1000
    x = (k * a / 2) ** ex * d_km * 1000 / a
    return x, 20 * math.log10(math.sqrt(math.pi * x) / t1) - x * t1 * math.sin(math.pi / 3) * 20 / math.log(10)


for lam, db in FK["film_check_dB_at_299km"].items():
    x, v = fock(float(lam), 299)
    check(f"ground wave, lambda {lam} m, 299 km: {v:.1f} dB, the film check's {db}", abs(v - db) < 0.06, f"x = {x:.2f}")
for lam, db in FK["film_check_dB_at_3425km"].items():
    x, v = fock(float(lam), 3425)
    check(f"ground wave, lambda {lam} m, 3,425 km: {v:.1f} dB, the film check's {db}", abs(v - db) < 0.06, f"x = {x:.2f}")
control("(k a / 2)^(1/2) instead of ^(1/3) would also give -7.0 dB for 300 m at 299 km", abs(fock(300, 299, 0.5)[1] - FK["film_check_dB_at_299km"]["300"]) < 0.06, f"{fock(300, 299, 0.5)[1]:.1f} dB")
lam12 = CU["wavelength_1905_ft"] * K["foot_m"]
check("12,000 ft x 0.3048 = 3,657.6 m (82.0 kHz)", abs(lam12 - 3657.6) < 1e-6 and rnd(C0 / lam12 / 1000, 1) == 82.0, f"{lam12:.1f} m, {C0 / lam12 / 1000:.2f} kHz")
vs300 = lambda lam, d: 20 * math.log10(300 / d) + fock(lam, d)[1] - fock(lam, 300)[1]
check("12,000 ft wave: at 3,000 km weaker than at 300 km by 20 log(10) + 49.6 - 2.4 = 67.2 dB, 'more than a thousand times' (60 dB)", vs300(lam12, 3000) < -60, f"{vs300(lam12, 3000):.1f} dB")
check("300 m wave: at 3,000 km more than 1,000 times weaker too", vs300(300, 3000) < -60, f"{vs300(300, 3000):.1f} dB")
check("light (0.5 um) over 299 km: thousands of dB down, nothing arrives", fock(CU["light_m"], 299)[1] < -1000, f"{fock(CU['light_m'], 299)[1]:.0f} dB")
control("on a flat sea (no bulge) 3,000 km would be only 20 dB below 300 km, not 'a thousand times'", 20 * math.log10(300 / 3000) < -60)
# the lab (devices/curve.js) uses the formula from x = 1 up and, below, a straight line from 0 dB at x = 0 to the formula's value at x = 1
f1 = fock(1.0, 1.0)[1] * 0 + (20 * math.log10(math.sqrt(math.pi) / t1) - t1 * math.sin(math.pi / 3) * 20 / math.log(10))
x83, v83 = fock(lam12, 299)
check(f"the lab's bridge below x = 1: at x = 1 the formula gives {f1:.2f} dB; 12,000 ft at 299 km (x = {x83:.2f}) bridged {f1 * x83:.2f} dB vs the formula's {v83:.2f} dB",
      x83 < 1 and abs(f1 * x83 - v83) < 0.05 and abs(f1 * x83 - FK["film_check_dB_at_299km"]["3658"]) < 0.06)
control("the bare formula would tend to 0 dB as x -> 0 (it falls instead, so the bridge is needed)", fock(lam12, 20)[1] > -1, f"{fock(lam12, 20)[1]:.1f} dB at 20 km")

# ======================================================================================================================================
# 3. spark: Marconi's plain antenna, sparked at its foot (Braun p.226-227, Marconi p.217)
# ======================================================================================================================================
S = P["spark"]; BJ, FT = S["bjerknes"], S["film_table"]
decs = [BJ["minute_gap"], BJ["gap_5mm"], S["disc_1909"]["decrement"]]
check("the film table's decrements are the sources' 0.26, 0.40 (Braun p.227) and 0.02 (Marconi p.217)", decs == FT["decrements"])
N1 = [math.log(100) / d_ for d_ in decs]
check("cycles to 1 %: ln 100 / 0.26 = 17.7, ln 100 / 0.40 = 11.5, ln 100 / 0.02 = 230", [rnd(N1[0], 1), rnd(N1[1], 1), rnd(N1[2], 0)] == FT["cycles_to_1pc"], ", ".join(f"{v:.2f}" for v in N1))
control("log10 instead of ln (2 / delta) would also give 17.7", rnd(math.log10(100) / decs[0], 1) == FT["cycles_to_1pc"][0], f"{math.log10(100) / decs[0]:.2f}")
band = [100 * d_ / math.pi for d_ in decs]
check("band delta / pi: 8.3 %, 12.7 %, 0.6 %", [rnd(b, 1) for b in band] == FT["band_pc"], ", ".join(f"{v:.3f}" for v in band))
control("delta / 2 pi would also give 8.3 %", rnd(100 * decs[0] / (2 * math.pi), 1) == FT["band_pc"][0])


def first_below(delta, frac=0.01):            # second instrument: walk the swing cos(2 pi n) e^-delta n, peak by peak
    n = 0
    while math.exp(-delta * n) * abs(math.cos(2 * math.pi * n)) >= frac:
        n += 1
    return n


fb = [first_below(d_) for d_ in decs]
check("walking the peaks: first whole period below 1 % = 18, 12, 231 (the blog check's simulated train)", fb == [18, 12, 231], f"{fb}")


def fwhm(delta, spc=12, ncyc=400, nf=400):    # second instrument for the band: the DFT of a sampled train, half-power full width
    xs = [math.exp(-delta * i / spc) * math.cos(2 * math.pi * i / spc) for i in range(spc * ncyc)]
    fs = [0.88 + 0.24 * j / nf for j in range(nf + 1)]
    pw = []
    for f in fs:
        w = cmath.exp(-2j * math.pi * f / spc); z, s = 1, 0
        for v in xs:
            s += v * z; z *= w
        pw.append(abs(s) ** 2)
    m = max(pw); above = [f for f, p in zip(fs, pw) if p >= m / 2]
    return above[-1] - above[0]


w26 = fwhm(0.26)
check("DFT of a sampled train, delta 0.26: half-power width 0.083 of f0 (delta / pi = 0.0828)", abs(w26 - 0.26 / math.pi) < 0.002, f"{w26:.4f}")
control("the DFT width would also match delta / 2 pi", abs(w26 - 0.26 / (2 * math.pi)) < 0.002)
SL, QW = S["slaby_1897"], S["quarter_wave"]
lamS = QW["lambda_over_length"] * SL["wire_m"]
check("Slaby's 300 m wire: lambda = 4 x 300 = 1,200 m ('over a thousand metres'), f = 249.8 kHz", lamS == 1200 and abs(C0 / lamS / 1000 - 249.83) < 0.01, f"{C0 / lamS / 1000:.2f} kHz")


def field_ohm(L, lam, uniform=False, n=4000):  # far field broadside of a wire of length L over the ground (with its image), E d / I
    k = 2 * math.pi / lam
    I = (lambda z: 1.0) if uniform else (lambda z: math.sin(k * (L - z)) / math.sin(k * L))
    integ = sum(I((i + 0.5) * L / n) for i in range(n)) * L / n           # integral over the wire; the image doubles it
    return 120 * math.pi * k / (4 * math.pi) * 2 * integ


e1, e2 = field_ohm(30, 120), field_ohm(300, 1200)
check("quarter-wave wires 30 m and 300 m: E d / I = 60.00 ohm both, the same field for every length", abs(e1 - QW["field_ohm"]) < 0.01 and abs(e2 - QW["field_ohm"]) < 0.01, f"{e1:.4f}, {e2:.4f}")
u1, u2 = field_ohm(30, 1200, True), field_ohm(60, 1200, True)
control("at a FIXED wavelength a short wire's field would also stay put when the wire doubles", abs(u2 / u1 - 1) < 0.05, f"ratio {u2 / u1:.3f}")
check("h_eff = (1 - cos kL) / k = lambda / 2 pi for L = lambda / 4: 1200 / 2 pi = 191.0 m", abs((1 - math.cos(math.pi / 2)) / (2 * math.pi / 1200) - 190.99) < 0.01)
share = lambda drad, d_: drad / d_
r1, r2 = share(0.1, BJ["gap_5mm"]) / share(0.1, BJ["minute_gap"]), share(0.2, BJ["gap_5mm"]) / share(0.2, BJ["minute_gap"])
check("share sent out as waves, 5 mm gap against the minute gap: 0.26 / 0.40 = 0.65, the same for delta_rad 0.1 and 0.2", abs(r1 - 0.65) < 1e-12 and abs(r2 - 0.65) < 1e-12, f"{r1:.3f}, {r2:.3f}")
control("a share growing with delta (delta / delta_rad) would also fall to 0.65", abs((BJ["gap_5mm"] / 0.1) / (BJ["minute_gap"] / 0.1) - 0.65) < 1e-9)

# ======================================================================================================================================
# 4. braun: the closed Leyden-jar circuit coupled to the antenna (Braun p.227, p.231; the film's 5c)
# ======================================================================================================================================
CP = P["coupled"]; CT = CP["film_table"]
r_c = CP["C1_nF"] * 1e-9 / (CP["C2_pF"] * 1e-12)


def freqs(k, tune=1.0):
    """(1 - k^2) W^2 - (w1^2 + w2^2) W + w1^2 w2^2 = 0, W = w^2; w1 = 1, w2 = tune"""
    a, b, c = 1 - k * k, -(1 + tune ** 2), tune ** 2
    s = math.sqrt(b * b - 4 * a * c)
    return sorted(math.sqrt(x) for x in ((-b - s) / (2 * a), (-b + s) / (2 * a)))


for k, lo, hi, bt in zip(CT["k"], CT["low"], CT["high"], CT["beat_cycles"]):
    fl, fh = freqs(k)
    beat = 1 / (fh - fl)
    ok = rnd(fl, 3) == lo and rnd(fh, 3) == hi and abs(fl - 1 / math.sqrt(1 + k)) < 1e-12 and abs(fh - 1 / math.sqrt(1 - k)) < 1e-12
    check(f"k = {k}: the determinant gives {fl:.3f} and {fh:.3f} f0 = f0 / sqrt(1 +- {k}); beat 1 / {fh - fl:.4f} = {beat:.2f} cycles (film {bt})",
          ok and abs(beat - bt) < (0.5 if bt >= 10 else 0.05))
fl_d, fh_d = freqs(0.05, 0.9)
control("an antenna tuned 10 % lower would still give f0 / sqrt(1 +- k)", abs(fl_d - 1 / math.sqrt(1.05)) < 1e-3 and abs(fh_d - 1 / math.sqrt(0.95)) < 1e-3, f"{fl_d:.3f}, {fh_d:.3f}")


def coupled(k, r, tune, ncyc, spc=200):
    """RK4, lossless.  Units: C1 = 1, w1 = 2 pi (time in jar-circuit periods), q1(0) = 1 (V1 = 1).  Returns max |V2|, the cycle at which the
    antenna's capacitor energy first comes within 0.1 % of its highest value, and the energy error."""
    w1 = 2 * math.pi; w2 = tune * w1; a = math.sqrt(r) / tune
    L1 = 1 / w1 ** 2; L2 = L1 * r / tune ** 2; M = k * math.sqrt(L1 * L2)

    def f(y):
        q1, q2, v1, v2 = y
        return (v1, v2, (-w1 * w1 * q1 + k * a * w2 * w2 * q2) / (1 - k * k), (-w2 * w2 * q2 + (k / a) * w1 * w1 * q1) / (1 - k * k))

    y, h, vmax, hist = (1.0, 0.0, 0.0, 0.0), 1 / spc, 0.0, []
    for i in range(int(ncyc * spc)):
        k1 = f(y); k2 = f(tuple(y[j] + h / 2 * k1[j] for j in range(4))); k3 = f(tuple(y[j] + h / 2 * k2[j] for j in range(4))); k4 = f(tuple(y[j] + h * k3[j] for j in range(4)))
        y = tuple(y[j] + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]) for j in range(4))
        v = abs(r * y[1]); vmax = max(vmax, v); hist.append(((i + 1) * h, v))
    t_full = next(t for t, v in hist if v >= 0.999 * vmax)
    E = 0.5 * y[0] ** 2 + 0.5 * L1 * y[2] ** 2 + 0.5 * r * y[1] ** 2 + 0.5 * L2 * y[3] ** 2 + M * y[2] * y[3]
    return vmax, t_full, abs(E / 0.5 - 1)


W = CP["window_cycles"]
v_t, t_t, e_t = coupled(0.05, r_c, 1.0, W)
check(f"RK4, tuned, k 0.05, 10 nF -> 500 pF: highest antenna voltage {v_t:.3f} V1 = sqrt(20) = 4.472 (film 4.47)", abs(v_t - math.sqrt(r_c)) < 0.01 and rnd(math.sqrt(r_c), 2) == CT["step_up"], f"reached at cycle {t_t:.1f}")
check("energy kept to 1e-5 over 60 cycles (the integrator is not making or losing energy)", e_t < 1e-5, f"{e_t:.1e}")
DT = CP["detune_check"]
v_d, _, _ = coupled(0.05, r_c, 1 / math.sqrt(DT["L2_factor"]), W)
check(f"antenna detuned (L2 x 1.2): only {v_d:.3f} V1, the film check's 2.148", abs(v_d - DT["max_V2_over_V1"]) < 0.005)
control("detuned by 20 %, the full step-up sqrt(20) would still be reached", abs(v_d - math.sqrt(r_c)) < 0.01)
control("the voltage rising as C1 / C2 (= 20) instead of its square root", abs(v_t - r_c) < 0.01)
v_5, _, _ = coupled(0.5, r_c, 1.0, W)
check("tight coupling k 0.5, tuned: the same 4.47 (lossless: the coupling sets how fast, not how much)", abs(v_5 - math.sqrt(r_c)) < 0.01, f"{v_5:.3f}")

# ======================================================================================================================================
# 5. receiver: Strasbourg 1902, the coils pulled apart (Braun p.234)
# ======================================================================================================================================
RC = P["receiver"]; FR = RC["film"]


def p2(k, Q1, Q2, x=1.0):                     # the circuit in full: L = 1, w0 = 1, EMF = 1 in circuit 1; power in R2
    L, C = 1.0, 1.0
    R1, R2 = 1 / Q1, 1 / Q2
    Z1 = complex(R1, x * L - 1 / (x * C)); Z2 = complex(R2, x * L - 1 / (x * C))
    I2 = -1j * x * k * L / (Z1 * Z2 + (x * k * L) ** 2)
    return abs(I2) ** 2 * R2


rel = lambda k, Q1, Q2: (2 * (k * math.sqrt(Q1 * Q2)) / (1 + k * k * Q1 * Q2)) ** 2
Q1, Q2 = RC["Q_pairs"][0]
kc = 1 / math.sqrt(Q1 * Q2)
ks = [10 ** (-3 + 3 * i / 4000) for i in range(4001)]
best = max(ks, key=lambda k: p2(k, Q1, Q2))
check("Q 10 / 50: k_c = 1 / sqrt(500) = 0.0447, the film's 0.045; a scan of the full circuit peaks there too", rnd(kc, 3) == FR["k_c"] and abs(best / kc - 1) < 0.005, f"scan {best:.4f}")
pmax = p2(kc, Q1, Q2)
check("closed form (2u / (1 + u^2))^2 equals the full circuit at k 0.3 and 0.002", all(abs(rel(k, Q1, Q2) - p2(k, Q1, Q2) / pmax) < 1e-9 for k in (0.3, 0.002)))
r3, r002 = rel(0.3, Q1, Q2), rel(0.002, Q1, Q2)
check("k 0.3: 0.085 of the best (the blog prints 'only 0.08'); k 0.002: 0.0080 (the blog prints 'only 0.01')",
      abs(r3 - FR["rel_at_0_3"]) < 0.006 and abs(r002 - FR["rel_at_0_002"]) < 0.0025, f"{r3:.4f}, {r002:.4f}")
control("with Q1 = Q2 = 2 (k_c = 0.5) loosening from 0.3 to 0.15 would also raise the reading", rel(0.15, 2, 2) > rel(0.3, 2, 2), f"{rel(0.3, 2, 2):.3f} -> {rel(0.15, 2, 2):.3f}")


def peaks(k, Q1, Q2):
    xs = [0.6 + 0.9 * i / 4000 for i in range(4001)]; r = [p2(k, Q1, Q2, x) for x in xs]
    return [xs[i] for i in range(1, 4000) if r[i] > r[i - 1] and r[i] > r[i + 1]]


pk3, pk02 = peaks(0.3, Q1, Q2), peaks(0.02, Q1, Q2)
check("k 0.3: two peaks, at 0.881 and 1.190 f0, near f0 / sqrt(1 +- 0.3) = 0.877, 1.195; none at f0", len(pk3) == 2 and abs(pk3[0] - 1 / math.sqrt(1.3)) < 0.02 and abs(pk3[1] - 1 / math.sqrt(0.7)) < 0.02,
      ", ".join(f"{v:.3f}" for v in pk3))
check("k 0.02: one peak, at f0 (the counter can say 'one')", len(pk02) == 1 and abs(pk02[0] - 1) < 0.002, ", ".join(f"{v:.3f}" for v in pk02))
Q1b, Q2b = RC["Q_pairs"][1]
check("Q 20 / 100: k_c = 0.0224; 0.3 gives 0.02 of the best, 0.002 gives 0.03 (the film's script check)",
      rnd(1 / math.sqrt(Q1b * Q2b), 4) == 0.0224 and rnd(rel(0.3, Q1b, Q2b), 2) == 0.02 and rnd(rel(0.002, Q1b, Q2b), 2) == 0.03)
split = next(k for k in [0.001 * i for i in range(1, 400)] if len(peaks(k, Q1, Q2)) == 2)
check("Q 10 / 50: the response first shows two peaks at k = 0.077 (the film check: 'from k ~ 0.077')", abs(split - 0.077) < 0.002, f"{split:.3f}")

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"pole_fit": {"A": round(A, 5), "b": round(B, 5)}, "D_km": round(D, 3), "h_exact_m": round(hx, 2), "h_4R3_m": round(hr, 2), "los_100m_km": round(los(100), 2),
       "t1": round(t1r, 10), "N1pc": [round(v, 2) for v in N1], "band_pc": [round(v, 3) for v in band], "step_up_tuned": round(v_t, 4), "step_up_detuned": round(v_d, 4),
       "k_c": round(kc, 5), "rel_0_3": round(r3, 4), "rel_0_002": round(r002, 5)}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
