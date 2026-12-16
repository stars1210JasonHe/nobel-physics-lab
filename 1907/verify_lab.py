"""Physics lock for the 1907 lab (Michelson: the interferometer, the ether wind, the speed of light, the metre in wavelengths, a star's
diameter).  Recomputes every number the lab shows from physics.json and checks it against the printed values.  Every kind of check
runs with a control that MUST fail (a reading deleted from a printed mean, a wrong exponent, a wrong factor, a wrong unit).
Exit 1 on any failure.     python verify_lab.py"""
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


def rnd(v, n):                        # round half away from zero, as a printer would
    q = 10 ** n
    return math.floor(abs(v) * q + 0.5 + 1e-9) / q * (1 if v >= 0 else -1)


mean = lambda v: sum(v) / len(v)
K = P["constants"]
C = K["c_m_per_s"]
FT, INCH, MILE, ASR = K["foot_m"], K["inch_m"], K["mile_m"], K["arcsec_per_rad"]

# ======================================================================================================================================
# 0. constants
# ======================================================================================================================================
v_orb = 2 * math.pi * K["au_m"] / (K["sidereal_year_d"] * 86400)
check("Earth's mean orbital speed 2 pi AU / sidereal year = 29.78 km/s", abs(v_orb / 1000 - 29.78) < 0.005, f"{v_orb / 1000:.4f} km/s")
control("pi AU / year (the diameter's half-turn) would also give 29.78", abs(math.pi * K["au_m"] / (K["sidereal_year_d"] * 86400) / 1000 - 29.78) < 0.005)
check("arc seconds in a radian = 180 x 3600 / pi", abs(ASR - 180 * 3600 / math.pi) < 0.001, f"{180 * 3600 / math.pi:.3f}")

# ======================================================================================================================================
# 1. drift: the 1887 experiment (Am. J. Sci. 34)
# ======================================================================================================================================
M = P["mm1887"]
lam_y = M["arm_m"] / M["arm_waves"]
check("p.341: 11 m = 2x10^7 yellow wave-lengths -> 550 nm", abs(lam_y - P["yellow_1887"]["lambda_nm"] * 1e-9) < 1e-15, f"{lam_y * 1e9:.1f} nm")
check("p.341: 2 D x 10^-8 with D = 2x10^7 waves = 0.4 fringe", rnd(2 * M["arm_waves"] * M["beta2"], 2) == M["expected_fringe"])
control("a first-order effect (beta, not beta^2) would also give 0.4", abs(2 * M["arm_waves"] * math.sqrt(M["beta2"]) - M["expected_fringe"]) < 0.05, f"{2 * M['arm_waves'] * math.sqrt(M['beta2']):.0f} fringes")
control("the 1881 reckoning (cross arm taken as unaffected: 2 L beta^2 per arm) would also give 0.4", abs(2 * 2 * M["arm_waves"] * M["beta2"] - M["expected_fringe"]) < 0.05, "0.8")


def trip(L, phi, beta, shrink=False):
    """Exact round trip (units c = 1) of an arm of rest length L at angle phi to the ether wind of speed beta."""
    x, y = L * math.cos(phi), L * math.sin(phi)
    if shrink:
        x *= math.sqrt(1 - beta * beta)
    L2 = x * x + y * y
    return 2 * math.sqrt(x * x * beta * beta + (1 - beta * beta) * L2) / (1 - beta * beta)


def trip_solved(L, phi, beta, shrink=False):
    """Second instrument: the same trip found by iterating c t = |(x +- v t, y)| out and back (no closed form)."""
    x, y = L * math.cos(phi), L * math.sin(phi)
    if shrink:
        x *= math.sqrt(1 - beta * beta)
    tot = 0.0
    for s in (1, -1):
        t = L
        for _ in range(60):
            t = math.hypot(x + s * beta * t, y)
        tot += t
    return tot


def shift(L_m, lam_m, v, theta, shrink=False):
    """Fringe shift counted from theta = 0, arms at theta and theta + 90 deg; L and lambda in metres, v in m/s."""
    b = v / C
    d = lambda th: trip(1, th, b, shrink) - trip(1, th + math.pi / 2, b, shrink)
    return (d(theta) - d(0)) * L_m / lam_m


b30 = 30000 / C
check("exact trip agrees with the iterated light path (11 m arm, 30 km/s, 37 deg) to 1e-12", abs(trip(1, 0.65, b30) - trip_solved(1, 0.65, b30)) < 1e-12)
q90 = shift(M["arm_m"], lam_y, 30000, math.pi / 2)
check("quarter turn, 11 m, 30 km/s, 550 nm: 2 x 11 x (30000/299792458)^2 / 550e-9 = 0.4006 fringe", abs(abs(q90) - 0.4006) < 0.0002, f"{q90:.5f}")
check("the same with the Earth's mean 29.78 km/s: 0.395", abs(abs(shift(M["arm_m"], lam_y, v_orb, math.pi / 2)) - 0.3947) < 0.0005, f"{shift(M['arm_m'], lam_y, v_orb, math.pi / 2):.4f}")
th = math.radians(40)
series = (M["arm_m"] * b30 ** 2 / lam_y) * (1 - math.cos(2 * th))
check("at 40 deg the exact shift equals the second-order (L beta^2 / lambda)(1 - cos 2 theta) to 1e-6", abs(abs(shift(M["arm_m"], lam_y, 30000, th)) - series) < 1e-6, f"{series:.5f}")
control("(1 - cos theta) instead of (1 - cos 2 theta) would also match", abs(abs(shift(M["arm_m"], lam_y, 30000, th)) - (M["arm_m"] * b30 ** 2 / lam_y) * 2 * (1 - math.cos(th))) < 1e-3)
check("a half turn brings the fringes back (a half-turn effect)", abs(shift(M["arm_m"], lam_y, 30000, math.pi)) < 1e-9)
check("1881 arm (one tenth): 0.04 fringe", abs(abs(shift(M["arm_m"] / M["ten_times_1881"], lam_y, 30000, math.pi / 2)) - 0.04006) < 0.0001)
dt = M["arm_m"] / C * b30 ** 2
check("time difference of the round trips at theta = 0: (L/c) beta^2 = 3.7e-16 s", abs(dt - 3.67e-16) < 0.02e-16, f"{dt:.3e} s")
dt_e = M["arm_m"] / C * (v_orb / C) ** 2
check("the same with the Earth's 29.78 km/s (the page's default wind): 3.62e-16 s", abs(dt_e - 3.62e-16) < 0.01e-16, f"{dt_e:.3e} s")
# the FitzGerald-Lorentz shrink cancels exactly, at every angle
eq = [trip(1, a, b30, True) for a in (0, 0.3, 0.7, 1.1, 1.5708, 2.2, 3.0)]
check("with the arm shrunk by sqrt(1 - beta^2) along the wind every round trip is 2 / sqrt(1 - beta^2)", max(abs(e - 2 / math.sqrt(1 - b30 ** 2)) for e in eq) < 1e-14)
check("so nothing moves: shift at a quarter turn < 1e-6 fringe", abs(shift(M["arm_m"], lam_y, 30000, math.pi / 2, True)) < 1e-6)
x_wrong = lambda a: trip(1, 0, b30) * (1 - b30 ** 2) - trip(1, math.pi / 2, b30)
control("shrinking by (1 - beta^2) instead would also cancel", abs(x_wrong(0)) * M["arm_m"] / lam_y < 1e-6, f"{x_wrong(0) * M['arm_m'] / lam_y:.3f} fringe left")
# upper limits
fc, fp = M["limit_fraction_certain"], M["limit_fraction_probable"]
check("p.341: shift < 1/20 -> wind < sqrt(1/20) = 0.224 of the orbital speed, 'certainly less than one-fourth'", math.sqrt(1 / fc) < 1 / M["velocity_fraction_certain"], f"{math.sqrt(1 / fc):.3f}")
check("p.341: shift < 1/40 -> wind < sqrt(1/40) = 0.158, 'probably less than one sixth'", math.sqrt(1 / fp) < 1 / M["velocity_fraction_probable"], f"{math.sqrt(1 / fp):.3f}")
control("if the shift went as v (not v^2), 1/20 would also give 'less than one-fourth' and not less", 1 / fc < 1 / M["velocity_fraction_certain"] and 1 / fc > 1 / (M["velocity_fraction_certain"] + 1))
w_c, w_p = v_orb * math.sqrt(1 / fc) / 1000, v_orb * math.sqrt(1 / fp) / 1000
check("wind allowed: 29.78 x sqrt(1/20) = 6.66 km/s, 29.78 x sqrt(1/40) = 4.71 km/s", abs(w_c - 6.66) < 0.01 and abs(w_p - 4.71) < 0.01, f"{w_c:.2f}, {w_p:.2f}")
check("0.4 / 20 = 0.02 fringe = one screw division (0.02 wave-length = 1/50 of a fringe)", abs(M["expected_fringe"] / fc - M["division_wavelength"]) < 1e-12 and abs(1 / M["fringe_width_divisions"] - M["division_wavelength"]) < 1e-12)

# the printed tables pp.339-340
R = M["readings"]
res = {}
for sess in ("noon", "evening"):
    S = R[sess]
    days = list(S["days"].values())
    cols = list(zip(*days))
    ok_means = lambda ds: all(rnd(mean(c), 1) == m for c, m in zip(zip(*ds), S["mean_printed"]))
    check(f"pp.339-340 {sess}: each of the 17 printed means (to 0.1) is the mean of the {S['count_printed']} days", len(days) == S["count_printed"] and ok_means(days),
          f"worst {max(abs(mean(c) - m) for c, m in zip(cols, S['mean_printed'])):.3f}")
    for i, name in enumerate(S["days"]):
        control(f"{sess}: the table with {name} deleted reproduces every printed mean", ok_means(days[:i] + days[i + 1:]))
    wl = S["mean_wl_printed"]
    check(f"{sess}: 'Mean in w. l.' = Mean x 0.02 (to 0.001), all 17", all(rnd(m * M["division_wavelength"], 3) == w for m, w in zip(S["mean_printed"], wl)))
    control(f"{sess}: x 0.025 (40 divisions to a fringe) would also give 'Mean in w. l.'", all(rnd(m * 0.025, 3) == w for m, w in zip(S["mean_printed"], wl)))
    fm = [rnd((wl[i] + wl[i + 8]) / 2, 3) for i in range(9)]
    check(f"{sess}: 'Final mean' = (mark k + mark k + 8) / 2, half a turn apart, all 9", all(abs(a - b) <= 0.0011 for a, b in zip(fm, S["final_mean_printed"])),
          " ".join(f"{a:.3f}" for a in fm))
    control(f"{sess}: folding k with k + 9 would also give 'Final mean'", all(abs(rnd((wl[i] + wl[i + 9]) / 2, 3) - b) <= 0.0011 for i, b in enumerate(S["final_mean_printed"][:8])))
    f = S["final_mean_printed"]
    resid = [f[i] - (f[0] + (f[8] - f[0]) * i / 8) for i in range(9)]
    res[sess] = resid
    pp = max(resid) - min(resid)
    check(f"{sess}: after removing the straight drift line, peak-to-peak {pp:.3f} fringe, under a tenth of the expected 0.4", pp < 0.04, " ".join(f"{r:+.3f}" for r in resid))
    sig = [f[i] + 0.2 * math.cos(2 * math.radians(22.5 * i)) for i in range(9)]
    rs = [sig[i] - (sig[0] + (sig[8] - sig[0]) * i / 8) for i in range(9)]
    check(f"{sess}: positive control: the same drawing finds a planted 0.4 peak-to-peak half-turn signal (>= 0.36)", max(rs) - min(rs) >= 0.36, f"{max(rs) - min(rs):.3f}")

# ======================================================================================================================================
# 2. interferometer: the cadmium lines and the metre (CGPM 1895 p.27)
# ======================================================================================================================================
Cd = P["cadmium_1895"]
for k in ("red", "green", "blue"):
    lam_um = 1e6 / Cd["waves_per_m"][k]
    check(f"p.27: 1 / {Cd['waves_per_m'][k]} m prints as {Cd['lambda_um_printed'][k]} micron", rnd(lam_um, 8) == Cd["lambda_um_printed"][k], f"{lam_um:.10f}")
control("the red count raised by the refractive index of air (1.00029) would also print 0.64384722", rnd(1e6 / (Cd["waves_per_m"]["red"] * 1.00029), 8) == Cd["lambda_um_printed"]["red"])
lr = 1 / Cd["waves_per_m"]["red"]
check("p.27: 1.6 wave-lengths = 1.6 x 0.6438 micron = 1.03 micron, 'presque exactement 1 micron'", 0.95e-6 < Cd["max_spread_waves"] * lr < 1.1e-6, f"{Cd['max_spread_waves'] * lr * 1e6:.3f} micron")
n_mm = 2 * 1e-3 / lr
check("mirror moved 1 mm: 2 x 0.001 x 1553163.5 = 3106.327 fringes of red light", abs(n_mm - 3106.327) < 0.001, f"{n_mm:.3f}")
control("one fringe per wavelength of mirror travel (no round trip) would also give 3106", abs(1e-3 / lr - 3106.327) < 0.5)
check("mirror moved 1 micron: 2 / 0.64384722 = 3.106 red fringes", abs(2e-6 / lr - 3.1063) < 0.0001)
check("a whole metre of mirror travel: 3,106,327 red fringes", round(2 * Cd["waves_per_m"]["red"]) == 3106327)

# ======================================================================================================================================
# 3. mirror: the speed of light, 1879 (Astronomical Papers 1)
# ======================================================================================================================================
Lt = P["light_1879"]
tape = Lt["tape_ft"]
okt = lambda v: len(v) == Lt["tape_count_printed"] and rnd(mean(v), 3) == Lt["tape_mean_printed_ft"]
check("five tape measurements, mean 1985.082 ft", okt(tape), f"{mean(tape):.4f}")
for i in range(len(tape)):
    control(f"the tape list with value {i + 1} ({tape[i]}) deleted is rejected", okt(tape[:i] + tape[i + 1:]), f"mean {mean(tape[:i] + tape[i + 1:]):.4f}")
dist = Lt["tape_mean_printed_ft"] + sum(Lt["tape_corrections_ft"].values())
check("1985.082 + 0.70 + 0.33 + 0.12 = 1986.232 -> 'True distance' 1986.23 ft", rnd(dist, 2) == Lt["distance_printed_ft"], f"{dist:.3f}")
check("D = twice the distance = 3972.46 ft", rnd(2 * Lt["distance_printed_ft"], 2) == Lt["twice_distance_printed_ft"])
D1 = Lt["distance_printed_ft"] * FT
t_rt = 2 * D1 / C
check("1986.23 ft = 605.40 m; round trip 1210.8 m in 4.039 microseconds", abs(D1 - 605.40) < 0.005 and abs(t_rt * 1e6 - 4.039) < 0.001, f"{D1:.3f} m, {t_rt * 1e6:.4f} us")
secA = 10 ** Lt["log_sec_alpha"]
check("log sec alpha = .00008 agrees with tan alpha = 0.02 (sec = 1.0002) to 2e-5", abs(secA - math.sqrt(1 + 0.02 ** 2)) < 2e-5)
check("p.133: log sec alpha = .00005 agrees with tan alpha = 0.015 for the last twelve (sec = 1.000112) to 1e-5", abs(10 ** Lt["log_sec_alpha_last12"] - math.sqrt(1 + 0.015 ** 2)) < 1e-5)
check("every July 2 row takes the last-twelve .00005", all(r.get("log_sec_alpha") == Lt["log_sec_alpha_last12"] for r in Lt["rows"]["list"] if r["date"] == "July 2"))
defl = lambda n, r_ft, D=D1, k=2: r_ft * FT * math.tan(k * 2 * math.pi * n * 2 * D / C) * 1000
V_of = lambda d_, row_: 2592000 * Lt["twice_distance_printed_ft"] * FT * row_["n"] / (math.degrees(math.atan(d_ * row_["T"] * 10 ** row_.get("log_sec_alpha", Lt["log_sec_alpha"]) / 1000 / (row_["r_ft"] * FT))) * 3600) / 1000
for row in Lt["rows"]["list"]:
    secR = 10 ** row.get("log_sec_alpha", Lt["log_sec_alpha"])
    if "misprint" in row:
        control(f"{row['date']} {row['n']} turns/s: the printed d {row['d']} is image - slit", abs(row["image"] - row["slit"] - row["d"]) <= 0.006, f"{row['image'] - row['slit']:.2f}")
        check(f"{row['date']} {row['n']} turns/s: d_used {row['d_used']} = image - slit", abs(row["image"] - row["slit"] - row["d_used"]) <= 0.006)
        check(f"   formula (2) with {row['d_used']} gives back his V {row['V']} within 0.05 % ({V_of(row['d_used'], row):,.0f} km/s): he computed from it", abs(V_of(row["d_used"], row) - row["V"]) / row["V"] < 0.0005)
        control(f"   formula (2) with the printed {row['d']} would also give his V ({V_of(row['d'], row):,.0f} km/s)", abs(V_of(row["d"], row) - row["V"]) / row["V"] < 0.0005)
    d_row = row.get("d_used", row["d"])
    check(f"{row['date']} {row['time']} {row['n']} turns/s: image - slit = d", abs(row["image"] - row["slit"] - d_row) <= 0.006)
    d_lin = d_row * row["T"] * secR
    pr = defl(row["n"], row["r_ft"])
    check(f"{row['date']} {row['time']} n {row['n']}, r {row['r_ft']} ft: r tan(2 x 360 n 2D/c) = {pr:.2f} mm vs d x T x sec = {d_lin:.2f} mm (0.15 %)", abs(pr - d_lin) / d_lin < 0.0015)
    V = V_of(d_row, row)
    check(f"   his formula (2) gives back his V {row['V']} within 0.05 % ({V:,.0f} km/s; he also corrected n by the fork beats)", abs(V - row["V"]) / row["V"] < 0.0005)
r0 = Lt["rows"]["list"][1]
control("without the doubling (light turned by the mirror's angle only) the 20 June row would also fit", abs(defl(r0["n"], r0["r_ft"], k=1) - r0["d"] * r0["T"] * secA) / r0["d"] < 0.0015, f"{defl(r0['n'], r0['r_ft'], k=1):.1f} mm")
control("D taken as the one-way distance for the whole trip would also fit", abs(defl(r0["n"], r0["r_ft"], D=D1 / 2) - r0["d"] * r0["T"] * secA) / r0["d"] < 0.0015)
th257 = 360 * 257.39 * t_rt
check("spot: 257.39 turns/s x 4.039 us x 360 deg = 0.3743 deg; light turned 0.749 deg, 'less than half a degree'", abs(th257 - 0.3743) < 0.0002 and th257 < 0.5, f"{th257:.4f} deg")
check("spot: 33.345 ft x tan(0.7486 deg) = 132.8 mm, his 'exceeded 133' is the screw reading 133.22 turns", abs(defl(257.39, 33.345) - 132.8) < 0.1, f"{defl(257.39, 33.345):.2f} mm")
check("p.141: 299944 rounds to the final 299940; 299944 +- 51", abs(Lt["vacuum_km_s"] - Lt["final_km_s"]) < 5)
over = Lt["final_km_s"] - C / 1000
check("299940 - 299792.458 = 147.5 km/s, 4.9 parts in 10 000, 2.9 times his +-51", abs(over - 147.542) < 0.001 and abs(over / (C / 1000) * 1e4 - 4.92) < 0.01 and abs(over / Lt["vacuum_pm_km_s"] - 2.89) < 0.01)

# ======================================================================================================================================
# 4. star: Betelgeuse 1920 (ApJ 53)
# ======================================================================================================================================
B = P["betelgeuse_1921"]


def J1(x):
    s, term, k = 0.0, x / 2, 0
    while abs(term) > 1e-17 and k < 200:
        s += term
        k += 1
        term *= -(x / 2) ** 2 / (k * (k + 1))
    return s


lo, hi = 3.0, 4.5
for _ in range(80):
    mid = (lo + hi) / 2
    (lo, hi) = (mid, hi) if J1(lo) * J1(mid) > 0 else (lo, mid)
check("first zero of J1 is x = 3.8317 (bisection on the series)", abs(lo - B["uniform_disc_first_zero_x"]) < 1e-4, f"{lo:.6f}")
check("J1 at x = 1: 0.440051 (table value)", abs(J1(1.0) - 0.4400505857) < 1e-9)
lam_e = B["lambda_eff_nm"] * 1e-9
Bm = B["vanish_in"] * INCH
theta = B["uniform_disc_first_zero_x"] / math.pi * lam_e / Bm
check("121 in = 3.0734 m; 1.2197 x 575 nm / 3.0734 m = 2.282e-7 rad = 0.0471'', the printed 0.047 within 0.002 (and within its 10 %)", abs(theta * ASR - B["theta_arcsec"]) < 0.002, f"{theta:.4e} rad = {theta * ASR:.4f}''")
control("lambda / B (no 1.22 factor) would also give 0.047 within 10 %", abs(lam_e / Bm * ASR - B["theta_arcsec"]) / B["theta_arcsec"] < B["theta_within_percent"] / 100, f"{lam_e / Bm * ASR:.4f}''")
control("121 taken in centimetres would also give 0.047 within 10 %", abs(1.2197 * lam_e / 1.21 * ASR - B["theta_arcsec"]) / B["theta_arcsec"] < 0.1)
th_p = B["theta_arcsec"] / ASR
dist = B["diameter_miles"] * MILE / th_p
pc = 3.0857e16
check("the paper's own numbers imply 240e6 mi / 0.047'' = 54.9 pc", abs(dist / pc - 54.9) < 0.1, f"{dist / pc:.2f} pc")
d_par = K["au_m"] / math.tan(B["parallax_arcsec"] / ASR)
check("the paper's parallax 0.018'' = 55.6 pc (the distance the page uses)", abs(d_par / pc - 55.56) < 0.02, f"{d_par / pc:.2f} pc")
check("at 55.6 pc, 0.047'' is 0.047 / 0.018 = 2.61 AU = 243e6 miles, the paper's 240e6 within 2 %", abs(th_p * d_par / MILE / 240e6 - 1) < 0.02, f"{th_p * d_par / MILE / 1e6:.1f}e6 mi")
control("a parallax of 0.18'' would also give 240e6 miles within 2 %", abs(th_p * K['au_m'] / math.tan(0.18 / ASR) / MILE / 240e6 - 1) < 0.02)
check("p.259: the slider runs from the 45 in minimum, below the 121 in zero", B["min_separation_in"] == 45 and B["min_separation_in"] < B["vanish_in"])
check("a 2.5 cm coin subtends 0.047'' at 0.025 / 2.279e-7 = 110 km", abs(B["coin_m"] / th_p / 1000 - 109.7) < 0.5, f"{B['coin_m'] / th_p / 1000:.1f} km")
mars = 2 * B["mars_orbit_semimajor_au"] * K["au_m"] / MILE / 1e6
check("Mars' orbit is 2 x 1.5237 AU = 283e6 miles across; 240/283 = 0.85, 'slightly less'", 0.8 < 240 / mars < 1.0, f"{mars:.0f}e6 mi, ratio {240 / mars:.2f}")
control("the Earth's orbit (186e6 mi) would also be 'slightly' more than 240", 0.8 < 240 / (2 * K["au_m"] / MILE / 1e6) < 1.0)
vis = lambda Bm_, th_: 1.0 if Bm_ * th_ == 0 else abs(2 * J1(math.pi * Bm_ * th_ / lam_e) / (math.pi * Bm_ * th_ / lam_e))
check("visibility at 121 in for 0.0471'' is 0 (< 1e-4); at 60 in (x = 3.8317 x 60/121 = 1.900) it is 2 J1(1.9)/1.9 = 0.612", vis(Bm, theta) < 1e-4 and abs(vis(60 * INCH, theta) - 0.612) < 0.001, f"{vis(60 * INCH, theta):.3f}")
check("the slider's end, the 20-ft beam = 240 in, is past the first zero", 12 * B["beam_ft"] > B["vanish_in"])

# ======================================================================================================================================
# 5. young: two slits
# ======================================================================================================================================
lam_r = lr
sp = lam_r * 1.5 / 0.3e-3
check("spot: red cadmium, L = 1.5 m, d = 0.3 mm: 0.64384722 um x 1.5 / 0.3 mm = 3.219 mm between bands", abs(sp * 1000 - 3.219) < 0.001, f"{sp * 1000:.4f} mm")
I = lambda y, d, L, lam: math.cos(math.pi * d * y / (lam * math.sqrt(L * L + y * y))) ** 2
check("the exact two-wave screen pattern is dark at y = spacing/2 and bright at y = spacing (to 1e-4)", I(sp / 2, 0.3e-3, 1.5, lam_r) < 1e-4 and I(sp, 0.3e-3, 1.5, lam_r) > 0.9999)
control("spacing d L / lambda would also be dark at its half", I(0.3e-3 * 1.5 / lam_r / 2, 0.3e-3, 1.5, lam_r) < 1e-4)
check("blue (0.47999 um) bands are closer than red: 2.400 mm", abs(1 / Cd["waves_per_m"]["blue"] * 1.5 / 0.3e-3 * 1000 - 2.400) < 0.001)

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"v_orbit_km_s": round(v_orb / 1000, 4), "lambda_yellow_nm": round(lam_y * 1e9, 3), "quarter_turn_30kms": round(abs(q90), 5),
       "wind_allowed_km_s": [round(w_c, 2), round(w_p, 2)], "dt_s": dt, "readings_residual": {k: [round(r, 4) for r in v] for k, v in res.items()},
       "round_trip_us": round(t_rt * 1e6, 4), "theta_121in_arcsec": round(theta * ASR, 5), "distance_pc": round(dist / pc, 2)}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
