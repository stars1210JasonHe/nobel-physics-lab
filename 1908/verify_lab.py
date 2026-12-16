"""Physics lock for the 1908 lab (Lippmann, colour photography by interference).  Recomputes every number the lab shows from
physics.json and checks it against the printed values.  Every kind of check has a control that MUST fail (a wrong formula, a wrong
constant, a wrong unit, a printed list with one value deleted).  Exit 1 on any failure.     python verify_lab.py"""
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


N = P["gelatin"]["n"]
FC = P["film_checked_values"]
VIS = P["visible_nm"]["range"]
NAMES = P["colour_names"]["from_nm"]


def name_of(nm):
    out = "ultraviolet"
    for lo, nmn in NAMES:
        if nm >= lo:
            out = nmn
    return out


# ======================================================================================================================================
# 1. plate: spacing, angle, wetting and drying
# ======================================================================================================================================
spacing = lambda lam, n=N: lam / (2 * n)
seen = lambda lam0, th_deg=0.0, f=1.0, n=N: f * lam0 * math.sqrt(1 - math.sin(math.radians(th_deg)) ** 2 / n ** 2)
inside = lambda th_deg, n=N: math.degrees(math.asin(math.sin(math.radians(th_deg)) / n))
d_g = spacing(FC["lambda_green_nm"])
check("layer spacing 550 / (2 x 1.52) = 180.9 nm, printed 181", round(d_g) == FC["spacing_green_nm"], f"{d_g:.2f}")
control("the air half-wave 550 / 2 = 275 nm would also print 181", round(FC["lambda_green_nm"] / 2) == FC["spacing_green_nm"])
check("playback 2 x 1.52 x 180.9 = 550 nm: the stack sends back what made it", abs(2 * N * d_g - FC["lambda_green_nm"]) < 1e-9)
th_in = inside(FC["angle_deg"])
l40 = seen(FC["lambda_green_nm"], FC["angle_deg"])
check("40 deg in air: asin(sin 40 / 1.52) = 25.02 deg inside, printed 25.0", round(th_in, 1) == FC["angle_inside_deg"], f"{th_in:.3f}")
check("40 deg: 550 x sqrt(1 - sin^2 40 / 1.52^2) = 550 x 0.906 = 498.4 nm, printed 498", round(l40) == FC["lambda_at_40_nm"], f"{l40:.2f}")
check("498 nm is named cyan; 550 green; 651 red", name_of(l40) == "cyan" and name_of(550) == "green" and name_of(651) == "red")
naive = FC["lambda_green_nm"] / math.cos(math.radians(th_in))
check("the trap d / cos(theta') gives 607 nm (redder), printed 607", round(naive) == FC["naive_trap_nm"], f"{naive:.1f}")
control("the trap d / cos(theta') would also give the printed 498", round(naive) == FC["lambda_at_40_nm"])
control("using the outside angle (no refraction): 550 cos 40 = 421 nm would also print 498",
        round(FC["lambda_green_nm"] * math.cos(math.radians(FC["angle_deg"]))) == FC["lambda_at_40_nm"])
s2g, s2b, s3g = seen(550, 0, 2), seen(450, 0, 2), seen(550, 0, 3)
check("swollen 2x: green-recorded 1100 nm, blue-recorded 900 nm, both past 780", s2g == FC["swell_2_green_nm"] and s2b == FC["swell_2_blue_nm"] and s2b > VIS[1])
check("swollen 3x: green-recorded 1650 nm", s3g == FC["swell_3_green_nm"])
SW = P["lecture_1908"]["swell_times"]
check("'two or three times': at 2x even the violet end (400 nm) sends 800 nm, past 780: the whole band is gone",
      all(seen(400, 0, f) > VIS[1] for f in SW), ", ".join(f"{seen(400, 0, f):.0f}" for f in SW))
control("a swelling of 1.5x would also hide the whole band", seen(400, 0, 1.5) > VIS[1], f"{seen(400, 0, 1.5):.0f}")
vr = seen(FC["violet_nm"], 0, FC["violet_red_at"])
check("drying: violet-recorded layers 420 x 1.55 = 651 nm, red", round(vr) == FC["violet_red_nm"] and name_of(vr) == "red", f"{vr:.1f}")
for c, f in FC["drying_stops"].items():
    check(f"film's drying stop {c}: 420 x {f:.2f} = {420 * f:.0f} nm is named {c}", name_of(420 * f) == c)
control("the old orange stop 1.40 (588 nm) would also be named orange", name_of(420 * 1.40) == "orange", name_of(420 * 1.40))
# the order in which named colours first show while f falls from 3 to 1 (recorded 400-700 nm, a fine grid of f)
first = {}
for i in range(3000, 999, -1):
    f = i / 1000
    for lam0 in range(400, 701, 5):
        nm = name_of(seen(lam0, 0, f))
        if nm in P["lecture_1908"]["order"] and nm not in first:
            first[nm] = f
order = sorted(first, key=lambda c: -first[c])
check("drying from 3x to 1x, the five colours first show in his order: red, orange, green, blue, violet",
      order == P["lecture_1908"]["order"], ", ".join(f"{c} {first[c]:.3f}" for c in order))
lastseen = {}
for i in range(1000, 3001):
    f = i / 1000
    present = {name_of(seen(l0, 0, f)) for l0 in range(400, 701, 5)}
    for c in P["lecture_1908"]["order"]:
        if c in present:
            lastseen[c] = f
control("wetting (1x to 3x) would leave in the same order (red first)", sorted(lastseen, key=lambda c: lastseen[c]) == P["lecture_1908"]["order"],
        ", ".join(f"{c} {lastseen[c]:.3f}" for c in sorted(lastseen, key=lambda c: lastseen[c])))

# ======================================================================================================================================
# 2. layers in the emulsion
# ======================================================================================================================================
for Z, printed in FC["layers"].items():
    n_ = float(Z) * 1000 / d_g
    check(f"{Z} um / 180.9 nm = {n_:.1f} green layers, printed {printed}", round(n_) == printed)
PC = P["pnas_count"]
cnt = [4 * Z * 1000 * PC["n"] * (1 / PC["lambda_nm"][0] - 1 / PC["lambda_nm"][1]) for Z in PC["Z_um"]]
check("PNAS 4 Z n (1/400 - 1/700), n 1.5, Z 4 and 10 um = 25.7 and 64.3, printed 26 and 64", [round(c) for c in cnt] == PC["printed"], ", ".join(f"{c:.2f}" for c in cnt))
control("Z read in nm instead of um would also print 26", round(4 * 4 * PC["n"] * (1 / 400 - 1 / 700)) == PC["printed"][0])

# ======================================================================================================================================
# 3. the mercury mirror (Inagaki 1981) and the standing wave against it
# ======================================================================================================================================
HG = P["mercury"]
T = HG["inagaki_um_n_k"]
check("the mercury table runs in rising wavelength and covers 390-770 nm", all(T[i][0] < T[i + 1][0] for i in range(len(T) - 1)) and T[0][0] < 0.39 and T[-1][0] > 0.77)


def hg(lam_nm):
    u = lam_nm / 1000
    for a, b in zip(T, T[1:]):
        if a[0] <= u <= b[0]:
            t = (u - a[0]) / (b[0] - a[0])
            return complex(a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2]))
    raise ValueError(lam_nm)


def refl(kind, lam_nm, n1=N):
    if kind == "ideal":
        return complex(-1, 0)
    N2 = hg(lam_nm) if kind == "mercury" else complex(1, 0)
    return (n1 - N2) / (n1 + N2)


N550 = hg(550)
check("Inagaki interpolated at 550 nm: 1.552 + 4.651 i", abs(N550.real - 1.552) < 0.001 and abs(N550.imag - 4.651) < 0.001, f"{N550.real:.4f} + {N550.imag:.4f} i")
r55 = refl("mercury", 550, 1.5)
ph = lambda r: -math.degrees(cmath.phase(r)) % 360            # the phase written as PNAS's advance: 360 - arg r
R55 = abs(r55) ** 2
check("n 1.5 -> mercury at 550 nm: R = 0.699, phase 147.4 deg (episode's blog check)", abs(R55 - 0.699) < 0.001 and abs(ph(r55) - 147.4) < 0.1, f"R {R55:.4f}, {ph(r55):.2f} deg")
r589 = refl("mercury", 589.3, 1.5)
check("at 589.3 nm (PNAS's wavelength): phase 149.5 deg, within 2 deg of PNAS's 148", abs(ph(r589) - 149.5) < 0.1 and abs(ph(r589) - HG["pnas_phase_deg"]) < 2, f"{ph(r589):.2f}")
check("PNAS's 50.4 % is 0.71 squared, and 0.71 is mercury's reflectance by intensity (Inagaki 0.70), not its amplitude (0.84)",
      abs(HG["pnas_rho"] ** 2 - 0.504) < 0.0005 and abs(R55 - HG["pnas_rho"]) < 0.015 and abs(abs(r55) - HG["pnas_rho"]) > 0.1, f"|r| {abs(r55):.3f}")
control("0.71 as an amplitude would also match Inagaki's |r|", abs(abs(r55) - HG["pnas_rho"]) < 0.015)


def standing(kind, lam_nm, n1=N):
    r = refl(kind, lam_nm, n1); rho, phi = abs(r), cmath.phase(r)
    k = 2 * math.pi * n1 / lam_nm
    I = lambda z: 1 + rho ** 2 + 2 * rho * math.cos(2 * k * z + phi)
    vis = 2 * rho / (1 + rho ** 2)
    zd = ((math.pi - phi) % (2 * math.pi)) / (2 * k)            # first dark plane, nm from the mirror
    return {"vis": vis, "face": I(0) / (1 + rho) ** 2, "dark": zd, "ideal": lam_nm / (2 * n1), "R": rho ** 2, "I": I}


sh = standing("mercury", 550, 1.5)
check("n 1.5, mercury, 550 nm: contrast 0.984, face 0.086 of the brightest, first dark plane 166.7 nm (ideal 183.3)",
      abs(sh["vis"] - 0.984) < 0.001 and abs(sh["face"] - 0.086) < 0.001 and abs(sh["dark"] - 166.7) < 0.1, f"{sh['vis']:.4f}, {sh['face']:.4f}, {sh['dark']:.2f}")
check("the dark planes sit 16.6 nm (0.09 of a spacing) nearer the mirror than an ideal mirror's", abs(sh["ideal"] - sh["dark"] - 16.6) < 0.1 and abs((sh["ideal"] - sh["dark"]) / sh["ideal"] - 0.09) < 0.005)
sa = standing("air", 550, 1.5)
check("air behind the emulsion: R 4 %, no phase change, contrast 0.385, brightest AT the face", abs(sa["R"] - 0.04) < 1e-9 and abs(sa["vis"] - 0.385) < 0.001 and abs(sa["face"] - 1) < 1e-9)
si = standing("ideal", 550, 1.5)
check("ideal mirror: contrast 1, dark on the face", abs(si["vis"] - 1) < 1e-12 and si["face"] < 1e-12)
control("air would also have a contrast above 0.9", sa["vis"] > 0.9)
sm = standing("mercury", 550)
check("lab's own case n 1.52, mercury, 550 nm: R 0.696, contrast 0.984, first dark 164.3 nm (ideal 180.9)",
      abs(sm["R"] - 0.696) < 0.001 and abs(sm["vis"] - 0.984) < 0.001 and abs(sm["dark"] - 164.3) < 0.1, f"{sm['R']:.4f}, {sm['vis']:.4f}, {sm['dark']:.2f}")

# ======================================================================================================================================
# 4. playback: the closed-form Born integral the page uses
# ======================================================================================================================================


def F(a, Z):
    return complex(Z, 0) if abs(a) < 1e-12 else (cmath.exp(1j * a * Z) - 1) / (1j * a)


def amp(lam_play, lam_rec, kind, Z_nm, n1=N, part="full"):
    r = refl(kind, lam_rec, n1); rho, phi = abs(r), cmath.phase(r)
    k, q = 2 * math.pi * n1 / lam_rec, 2 * math.pi * n1 / lam_play
    res = rho * cmath.exp(-1j * phi) * F(2 * q - 2 * k, Z_nm)
    if part == "resonant":
        return res
    return (1 + rho ** 2) * F(2 * q, Z_nm) + rho * cmath.exp(1j * phi) * F(2 * q + 2 * k, Z_nm) + res


def numeric(lam_play, lam_rec, kind, Z_nm, n1=N, steps=4000):          # second instrument: the same integral by Simpson's rule
    I = standing(kind, lam_rec, n1)["I"]; q = 2 * math.pi * n1 / lam_play; h = Z_nm / steps
    s = sum((1 if i in (0, steps) else 4 if i % 2 else 2) * I(i * h) * cmath.exp(2j * q * i * h) for i in range(steps + 1))
    return s * h / 3


a1, a2 = amp(530, 550, "mercury", 5000), numeric(530, 550, "mercury", 5000)
check("closed form = Simpson's rule for the same integral (530 nm, mercury, 5 um)", abs(a1 - a2) / abs(a2) < 1e-6, f"{abs(a1):.3f} vs {abs(a2):.3f}")
grid = [380 + 0.05 * i for i in range(8001)]


def spectrum(lam_rec, kind, Z_nm):
    P_ = [abs(amp(l, lam_rec, kind, Z_nm)) ** 2 for l in grid]
    m = max(P_); i = P_.index(m)
    half = [l for l, p in zip(grid, P_) if p >= m / 2]
    lo = i
    while lo > 0 and P_[lo - 1] >= m / 2:
        lo -= 1
    hi = i
    while hi < len(P_) - 1 and P_[hi + 1] >= m / 2:
        hi += 1
    return grid[i], grid[hi] - grid[lo], P_


pk, fw, _ = spectrum(550, "ideal", 5000)
check("ideal mirror, 5 um: the returned peak at 550.0 nm, power width 17.4 nm (about lambda / N = 550 / 27.6 = 19.9)", abs(pk - 550) < 0.3 and abs(fw - 17.4) < 0.3, f"{pk:.2f}, {fw:.2f}")
pk10, fw10, _ = spectrum(550, "ideal", 10000)
check("10 um: half the width (8.7 nm): more layers, a purer colour", abs(fw10 - fw / 2) < 0.4, f"{fw10:.2f}")
control("a single layer (Z = 181 nm) would also give a band under 50 nm", spectrum(550, "ideal", 181)[1] < 50)
# the first side lobe of the amplitude, many layers: 0.217 of the peak (episode's check, 400 layers)
Z400 = 400 * d_g
qs = [550 * (1 + 0.0001 * i) for i in range(1, 120)]
am = [abs(amp(l, 550, "ideal", Z400, part="resonant")) for l in qs]
lobe = max(am[i] for i in range(1, len(am) - 1) if am[i] > am[i - 1] and am[i] > am[i + 1]) / abs(amp(550, 550, "ideal", Z400, part="resonant"))
check("first side lobe of the amplitude 0.217 of the peak (400 layers)", abs(lobe - 0.217) < 0.002, f"{lobe:.4f}")


def skew(kind, Z_nm, win, part="full"):
    q0 = 2 * math.pi * N / 550
    red = blue = 0.0
    for i in range(-400, 401):
        if i == 0:
            continue
        q = q0 * (1 + win * i / 400); lam = 2 * math.pi * N / q
        p = abs(amp(lam, 550, kind, Z_nm, part=part)) ** 2
        if i < 0:
            red += p
        else:
            blue += p
    return red / blue


sk = {k_: skew(k_, 5000, 0.1) for k_ in ("mercury", "air", "ideal")}
check("PNAS Fig. 4: mercury skews the returned colour toward red (power red side / blue side > 1)", sk["mercury"] > 1, f"{sk['mercury']:.4f}")
check("PNAS Fig. 4: air skews it toward blue (< 1)", sk["air"] < 1, f"{sk['air']:.4f}")
Zs = [1000 + 100 * i for i in range(91)]
hg_red = [skew("mercury", Z, 0.1) > 1 for Z in Zs]
check("air leans blue at every thickness 1.0-10.0 um (step 0.1 um, 91 thicknesses)", not any(skew("air", Z, 0.1) > 1 for Z in Zs))
check("mercury leans red at 70 of those 91 thicknesses, not all: at 5.5 and 7.5 um it leans slightly blue in this model",
      sum(hg_red) == 70 and not hg_red[Zs.index(5500)] and not hg_red[Zs.index(7500)], f"{sum(hg_red)} of 91")


def avg_skew(kind, Zlo, Zhi, win=0.1):                                 # power summed over thicknesses (a real layer is not one thickness)
    q0 = 2 * math.pi * N / 550
    red = blue = 0.0
    for Z in range(Zlo, Zhi + 1, 100):
        for i in range(-200, 201):
            if i:
                p = abs(amp(2 * math.pi * N / (q0 * (1 + win * i / 200)), 550, kind, Z)) ** 2
                red, blue = (red + p, blue) if i < 0 else (red, blue + p)
    return red / blue


av_h, av_a = avg_skew("mercury", 4000, 10000), avg_skew("air", 4000, 10000)
check("summed over thicknesses 4-10 um: mercury toward red (1.032), air toward blue (0.894)", abs(av_h - 1.032) < 0.002 and abs(av_a - 0.894) < 0.002, f"{av_h:.4f}, {av_a:.4f}")
control("keeping only the resonant term would also skew mercury", abs(skew("mercury", 5000, 0.1, "resonant") - 1) > 1e-3, f"{skew('mercury', 5000, 0.1, 'resonant'):.6f}")

# ======================================================================================================================================
# 5. wiener: stripes on a tilted film
# ======================================================================================================================================
W = P["wiener_1890"]; NA = P["sodium_D_nm"]
lna = (NA["D1"] + NA["D2"]) / 2
check("sodium D mean (588.995 + 589.592) / 2 = 589.29 nm", abs(lna - 589.294) < 0.001, f"{lna:.4f}")
stripe = lambda lam_nm, a_arcmin, half=2: lam_nm * 1e-6 / (half * math.sin(math.radians(a_arcmin / 60)))   # mm
amin = lambda lam_nm, s_mm: math.degrees(math.asin(lam_nm * 1e-6 / (2 * s_mm))) * 60
a05, a2 = amin(lna, W["stripes_mm"][0]), amin(lna, W["stripes_mm"][1])
check("Wiener's 1/2 to 2 mm stripes in sodium light need a tilt of 589.29e-6 / (2 x 0.5) rad = 2.03' down to 0.51'", abs(a05 - 2.026) < 0.005 and abs(a2 - 0.507) < 0.002, f"{a05:.3f}', {a2:.3f}'")
check("back again: at 2.03' the stripes are 0.50 mm apart", abs(stripe(lna, a05) - 0.5) < 1e-9)
control("lambda / sin(alpha) (a whole wavelength, not a half) would also give 0.5 mm at that tilt", abs(stripe(lna, a05, 1) - 0.5) < 0.01, f"{stripe(lna, a05, 1):.3f} mm")
check("standing-wave planes 589.29 / 2 = 294.6 nm apart: the stripes magnify them 1/sin(2.03') = 1697 times", abs(lna / 2 - 294.6) < 0.05 and abs(1 / math.sin(math.radians(a05 / 60)) - 1697) < 2)
first_b = (lna / 4) * 1e-6 / math.sin(math.radians(a05 / 60))
check("the first exposed stripe 0.25 mm from the contact line at that tilt (half a stripe spacing)", abs(first_b - 0.25) < 1e-9)

# ======================================================================================================================================
# 6. autochrome: the grains
# ======================================================================================================================================
A = P["autochrome_1904"]
fr = [c * math.pi * (d * 1e-3) ** 2 / 4 for c in A["per_mm2"] for d in A["grain_um"]]
check("2000-3000 grains of 15-20 um per mm2 cover 35 % to 94 % of the area: they fit", 0.3 < min(fr) and max(fr) < 1, ", ".join(f"{100 * v:.0f} %" for v in fr))
check("spot value: 2500 grains of 17.5 um cover 2500 x pi x 0.0175^2 / 4 = 60.1 % of a mm2", abs(2500 * math.pi * 0.0175 ** 2 / 4 - 0.6013) < 0.0001)
control("grains read as 15-20 hundredths of a mm (150-200 um) would also fit", max(c * math.pi * (d * 1e-2) ** 2 / 4 for c in A["per_mm2"] for d in A["grain_um"]) < 1)
EL = math.radians(P["eye_limit_arcmin"]["value"] / 60)
Dm = [d * 1e-3 / EL / 10 for d in A["grain_um"]]          # cm
check("a grain spans one minute of arc at 15e-3 mm / tan(1') = 5.2 cm (15 um) and 6.9 cm (20 um)", abs(Dm[0] - 5.16) < 0.01 and abs(Dm[1] - 6.88) < 0.01, f"{Dm[0]:.2f}, {Dm[1]:.2f} cm")
control("with the eye limit in degrees (1 deg) a 20 um grain would merge already at 5 cm", 20e-3 / math.radians(1) / 10 > 5)

# ======================================================================================================================================
# 7. rope (chosen numbers)
# ======================================================================================================================================
RP = P["rope"]
v = lambda T_: math.sqrt(T_ / RP["mu_kg_per_m"])
check("T = 5 N: v = sqrt(5 / 0.2) = 5 m/s; f1 = 5 / (2 x 4) = 0.625 Hz", abs(v(5) - 5) < 1e-12 and abs(v(5) / (2 * RP["L_m"]) - 0.625) < 1e-12)


def rope(x, f, T_):
    k = 2 * math.pi * f / v(T_) * (1 - 0.5j * RP["eta"])
    return abs(cmath.sin(k * (RP["L_m"] - x)) / cmath.sin(k * RP["L_m"]))


ratio = lambda f, T_: max(rope(i * RP["L_m"] / 400, f, T_) for i in range(401))
r3, roff = ratio(3 * 0.625, 5), ratio(3.5 * 0.625, 5)
check("at the 3rd standing rate (1.875 Hz) the rope swings 1 / sinh(3 pi x 0.03 / 2) = 7.1x the hand; halfway between rates only 1.0x",
      abs(r3 - 1 / math.sinh(3 * math.pi * RP["eta"] / 2)) < 0.05 and abs(r3 - 7.1) < 0.1 and roff < 1.2, f"{r3:.2f}, {roff:.2f}")
control("without the wall's sign flip (an open end) 1.875 Hz would also be a peak",
        max(abs(cmath.cos(2 * math.pi * 1.875 / 5 * (1 - 0.015j) * (4 - i / 100)) / cmath.cos(2 * math.pi * 1.875 / 5 * (1 - 0.015j) * 4)) for i in range(401)) > 3)
nodes = [x for x in (RP["L_m"] - m * v(5) / 1.875 / 2 for m in range(0, 4)) if x >= -1e-9]
check("at 1.875 Hz still points at 4, 2.67, 1.33 m and the hand (0 m): L - m lambda/2, lambda = 5/1.875 = 2.67 m; each moves under a tenth of the widest swing",
      [round(x, 2) for x in nodes] == [4.0, 2.67, 1.33, 0.0] and all(rope(x, 1.875, 5) < 0.1 * r3 for x in nodes[:3]))

# ======================================================================================================================================
# 8. electrometer (Gouy's tension, Lippmann's 0.9 Daniell and 1.47 rise; the model is Lippmann's equation)
# ======================================================================================================================================
E = P["electrometer"]; CP = E["capillary"]
gam = lambda V: E["gamma_max_N_per_m"] - E["C_F_per_m2"] * (V - E["V_max_V"]) ** 2 / 2
sig = lambda V: E["C_F_per_m2"] * (E["V_max_V"] - V)              # charge on the mercury = d gamma / dV (V = - E)
h = 1e-6
VM, CC = E["V_max_V"], E["C_F_per_m2"]
check("Gouy p.1375: 43.30 mg/mm x 9.80665e-3 = 0.4246 N/m, stored 0.425", abs(43.30 * 9.80665e-3 - 0.4246) < 1e-4 and abs(E["gamma_max_N_per_m"] - 0.4246) < 0.001)
check("thesis p.16: V_max = 0.9 Daniell x 1.08 V = 0.972 V", abs(E["V_max_daniell"] * E["daniell_V"] - VM) < 5e-4, f"{VM}")
check("thesis p.16: 358.5 / 750 = 0.478 (printed 0.47)", abs(358.5 / 750 - 0.478) < 0.001)
check("C = 2 x 0.425 x (1 - 1/1.47) / 0.972^2 = 0.2877 F/m2 reproduces Lippmann's rise: gamma_max / gamma(0) = 1.47", abs(E["gamma_max_N_per_m"] / gam(0) - E["rise_ratio"]) < 0.001, f"{E['gamma_max_N_per_m'] / gam(0):.4f}")
control("the old C 0.2 F/m2 at 0.9 V would also give the 1.47 rise", abs(0.425 / (0.425 - 0.2 * 0.81 / 2) - 1.47) < 0.01)
check("Lippmann's equation: d gamma/dV by finite difference = sigma = C (Vmax - V) at 0.3 V", abs((gam(0.3 + h) - gam(0.3 - h)) / (2 * h) - sig(0.3)) < 1e-6 and abs(sig(0.3) - CC * (VM - 0.3)) < 1e-12)
check("at rest the mercury carries C x V_max = 28.0 uC/cm2; none at the maximum", abs(sig(0) * 100 - 27.96) < 0.01 and sig(VM) == 0, f"{sig(0) * 100:.2f}")
g0 = gam(0)
check("no voltage: gamma = 0.425 / 1.47 = 0.2891 N/m", abs(g0 - 0.28909) < 1e-5, f"{g0:.5f}")
cosT = abs(math.cos(math.radians(E["contact_deg"])))
p0 = 2 * g0 * cosT / (CP["r_rest_um"] * 1e-6)
H0 = p0 / (E["rho_Hg_kg_per_m3"] * E["g_m_per_s2"]) * 1000
check("pressure for a 20 um meniscus: 2 x 0.2891 x |cos 140| / 20e-6 = 22146 Pa = 166.7 mm of mercury", abs(p0 - 22146) < 5 and abs(H0 - 166.7) < 0.2, f"{p0:.0f} Pa, {H0:.1f} mm")
x_of = lambda V: (CP["r_rest_um"] * gam(V) / g0 - CP["r_rest_um"]) / CP["taper_um_per_mm"]   # mm up the cone
check("at the maximum (0.972 V) the meniscus has risen 20 x (1.47 - 1) = 9.40 mm", abs(x_of(VM) - 9.402) < 0.003, f"{x_of(VM):.3f}")
check("1 mV from rest moves it 20 x C x V_max x 0.001 / gamma(0) = 19.3 um", abs(x_of(0.001) * 1000 - 19.35) < 0.05, f"{x_of(0.001) * 1000:.2f} um")
control("the opposite polarity (capillary made positive) would also raise the meniscus", x_of(-0.001) > 0)

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
sys.exit(1 if fails else 0)
