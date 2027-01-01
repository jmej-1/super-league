"""Legacy score: everything a player has done in the Super League, as one number that adds up over his career.

Fixed points per achievement, set on principle and the same every season, so seasons stack and any two careers compare.
What he's remembered for comes first: awards and runner-up finishes, where he finished a season at his position and on his own team, and the postseason. Totals still
count for every start, enough to break ties and to carry a great season with no hardware. The yardstick: an MVP award is worth 60 (one player a year), finishing a season No. 1 at his position 15, a season record 20, 1 WAR 12.
Nothing can push a score below zero: every low only takes back part of the good thing it's the opposite of (a cut takes back half a
pickup, a bust most of his draft spot, a dreadful start just that start)."""
import bisect, json, math, os, re
from collections import Counter

PARTS = [("hon", "Honors", "#D9A51F"), ("fin", "Season finishes", "#C2185B"), ("post", "Postseason", "#3E9A63"), ("big", "Big games", "#4A7BC8"), ("prod", "Production", "#16305F"),
         ("rec", "Records", "#7D5BB0"), ("lon", "Longevity", "#97A1B4")]
RAW = ("fin", "post", "dom", "prod", "mom", "win", "dem", "lon")          # what a season saves; the page shows them in the seven parts above
AWARD = {"MVP": 60, "Championship MVP": 40, "All-Super League Teams": 20, "Rookie of the Year": 20, "Most Efficient Player": 15, "Undrafted Player of the Year": 15,
         "Team MVP": 12, "Sixth Man of the Year": 10, "Steal of the Draft": 8, "Benchwarmer of the Year": 3}
RUNNER = {"MVP": {2: .6, 3: .4, 4: .25, 5: .15}, "Rookie of the Year": {2: .5, 3: .25}, "Most Efficient Player": {2: .3}, "Undrafted Player of the Year": {2: .3}, "Sixth Man of the Year": {2: .3}, "Steal of the Draft": {2: .3}}          # share of the award for each place behind the winner; an award not here pays its winner only
RARE = [(.001, 5, "0.1%"), (.005, 3, "0.5%"), (.01, 2, "1%"), (.05, .75, "5%"), (.1, .25, "10%")]          # how rare a start was among every start ever made at his position: the best tier he reaches, only that one. A tier opens once there are enough starts for one to be that rare
WKR = {"QB": {1: 1, 2: .25, 3: .25}, "RB": {1: 1, 2: .75, 3: .25, 4: .25, 5: .25, 6: .25}}; WKR["WR"] = WKR["RB"]; WH = {"Weekly MVP": 2, "Game MVP": .75, "Team's best starter": .25}; WH2 = .5          # a week's rank at his position among starters; twice as many start at RB and WR
FINISH = {1: 15, 2: 12, 3: 8, 4: 5, 5: 5}          # a season's rank at his position, by points as a starter; sixth to tenth is 2 at running back and receiver
def finv(k, p):          # sixth to twentieth counts at running back and receiver, where more than twice as many start; fourth and fifth is less at quarterback and tight end
    return (3 if 6 <= k <= 10 else 1 if 11 <= k <= 20 else FINISH.get(k, 0)) if p in ("RB", "WR") else 3 if k in (4, 5) and p in ("QB", "TE") else FINISH.get(k, 0)
FPOS = {"K": .5, "DEF": .5}          # kickers and defenses: half for anything measured against their own position (ten start a week, against 25 or more backs and receivers)
PTS = {"QB": .033, "RB": .039, "WR": .038, "TE": .046, "K": .045, "DEF": .043}; WARV = 12          # what a point is worth, by position (points come easier to a quarterback), then 1 WAR. PAA is left out: WAR and points already tell you 96% or more of it
PLAYOFF = {1: 1.5, 2: 2.5, 3: 4.0}          # a playoff start's production by round. Counted here once, never in Production too; and its CPA is left out, since CPA already grows with the stakes
DECAY = [1, .95, .9, .8, .7, .6, .5]          # production by season, best first; .4 from the eighth on
SKIP = re.compile(r"^(p_bench|p_fa|p_fawar|p[yc]_(ben|benppg|fa|fawar|luck|unluck|ss|sslo))$")          # not his doing: bench and free-agent points, his supporting cast, his manager's calls
BAD = re.compile(r"(lo|_loss|_lstreak|_winless|_noshow)$")
# Records, weighed like Bill James's Black Ink test: the numbers that matter most are worth the most, and leading a small group is worth less than leading a big one.
# Each record counts once, at the biggest level he holds it. A career record takes two seasons: until then it's the same numbers as his season record.
STATW = {"p_start": 4, "py_pts": 4, "pc_pts": 4, "py_war": 4, "pc_war": 4, "py_ppg": 3, "pc_ppg": 3, "py_gmvp": 3, "pc_gmvp": 3, "py_wpa": 3, "pc_wpa": 3, "py_cpa": 3, "pc_cpa": 3, "py_abvstreak": 2, "pc_abvstreak": 2,
         "p_gwpa": 2, "p_gcpa": 2, "p_ppts": 2, "p_wpa": 2, "p_cpa": 2, "py_top": 2, "pc_top": 2, "py_pm": 2, "pc_pm": 2, "py_std": 2, "pc_std": 2, "py_ptd": 2, "pc_ptd": 2,
         "p_startlo": 2, "py_ptslo": 2, "pc_ptslo": 2, "py_warlo": 2, "pc_warlo": 2, "py_ppglo": 2, "pc_ppglo": 2}          # everything else 1
BOOKW = {"ALL": 1.0, "POS": .5, "ROOK": .4, "RPOS": .2}; POBOOK = .25; MINP, MINQ = 10, 5; HELD = lambda n: min(.75, .1 * min(n, 5) + .05 * max(0, n - 5))          # and a tenth of it more, for good, for every season he ends holding it
# What makes a record worth points: ten different players have started in its group, a season or career record has five qualifying entries, it isn't also the lowest in the group, and a good one is above zero.
# The record book itself shows every record either way.
RECV = {3: 8, 2: 5, 1: 2}          # what a league record is worth by how much it matters; points and WAR are 15 for a game, 20 for a season, 30 for a career
def rgroup(full):          # records that measure the same thing: his best one counts in full, the others in the group a quarter
    f, st = full.split("_", 1); f = "play" if full in ("p_ppts", "p_wpa", "p_cpa") else f; lo = "lo" if BAD.search(full) else ""
    return (f, "clutch" if st in ("wpa", "cpa", "poa", "gwpa", "gcpa", "gpoa", "clutch") else "scoring" if re.sub("lo$", "", st) in ("start", "pts", "war", "war1", "pm", "ppg", "tmwar", "std", "ptd", "ppts", "top", "gmvp") else st) + (lo,)
def recv(full):
    n = STATW.get(full, 1); return RECV[n] if n < 4 else 15 if full.startswith("p_") else 30 if full.startswith("pc_") else 20
WHAT = [("Honors", "MVP 60, Championship MVP 40, All-Super League 20, Rookie of the Year 20, Most Efficient Player 15, Undrafted Player 15, All-Super League 2nd team 12, Team MVP 12, Sixth Man 10, Steal of the Draft 8, Benchwarmer 3, MVP 2nd to 5th 60% 40% 25% 15%, Rookie of the Year 2nd and 3rd 50% 25%, Efficient Undrafted Sixth Man and Steal 2nd 30%"),
        ("Season finishes", "1st at position 15, 2nd 12, 3rd 8, 4th and 5th 5, QB or TE 4th and 5th 3, RB or WR 6th to 10th 3, RB or WR 11th to 20th 1, Team's top scorer 8, QB as top scorer 5, Team's top RB or WR 5, Team's top QB TE K or DEF 2.5"),
        ("Postseason", "Playoffs 3, bye 3, final 4, title 10, title game starter 5, Wild Card start 1, Wild Card win 1, semifinal start 2, semifinal win 2, final start 2, Wild Card production \u00d7 1.5, semifinal production \u00d7 2.5, final production \u00d7 4"),
        ("Big games", "Weekly MVP 2, Game MVP 0.75, team's best starter 0.25, 2nd and 3rd of those in one game \u00d7 0.5, week's top at position 1, RB or WR 2nd 0.75, RB or WR 3rd to 6th 0.25, others 2nd and 3rd 0.25, 50-point game 1, WPA % \u00d7 1.5, non-playoff CPA \u00d7 0.5"),
        ("Rarest games", "Top 10% start ever at position 0.25, top 5% 0.75, top 1% 2, top 0.5% 3, top 0.1% 5, best tier only"),
        ("Production", "WAR \u00d7 12, " + ", ".join(f"{p} points \u00d7 {v:g}" for p, v in PTS.items()) + ", best season 100%, 2nd 95%, 3rd 90%, 4th 80%, 5th 70%, 6th 60%, 7th 50%, after that 40%"),
        ("Records", "Career points or WAR 30, season points or WAR 20, game points 15, title game points 15, others 2 to 8, league 100%, position 50%, rookie 40%, rookie at a position 20%, biggest level only, 2nd record for the same thing 25%, playoffs \u00d7 0.25, bad records \u221250%, at least 10 starters in the group, at least 5 qualifiers for a season or career, highest that is also lowest 0, highest at or below zero 0"),
        ("Records held", "1 season +10%, 2 +20%, 3 +30%, 4 +40%, 5 +50%, each after that +5%, at most +75%"),
        ("Longevity", "Season 1, start 0.25, week rostered 0.1, draft pick 0.5 to 3, trade 0.5, pickup 0.25, cut \u22120.25, Bust of the Draft \u221275% of draft pick"),
        ("Kickers and defenses", "Position ranks 50%, position records 50%")]


def records(RD, sea, pos, pool, lab=None):
    """{player: record points}, {player: points for bad ones}, {(player, league record?): how many he holds}, {player: [[name, level, points]]}. sea: {player: seasons he has started in}; pos: his position; pool: how many players have ever started in each group, (all games, playoffs)."""
    L = RD["L"]; pick = lambda k: L.get(k) if L.get(k) not in (None, "=") else None
    hi, lo, n, it, kv = Counter(), Counter(), Counter(), {}, {}; lab = lab or {}; main = set()
    for A, m_, FD in ((pick("all") or L[max(k for k in L if k.isdigit())], 1.0, pool[0]), (pick("po") or {}, POBOOK, pool[1])):
        best = {}          # (player, stat): the biggest level he holds it at
        for k, E in A.items():
            m = re.match(r"(p|py|pc)_(\w+?)_(ALL|ROOK\w*|QB|RB|WR|TE|K|DEF)$", k)
            if not m or not isinstance(E, list) or not E: continue
            fam, st, bk = m.groups(); full = f"{fam}_{st}"
            if SKIP.search(full) or FD[bk] < MINP or (fam != "p" and len(E) < MINQ): continue
            w = BOOKW["ALL" if bk == "ALL" else "ROOK" if bk == "ROOK" else "RPOS" if bk.startswith("ROOK") else "POS"]
            top = {e[2] for e in E if abs(float(e[8]) - float(E[0][8])) < 1e-9}
            if not BAD.search(full) and float(E[0][8]) <= 1e-6: continue          # a good record has to be a good number
            O = A.get(f"{fam}_{st[:-2] if st.endswith('lo') else st + 'lo'}_{bk}"); O = O if isinstance(O, list) else []          # the other end of the same list
            if O and abs(float(O[0][8]) + float(E[0][8])) < 1e-5: top -= {e[2] for e in O if abs(float(e[8]) - float(O[0][8])) < 1e-9}          # highest and lowest at once is neither
            if fam == "pc": top = {i for i in top if sea.get(i, 0) > 1}          # one season is a season record, not a career one too
            if not top or len(top) > 3: continue          # a crowd sharing a number isn't a record
            for i in top:
                v = m_ * w * recv(full) / len(top) * (FPOS.get(pos(i), 1) if bk != "ALL" else 1)
                if v > best.get((i, full), (0,))[0]: best[(i, full)] = (v, bk == "ALL", "League" if bk == "ALL" else "Rookie" if bk == "ROOK" else f"Rookie {bk[4:]}" if bk.startswith("ROOK") else bk, E[0][0], len(top))
        seen = Counter()
        for (i, full), (v, lg, lv, tx, nt) in sorted(best.items(), key=lambda z: (-z[1][0], z[0])):
            if m_ < 1 and (i, full) in main: continue          # the same record in the playoffs only: he already has the bigger one
            if m_ == 1: main.add((i, full))
            g_ = (i,) + rgroup(full); q = .25 if seen[g_] else 1; seen[g_] += 1
            bad = bool(BAD.search(full)); fam = "play" if full in ("p_ppts", "p_wpa", "p_cpa") else {"p": "game", "py": "season", "pc": "career"}[full.split("_")[0]]
            nm = f"{lab.get(full, full)}, {fam}"; val = (-.5 if bad else 1) * v * q
            it.setdefault(i, []).append([nm, f"{lv}{' playoffs' if m_ < 1 else ''}, {tx}".replace("-", "\u2212") + (", tied" if nt > 1 else "") + (f", {-.5 * v if bad else v:.4g} \u00d7 0.25".replace("-", "\u2212") if q < 1 else ""), val])
            if bad: lo[i] += v * q
            else: hi[i] += v * q; n[(i, lg)] += 1; kv.setdefault(i, {})[full + ("" if m_ == 1 else "|po")] = [round(val, 4), nm + (", playoffs" if m_ < 1 else "")]
    return hi, lo, n, it, kv


def season_line(i, y, S, cred, dpick, fw, tb=None, wm=(), fin=(0, 0, 0)):
    """One season's points in every part that adds up year by year (honors and records come from the all-time lists).
    fin: his season's rank at his position, teams he led in points, teams he led at his position. Every line is a counting stat times what one is worth."""
    c = dict.fromkeys(RAW, 0.0)
    W0 = [x for x in S["w"] if x[2] and x[3] is not None and x[8] not in (3, 4, 5) and x[13] != 0 and x[9] is not None]
    W = W0
    ros = [x for x in S["w"] if x[1] and x[1] != -1]
    if not ros and not S.get("x"): return c, {}, {}
    I = {k: [] for k in ("fin", "post", "big", "prod", "lon")}; P_ = S.get("_p"); ks = FPOS.get(P_, 1)          # every point, one line each: [what, detail, points]
    def add(k, a, b, v):
        if abs(v) > 1e-9: I[k].append([a, b, v])
    x_ = lambda n, v: f"{round(n, 2):g} \u00d7 {v:g}".replace("-", "\u2212"); PV = PTS.get(P_, .04)
    WL = [x for x in S["w"] if x[2] and x[3] is not None and x[8] == 1 and x[1] != -1]          # his NFL game is on right now: a start is a start from kickoff (WAR and the win wait for the final)
    rk = lambda x: int(str(x[12][0]).replace("T-", "")) if x[12] else 99
    brk = {g_[0] for g_ in S.get("pgr", [])}; REG = [x for x in W0 if x[0] not in brk]          # playoff starts are counted in Postseason, at their round's rate, and nowhere else
    war = sum(x[9] for x in W0); pts = sum(x[3] for x in W0 + WL); wins = sum(x[6] == 1 for x in W0); losses = sum(x[6] == 0 for x in W0)
    n1 = sum(rk(x) == 1 for x in W); gw = [g_[0] if isinstance(g_, (list, tuple)) else g_ for g_ in S.get("g", [])]; m, g = len(wm), len(gw)
    val = lambda x: max(0.0, PV * x[3] + WARV * x[9])          # one start on its own, for a playoff round
    n50 = sum(x[3] >= 50 for x in W); TB = tb or {}; tb = round(sum(TB.values()), 2); pts, war = round(pts, 2), round(war, 2); rp, rw = round(sum(x[3] for x in REG) + sum(x[3] for x in WL if x[0] not in brk), 2), round(sum(x[9] for x in REG), 2)
    def big(a, b, v): add("big", a, b, v); return v
    WR_ = WKR.get(P_, {1: 1, 2: .25, 3: .25})
    one, two = Counter(), Counter()          # one game's honors: the best of the three in full, the others half
    for w_ in set(wm) | set(gw) | set(TB):
        H_ = [(WH[k] * n, k, n) for k, n in (("Weekly MVP", 1 if w_ in wm else 0), ("Game MVP", 1 if w_ in gw else 0), ("Team's best starter", TB.get(w_, 0))) if n]
        for n_, (_, k, n) in enumerate(sorted(H_, reverse=True)): (two if n_ else one)[k] += n
    c["dom"] = big("50-point games", x_(n50, 1), n50)
    for k, u_ in WH.items():
        a_, b_ = round(one[k], 2), round(two[k], 2); c["dom"] += big(k, x_(a_, u_), a_ * u_) + big(f"{k}, same game", x_(b_, u_ * WH2), b_ * u_ * WH2)
    for lab_, ks_ in ((f"Week's {P_}1", (1,)), (f"Week's {P_}2", (2,)), (f"Week's {P_}3 to {P_}6", (3, 4, 5, 6))) if len(WR_) > 3 else ((f"Week's {P_}1", (1,)), (f"Week's {P_}2 or {P_}3", (2, 3))):
        k_n = sum(rk(x) in ks_ for x in W); u_ = WR_[ks_[0]] * ks; c["dom"] += big(lab_, x_(k_n, u_), k_n * u_)
    c["prod"] = PV * rp + WARV * rw
    np_ = ", non-playoff" if any(x[0] in brk for x in W0) else ""
    add("prod", "Points" + np_, x_(rp, PV), PV * rp); add("prod", "WAR" + np_, x_(rw, WARV), WARV * rw)
    c["fin"] = FPOS.get(S.get("_p"), 1) * finv(fin[0], P_) + (5 if S.get("_p") == "QB" else 8) * fin[1] + (5 if S.get("_p") in ("RB", "WR") else 2.5) * fin[2]
    add("fin", f"{P_}{fin[0]}", "", ks * finv(fin[0], P_))
    add("fin", "Team's top scorer", "", (5 if P_ == "QB" else 8) * fin[1]); add("fin", f"Team's top {P_}", "", (5 if P_ in ("RB", "WR") else 2.5) * fin[2])
    c["lon"] = 1 + .25 * (len(W) + len(WL)) + .1 * len(ros)
    pk = sum(1 for t in S.get("x", []) if t[2] == "+" and t[3] in ("Waiver", "Free agent")); tr = sum(1 for t in S.get("x", []) if t[2] == "+" and t[3] == "Trade")
    dr = min(sum(1 for t in S.get("x", []) if t[2] == "-" and t[3] in ("Waiver", "Free agent")), pk + tr + (1 if dpick else 0))
    dv = .5 + 2.5 * (max(0, 131 - dpick) / 130) ** 1.5 if dpick else 0
    c["dem"] = dv + .25 * pk + .5 * tr - .25 * dr          # a pickup and a cut cancel out: bouncing on and off a roster earns nothing, staying does (weeks and starts)
    add("lon", "Seasons", x_(1, 1), 1); add("lon", "Starts", x_(len(W) + len(WL), .25), .25 * (len(W) + len(WL))); add("lon", "Weeks rostered", x_(len(ros), .1), .1 * len(ros)); add("lon", "Draft pick", f"No. {dpick}", dv)
    add("lon", "Trades", x_(tr, .5), .5 * tr); add("lon", "Pickups", x_(pk, .25), .25 * pk); add("lon", "Cuts", x_(dr, -.25), -.25 * dr)
    po = S.get("po", [])
    k_ = lambda w: min(3, max(1, w - fw + 3))          # 1 Wild Card, 2 semifinal, 3 final: each round is worth more than the last
    bye = any(x[8] == 5 for x in ros if x[0] == fw - 2) and any(g_[0] == fw - 2 for g_ in S.get("pgr", []))
    fa = any(g_[0] == fw for g_ in S.get("pgr", []))
    stw = {x[0] for x in po} | {x[0] for x in S["w"] if x[2]}          # playoff weeks he started, a game still going included: that's not the bench
    RN = {1: "Wild Card", 2: "Semifinal", 3: "Final"}; nb = len([g_ for g_ in S.get("pgr", []) if g_[0] not in stw and not (bye and g_[0] == fw - 2)])
    add("post", "Playoffs", "", 3 if S.get("pgr") else 0); add("post", "Bye", "", 3 if bye else 0); add("post", "Final", "", 4 if fa else 0); add("post", "Playoff games on the bench", x_(nb, .5), .5 * nb)
    pw_ = {g_[0] for g_ in S.get("pgr", [])} - {x[0] for x in po}          # playoff starts in a game not decided yet: the start counts from kickoff, the win when it's won
    sv_ = {1: 1, 2: 2, 3: 2}          # a start by round; a win in the first two is worth the same again
    def bonus(k, z):
        b_ = round(val(z), 2); add("post", f"{RN[k]} production", x_(b_, PLAYOFF[k]), PLAYOFF[k] * b_); return PLAYOFF[k] * b_
    c["post"] = sum(v for _, _, v in I["post"])
    for x in [x for x in S["w"] if x[2] and x[0] in pw_ and not (bye and x[0] == fw - 2)]:
        k = k_(x[0]); add("post", f"{RN[k]} start", "", sv_[k]); c["post"] += sv_[k] + (bonus(k, x) if x[9] is not None else 0.0)
    for x in po:
        k = k_(x[0]); add("post", f"{RN[k]} start", "", sv_[k]); c["post"] += sv_[k]
        if x[3] and x[0] < fw: add("post", f"{RN[k]} win", "", k); c["post"] += k
        z = next((z for z in W if z[0] == x[0]), None)
        if z: c["post"] += bonus(k, z)
    wpa = round(sum(v[0] for v in cred.values()), 3); cpa = round(sum(v[1] for v in cred.values()), 4); cpr = round(sum(v[1] for k, v in cred.items() if k[0] not in brk), 4)          # title odds he added before the playoffs: from there the round's rate already says how much it mattered
    c["mom"] = .5 * max(0.0, 100 * cpr) + 1.5 * max(0.0, wpa)
    add("big", "WPA", f"{100 * wpa:.1f}% \u00d7 1.5".replace("-", "\u2212"), 1.5 * max(0.0, wpa)); add("big", "CPA" + np_, f"{100 * cpr:.2f} \u00d7 0.5".replace("-", "\u2212"), .5 * max(0.0, 100 * cpr))
    return c, dict(fin=1 if any(x[0] == fw and x[3] for x in po) else 0, war=war, pts=pts, st=len(W0) + len(WL), w=wins, l=losses, n1=n1, m=m, g=g, tb=tb, wpa=wpa, cpa=cpa, pa=1 if S.get("pgr") else 0, po=len(po) + sum(1 for x in S["w"] if x[2] and x[0] in pw_), pw=sum(1 for x in po if x[3]),
                   tg=next((x[3] for x in W if x[0] == fw and any(y[0] == fw for y in po)), 0), ros=len(ros), dv=dv, pk=pk, tr=tr, dr=dr, dn=1 if dpick else 0, f1=1 if fin[0] == 1 else 0, fr=fin[0] if 0 < fin[0] <= 10 else 0, tl=fin[1], tp=fin[2]), I


def finishes(PD, yr):
    """{player: (season rank at his position, fantasy teams he led in points, teams he led at his position)} by points as a starter in finished games. Leading a team takes 7 starts for it."""
    tot, tm, ns = Counter(), {}, Counter()
    for i, d in PD.items():
        for x in ((d["sea"] or {}).get(yr) or {"w": []})["w"]:
            if x[2] and x[3] is not None and x[8] not in (3, 4, 5) and x[9] is not None: tot[i] += x[3]; ns[(x[1], i)] += 1; tm.setdefault(x[1], Counter())[i] += x[3]
    out = {i: [0, 0, 0] for i in tot}; by = {}
    for i in tot: by.setdefault(PD[i]["p"], []).append(i)
    for L in by.values():
        for i in L: out[i][0] = 1 + sum(tot[j] > tot[i] + 1e-9 for j in L)
    for r, T in tm.items():
        best = lambda I: max(I, key=lambda i: T[i]) if I else None
        b = best(list(T))
        if b and ns[(r, b)] >= 7: out[b][1] += 1
        for p in {PD[i]["p"] for i in T}:
            b = best([i for i in T if PD[i]["p"] == p])
            if b and ns[(r, b)] >= 7: out[b][2] += 1
    return out


def honors(S, i):
    """His awards and top finishes, in points. A runner-up earns a share of the award by place, and MVP voting works the same way."""
    ks = FPOS.get(S.s.pos(i), 1); nm = lambda a: {"MVP": "Most Valuable Player", "All-Super League Teams": "All-Super League 1st team"}.get(a, a)
    out = [[nm(x[1]), str(x[0]), AWARD.get(x[1], 3) * (ks if "All-Super" in x[1] else 1)] for x in S._paw.get(i, []) if x[1] != "Champion"]
    for x in S._pru.get(i, []):
        if x[1] == "Runner-up": continue
        if "2nd team" in x[1]: out.append([x[1], str(x[0]), 12 * ks]); continue
        sh = RUNNER.get(x[1], {}).get(x[2], 0)
        if sh: out.append([f"{nm(x[1])}, {ord_(x[2])}", f"{AWARD.get(x[1], 3)} \u00d7 {100 * sh:g}%", AWARD.get(x[1], 3) * sh])
    return out


def compute(S, PD):
    """[{id, score, rank, pos rank, parts, line}] for everyone who has ever been rostered for a game, best first."""
    s = S.s; yr = str(S.yr); D = os.path.dirname(S.logo_dir); f_ = os.path.join(D, "legacy_hist.json")
    hist = json.load(open(f_)) if os.path.exists(f_) else {}          # finished seasons, saved once each: {year: {player: [parts, line, position, name]}}
    if getattr(S, "_pcred", None) is None: S.play_impacts()
    cred = S._pcred or {}; byp = {}
    for k, v in cred.items(): byp.setdefault(k[2], {})[k] = v
    if getattr(S, "_RD", None) is None: S._RD = S.records_data()
    tbw, wmv = {}, {}; [wmv.setdefault(a["mvp"][0], set()).add(a["w"]) for a in s.awards]          # the best starter on his own team each week, win or lose; Weekly MVPs, playoffs too
    for w in [w for w in list(s.weeks) + [w for w in getattr(s, "pweeks", []) if S.wk_final(w)] if w in s.G and w in s.W]:
        md = s.pos_median(w); pl = {x for p in s.G[w]["pairs"] for x in p}
        for r, d_ in s.W[w].items():
            v = {j: p - md.get(s.pos(j), 0.0) for j, p in d_["S"] if j != "0"}
            if r not in pl or not v: continue
            t_ = S.gmvp_ids(w, r, md)          # one pick everywhere: the Game MVP when they won, the same rule when they lost
            for j in t_: tbw.setdefault(j, {})[w] = 1 / len(t_)
    now = {}
    FN = finishes(PD, yr); bf = os.path.join(D, "legacy_book.json"); BK = json.load(open(bf)) if os.path.exists(bf) else {"starts": {}, "held": {}}          # finished seasons: every start's points, and who held which record at the end
    BK["starts"][yr] = {}          # {position: {player: [[week, points]]}}
    for i, d in PD.items():
        L_ = [[x[0], x[3]] for x in ((d["sea"] or {}).get(yr) or {"w": []})["w"] if x[2] and x[3] is not None and x[8] not in (3, 4, 5) and x[13] != 0 and x[9] is not None]
        if L_: BK["starts"][yr].setdefault(d["p"], {})[i] = L_
    RAR = {}; S._rare = {}          # {player: {tier: how many}}: ranked among every start in league history at his position, worked out fresh each time
    for p in {p for Y in BK["starts"].values() for p in Y}:
        A_ = sorted((v[1], i, y, v[0]) for y, Y in BK["starts"].items() for i, L_ in Y.get(p, {}).items() for v in L_); n_ = len(A_); pv = [a[0] for a in A_]
        for v, i, y, w in A_:
            q = n_ - bisect.bisect_right(pv, v + 1e-9) + 1          # his rank, ties sharing the better one
            z = next((z for z in RARE if q <= z[0] * n_ + 1e-9), None)
            if z: RAR.setdefault(i, Counter())[(z, p)] += 1; S._rare[(i, y, w)] = z
    for i, d in PD.items():
        c, ln, it_ = season_line(i, yr, dict((d["sea"] or {}).get(yr) or {"w": []}, _p=d["p"]), byp.get(i, {}), s.dpick.get(i), s.L.get("playoff_week_start", 15) + 2, tbw.get(i), wmv.get(i, ()), FN.get(i, (0, 0, 0)))
        if ln: now[i] = [c, ln, d["p"], d["n"], it_]
    yrs = sorted({y for y in hist if y != yr} | {yr}); AL = [now if y == yr else hist[y] for y in yrs]; sea = Counter(i for H_ in AL for i, x in H_.items() if x[1].get("st")); fld = []
    for k in ("st", "po"):          # how many different players have ever started in each group, all games then the playoffs
        F_ = {}
        for H_ in AL:
            for i, x in H_.items():
                if x[1].get(k):
                    for g_ in ("ALL", x[2]) + (("ROOK", "ROOK" + x[2]) if "(R)" in x[3] else ()): F_.setdefault(g_, set()).add(i)
        fld.append(Counter({g_: len(v) for g_, v in F_.items()}))
    S._fld = fld; hi, lo, nr, rit, rkv = records(S._RD, sea, s.pos, fld, {k: x[2] for k, x in S.rec_labels().items()}); out = []
    TG = {i: max([x[1].get("tg", 0) for x in [(now if y == yr else hist[y]).get(i) for y in yrs] if x] or [0]) for i in set(now) | {j for y in yrs if y != yr for j in hist[y]}}; tgb = max(TG.values(), default=0) if len(hist) or S.title_game() else 0
    if S.title_game():          # the season is over: everyone holding a record right now has held it for one more season
        if tgb: [rkv.setdefault(i, {}).update({"title": [15, "Most points, title game"]}) for i in TG if TG[i] == tgb]
        BK["held"][yr] = rkv
    HB = {}          # {player: {record: [seasons held, what it was worth, name]}}: his for good, even after someone breaks it
    for y in sorted(BK["held"]):
        for i, K_ in BK["held"][y].items():
            for k, (v, nm_) in K_.items(): z = HB.setdefault(i, {}).setdefault(k, [0, 0, nm_]); z[0] += 1; z[1] = max(z[1], v)
    for i in set(now) | {j for y in yrs if y != yr for j in hist[y]}:
        rows = [(y, (now if y == yr else hist[y]).get(i)) for y in yrs]; rows = [(y, x) for y, x in rows if x]
        c = dict.fromkeys(RAW, 0.0); T = Counter()
        for k in RAW:          # his best season's production counts in full, each one after it a little less (DECAY)
            v_ = [x[0].get(k, 0) for _, x in rows]; c[k] = sum(v * (DECAY[n] if n < len(DECAY) else .4) for n, v in enumerate(sorted(v_, reverse=True))) if k == "prod" else sum(v_)
        for _, x in rows: T.update(x[1])
        won = [x[1] for x in S._paw.get(i, [])]; ru = S._pru.get(i, [])
        rings = {str(x[0]) for x in S._paw.get(i, []) if x[1] == "Champion"}; c["post"] += 10 * len(rings)
        for y, x in rows:          # started the final and won it, not just on the team
            if y in rings and x[1].get("fin"): c["post"] += 5
        bust = {str(x[0]) for x in getattr(S, "_pdb", {}).get(i, []) if x[1] == "Bust of the Draft"}
        hn = honors(S, i); IT = {k: [] for k, _, _ in PARTS}; IT["hon"] = sorted(hn, key=lambda z: -z[2]); IT["rec"] = sorted(rit.get(i, []), key=lambda z: -z[2]); many = len(rows) > 1
        for y, x in rows:
            for k, L_ in (x[4] if len(x) > 4 else {}).items(): IT[k] += [[a, (f"{y}, {b}" if b else y) if many else b, v_] for a, b, v_ in L_]
        for y in sorted(rings): IT["post"].append(["Title", y, 10])
        for y, x in rows:
            if y in rings and x[1].get("fin"): IT["post"].append(["Title game starter", y, 5])
            if y in bust: IT["lon"].append(["Bust of the Draft", "\u221275% of his draft points", -.75 * x[1].get("dv", 0)])
        rx = 15 if tgb and TG.get(i) == tgb else 0; rh = sum(v * HELD(n) for n, v, _ in HB.get(i, {}).values())
        if rx: IT["rec"].insert(0, ["Most points, title game", f"League, {tgb:g}", rx])
        for n, v, nm_ in sorted(HB.get(i, {}).values(), key=lambda z: -z[1] * HELD(z[0])): IT["rec"].append([f"{nm_}, held {n} season{'' if n == 1 else 's'}", f"{v:g} \u00d7 {100 * HELD(n):g}%", v * HELD(n)])
        rar = 0.0
        for (z, p), n in sorted(RAR.get(i, {}).items()): v = z[1] * FPOS.get(p, 1); rar += n * v; IT["big"].append([f"Top {z[2]} {p} games", f"{n} \u00d7 {v:g}", n * v])
        c = dict(hon=sum(z[2] for z in hn), fin=c["fin"], post=c["post"], big=c["dom"] + c["mom"] + rar, prod=max(0.0, c["prod"]), rec=max(0.0, hi[i] - .5 * lo[i] + rx) + rh,
                 lon=max(0.0, c["lon"] + c["dem"] - sum(.75 * x[1].get("dv", 0) for y, x in rows if y in bust)))
        for k in c:          # the lines always add up to the part: whatever a rule trims or a later season scales is its own line
            gap = c[k] - sum(z[2] for z in IT[k])
            if abs(gap) > .005: IT[k].append(["Minimum 0" if gap > 0 else "Later seasons, 95% to 40%", "", gap])
        T["nl"], T["np"] = nr[(i, True)], nr[(i, False)]
        v = max(0.0, sum(c.values())); x = rows[-1][1]
        out.append(dict(id=i, v=v, c=c, it=IT, T=dict(T), p=x[2], n=re.sub(r"\s*\(R\)$", "", x[3]), won=won, ru=len([x for x in ru if x[1] != "MVP"]), mv=[x for x in ru if x[1] == "MVP"], y=[a for a, _ in rows]))
    out.sort(key=lambda e: (-e["v"], e["n"])); pr = Counter()
    for k, e in enumerate(out, 1): pr[e["p"]] += 1; e["k"], e["pk"] = k, pr[e["p"]]
    for key, grp in (("k", lambda e: 0), ("pk", lambda e: e["p"])):          # ranked on the full score, not the rounded one; a true tie shares the rank
        last = {}
        for e in out:
            q = last.get(grp(e))
            if q and abs(q["v"] - e["v"]) < 1e-6: e[key] = q[key]; e["t" + key] = q["t" + key] = 1
            last[grp(e)] = e
    for k, _, _ in PARTS:
        for n, e in enumerate(sorted(out, key=lambda e: -e["c"][k]), 1): e.setdefault("r", {})[k] = n
    if S.title_game():          # the season is over: save its line, so later seasons add to it
        hist[yr] = {i: [{k: round(float(a), 3) for k, a in x[0].items() if a}, {k: round(float(a), 4) for k, a in x[1].items()}, x[2], x[3], {k: [[a, b, round(float(v), 3)] for a, b, v in L_] for k, L_ in x[4].items() if L_}] for i, x in now.items()}
        json.dump(hist, open(f_, "w"), separators=(",", ":")); json.dump(BK, open(bf, "w"), separators=(",", ":"))
    return out


CSS = """
.lsx{--g:#F2D46B;position:relative;overflow:hidden;margin:18px 0 12px;padding:24px;border-radius:14px;color:#fff;background:radial-gradient(120% 140% at 0 0,#223f7c 0,#0e1d41 46%,#081128 100%);box-shadow:inset 0 0 0 1px rgba(242,212,107,.45),0 14px 34px rgba(8,17,40,.2);display:grid;grid-template-columns:auto minmax(0,1fr);gap:26px 32px;align-items:center}
.lsno{font:900 128px/.82 var(--disp);color:var(--g);font-variant-numeric:tabular-nums;padding-right:6px}
.lsx h2{margin:0;padding:0;border:0;font:900 30px/1.05 var(--disp);color:#fff}.lsrk{display:flex;flex-wrap:wrap;gap:8px 22px;margin:10px 0 14px}.lsrk div{line-height:1.1}.lsrk b{font:900 34px/1 var(--disp);color:var(--g)}.lsrk small{display:block;font-size:12.5px;color:rgba(255,255,255,.75);margin-top:3px}
.lsnx{margin:0;font-size:14px;color:rgba(255,255,255,.8)}.lsnx a{color:var(--g);font-weight:700}
.lspt{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 30px;border-top:1px solid rgba(255,255,255,.14);padding-top:18px}
.lsp{align-content:start;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:baseline}.lsp span{font:700 14px var(--body)}.lsp b{font:800 19px/1 var(--disp)}.lsp i{grid-column:1/-1;height:7px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden}.lsp i u{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#C9A227,#F2D46B)}
.lsp small{grid-column:1/-1;font-size:12px;color:rgba(255,255,255,.62);min-height:15px}.lsp.neg b{color:#FFAE9F}.lsp.neg i u{background:#D8674F}
.lg3{display:grid;grid-template-columns:1fr 1.35fr 1fr;gap:20px;align-items:center;margin:26px 2px 0} .lg3>*{container-type:inline-size;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-width:0;height:176px;border-radius:14px;text-align:center;text-decoration:none;color:#fff;background:radial-gradient(130% 120% at 50% 0,#27488c 0,#0e1d41 58%,#081128 100%);position:relative;box-shadow:0 0 0 2px #D9A92E,0 8px 20px rgba(8,17,40,.16)}
.lg3>*::after{content:'';position:absolute;inset:7px;border:1px solid rgba(242,212,107,.42);border-radius:8px;pointer-events:none}
.lg3>.m{height:216px;color:#0B1633;background:linear-gradient(155deg,#FBEBAE 0,#F2D46B 38%,#D9A92E 78%,#C08F1C 100%);box-shadow:0 0 0 4px #0B1633,0 0 0 6px #D9A92E,0 12px 26px rgba(8,17,40,.2)} .lg3>.m::after{inset:9px;border:2px solid #0B1633} .lg3 b{font:900 min(92px,calc(140cqi/var(--n)))/.86 var(--disp);white-space:nowrap} .lg3 .m b{font-size:min(156px,calc(138cqi/var(--n)))} .lg3 small{font:700 14.5px/1.1 var(--body);opacity:.8} .lg3 a:hover{filter:brightness(1.12)}
.lgtop{position:relative;box-shadow:0 0 0 2px #D9A92E;margin:28px 2px 8px;padding:22px 24px 24px!important;border-radius:14px;color:#fff;background:radial-gradient(110% 130% at 50% -10%,#1d3468 0,#0e1d41 52%,#081128 100%)}
.lgw{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start;margin-top:12px} .lgwi{background:#fff;border:1.5px solid #0E1D41;border-radius:10px;overflow:hidden} .lgwi[open],.lgwi.tot{grid-column:1/-1} .lgwi>summary,.lgwi.z,.lgwi.tot{display:grid;grid-template-columns:minmax(0,1fr) auto 16px;gap:9px 12px;align-items:center;padding:14px 16px;list-style:none} .lgwi>summary{cursor:pointer} .lgwi>summary::-webkit-details-marker{display:none} .lgwi>summary::before{content:none!important} .lgwi>summary::after{content:'';grid-column:3;grid-row:1;width:8px;height:8px;border:solid var(--mute);border-width:0 2px 2px 0;transform:rotate(45deg);margin-top:-4px} .lgwi[open]>summary::after{transform:rotate(225deg);margin-top:4px} .lgwi>summary:hover{background:#F6F8FC}
.lgwi .t{font:700 16px var(--body)} .lgwi .t i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:9px;vertical-align:-1px} .lgwi>summary>b,.lgwi.z>b,.lgwi.tot>b{font:900 30px/1 var(--disp)} .lgwi u{grid-column:1/-1;height:7px;border-radius:9px;background:#E9EDF3;overflow:hidden;text-decoration:none} .lgwi u s{display:block;height:100%;border-radius:9px} .lgwi.z{border-color:var(--rule)}.lgwi.z>*{opacity:.5} .lgwi.tot{background:var(--turf);color:#fff;border:0;margin:6px 2px 2px;box-shadow:0 0 0 2px #D9A92E} .lgwi.tot b{color:#F2D46B}
.lgwi table{width:100%;border-collapse:collapse;min-width:0} .lgwi td{padding:9px 16px;border-top:1px solid #EEF1F5;font-size:15px;white-space:normal} .lgwi td.d{color:var(--mute);font-size:14px;text-align:right;padding-left:0;white-space:nowrap} .lgwi td.r{font:800 19px var(--disp);text-align:right;white-space:nowrap;width:1%} .lgwi td.neg{color:var(--loss)} .lgwi tfoot td{border-top:2px solid var(--ink);font-weight:700}
.lgtop::after{content:'';position:absolute;inset:7px;border:1px solid rgba(242,212,107,.42);border-radius:8px;pointer-events:none} .lgtop .lgnum{gap:20px 12px} .lgtop .lgnum>*{border-top:0;padding:0 0 0 12px;border-left:2px solid rgba(242,212,107,.55)} .lgw>:nth-last-child(2):nth-child(odd){grid-column:1/-1}
@media(max-width:760px){.lgwi td.d{white-space:normal} .lg3{gap:13px;margin-top:22px} .lg3>*::after{inset:5px} .lg3>.m::after{inset:6px;border-width:1.5px} .lg3>.m{box-shadow:0 0 0 3px #0B1633,0 0 0 5px #D9A92E,0 8px 18px rgba(8,17,40,.18)} .lg3>*{height:112px;gap:8px;border-radius:12px} .lg3>.m{height:136px} .lg3 small{font-size:12.5px} .lgtop{margin-top:20px;padding:22px 20px!important} .lgtop::after{inset:5px} .lgtop .lgnum{grid-template-columns:1fr 1fr;gap:16px 12px} .lgw{grid-template-columns:minmax(0,1fr)}}
.lstb{margin:22px 0 0}
.lspod{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:14px;margin:26px 0 22px;align-items:stretch}
.lspc{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:180px;padding:18px;border-radius:14px;text-decoration:none;color:#fff;background:radial-gradient(120% 140% at 0 0,#223f7c 0,#0e1d41 50%,#081128 100%);overflow:hidden}
.lspc .no{position:absolute;right:14px;top:2px;font:900 118px/1 var(--disp);color:rgba(255,255,255,.08)}.lspc strong{font:900 27px/1.05 var(--disp)}.lspc small{color:rgba(255,255,255,.72);font-size:13px;margin-top:4px}.lspc .sc{font:900 54px/1 var(--disp);color:#D7DEEA;margin-bottom:auto}
.lspc.k1{box-shadow:inset 0 0 0 3px #D9A92E,inset 0 0 0 6px #0B1633,inset 0 0 0 7px rgba(242,212,107,.6)}.lspc.k1 .sc{font-size:92px;color:#F2D46B}.lspc.k1 strong{font-size:38px}.lspc.k3 .sc{color:#E0A878}.lspc.k2,.lspc.k3{box-shadow:inset 0 0 0 2px #D9A92E}.lspc:hover{filter:brightness(1.08)}
.lsleg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:12px 0 6px;font-size:12.5px;color:var(--mute)}.lsleg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.lsl{background:#fff;border:1px solid var(--rule);border-radius:12px;overflow:hidden}
.lsr{display:grid;grid-template-columns:34px minmax(0,220px) minmax(0,1fr) 58px;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid #EEF1F5;text-decoration:none;color:var(--ink)}.lsr:hover{background:#F6F8FC}
.two{min-height:100vh}.two .lsr:not([hidden]){grid-template-columns:34px 46px minmax(0,220px) minmax(0,1fr) 58px}.two .lsr>*{order:3}.two .ov{order:1}.two .pr{order:2}.two.bypos .pr{order:1}.two.bypos .ov{order:2}.two.bypos .pr i{display:none}.two .lshd{padding:7px 16px;background:#F6F8FC}.lsr .rk{font:800 17px var(--disp);color:var(--mute);text-align:center}.lsr .nm b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lsr .nm small{color:var(--mute);font-size:12px}.two .pr i{font-style:normal}.two:not(.bypos) .pr,.two.bypos .ov{font-size:14px;font-weight:700;opacity:.75}.two .lshd .rk{font:700 12px var(--body);opacity:1}.lsr .sc{font:900 24px/1 var(--disp);text-align:right}
.lsb{display:flex;height:14px;border-radius:4px;overflow:hidden;gap:1px}.lsb i{display:block;height:100%}.lsr[hidden]{display:none}
.lsmore{display:block;width:100%;padding:13px;border:0;background:#fff;font:700 14px var(--body);color:var(--ink);cursor:pointer}
@media(max-width:760px){.lsx{padding:18px 16px;grid-template-columns:1fr;gap:16px;justify-items:center;text-align:center}.lsrk{justify-content:center}.lspt{width:100%;gap:12px 18px;text-align:left}.lsno{font-size:104px;padding:0}
.lspod{grid-template-columns:1fr 1fr}.lspc.k1{grid-column:1/-1}.lspc{min-height:138px;padding:14px}.lspc strong{font-size:21px}.lspc .sc{font-size:42px}
.lsr{grid-template-columns:26px minmax(0,1fr) 52px;gap:4px 10px;padding:10px 12px}.lsr .lsb{grid-column:2/-1;grid-row:2;height:9px}.lsr .sc{font-size:22px}.two .lsr:not([hidden]){grid-template-columns:24px 40px minmax(0,1fr) 52px;gap:4px 8px}.two .lsr .lsb{grid-column:3/-1}.two .lshd{padding:6px 12px}}
"""


def ord_(n): return f"{n}{'th' if 10 < n % 100 < 14 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def page(S, L, pre, E):
    top = max(e["v"] for e in L); own = lambda e: S.s.M.get((S._lgPD.get(e["id"]) or {}).get("o") or 0) or "Free agent"          # who has him now, nobody else
    pod = "".join(f'<a class="lspc k{k}" href="#/player/{e["id"]}/legacy"><span class="no">{k}</span><span class="sc">{e["v"]:.0f}</span><strong>{E(e["n"])}</strong><small>{E(e["p"])}, {E(own(e))}</small></a>' for k, e in enumerate(L[:3], 1))
    rows = ""
    for e in L:
        ex = " data-x hidden" if e["k"] > 50 else ""
        bar = "".join(f'<i style="width:{100 * e["c"][k] / top:.2f}%;background:{c}" title="{n} {e["c"][k]:.1f}"></i>' for k, n, c in PARTS if e["c"][k] > 0.05)
        rows += f'<a class="lsr" data-id="{e["id"]}" data-p="{e["p"]}" href="#/player/{e["id"]}/legacy"{ex}><span class="rk ov">{e["k"]}</span><span class="rk pr"><i>{E(e["p"])}</i>{e["pk"]}</span><span class="nm"><b>{E(e["n"])}</b><small>{E(own(e))}</small></span><span class="lsb">{bar}</span><span class="sc">{e["v"]:.0f}</span></a>'
    hd = '<div class="lsr lshd"><span class="rk ov">All</span><span class="rk pr">Pos</span></div>'          # always there, always two ranks: overall then position, or with a position open its own rank first. Nothing moves when the filter changes
    js = ("var b=event.target.closest(`button`);if(!b)return;var m=this.closest(`main`),p=b.dataset.p;[].forEach.call(this.children,function(x){x.setAttribute(`aria-pressed`,x===b)});"
          "m.querySelector(`.lsl`).classList.toggle(`bypos`,p!==`All`);m.querySelector(`.lshd .pr`).textContent=p===`All`?`Pos`:p;"
          "var n=0;[].forEach.call(m.querySelectorAll(`a.lsr`),function(r){var ok=p===`All`||r.dataset.p===p;if(ok)n++;r.hidden=!ok||n>50;r.toggleAttribute(`data-x`,ok&&n>50)});"
          "m.querySelector(`.lsmore`).hidden=n<=50")
    more = "var m=this.closest(`main`),pb=m.querySelector(`.lsf [aria-pressed=true]`),p=pb?pb.dataset.p:`All`;[].forEach.call(m.querySelectorAll(`.lsr[data-x]`),function(x){if(p===`All`||x.dataset.p===p)x.hidden=false});this.hidden=true"
    filt = f'<div class="rtog chips lsf" role="group" aria-label="Position" onclick="{js}">' + "".join(f'<button type="button" data-p="{p}" aria-pressed="{"true" if p == "All" else "false"}">{p}</button>' for p in ("All", "QB", "RB", "WR", "TE", "K", "DEF")) + "</div>"
    leg = '<div class="lsleg">' + "".join(f'<span><i style="background:{c}"></i>{n}</span>' for k, n, c in PARTS) + "</div>"
    how = ('<details class="wdd"><summary>How it adds up</summary><div class="wddb"><div class="wtw"><table class="wtab"><thead><tr><th>Part</th><th>What counts</th></tr></thead><tbody>'
           + "".join(f"<tr><td><b>{a}</b></td><td style=\"white-space:normal\">{items(b)}</td></tr>" for a, b in WHAT) + '</tbody></table></div>'
           + "</div></details>")
    return (f'<main class="wrap">{tabs(pre, 0)}<div class="lspod">{pod}</div><section>{filt}{leg}<div class="lsl two">{hd}{rows}<button type="button" class="lsmore" onclick="{more}">Show everyone</button></div></section><section class="wsecs">{how}</section></main>')


def split(vals, total):
    """Hundredths that add up to the hundredth: every number shown is within a hundredth of the real one and the column sums to its total."""
    f = [v * 100 for v in vals]; b = [math.floor(x + 1e-6) for x in f]; left = round(total * 100) - sum(b); live = [k for k in range(len(f)) if abs(f[k]) > 1e-6]
    while left > 0 and live:
        for k in sorted(live, key=lambda k: -(f[k] - b[k]))[:left]: b[k] += 1; left -= 1
    while left < 0 and any(b[k] > 0 for k in live):
        for k in sorted([k for k in live if b[k] > 0], key=lambda k: f[k] - b[k])[:-left]: b[k] -= 1; left += 1
    return [x / 100 for x in b]


def client(L):
    """The compact version each player's Legacy tab draws from: score, ranks, and every line behind it. Shared text is stored once."""
    out = {}; W = {}; w = lambda s: W.setdefault(s, len(W))
    for e in L:
        ks = [k for k, _, _ in PARTS]; pv = split([e["c"][k] for k in ks], round(e["v"], 2)); P = []
        for k, v in zip(ks, pv):
            L_ = e["it"][k]; P.append([v, [[w(a), w(b), x] for (a, b, _), x in zip(L_, split([z[2] for z in L_], v))]])
        out[e["id"]] = [round(e["v"]), e["k"], e["pk"], P, e.get("tk", 0), e.get("tpk", 0), round(e["v"], 2)]
    return dict(n=len(L), nm=[[n, c] for _, n, c in PARTS], w=list(W), p=out)


JS = r"""<script>window.lgScore=function(id,d,nums){ var G=window.LGS, x=G&&G.p[id]; if(!x) return ['',''];
  var o=function(n){ var a=n%100,b=n%10; return n+(a>10&&a<14?'th':b===1?'st':b===2?'nd':b===3?'rd':'th'); }, e=function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }, f=function(v){ return (v<0?'\u2212':'')+String(+Math.abs(v).toFixed(2)); };
  var bx=function(c,n,l,to){ n=String(n); return (c?'<div class="m">':'<a href="#/legacy/'+to+'/'+id+'">')+'<b style="--n:'+Math.max(3,n.length)+'">'+n+'</b><small>'+l+'</small>'+(c?'</div>':'</a>'); };
  var top='<div class="lg3">'+bx(0,(x[4]?'T-':'')+o(x[1]),'Overall','All')+bx(1,x[0],'Legacy score')+bx(0,(x[5]?'T-':'')+d.p+x[2],'Position',d.p)+'</div><div class="lgtop">'+nums+'</div>';
  var mx=Math.max.apply(null,x[3].map(function(p){ return p[0]; }))||1;
  var how='<section><h2>Legacy score</h2><div class="lgw">'+x[3].map(function(p,k){ var L=p[1], inn='<span class="t"><i style="background:'+G.nm[k][1]+'"></i>'+G.nm[k][0]+'</span><b>'+f(p[0])+'</b><u><s style="width:'+Math.max(0,100*p[0]/mx).toFixed(1)+'%;background:'+G.nm[k][1]+'"></s></u>';
      if(!L.length) return '<div class="lgwi z">'+inn+'</div>';
      return '<details class="lgwi"><summary>'+inn+'</summary><table><tbody>'+L.map(function(q){ return '<tr><td>'+e(G.w[q[0]])+'</td><td class="d">'+e(G.w[q[1]])+'</td><td class="r'+(q[2]<0?' neg':'')+'">'+f(q[2])+'</td></tr>'; }).join('')+'</tbody><tfoot><tr><td colspan="2">'+G.nm[k][0]+'</td><td class="r">'+f(p[0])+'</td></tr></tfoot></table></details>'; }).join('')
    +'<div class="lgwi tot"><span class="t">Legacy score</span><b>'+f(x[6])+'</b></div></div></section>';
  return [top,how]; };</script>"""


# ---------------------------------------------------------------- managers
MPARTS = [("win", "Winning", "#16305F"), ("sco", "Scoring", "#4A7BC8"), ("post", "Postseason", "#3E9A63"), ("hon", "Honors", "#D9A51F"), ("roster", "Roster moves", "#D96B3B"),
          ("line", "Lineups", "#2BA0A0"), ("rec", "Records", "#7D5BB0"), ("ply", "His players", "#C9608F"), ("lon", "Longevity", "#97A1B4"), ("low", "Lows", "#B5483A")]
MAWARD = {"Manager of the Year": 30, "GM of the Year": 30, "Executive of the Year": 15, "Waiver King of the Year": 15, "Best Draft": 15, "Heist of the Year": 10, "Pickup of the Year": 10,
          "Comeback of the Year": 8, "Game of the Year": 5, "Steal of the Draft": 5, "Luckiest Manager": 2, "Unluckiest Manager": 2}
MWHAT = [("Winning", "Win 4, tie 2, loss \u22121"),
         ("Scoring", "Average score 2, weekly high 3, weekly low 0"),
         ("Postseason", "Title 75, runner-up 30, 3rd 15, 5th 6, top seed 15, bye 8, playoffs 10, playoff win 8"),
         ("Honors", "Manager of the Year 30, GM of the Year 30, Executive of the Year 15, Waiver King 15, Best Draft 15, Heist of the Year 10, Pickup of the Year 10, Comeback 8, Game of the Year 5, Steal of the Draft 5, Luckiest 2, Unluckiest 2. 2nd place 60%, 3rd 40%"),
         ("Roster moves", "Draft wins \u00d7 10, trade wins \u00d7 10, pickup wins \u00d7 10"),
         ("Lineups", "Start/sit points \u00d7 0.4"),
         ("Records", "1 record 4.7, 5 records 13.4, 10 records 21"),
         ("His players", "MVP 8, other player award 3, All-Super League 2, 2nd team 1, Weekly MVP 2"),
         ("Longevity", "Season 5, game 0.25"),
         ("Lows", "Worst Drop \u22125, Bust of the Draft \u22125, bad record \u22120.5")]
MBAD = re.compile(r"^(Worst|Fewest(?! points against)|Largest missed|Lowest score|Longest losing|Longest winless|Most losses|Most no-show|Most points against|Most points short|Most weekly low|Unluckiest|Biggest lead blown|Highest win chance lost|Earliest elimination|Costliest|Most points to miss|Best record to miss|Highest playoff odds to miss|Highest bye odds to miss|Most bench points)")
MSKIP = re.compile(r"^(g_comb|g_comblo|g_close|g_dull|g_excite|g_flips|(c_)?m_(trades|moves|allmv|starters|starterslo)|(c_)?s_(bentot|lucky|unlucky|pa)|f_luck|c_poapp|c_titles)$")          # shared by both sides, plain activity, or already counted


def managers(S):
    s = S.s; yr = str(S.yr); f_ = os.path.join(os.path.dirname(S.logo_dir), "legacy_mgr.json"); hist = json.load(open(f_)) if os.path.exists(f_) else {}
    A = S._RD["L"]; A = A["all"] if A["all"] != "=" else A[max(k for k in A if k.isdigit())]; val = lambda k, r: next((float(e[8]) for e in A.get(k, []) if e[1] == r), 0.0)
    if any(y != yr for y in hist): A = A if S._RD["L"].get(yr, "=") == "=" else S._RD["L"][yr]          # this season's own numbers; earlier seasons come from the file
    pick = lambda k, r: next((float(e[8]) for e in A.get(k, []) if e[1] == r), 0.0)
    LB = S.rec_labels(); ALL = S._RD["L"]; ALL = ALL["all"] if ALL["all"] != "=" else ALL[max(k for k in ALL if k.isdigit())]
    hi, lo = Counter(), Counter()
    for k, E in ALL.items():
        if k not in LB or LB[k][0] == "player" or not isinstance(E, list) or not E or MSKIP.search(k) or re.match(r"(s_|m_|l_|w_)", k) and "c_" + k in ALL: continue
        top = {e[1] for e in E if abs(float(e[8]) - float(E[0][8])) < 1e-9}
        if len(top) > 3: continue
        for r in top: (lo if MBAD.search(LB[k][2]) else hi)[r] += 1 / len(top)
    weeks = [w for w in list(s.weeks) + [w for w in getattr(s, "pweeks", []) if S.wk_final(w)] if w in s.G]
    now, out = {}, []
    dp = {str(d["pick"]): d["r"] for d in s.draft}; dpi = {d["id"]: d["r"] for d in s.draft}
    for r in s.R:
        c = dict.fromkeys([k for k, _, _ in MPARTS], 0.0); rec = S.rec_all(r)[0]; w, l, t = ([int(x) for x in rec.split("-")] + [0])[:3]
        c["win"] = max(0, 4 * w + 2 * t - l); hs = 0
        for wk in weeks:
            sc = {a: v for a, v in s.G[wk]["scores"].items() if any(a in p for p in s.G[wk]["pairs"])}
            if r not in sc: continue
            if len(sc) > 2 and sc[r] == min(sc.values()): continue
            c["sco"] += 2 * sc[r] / (sum(sc.values()) / len(sc))
            if len(sc) > 2 and sc[r] == max(sc.values()): c["sco"] += 3; hs += 1
        pp = S.post_path(r) or {}; fin = pp.get("finish")
        if pp:
            c["post"] = {1: 75, 2: 30, 3: 15, 5: 6}.get(fin, 0) + (15 if pp["seed"] == 1 else 8 if pp["seed"] <= s.L.get("playoff_byes", 2) else 0) + (10 if pp["playoffs"] else 0) + 8 * (pp.get("pw") or 0)
        dr, tr, wv, ss = (pick(k, r) for k in ("c_m_draft", "c_m_trader", "c_m_waiver", "c_m_ss"))
        c["roster"] = 10 * (max(0, dr) + max(0, tr) + max(0, wv)); c["line"] = .4 * max(0, ss); c["lon"] = 5 + .25 * (w + l + t)
        now[s.M[r]] = [c, dict(w=w, l=l, t=t, hs=hs, dr=dr, tr=tr, wv=wv, ss=ss, pa=1 if pp.get("playoffs") else 0, ti=1 if fin == 1 else 0, pw=pp.get("pw") or 0, pl=pp.get("pl") or 0)]
    if S.title_game(): json.dump({**hist, yr: {m: [{k: round(float(a), 3) for k, a in x[0].items()}, {k: round(float(a), 4) for k, a in x[1].items()}] for m, x in now.items()}}, open(f_, "w"), separators=(",", ":"))
    yrs = sorted({y for y in hist if y != yr} | {yr})
    for r in s.R:
        m = s.M[r]; rows = [(now if y == yr else hist[y]).get(m) for y in yrs]; rows = [x for x in rows if x]; c = dict.fromkeys([k for k, _, _ in MPARTS], 0.0); T = Counter()
        for x in rows:
            for k in c: c[k] += x[0].get(k, 0)
            T.update(x[1])
        aw = ru = pa = bad = 0
        for a, ys in S.aw_hist().items():
            for y, L in ys.items():
                for x in L:
                    mg = S.aw_mgrs(a, x); pl = x["place"]
                    if a in MAWARD:
                        if a in ("Game of the Year", "Comeback of the Year", "Heist of the Year"): mg = mg[:1]          # the winner's
                        if a == "Steal of the Draft" and pl != 1: continue
                        if m in mg and pl <= 3: c["hon"] += MAWARD[a] * {1: 1, 2: .6, 3: .4}[pl]; aw += pl == 1; ru += pl > 1
                    elif a in ("Worst Drop of the Year", "Bust of the Draft"):
                        if pl == 1 and m in mg: bad += 1
                    elif a == "All-Super League Teams":
                        if m in mg: c["ply"] += 2 if pl <= len(L) // 2 else 1; pa += 1
                    elif a == "Team MVP" or a == "Benchwarmer of the Year": continue
                    elif pl == 1 and m in mg and x.get("link", "").startswith("player/"): c["ply"] += 8 if a == "MVP" else 3; pa += 1
        wm = sum(1 for a in s.awards if a["mvp"][1] == r); c["ply"] += 2 * wm
        c["rec"] = 3 * (2 * hi[r]) ** .65 if hi[r] else 0.0
        c["low"] = -min(5 * bad + .5 * lo[r], .5 * (c["roster"] + c["line"]))
        out.append(dict(id=r, v=max(0.0, sum(c.values())), c=c, T=dict(T), aw=aw, ru=ru, pa=pa, wm=wm, bad=bad, lo=lo[r], hi=hi[r], n=m))
    out.sort(key=lambda e: (-e["v"], e["n"]))
    for k, e in enumerate(out, 1): e["k"] = k
    for k, _, _ in MPARTS:
        for e in out: e.setdefault("r", {})[k] = 1 + sum(x["c"][k] > e["c"][k] + 1e-9 for x in out)
    return out


def mnotes(e):
    T = e["T"]; pl = lambda n, a: f"{n:g} {a}" + ("" if n == 1 else "s"); j = lambda *x: ", ".join(y for y in x if y)
    return dict(win=f"{T['w']:g}-{T['l']:g}" + (f"-{T['t']:g}" if T.get("t") else ""), sco=pl(T["hs"], "weekly high") if T.get("hs") else "", hon=j(pl(e["aw"], "award") if e["aw"] else "", f"{e['ru']} top-3 finish" + ("" if e["ru"] == 1 else "es") if e["ru"] else ""),
                post=j(pl(T["ti"], "title") if T.get("ti") else "", pl(T["pa"], "appearance") if T.get("pa") else "", f"{T['pw']:g}-{T['pl']:g}" if T.get("pw") or T.get("pl") else ""),
                roster=f"Draft {T['dr']:+.1f} wins, trades {T['tr']:+.1f}, pickups {T['wv']:+.1f}", line=f"{T['ss']:+.1f} points from start/sit", rec="", ply=j(pl(e["pa"], "honor") if e["pa"] else "", f"{e['wm']}x Weekly MVP" if e["wm"] else ""),
                lon=pl(T["w"] + T["l"] + T.get("t", 0), "game"), low=j("Worst Drop or Bust of the Draft" if e["bad"] else "", "bad records" if e["lo"] else ""))


def mpanel(e, L, pre):
    """The score card on a manager's page: the same look as a player's."""
    o = lambda n: f"{n}{'th' if 10 < n % 100 < 14 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"
    nt = mnotes(e); h = ""
    for k, n, _ in MPARTS:
        v = e["c"][k]
        if k == "low" and v > -.05: continue
        mx = max(abs(x["c"][k]) for x in L) or 1
        h += f'<div class="lsp{" neg" if v < 0 else ""}"><span>{n}</span><b>{"−" if v < 0 else ""}{abs(v):.1f}</b><i><u style="width:{100 * abs(v) / mx:.1f}%"></u></i><small>' + nt[k] + "</small></div>"
    return (f'<section class="lsx"><div class="lsno">{e["v"]:.0f}</div>'
            f'<div><h2>Legacy score</h2><div class="lsrk"><div><b>{o(e["k"])}</b><small>overall</small></div></div><p class="lsnx">' + f'<a href="#/legacy-managers">Rankings</a></p></div><div class="lspt">{h}</div></section>')


def mpage(S, L, pre, E):
    top = max(e["v"] for e in L); M = {e["id"]: S.TN(e["id"]) for e in L}; u = lambda e: S.turl(e["id"], pre)
    rk = lambda e: f"{e['T']['w']:g}-{e['T']['l']:g}"
    pod = "".join(f'<a class="lspc k{k}" href="{u(e)}"><span class="no">{k}</span><span class="sc">{e["v"]:.0f}</span><strong>{E(e["n"])}</strong><small>{E(M[e["id"]])}, {rk(e)}</small></a>' for k, e in enumerate(L[:3], 1))
    rows = "".join(f'<a class="lsr" href="{u(e)}"><span class="rk">{e["k"]}</span><span class="nm"><b>{E(e["n"])}</b><small>{E(M[e["id"]])}, {rk(e)}</small></span><span class="lsb">'
                   + "".join(f'<i style="width:{100 * e["c"][k] / top:.2f}%;background:{c}" title="{n} {e["c"][k]:.1f}"></i>' for k, n, c in MPARTS if e["c"][k] > .05) + f'</span><span class="sc">{e["v"]:.0f}</span></a>' for e in L)
    leg = '<div class="lsleg">' + "".join(f'<span><i style="background:{c}"></i>{n}</span>' for k, n, c in MPARTS if k != "low") + "</div>"
    how = ('<details class="wdd"><summary>How it adds up</summary><div class="wddb"><div class="wtw"><table class="wtab"><thead><tr><th>Part</th><th>What counts</th></tr></thead><tbody>'
           + "".join(f'<tr><td><b>{a}</b></td><td style="white-space:normal">{items(b)}</td></tr>' for a, b in MWHAT) + '</tbody></table></div></div></details>')
    return f'<main class="wrap">{tabs(pre, 1)}<div class="lspod">{pod}</div><section>{leg}<div class="lsl">{rows}</div></section><section class="wsecs">{how}</section></main>'


def items(b):
    """'MVP 60, Sixth Man 10. 2nd place 60%' as separate little items, never a run-on line."""
    return "".join(f'<span style="display:inline-block;margin:2px 18px 2px 0">{x[:1].upper() + x[1:]}</span>' for x in re.split(r"[,.] (?![^(]*\))", b))


def tabs(pre, k):
    return f'<nav class="lstb chips" aria-label="Rankings"><a href="#/legacy"{"" if k else " class=nx aria-current=page"}>Players</a><a href="#/legacy-managers"{" class=nx aria-current=page" if k else ""}>Managers</a></nav>'
