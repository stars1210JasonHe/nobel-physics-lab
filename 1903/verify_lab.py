"""Physics lock for the 1903 lab (Becquerel, the Curies: radioactivity).  Recomputes every number the five devices show from physics.json
and checks it against the printed values of the episode's checked documents.  Every kind of check runs with a control that MUST fail
(a value deleted from a printed total, a wrong half-life, a wrong charge, a non-relativistic momentum, a missing factor).  Exit 1 on any
failure.     python verify_lab.py"""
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


C, N, PT = P["constants"], P["nuclides"], P["printed_totals"]
LN2, Y, DAY = math.log(2), C["year_s"], C["day_s"]
near = lambda a, b, rel: abs(a - b) <= rel * abs(b)
spec = lambda n: LN2 / n["T_s"] * C["N_A"] / n["mass_u"]            # decays per second per gram of a pure nuclide

# ================= shared: activities (appendix A.2, A.4) =================
A_ra = spec(N["Ra226"])
check("1 g radium: ln2 / 1600 y x N_A / 226.0254 = 3.658e10 per second (printed 3.658e10)", near(A_ra, PT["Ra_activity_per_g_printed"], 5e-4), f"{A_ra:.5e}")
# natural uranium: the abundances are atom percents, so per gram divide by the mean atomic mass
check("the three abundances add up to 100 % (they are atom percents)", abs(sum(N[k]["abundance_pct"] for k in ("U238", "U234", "U235")) - 100) < 1e-3)
M_nat = sum(N[k]["abundance_pct"] / 100 * N[k]["mass_u"] for k in ("U238", "U234", "U235"))
check("mean atomic mass of natural uranium = 238.0289 (IUPAC 238.02891)", abs(M_nat - 238.02891) < 2e-4, f"{M_nat:.5f}")
ua = {k: LN2 / N[k]["T_s"] * C["N_A"] * N[k]["abundance_pct"] / 100 / M_nat for k in ("U238", "U235")}
nat = {"U238": ua["U238"], "U234": ua["U238"], "U235": ua["U235"]}      # U-234 in equilibrium with U-238
pr = PT["nat_U_alpha_per_s_per_g"]
for k, v in nat.items():
    check(f"1 g natural uranium, {k}: {v:.1f} alphas per second (printed {pr[k]})", round(v) == pr[k], f"{v:.2f}")
ok_sum = lambda d: abs(sum(d.values()) - PT["nat_U_alpha_total_printed"]) < 1.5
check(f"the three printed uranium rows add up to the printed {PT['nat_U_alpha_total_printed']}", ok_sum(pr), f"{sum(pr.values())}")
for k in pr:
    control(f"the uranium list with {k} deleted is rejected", ok_sum({a_: b_ for a_, b_ in pr.items() if a_ != k}))
A_u = sum(nat.values())
check(f"natural uranium recomputed: {PT['nat_U_alpha_total_printed']} per second per gram", round(A_u) == PT["nat_U_alpha_total_printed"], f"{A_u:.1f}")
um = {k: spec(N[k]) * N[k]["abundance_pct"] / 100 for k in ("U238", "U235")}     # the old way: abundance taken as a mass fraction
control("abundance taken as a mass fraction (the first printing: 576, 25268) does NOT give the printed rows", round(um["U235"]) == pr["U235"] or round(um["U238"]) == pr["U238"], f"{um['U238']:.1f}, {um['U235']:.1f}")
control(f"taking the U-238 abundance as 100 % would NOT give {PT['nat_U_alpha_total_printed']}", abs(2 * spec(N["U238"]) - PT["nat_U_alpha_total_printed"]) < 2, f"{2 * spec(N['U238']):.0f}")

# ================= device "plate" =================
PL = P["plate"]
E_a = N["U238"]["Qa_MeV"] * N["Th234"]["mass_u"] / (N["Th234"]["mass_u"] + N["He4"]["mass_u"])
check("U-238 alpha: Q x m(Th-234) / (m(Th-234) + m(He-4)) = 4.27 x 234.04 / 238.05 = 4.198 MeV, prints as 4.2", round(E_a, 1) == PL["alpha_U238_MeV_printed"], f"{E_a:.4f}")
R_air = lambda E, k=1.5: 0.31 * E ** k
R_a = lambda E, A, k=1.5: 0.56 * A ** (1 / 3) * R_air(E, k)
R_b = lambda E: 0.412 * E ** (1.265 - 0.0954 * math.log(E))
ra_paper = R_a(E_a, PL["alpha_range_rule"]["A_paper"])
check("alpha range in paper (0.56 x 7^(1/3) x 0.31 x 4.198^1.5) prints as 2.9 mg/cm2", round(ra_paper, 1) == PL["alpha_range_paper_mg_cm2_printed"], f"{ra_paper:.3f}")
control("exponent 1 instead of 1.5 in the range rule would NOT print 2.9", round(R_a(E_a, 7, 1.0), 1) == PL["alpha_range_paper_mg_cm2_printed"], f"{R_a(E_a, 7, 1.0):.2f}")
check("alpha stops in 8 mg/cm2 of paper", ra_paper < PL["paper_mg_cm2"])
E_b = N["Pa234m"]["Qb_ground_MeV"] + N["Pa234m"]["isomer_MeV"]
check("Pa-234m beta end point = Q(ground) + isomer = 2.1939 + 0.0739 = 2.268 MeV", abs(E_b - N["Pa234m"]["beta_end_MeV"]) < 5e-4, f"{E_b:.4f}")
rb = R_b(E_b)
check("its range (Katz-Penfold) prints as 1.09 g/cm2", round(rb, 2) == PL["beta_range_Pa234m_g_cm2_printed"], f"{rb:.4f}")
check("beta range / alpha range in paper is about 380", abs(rb * 1000 / ra_paper - PL["beta_over_alpha_range_printed"]) < 10, f"{rb * 1000 / ra_paper:.0f}")
al = PL["aluminium_mm"] / 10 * PL["aluminium_density_g_cm3"] * 1000
check("2 mm of aluminium = 540 mg/cm2; the hardest beta crosses it, the alpha does not", abs(al - 540) < 0.5 and rb * 1000 > al and R_a(E_a, 27) < al, f"Al {al:.0f}, alpha range in Al {R_a(E_a, 27):.2f}")
grown = lambda d, T=N["Th234"]["T_s"]: 1 - 2 ** (-(d * DAY) / T)
check("daughters grown back: f(24.157 d) = 1/2", abs(grown(24.157) - 0.5) < 1e-4, f"{grown(24.157):.5f}")
check("spot value: f(30 d) = 1 - 2^(-30/24.157) = 0.5771", abs(grown(30) - 0.5771) < 1e-4, f"{grown(30):.5f}")
check("after a year the salt is back in equilibrium (f > 0.9999)", grown(365) > 0.9999, f"{grown(365):.6f}")
control("with the Pa-234 GROUND state's 6.70 h as the parent, one day would already give f > 90 % (not the 24-day growth)", grown(1, 6.70 * 3600) < 0.05, f"{grown(1, 6.70 * 3600):.3f}")
n72 = ua["U238"] * 72 * 3600
check("spot value: 72 h of an old salt = 12347 x 72 x 3600 = 3.20e9 betas per gram of uranium", abs(n72 - 3.2e9) / 3.2e9 < 0.005, f"{n72:.4e}")

# ================= device "chamber" =================
CH = P["chamber"]
I_U = CH["groups"]["compounds"]["metallic_uranium"]["i"] * CH["unit_A"]
check("metallic uranium 2.3e-11 A = 1.44e8 elementary charges per second (printed)", near(I_U / C["e_C"], CH["ion_pairs_per_s_printed"], 0.005), f"{I_U / C['e_C']:.4e}")
q = CH["quartz"]
K = q["d11_pC_per_N"] * 1e-12 * (q["length_cm"] * 10 / q["thickness_mm"]) * C["g_m_s2"] / 1000
t100 = 100 * K / I_U
check("quartz: 2.3 pC/N x (100 mm / 1 mm) x 9.807 mN per g = 2.256e-12 C per gram", abs(K - 2.2555e-12) < 1e-15, f"{K:.4e}")
check("100 g balances 2.3e-11 A for about 10 s (script check: 'about 10 s')", 9 < t100 < 11, f"{t100:.2f} s")
control("leaving out the length/thickness factor would need ~1000 s, NOT about 10 s", 9 < t100 * 100 < 11, f"{t100 * 100:.0f} s")
need = I_U / K
check("to hold the spot still with uranium: 10.2 g per second (the page's default 10 g/s is within 3 %)", abs(need - 10.2) < 0.05 and abs(I_U - 10 * K) <= 0.03 * I_U, f"{need:.3f} g/s")
th6 = CH["groups"]["compounds"]["thorium_oxide_6mm"]
check("thorium oxide 6 mm: printed mean 5.5 = midpoint of its printed limits 3.7 and 7.3", abs((th6["low"] + th6["high"]) / 2 - th6["i"]) < 1e-9)
control("with the 7.3 left out (3.7 alone) the mean would NOT be 5.5", abs(th6["low"] - th6["i"]) < 0.05)
check("Curie, April 1898 (C. R. 126 p.1102): thick thorium oxide exceeds metallic uranium (5.5 > 2.3)", th6["i"] > CH["groups"]["compounds"]["metallic_uranium"]["i"])
check("... but a thin 0.25 mm layer (2.2) does not: the thickness matters for thorium", CH["groups"]["compounds"]["thorium_oxide_0_25mm"]["i"] < 2.3)
uo = CH["groups"]["compounds"]
check("uranium oxide 0.5 mm vs 3 mm: 2.7 vs 3.0, within 12 % ('the thickness has little effect')", abs(uo["uranium_oxide_3mm"]["i"] / uo["uranium_oxide_0_5mm"]["i"] - 1) < 0.12)
mi, tx = CH["groups"]["minerals"], CH["text_ratios"]
ratio = lambda k: mi[k]["i"] / I_U * 1e-11
check("thesis text 'four times as active' = best pitchblende 8.3 / 2.3 = 3.6, rounds to 4", round(max(ratio(k) for k in mi if k.startswith("pitchblende"))) == tx["pitchblende_x"], f"{max(ratio(k) for k in mi if k.startswith('pitchblende')):.2f}")
check("'chalcolite twice as active': 5.2 / 2.3 = 2.26, rounds to 2", round(ratio("chalcolite")) == tx["chalcolite_x"], f"{ratio('chalcolite'):.2f}")
check("'autunite as active as uranium': 2.7 / 2.3 = 1.17, rounds to 1", round(ratio("autunite")) == tx["autunite_x"], f"{ratio('autunite'):.2f}")
control("with chalcolite and Johanngeorgenstadt swapped, chalcolite would NOT round to 2", round(mi["pitchblende_johanngeorgenstadt"]["i"] / 2.3) == tx["chalcolite_x"])
sep = CH["groups"]["separated"]
po_i, ra_i = sep["polonium_1898"]["x_uranium"] * I_U, sep["radium_chloride_1898"]["x_uranium"] * I_U
check("polonium row: 400 x 2.3e-11 = 9.2e-9 A; radium chlorides 900 x = 2.07e-8 A", abs(po_i - 9.2e-9) < 1e-12 and abs(ra_i - 2.07e-8) < 1e-12)
check("polonium would need 4.1 kg of weights a second at this quartz: beyond a hand (page says so above 200 g/s)", po_i / K > 200, f"{po_i / K:.0f} g/s")

# ================= device "heat" =================
Q4, C4 = PT["four_alpha_Q_MeV"], PT["four_alpha_cal_per_g_h"]
cal_per_MeV = A_ra * C["e_C"] * 1e6 * 3600 / C["cal_J"]
check("1 MeV per decay in 1 g radium = 3.658e10 x 1.602e-13 J x 3600 / 4.184 = 5.042 cal per hour (printed)", round(cal_per_MeV, 3) == PT["cal_per_MeV_per_g_h_printed"], f"{cal_per_MeV:.4f}")
control("with 4.186 J (the 15-degree calorie) it would NOT print 5.042", round(A_ra * C["e_C"] * 1e6 * 3600 / 4.186, 3) == PT["cal_per_MeV_per_g_h_printed"])
ok_q = lambda d: len(d) == PT["four_alpha_count_printed"] and abs(sum(d.values()) - PT["four_alpha_Q_total_printed"]) < 0.005
check("four alpha Q values: 4.871 + 5.590 + 6.115 + 7.834 = 24.41 MeV (printed total, count 4)", ok_q(Q4), f"{sum(Q4.values()):.3f}")
for k in Q4:
    control(f"the Q list with {k} deleted is rejected", ok_q({a: b for a, b in Q4.items() if a != k}))
for k in Q4:
    check(f"{k}: {Q4[k]} MeV x 5.042 prints as {C4[k]} cal per gram-hour", round(Q4[k] * cal_per_MeV, 1) == C4[k], f"{Q4[k] * cal_per_MeV:.2f}")
ok_c = lambda d: len(d) == 4 and abs(sum(d.values()) - PT["four_alpha_cal_total_printed"]) < 0.05
check("the four printed heats add up to the printed 123.1", ok_c(C4), f"{sum(C4.values()):.2f}")
for k in C4:
    control(f"the heat list with {k} deleted is rejected", ok_c({a: b for a, b in C4.items() if a != k}))
dm = N["Ra226"]["mass_u"] - N["Rn222"]["mass_u"] - N["He4"]["mass_u"]
check("Ra -> Rn + He mass difference 0.005229 u x 931.494 = 4.8707 MeV = the tabulated Q", abs(dm - 0.005229) < 5e-7 and abs(dm * C["u_MeV"] - N["Ra226"]["Qa_MeV"]) < 0.001, f"{dm:.7f} u, {dm * C['u_MeV']:.5f} MeV")
control("with the bare alpha (He-4 atom minus two electrons) Q would be off by ~1 MeV", abs((dm + 2 * C["me_MeV"] / C["u_MeV"]) * C["u_MeV"] - N["Ra226"]["Qa_MeV"]) < 0.001)
Ea = N["Ra226"]["Qa_MeV"] * N["Rn222"]["mass_u"] / (N["Rn222"]["mass_u"] + N["He4"]["mass_u"])
check("the alpha carries Q x 222/226 = 4.784 MeV, the strongest measured line (4.7843)", abs(Ea - N["Ra226"]["alpha_line_MeV"]) < 0.001, f"{Ea:.4f}")
HT, AW = P["heat"], P["atomic_weights"]
ra_frac = N["Ra226"]["mass_u"] / (N["Ra226"]["mass_u"] + 2 * AW["Cl"])
pg_meas = HT["salt_cal_per_h"] / HT["RaCl2_fraction"] / ra_frac
check("Curie-Laborde: 14 cal / (1/6) / 0.761 = 110 cal per gram of radium per hour ('of the order of 100')", abs(ra_frac - 0.761) < 0.001 and round(pg_meas) == 110, f"Ra in RaCl2 {ra_frac:.4f}; {pg_meas:.1f}")
check("their gram-atom: 225 g x 100 cal = 22500 cal per hour (printed)", HT["gram_atom"]["g"] * HT["per_g_Ra_printed"] == HT["gram_atom"]["cal_per_h"])
radon = lambda d: 1 - 2 ** (-(d * DAY) / N["Rn222"]["T_s"])
P_t = lambda d, open_=False: cal_per_MeV * (Q4["Ra226"] + (0 if open_ else (Q4["Rn222"] + Q4["Po218"] + Q4["Po214"]) * radon(d)))
check("model, sealed 3.8222 d: 24.6 + 98.5 / 2 = 73.8 cal (appendix A.2 table: 74)", round(P_t(3.8222)) == 74, f"{P_t(3.8222):.2f}")
check("model, sealed 7 d: 95 (appendix table)", round(P_t(7)) == 95, f"{P_t(7):.2f}")
check("model, sealed 30 d: 123 (appendix table)", round(P_t(30)) == 123, f"{P_t(30):.2f}")
lo, hi = P_t(0), P_t(60)
for who, v in (("Curie-Laborde 110", pg_meas), ("Becquerel 80", HT["others"]["Becquerel_1903"]), ("P. Curie 100", HT["others"]["P_Curie_1905"]), ("M. Curie 118", HT["others"]["M_Curie_1911"])):
    check(f"{who} lies between radium alone ({lo:.1f}) and the sealed chain ({hi:.1f})", lo < v < hi)
control("an open tube (radium alone, 24.6) could NOT give their 100", P_t(60, True) >= HT["per_g_Ra_printed"] * 0.8, f"{P_t(60, True):.1f}")
their = 1.0 * HT["RaCl2_fraction"] * ra_frac * P_t(60)
check("their 1 g salt in the model (sealed): 1/6 x 0.761 x 123 = 15.6 cal/h, within 15 % of their 14", abs(their / HT["salt_cal_per_h"] - 1) < 0.15, f"{their:.2f}")
ice = HT["ice_fusion_J_per_g"] / C["cal_J"]
check("ice: 333.55 J/g / 4.184 = 79.7 cal per gram", round(ice, 1) == 79.7, f"{ice:.3f}")
check("spot value: their 14 cal/h melts 14 / 79.7 = 0.176 g of ice an hour", abs(14 / ice - 0.1756) < 0.0005, f"{14 / ice:.4f}")
check("their 14 cal/h moves the thread 2.5 cm/h by construction (5.6 cal per cm)", abs(HT["salt_cal_per_h"] * HT["mercury_cm_per_h"] / HT["salt_cal_per_h"] - 2.5) < 1e-12 and abs(HT["salt_cal_per_h"] / HT["mercury_cm_per_h"] - 5.6) < 1e-9)
check("100 cal per hour brings 1 g of water from 0 to 100 C once an hour (blog)", HT["water_cal_per_g_100K"] / HT["per_g_Ra_printed"] == 1.0)

# ================= device "magnet" =================
MG = P["magnet"]
pc = lambda T, m: math.sqrt(T * T + 2 * T * m)
rad = lambda T, m, z, B=1.0: pc(T, m) / (z * C["c_m_s"] / 1e8 * B)       # cm
r_a = rad(N["Ra226"]["alpha_line_MeV"], C["malpha_MeV"], 2)
check("alpha 4.784 MeV in 1 T: p = 188.9 MeV/c, r = 188.9 / (2.998 x 2) = 31.5 cm (printed)", round(r_a, 1) == MG["radius_alpha_1T_cm_printed"], f"p {pc(4.78434, C['malpha_MeV']):.2f}, r {r_a:.3f}")
cases = {"Bi214": MG["beta_ends"]["Bi214"], "Pa234m": MG["beta_ends"]["Pa234m"], "beta_1MeV": 1.0, "beta_0_1MeV": 0.1}
for k, T in cases.items():
    rb_ = rad(T, C["me_MeV"], 1)
    check(f"beta {T} MeV in 1 T: r = {rb_:.3f} cm (printed {MG['radius_beta_1T_cm_printed'][k]}); alpha/beta = {r_a / rb_:.1f} (printed {MG['ratio_printed'][k]})",
          round(rb_, 2) == MG["radius_beta_1T_cm_printed"][k] and round(r_a / rb_) == MG["ratio_printed"][k])
rb_nr = math.sqrt(2 * 3.269 * C["me_MeV"]) / (C["c_m_s"] / 1e8)
control("a NON-relativistic beta momentum would NOT give 25 for Bi-214", round(r_a / rb_nr) == MG["ratio_printed"]["Bi214"], f"{r_a / rb_nr:.1f}")
control("an alpha with ONE charge would NOT give 25 for Bi-214", round(2 * r_a / rad(3.269, C["me_MeV"], 1)) == MG["ratio_printed"]["Bi214"], f"{2 * r_a / rad(3.269, C['me_MeV'], 1):.1f}")
check("'about one thirtieth' sits between radium's 25 and uranium's 35", MG["ratio_printed"]["Bi214"] < 30 < MG["ratio_printed"]["Pa234m"])
check("spot value: default 0.2 T, 2.27 MeV: r = 0.911 / 0.2 = 4.56 cm, lands 9.1 cm from the source", abs(rad(2.27, C["me_MeV"], 1, 0.2) - 4.56) < 0.01, f"{rad(2.27, C['me_MeV'], 1, 0.2):.3f}")
check("alpha is slow (v/c 0.051), the hardest beta nearly light-fast (v/c 0.991)", abs(pc(4.78434, C["malpha_MeV"]) / (4.78434 + C["malpha_MeV"]) - 0.0506) < 0.0005 and abs(pc(3.269, C["me_MeV"]) / (3.269 + C["me_MeV"]) - 0.991) < 0.001)

# ================= device "counters" =================
check("radium / natural uranium, same weight: 3.658e10 / 25263 = 1.448e6 (printed)", round(A_ra / A_u, -3) == PT["Ra_over_natU_printed"], f"{A_ra / A_u:.4e}")
per_atom = N["U238"]["T_s"] / N["Ra226"]["T_s"]
check("atom for atom, radium / U-238 = 4.468e9 / 1600 = 2.79e6 (printed)", round(per_atom, -4) == PT["Ra_over_U238_per_atom_printed"], f"{per_atom:.4e}")
per_g = A_ra / spec(N["U238"])
check("gram for gram, radium / U-238 = 2.94e6 (printed)", round(per_g, -4) == PT["Ra_over_U238_per_gram_printed"], f"{per_g:.4e}")
control("the half-life ratio alone (without M_U / M_Ra) would NOT print 2.94e6", round(per_atom, -4) == PT["Ra_over_U238_per_gram_printed"])
lPb, lPo = LN2 / N["Pb210"]["T_s"], LN2 / N["Po210"]["T_s"]
def ra_alphas(ty):
    ts = ty * Y
    po = 1 - (lPo * math.exp(-lPb * ts) - lPb * math.exp(-lPo * ts)) / (lPo - lPb)
    return A_ra * 2 ** (-ts / N["Ra226"]["T_s"]) * (1 + 3 * (1 - 2 ** (-ts / N["Rn222"]["T_s"])) + po)
m60 = ra_alphas(60 * DAY / Y) / A_u
check("radium sealed two months: four alphas, ratio 5.8e6 (printed)", round(m60, -5) == PT["Ra_month_over_natU_printed"], f"{m60:.4e}")
check("Becquerel's 1e6 and Curie's 2e6 are of the order of the fresh-radium 1.45e6", P["counters"]["said"]["Becquerel_x"] < A_ra / A_u < P["counters"]["said"]["Curie_x"])
p10 = ra_alphas(10) / (A_ra * 2 ** (-10 * Y / N["Ra226"]["T_s"])) - 4
check("after 10 years the fifth alpha (Po-210 via Pb-210) adds 0.255 per radium decay: 1 - 1.0174 x 2^(-10/22.2)", abs(p10 - 0.2554) < 0.002, f"{p10:.4f}")
control("without the polonium delay (Po = Pb at once) it would NOT be 0.255", abs((1 - 2 ** (-10 / 22.2)) - 0.2554) < 0.002, f"{1 - 2 ** (-10 / 22.2):.4f}")
po140 = P["counters"]["said"]["Po210_days"]
y1, y3 = 2 ** (-365 / po140), 2 ** (-3 * 365 / po140)
check("polonium at P. Curie's 140 d: after a year 2^(-365/140) = 16 %, after three 0.4 % (printed)", round(100 * y1) == P["counters"]["po_one_year_pct_printed"] and round(100 * y3, 1) == P["counters"]["po_three_years_pct_printed"], f"{100 * y1:.2f} %, {100 * y3:.3f} %")
check("Curie's 140 d vs today's 138.376 d: within 1.2 %", abs(po140 / (N["Po210"]["T_s"] / DAY) - 1) < 0.012, f"{po140 / (N['Po210']['T_s'] / DAY):.4f}")
check("M. Curie 1911 radium 2000 y vs today 1600 y: 25 % high (1903 physics items 2.2)", round(100 * (P["counters"]["said"]["Ra_1911_years"] / (N["Ra226"]["T_s"] / Y) - 1)) == 25)
lost5 = 100 * (1 - 2 ** (-5 / 1600))
check("radium loses 1 - 2^(-5/1600) = 0.2 % in five years (printed)", round(lost5, 1) == P["counters"]["ra_five_years_lost_pct_printed"], f"{lost5:.3f} %")
A_po = spec(N["Po210"])
check("spot value: 1 mg of polonium-210 gives 1.66e11 alphas per second (ln2 / 138.376 d x N_A / 209.98 / 1000)", abs(A_po / 1000 - 1.663e11) / 1.663e11 < 0.002, f"{A_po / 1000:.4e}")
check("alpha energies: radium 4.78, polonium 5.30, U-238 4.20 MeV: within 30 % of each other ('about the same')", max(4.78434, 5.30433, E_a) / min(4.78434, 5.30433, E_a) < 1.3)

print("RESULT", "FAIL" if fails else "ALL PASS", f"({fails} failures)")
out = {"A_Ra_per_g": A_ra, "A_natU_per_g": A_u, "Ra_over_natU": A_ra / A_u, "alpha_range_paper_mg_cm2": ra_paper, "beta_range_g_cm2": rb,
       "quartz_C_per_g": K, "uranium_balance_g_per_s": need, "cal_per_MeV": cal_per_MeV, "heat_sealed_60d": hi, "heat_radium_alone": lo,
       "curie_laborde_per_g_Ra": pg_meas, "r_alpha_1T_cm": r_a, "ratio_Ra_month": m60}
json.dump(out, open(os.path.join(HERE, "derived.json"), "w", encoding="utf-8"), indent=1)
sys.exit(1 if fails else 0)
