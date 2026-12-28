"""Legacy score: everything a player has done in the Super League, as one number that adds up over his career.

Fixed points per achievement, set on principle and the same every season, so seasons stack and any two careers compare.
What he's remembered for comes first: awards and runner-up finishes, where he finished a season at his position and on his own team, and the postseason. Totals still
count for every start, enough to break ties and to carry a great season with no hardware. The yardstick: an MVP award is worth 60 (one player a year), finishing a season No. 1 at his position 20, 1 WAR 9.
Nothing can push a score below zero: every low only takes back part of the good thing it's the opposite of (a cut takes back half a
pickup, a bust most of his draft spot, a dreadful start just that start)."""
import json, math, os, re
from collections import Counter

PARTS = [("hon", "Honors", "#D9A51F"), ("fin", "Season finishes", "#C2185B"), ("post", "Postseason", "#3E9A63"), ("big", "Big games", "#4A7BC8"), ("prod", "Production", "#16305F"),
         ("rec", "Records", "#7D5BB0"), ("lon", "Longevity", "#97A1B4")]
DESC = {"hon": "Awards, and close finishes for them", "fin": "Where he ranked at the end of a season", "post": "What he did in the playoffs", "big": "MVP weeks, huge scores, clutch plays",
        "prod": "Every start, good or bad", "rec": "Records he holds right now", "lon": "How long he has been wanted"}
RAW = ("fin", "post", "dom", "prod", "mom", "win", "dem", "lon")          # what a season saves; the page shows them in the seven parts above
AWARD = {"MVP": 60, "Championship MVP": 40, "All-Super League Teams": 20, "Rookie of the Year": 20, "Most Efficient Player": 15, "Undrafted Player of the Year": 15,
         "Team MVP": 12, "Sixth Man of the Year": 10, "Steal of the Draft": 8, "Benchwarmer of the Year": 3}
RUNNER = {2: .6, 3: .4, 4: .25, 5: .15}          # share of the award for each place behind the winner, MVP voting included; lower than fifth but still getting votes is .05
FINISH = {1: 20, 2: 12, 3: 8, 4: 5, 5: 5}          # a season's rank at his position, by points as a starter; sixth to tenth is 2 at running back and receiver
FPOS = {"K": .5, "DEF": .5}          # kickers and defenses: half for anything measured against their own position (ten start a week, against 25 or more backs and receivers)
PSCALE = .6; PLAYOFF = {1: 1.0, 2: 1.5, 3: 2.0}          # regular production, and how much extra a playoff start counts by round
SKIP = re.compile(r"^(p_bench|p_fa|p_fawar|p[yc]_(ben|benppg|fa|fawar|luck|unluck|ss|sslo))$")          # not his doing: bench and free-agent points, his supporting cast, his manager's calls
BAD = re.compile(r"(lo|_loss|_lstreak|_winless|_noshow)$")
# Records, weighed like Bill James's Black Ink test: the numbers that matter most are worth the most, and leading a small group is worth less than leading a big one.
# Each record counts once, at the biggest level he holds it. Season and career are the same book until there are two seasons.
STATW = {"p_start": 4, "py_pts": 4, "pc_pts": 4, "py_war": 4, "pc_war": 4, "py_ppg": 3, "pc_ppg": 3, "py_gmvp": 3, "pc_gmvp": 3, "py_wpa": 3, "pc_wpa": 3, "py_cpa": 3, "pc_cpa": 3,
         "p_gwpa": 2, "p_gcpa": 2, "p_ppts": 2, "p_wpa": 2, "p_cpa": 2, "py_top": 2, "pc_top": 2, "py_pm": 2, "pc_pm": 2, "py_std": 2, "pc_std": 2, "py_ptd": 2, "pc_ptd": 2,
         "p_startlo": 2, "py_ptslo": 2, "pc_ptslo": 2, "py_warlo": 2, "pc_warlo": 2, "py_ppglo": 2, "pc_ppglo": 2}          # everything else 1
BOOKW = {"ALL": 1.0, "POS": .5, "ROOK": .4, "RPOS": .2}; POBOOK = .5          # league, position, rookie, rookie at a position; a playoff record is half of that
WHAT = [("Honors", "MVP 60. Championship MVP 40. All-Super League and Rookie of the Year 20. Most Efficient and Undrafted Player 15. All-Super League 2nd team and Team MVP 12. Sixth Man 10. Steal of the Draft 8. Benchwarmer 3. Second place gets 60% of the award, third 40%, fourth 25%, fifth 15%."),
        ("Season finishes", "Most points at his position 20, second 12, third 8, fourth or fifth 5, sixth to tenth 2 for backs and receivers. Most points on his fantasy team 10 (quarterbacks 5). Top player at his position on his fantasy team 5 for backs and receivers, 2.5 for the rest."),
        ("Postseason", "Making the playoffs 3, a first-round bye 1, making the final 3. Starting a Wild Card game 1, a semifinal 2, the final 3, and the first two double with a win. Winning the title 10, and 20 more if he started the final. What he scores counts 2x in the Wild Card, 2.5x in the semifinal, 3x in the final."),
        ("Big games", "Weekly MVP 3. Game MVP 1.25. Best starter on his team that week 0.75. No. 1 at his position that week 2, No. 2 or 3 0.75. A 40-point game 3, a 30-point game 1. Every 1% his plays added to his team's title chance 1, every 100% they added to its win chance 3."),
        ("Production", "Each start: 9 per 1.00 WAR, 0.3 per 10 PAA, and about 0.45 for a typical score. A start can't be worth less than 0. Each win 0.75, each loss takes back 0.25. His best season counts in full, the next 95%, then 90%."),
        ("Records", "4 for points and WAR, then 3, 2 or 1 by importance. League records count in full, position records 50%, rookie records 40%, rookie records at a position 20%, and playoff records half of that. Each one counts once, at its biggest level. Bad records take back half."),
        ("Longevity", "Each season 1, each start 0.25, each week on a roster 0.1. Getting drafted 1 to 8, earlier is more. Traded for 2, picked up 0.5, cut -0.5. Bust of the Draft takes back 75% of the draft points."),
        ("Kickers and defenses", "Half credit for anything measured against their own position.")]


def records(RD, seasons, pos, pool, lab=None):
    """{player: record points}, {player: points for bad ones}, {(player, league record?): how many he holds}, {player: [[name, level, points]]}. pos: his position; pool: rookies who have started, by position."""
    L = RD["L"]; pick = lambda k: L.get(k) if L.get(k) not in (None, "=") else None
    hi, lo, n, it = Counter(), Counter(), Counter(), {}; lab = lab or {}
    for A, m_ in ((pick("all") or L[max(k for k in L if k.isdigit())], 1.0), (pick("po") or {}, POBOOK)):
        best = {}          # (player, stat): the biggest level he holds it at
        for k, E in A.items():
            m = re.match(r"(p|py|pc)_(\w+?)_(ALL|ROOK\w*|QB|RB|WR|TE|K|DEF)$", k)
            if not m or not isinstance(E, list) or not E: continue
            fam, st, bk = m.groups(); full = f"{fam}_{st}"
            if SKIP.search(full) or (fam == "py" and seasons < 2): continue
            w = BOOKW["ALL" if bk == "ALL" else "ROOK" if bk == "ROOK" else "RPOS" if bk.startswith("ROOK") else "POS"]
            top = {e[2] for e in E if abs(float(e[8]) - float(E[0][8])) < 1e-9}
            if len(top) > 3: continue          # a crowd sharing a number isn't a record
            for i in top:
                v = m_ * w * STATW.get(full, 1) / len(top) * (FPOS.get(pos(i), 1) if bk != "ALL" else 1)
                if v > best.get((i, full), (0,))[0]: best[(i, full)] = (v, bk == "ALL", "League" if bk == "ALL" else "Rookie" if bk == "ROOK" else f"Rookie {bk[4:]}" if bk.startswith("ROOK") else bk, E[0][0], len(top))
        for (i, full), (v, lg, lv, tx, nt) in best.items():
            bad = bool(BAD.search(full)); fam = "single play" if full in ("p_ppts", "p_wpa", "p_cpa") else {"p": "single game", "py": "season", "pc": "career"}[full.split("_")[0]]
            it.setdefault(i, []).append([lab.get(full, full), f"{lv} {'playoff ' if m_ < 1 else ''}record, {fam}: {tx}" + (", tied" if nt > 1 else ""), -.5 * v if bad else v])
            if bad: lo[i] += v
            else: hi[i] += v; n[(i, lg)] += 1
    return hi, lo, n, it


def season_line(i, y, S, cred, lvw, dpick, fw, med, tb=0, wm=None, fin=(0, 0, 0)):
    """One season's points in every part that adds up year by year (honors and records come from the all-time lists).
    lvw: the weeks he was the league's worst starter; med: a typical start at his position this season; fin: his season's rank at his position, teams he led in points, teams he led at his position."""
    c = dict.fromkeys(RAW, 0.0)
    W0 = [x for x in S["w"] if x[2] and x[3] is not None and x[8] not in (3, 4, 5) and x[13] != 0 and x[9] is not None]
    W = [x for x in W0 if x[0] not in lvw]
    ros = [x for x in S["w"] if x[1] and x[1] != -1]
    if not ros and not S.get("x"): return c, {}, {}
    I = {k: [] for k in ("fin", "post", "big", "prod", "lon")}; P_ = S.get("_p"); ks = FPOS.get(P_, 1)          # every point, one line each: [what, detail, points]
    def add(k, a, b, v):
        if abs(v) > 1e-9: I[k].append([a, b, v])
    x_ = lambda n, v, one="time", many=None: f"{round(n, 2):g} {one if n == 1 else many or one + 's'}, {v:g} each".replace("-", "\u2212")          # 5 times, 1.25 each
    def how(x):          # a start, piece by piece: each number and what it was worth
        a_, b_, c_ = PSCALE * .75 * max(0.0, x[3]) / med, PSCALE * 15 * x[9], PSCALE * .05 * (x[10] or 0); g_ = lambda v: f"{v:+.2f}".replace("-", "\u2212")
        return f"{x[3]:g} points ({g_(a_)}), {g_(x[9])} WAR ({g_(b_)}), {x[10] or 0:+.1f} PAA ({g_(c_)})".replace("-", "\u2212") + (". Below zero counts as 0" if a_ + b_ + c_ < 0 else "")
    WL = [x for x in S["w"] if x[2] and x[3] is not None and x[8] == 1 and x[1] != -1]          # his NFL game is on right now: a start is a start from kickoff (WAR and the win wait for the final)
    rk = lambda x: int(str(x[12][0]).replace("T-", "")) if x[12] else 99
    war = sum(x[9] for x in W0); pts = sum(x[3] for x in W0 + WL); wins = sum(x[6] == 1 for x in W0); losses = sum(x[6] == 0 for x in W0)
    n1 = sum(rk(x) == 1 for x in W); n3 = sum(2 <= rk(x) <= 3 for x in W); m, g = len(S.get("m", [])) if wm is None else wm, len(S.get("g", []))
    val = lambda x: max(0.0, .75 * max(0.0, x[3]) / med + 15 * x[9] + .05 * (x[10] or 0)) * PSCALE
    c["prod"] = sum(val(x) for x in W)
    c["dom"] = 3 * m + 1.25 * g + .75 * tb + (2 * n1 + .75 * n3) * FPOS.get(S.get("_p"), 1) + sum(3 if x[3] >= 40 else 1 if x[3] >= 30 else 0 for x in W)
    c["win"] = .75 * wins - .25 * losses
    n40 = sum(x[3] >= 40 for x in W); n30 = sum(30 <= x[3] < 40 for x in W)
    add("big", "Weekly MVP", x_(m, 3), 3 * m); add("big", "Game MVP", x_(g, 1.25), 1.25 * g); add("big", "Best starter on his team", x_(tb, .75, "week"), .75 * tb)
    add("big", f"No. 1 {P_} of the week", x_(n1, 2 * ks), 2 * n1 * ks); add("big", f"No. 2 or 3 {P_} of the week", x_(n3, .75 * ks), .75 * n3 * ks); add("big", "40-point games", x_(n40, 3), 3 * n40); add("big", "30-point games", x_(n30, 1), n30)
    for x in sorted(W0, key=lambda x: x[0]):          # every start on its own line, the ones worth nothing too, with the numbers that decide it
        lw_ = x[0] in lvw; I["prod"].append([f"Week {x[0]}", f"{x[3]:g} points. The league's worst start that week counts as 0" if lw_ else how(x), 0.0 if lw_ else val(x)])
    add("prod", "Wins", x_(wins, .75, "win as a starter", "wins as a starter"), .75 * wins); add("prod", "Losses", x_(losses, -.25, "loss as a starter", "losses as a starter"), -.25 * losses)
    c["fin"] = FPOS.get(S.get("_p"), 1) * (FINISH.get(fin[0], 2 if 6 <= fin[0] <= 10 and S.get("_p") in ("RB", "WR") else 0)) + (5 if S.get("_p") == "QB" else 10) * fin[1] + (5 if S.get("_p") in ("RB", "WR") else 2.5) * fin[2]
    add("fin", f"Finished as the {P_}{fin[0]}", "By points as a starter", ks * (FINISH.get(fin[0], 2 if 6 <= fin[0] <= 10 and P_ in ("RB", "WR") else 0)))
    add("fin", "Most points on his fantasy team", "At least 7 starts", (5 if P_ == "QB" else 10) * fin[1]); add("fin", f"Top {P_} on his fantasy team", "At least 7 starts", (5 if P_ in ("RB", "WR") else 2.5) * fin[2])
    c["lon"] = 1 + .25 * (len(W) + len(WL)) + .1 * len(ros)
    pk = sum(1 for t in S.get("x", []) if t[2] == "+" and t[3] in ("Waiver", "Free agent")); tr = sum(1 for t in S.get("x", []) if t[2] == "+" and t[3] == "Trade")
    dr = min(sum(1 for t in S.get("x", []) if t[2] == "-" and t[3] in ("Waiver", "Free agent")), pk + tr + (1 if dpick else 0))
    dv = 1 + 7 * (max(0, 131 - dpick) / 130) ** 1.5 if dpick else 0
    c["dem"] = dv + .5 * pk + 2 * tr - .5 * dr          # a pickup and a cut cancel out: bouncing on and off a roster earns nothing, staying does (weeks and starts)
    add("lon", "Played a season", "", 1); add("lon", "Starts", x_(len(W) + len(WL), .25, "start"), .25 * (len(W) + len(WL))); add("lon", "On a roster", x_(len(ros), .1, "week"), .1 * len(ros)); add("lon", "Drafted", f"Pick {dpick}. The first pick is worth 8, the last ones 1", dv)
    add("lon", "Traded for", x_(tr, 2), 2 * tr); add("lon", "Picked up", x_(pk, .5), .5 * pk); add("lon", "Cut", x_(dr, -.5), -.5 * dr)
    po = S.get("po", [])
    k_ = lambda w: min(3, max(1, w - fw + 3))          # 1 Wild Card, 2 semifinal, 3 final: each round is worth more than the last
    bye = any(x[8] == 5 for x in ros if x[0] == fw - 2) and any(g_[0] == fw - 2 for g_ in S.get("pgr", []))
    fa = any(g_[0] == fw for g_ in S.get("pgr", []))
    stw = {x[0] for x in po} | {x[0] for x in S["w"] if x[2]}          # playoff weeks he started, a game still going included: that's not the bench
    c["post"] = (3 if S.get("pgr") else 0) + (1 if bye else 0) + (3 if fa else 0) + .5 * len([g_ for g_ in S.get("pgr", []) if g_[0] not in stw and not (bye and g_[0] == fw - 2)]) \
        + sum(k_(x[0]) + (k_(x[0]) if x[3] and x[0] < fw else 0) + PLAYOFF[k_(x[0])] * next((val(z) + .25 + (.75 if x[3] else 0) for z in W if z[0] == x[0]), 0.0) for x in po)
    RN = {1: "Wild Card", 2: "semifinal", 3: "Championship"}; nb = len([g_ for g_ in S.get("pgr", []) if g_[0] not in stw and not (bye and g_[0] == fw - 2)])
    add("post", "Made the playoffs", "", 3 if S.get("pgr") else 0); add("post", "First-round bye", "", 1 if bye else 0); add("post", "Made the final", "", 3 if fa else 0); add("post", "On the bench for a playoff game", x_(nb, .5, "game"), .5 * nb)
    more_ = lambda x, k: f"{x[3] or 0:g} points. {PLAYOFF[k]:g}x extra for the round: {round(val(x), 2) if x[9] is not None else 0:g} production, 0.25 start" + (", 0.75 win" if x[6] == 1 or any(y[0] == x[0] and y[3] for y in po) else "")
    pw_ = {g_[0] for g_ in S.get("pgr", [])} - {x[0] for x in po}          # playoff starts in a game not decided yet: the start counts from kickoff, the win when it's won
    for x in [x for x in S["w"] if x[2] and x[0] in pw_ and not (bye and x[0] == fw - 2)]:
        k = k_(x[0]); v_ = PLAYOFF[k] * (val(x) + .25) if x[9] is not None else 0.0; c["post"] += k + v_
        add("post", f"Started a {RN[k]} game" if k < 3 else "Started the final", f"{k:g} for the start" + (f", {k:g} more if they win" if k < 3 else ""), k); add("post", f"What he did in it", more_(x, k), v_)
    for x in po:
        k = k_(x[0]); add("post", f"Started a {RN[k]} game" if k < 3 else "Started the final", f"{k:g} for the start" + (f", {k:g} for the win" if x[3] and x[0] < fw else ""), k + (k if x[3] and x[0] < fw else 0))
        z = next((z for z in W if z[0] == x[0]), None)
        if z: add("post", f"What he did in it", more_(z, k), PLAYOFF[k] * (val(z) + .25 + (.75 if x[3] else 0)))
    wpa = sum(v[0] for v in cred.values()); cpa = sum(v[1] for v in cred.values())
    c["mom"] = max(0.0, 100 * cpa) + 3 * max(0.0, wpa)
    add("big", "Raised his team's title chance", f"{100 * cpa:+.2f}% over every play he made, 1 per 1%", max(0.0, 100 * cpa)); add("big", "Raised his team's chance to win", f"{100 * wpa:+.0f}% over every play he made, 3 per 100%", 3 * max(0.0, wpa))
    return c, dict(fin=1 if any(x[0] == fw and x[3] for x in po) else 0, war=war, pts=pts, st=len(W0) + len(WL), w=wins, l=losses, n1=n1, m=m, g=g, tb=tb, wpa=wpa, cpa=cpa, pa=1 if S.get("pgr") else 0, po=len(po) + sum(1 for x in S["w"] if x[2] and x[0] in pw_), pw=sum(1 for x in po if x[3]),
                   ros=len(ros), dv=dv, pk=pk, tr=tr, dr=dr, dn=1 if dpick else 0, f1=1 if fin[0] == 1 else 0, fr=fin[0] if 0 < fin[0] <= 10 else 0, tl=fin[1], tp=fin[2], lv=len([x for x in W0 if x[0] in lvw])), I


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
        out.append([x[1], str(x[0]), 12 * ks] if "2nd team" in x[1] else [f"{ord_(x[2])} place, {nm(x[1])}", f"{x[0]}, {100 * RUNNER.get(x[2], .05):g}% of the {AWARD.get(x[1], 3)} for winning it", AWARD.get(x[1], 3) * RUNNER.get(x[2], .05)])
    return out


def compute(S, PD):
    """[{id, score, rank, pos rank, parts, line}] for everyone who has ever been rostered for a game, best first."""
    s = S.s; yr = str(S.yr); D = os.path.dirname(S.logo_dir); f_ = os.path.join(D, "legacy_hist.json")
    hist = json.load(open(f_)) if os.path.exists(f_) else {}          # finished seasons, saved once each: {year: {player: [parts, line, position, name]}}
    if getattr(S, "_pcred", None) is None: S.play_impacts()
    cred = S._pcred or {}; byp = {}
    for k, v in cred.items(): byp.setdefault(k[2], {})[k] = v
    if getattr(S, "_RD", None) is None: S._RD = S.records_data()
    tbw = Counter(); wmv = Counter(a["mvp"][0] for a in s.awards)          # the best starter on his own team each week, win or lose; Weekly MVPs, playoffs too
    for w in [w for w in list(s.weeks) + [w for w in getattr(s, "pweeks", []) if S.wk_final(w)] if w in s.G and w in s.W]:
        md = s.pos_median(w); pl = {x for p in s.G[w]["pairs"] for x in p}
        for r, d_ in s.W[w].items():
            v = {j: p - md.get(s.pos(j), 0.0) for j, p in d_["S"] if j != "0"}
            if r not in pl or not v: continue
            b = max(v.values()); t_ = [j for j in v if abs(v[j] - b) < 1e-9]
            for j in t_: tbw[j] += 1 / len(t_)
    lvw = {}
    for a in s.awards: lvw.setdefault(a["lvp"][0], set()).add(a["w"])
    wm = [s.pos_median(w) for w in s.weeks]; med = {p: sum(m[p] for m in wm if p in m) / max(1, sum(p in m for m in wm)) for p in ("QB", "RB", "WR", "TE", "K", "DEF")}; mid = sum(med.values()) / 6; now = {}          # points are scaled halfway to his position
    FN = finishes(PD, yr)
    for i, d in PD.items():
        c, ln, it_ = season_line(i, yr, dict((d["sea"] or {}).get(yr) or {"w": []}, _p=d["p"]), byp.get(i, {}), lvw.get(i, set()), s.dpick.get(i), s.L.get("playoff_week_start", 15) + 2, math.sqrt(med.get(d["p"], 10.0) * mid), tbw[i], wmv[i], FN.get(i, (0, 0, 0)))
        if ln: now[i] = [c, ln, d["p"], d["n"], it_]
    yrs = sorted({y for y in hist if y != yr} | {yr}); rk_ = Counter(d["p"] for i, d in PD.items() if "(R)" in d["n"] and i in FN); hi, lo, nr, rit = records(S._RD, len(yrs), s.pos, rk_, {k: x[2] for k, x in S.rec_labels().items()}); out = []
    for i in set(now) | {j for y in yrs if y != yr for j in hist[y]}:
        rows = [(y, (now if y == yr else hist[y]).get(i)) for y in yrs]; rows = [(y, x) for y, x in rows if x]
        c = dict.fromkeys(RAW, 0.0); T = Counter()
        for k in RAW:          # his best season's production counts in full, the next 95%, then 90%: a long career adds up without piling on
            v_ = [x[0].get(k, 0) for _, x in rows]; c[k] = sum(v * max(.5, 1 - .05 * n) for n, v in enumerate(sorted(v_, reverse=True))) if k == "prod" else sum(v_)
        for _, x in rows: T.update(x[1])
        won = [x[1] for x in S._paw.get(i, [])]; ru = S._pru.get(i, [])
        rings = {str(x[0]) for x in S._paw.get(i, []) if x[1] == "Champion"}; c["post"] += 10 * len(rings)
        for y, x in rows:          # started the final and won it, not just on the team
            if y in rings and x[1].get("fin"): c["post"] += 20
        bust = {str(x[0]) for x in getattr(S, "_pdb", {}).get(i, []) if x[1] == "Bust of the Draft"}
        hn = honors(S, i); IT = {k: [] for k, _, _ in PARTS}; IT["hon"] = sorted(hn, key=lambda z: -z[2]); IT["rec"] = sorted(rit.get(i, []), key=lambda z: -z[2]); many = len(rows) > 1
        for y, x in rows:
            for k, L_ in (x[4] if len(x) > 4 else {}).items(): IT[k] += [[a, (f"{y}, {b}" if b else y) if many else b, v_] for a, b, v_ in L_]
        for y in sorted(rings): IT["post"].append(["Won the title", y, 10])
        for y, x in rows:
            if y in rings and x[1].get("fin"): IT["post"].append(["Started the final they won", y, 20])
            if y in bust: IT["lon"].append(["Bust of the Draft", "Takes back 75% of his draft points", -.75 * x[1].get("dv", 0)])
        c = dict(hon=sum(z[2] for z in hn), fin=c["fin"], post=c["post"], big=c["dom"] + c["mom"], prod=c["prod"] + c["win"], rec=max(0.0, hi[i] - .5 * lo[i]),
                 lon=max(0.0, c["lon"] + c["dem"] - sum(.75 * x[1].get("dv", 0) for y, x in rows if y in bust)))
        for k in c:          # the lines always add up to the part: whatever a rule trims or a later season scales is its own line
            gap = c[k] - sum(z[2] for z in IT[k])
            if abs(gap) > .005: IT[k].append(["A category can't go below zero" if gap > 0 else "Later seasons count a little less", "", gap])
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
        json.dump(hist, open(f_, "w"), separators=(",", ":"))
    return out


CSS = """
.lsx{--g:#F2D46B;position:relative;overflow:hidden;margin:18px 0 12px;padding:24px;border-radius:14px;color:#fff;background:radial-gradient(120% 140% at 0 0,#223f7c 0,#0e1d41 46%,#081128 100%);box-shadow:inset 0 0 0 1px rgba(242,212,107,.45),0 14px 34px rgba(8,17,40,.2);display:grid;grid-template-columns:auto minmax(0,1fr);gap:26px 32px;align-items:center}
.lsno{font:900 128px/.82 var(--disp);color:var(--g);font-variant-numeric:tabular-nums;padding-right:6px}
.lsx h2{margin:0;padding:0;border:0;font:900 30px/1.05 var(--disp);color:#fff}.lsrk{display:flex;flex-wrap:wrap;gap:8px 22px;margin:10px 0 14px}.lsrk div{line-height:1.1}.lsrk b{font:900 34px/1 var(--disp);color:var(--g)}.lsrk small{display:block;font-size:12.5px;color:rgba(255,255,255,.75);margin-top:3px}
.lsnx{margin:0;font-size:14px;color:rgba(255,255,255,.8)}.lsnx a{color:var(--g);font-weight:700}
.lspt{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 30px;border-top:1px solid rgba(255,255,255,.14);padding-top:18px}
.lsp{align-content:start;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:baseline}.lsp span{font:700 14px var(--body)}.lsp b{font:800 19px/1 var(--disp)}.lsp i{grid-column:1/-1;height:7px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden}.lsp i u{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#C9A227,#F2D46B)}
.lsp small{grid-column:1/-1;font-size:12px;color:rgba(255,255,255,.62);min-height:15px}.lsp.neg b{color:#FFAE9F}.lsp.neg i u{background:#D8674F}
.lg3{display:grid;grid-template-columns:1fr 1.35fr 1fr;gap:14px;align-items:center;margin:18px 0 0} .lg3>*{container-type:inline-size;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-width:0;height:176px;border-radius:14px;text-align:center;text-decoration:none;color:#fff;background:radial-gradient(130% 120% at 50% 0,#27488c 0,#0e1d41 58%,#081128 100%);box-shadow:inset 0 0 0 1px rgba(242,212,107,.4),0 10px 26px rgba(8,17,40,.18)}
.lg3>.m{height:216px;color:#0B1633;background:linear-gradient(155deg,#FBEBAE 0,#F2D46B 38%,#D9A92E 78%,#C08F1C 100%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.45),0 16px 38px rgba(184,144,28,.34)} .lg3 b{font:900 min(92px,calc(150cqi/var(--n)))/.86 var(--disp);white-space:nowrap} .lg3 .m b{font-size:min(156px,calc(165cqi/var(--n)))} .lg3 small{font:700 14.5px/1.1 var(--body);opacity:.8} .lg3 a:hover{filter:brightness(1.12)}
.lgtop{margin:22px 0 6px;padding:22px 24px 24px!important;border-radius:14px;color:#fff;background:radial-gradient(110% 130% at 50% -10%,#1d3468 0,#0e1d41 52%,#081128 100%)}
.lgw{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start;margin-top:12px} .lgwi{background:#fff;border:1px solid var(--rule);border-radius:10px;overflow:hidden} .lgwi[open],.lgwi.tot{grid-column:1/-1} .lgwi>summary,.lgwi.z,.lgwi.tot{display:grid;grid-template-columns:minmax(0,1fr) auto 16px;gap:9px 12px;align-items:center;padding:14px 16px;list-style:none} .lgwi>summary{cursor:pointer} .lgwi>summary::-webkit-details-marker{display:none} .lgwi>summary::before{content:none!important} .lgwi>summary::after{content:'';grid-column:3;grid-row:1;width:8px;height:8px;border:solid var(--mute);border-width:0 2px 2px 0;transform:rotate(45deg);margin-top:-4px} .lgwi[open]>summary::after{transform:rotate(225deg);margin-top:4px} .lgwi>summary:hover{background:#F6F8FC}
.lgwi .t{font:700 16px var(--body)} .lgwi .t small{display:block;margin:3px 0 0 21px;font:500 13px/1.25 var(--body);color:var(--mute)} .lgwi .t i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:9px;vertical-align:-1px} .lgwi>summary>b,.lgwi.z>b,.lgwi.tot>b{font:900 30px/1 var(--disp)} .lgwi u{grid-column:1/-1;height:7px;border-radius:9px;background:#E9EDF3;overflow:hidden;text-decoration:none} .lgwi u s{display:block;height:100%;border-radius:9px} .lgwi.z{opacity:.55} .lgwi.tot{background:var(--turf);color:#fff;border:0} .lgwi.tot b{color:#F2D46B}
.lgwi table{width:100%;border-collapse:collapse;min-width:0} .lgwi td{padding:9px 16px;border-top:1px solid #EEF1F5;font-size:15px;white-space:normal} .lgwi td small{display:block;color:var(--mute);font-size:12.5px;margin-top:1px} .lgwi td.r{font:800 19px var(--disp);text-align:right;white-space:nowrap;width:1%} .lgwi td.neg{color:var(--loss)} .lgwi tfoot td{border-top:2px solid var(--ink);font-weight:700}
@media(max-width:760px){.lg3{gap:8px} .lg3>*{height:112px;gap:8px;border-radius:12px} .lg3>.m{height:136px} .lg3 small{font-size:12.5px} .lgtop{margin-top:16px;padding:18px 16px 20px!important} .lgw{grid-template-columns:minmax(0,1fr)}}
.lstb{margin:22px 0 0}
.lspod{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:14px;margin:26px 0 22px;align-items:stretch}
.lspc{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:180px;padding:18px;border-radius:14px;text-decoration:none;color:#fff;background:radial-gradient(120% 140% at 0 0,#223f7c 0,#0e1d41 50%,#081128 100%);overflow:hidden}
.lspc .no{position:absolute;right:14px;top:2px;font:900 118px/1 var(--disp);color:rgba(255,255,255,.08)}.lspc strong{font:900 27px/1.05 var(--disp)}.lspc small{color:rgba(255,255,255,.72);font-size:13px;margin-top:4px}.lspc .sc{font:900 54px/1 var(--disp);color:#D7DEEA;margin-bottom:auto}
.lspc.k1{box-shadow:inset 0 0 0 2px #E2AE2A,0 14px 34px rgba(201,162,39,.25)}.lspc.k1 .sc{font-size:92px;color:#F2D46B}.lspc.k1 strong{font-size:38px}.lspc.k3 .sc{color:#E0A878}.lspc:hover{filter:brightness(1.08)}
.lsleg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:12px 0 6px;font-size:12.5px;color:var(--mute)}.lsleg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.lsl{background:#fff;border:1px solid var(--rule);border-radius:12px;overflow:hidden}
.lsr{display:grid;grid-template-columns:34px minmax(0,220px) minmax(0,1fr) 58px;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid #EEF1F5;text-decoration:none;color:var(--ink)}.lsr:hover{background:#F6F8FC}
.lsr .rk.pr,.lshd{display:none}.lsl.bypos .lsr:not([hidden]){grid-template-columns:34px 34px minmax(0,220px) minmax(0,1fr) 58px}.lsl.bypos .rk.pr{display:block}.lsl.bypos .rk.pr+.rk{font-size:14px;opacity:.65}.lsl.bypos .lshd{display:grid;padding:7px 16px;background:#F6F8FC}.lsl.bypos .lshd .rk{font:700 12px var(--body)!important;opacity:1!important}.lsr .rk{font:800 17px var(--disp);color:var(--mute);text-align:center}.lsr .nm b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lsr .nm small{color:var(--mute);font-size:12px}.lsr .sc{font:900 24px/1 var(--disp);text-align:right}
.lsb{display:flex;height:14px;border-radius:4px;overflow:hidden;gap:1px}.lsb i{display:block;height:100%}.lsr[hidden]{display:none}
.lsmore{display:block;width:100%;padding:13px;border:0;background:#fff;font:700 14px var(--body);color:var(--ink);cursor:pointer}
@media(max-width:760px){.lsx{padding:18px 16px;grid-template-columns:1fr;gap:16px;justify-items:center;text-align:center}.lsrk{justify-content:center}.lspt{width:100%;gap:12px 18px;text-align:left}.lsno{font-size:104px;padding:0}
.lspod{grid-template-columns:1fr 1fr}.lspc.k1{grid-column:1/-1}.lspc{min-height:138px;padding:14px}.lspc strong{font-size:21px}.lspc .sc{font-size:42px}
.lsr{grid-template-columns:26px minmax(0,1fr) 52px;gap:4px 10px;padding:10px 12px}.lsr .lsb{grid-column:2/-1;grid-row:2;height:9px}.lsr .sc{font-size:22px}.lsl.bypos .lsr:not([hidden]){grid-template-columns:24px 26px minmax(0,1fr) 52px;gap:4px 8px}.lsl.bypos .lsr .lsb{grid-column:3/-1}.lsl.bypos .lshd{padding:6px 12px}}
"""


def ord_(n): return f"{n}{'th' if 10 < n % 100 < 14 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def page(S, L, pre, E):
    top = max(e["v"] for e in L); own = lambda e: S.s.M.get((S._lgPD.get(e["id"]) or {}).get("o") or 0) or "Free agent"          # who has him now, nobody else
    pod = "".join(f'<a class="lspc k{k}" href="#/player/{e["id"]}/legacy"><span class="no">{k}</span><span class="sc">{e["v"]:.0f}</span><strong>{E(e["n"])}</strong><small>{E(own(e))}</small></a>' for k, e in enumerate(L[:3], 1))
    rows = ""
    for e in L:
        ex = " data-x hidden" if e["k"] > 50 else ""
        bar = "".join(f'<i style="width:{100 * e["c"][k] / top:.2f}%;background:{c}" title="{n} {e["c"][k]:.1f}"></i>' for k, n, c in PARTS if e["c"][k] > 0.05)
        rows += f'<a class="lsr" data-id="{e["id"]}" data-p="{e["p"]}" href="#/player/{e["id"]}/legacy"{ex}><span class="rk pr">{e["pk"]}</span><span class="rk">{e["k"]}</span><span class="nm"><b>{E(e["n"])}</b><small>{E(own(e))}</small></span><span class="lsb">{bar}</span><span class="sc">{e["v"]:.0f}</span></a>'
    hd = '<div class="lsr lshd"><span class="rk pr"></span><span class="rk">All</span></div>'          # a position open: its own rank first, the overall one beside it
    js = ("var b=event.target.closest(`button`);if(!b)return;var m=this.closest(`main`),p=b.dataset.p;[].forEach.call(this.children,function(x){x.setAttribute(`aria-pressed`,x===b)});"
          "m.querySelector(`.lsl`).classList.toggle(`bypos`,p!==`All`);m.querySelector(`.lshd .pr`).textContent=p;"
          "var n=0;[].forEach.call(m.querySelectorAll(`a.lsr`),function(r){var ok=p===`All`||r.dataset.p===p;if(ok)n++;r.hidden=!ok||n>50;r.toggleAttribute(`data-x`,ok&&n>50)});"
          "m.querySelector(`.lsmore`).hidden=n<=50")
    more = "var m=this.closest(`main`),pb=m.querySelector(`.lsf [aria-pressed=true]`),p=pb?pb.dataset.p:`All`;[].forEach.call(m.querySelectorAll(`.lsr[data-x]`),function(x){if(p===`All`||x.dataset.p===p)x.hidden=false});this.hidden=true"
    filt = f'<div class="rtog chips lsf" role="group" aria-label="Position" onclick="{js}">' + "".join(f'<button type="button" data-p="{p}" aria-pressed="{"true" if p == "All" else "false"}">{p}</button>' for p in ("All", "QB", "RB", "WR", "TE", "K", "DEF")) + "</div>"
    leg = '<div class="lsleg">' + "".join(f'<span><i style="background:{c}"></i>{n}</span>' for k, n, c in PARTS) + "</div>"
    how = ('<details class="wdd"><summary>How it adds up</summary><div class="wddb"><p>Every season adds to the last.</p><div class="wtw"><table class="wtab"><thead><tr><th>Part</th><th>What counts</th></tr></thead><tbody>'
           + "".join(f"<tr><td><b>{a}</b></td><td style=\"white-space:normal\">{b}</td></tr>" for a, b in WHAT) + '</tbody></table></div>'
           + "</div></details>")
    return (f'<main class="wrap">{tabs(pre, 0)}<div class="lspod">{pod}</div><section>{filt}{leg}<div class="lsl">{hd}{rows}<button type="button" class="lsmore" onclick="{more}">Show everyone</button></div></section><section class="wsecs">{how}</section></main>')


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
    return dict(n=len(L), nm=[[n, c, DESC[k]] for k, n, c in PARTS], w=list(W), p=out)


JS = r"""<script>window.lgScore=function(id,d,nums){ var G=window.LGS, x=G&&G.p[id]; if(!x) return ['',''];
  var o=function(n){ var a=n%100,b=n%10; return n+(a>10&&a<14?'th':b===1?'st':b===2?'nd':b===3?'rd':'th'); }, e=function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }, f=function(v){ return (v<0?'\u2212':'')+String(+Math.abs(v).toFixed(2)); };
  var bx=function(c,n,l,to){ n=String(n); return (c?'<div class="m">':'<a href="#/legacy/'+to+'/'+id+'">')+'<b style="--n:'+Math.max(3,n.length)+'">'+n+'</b><small>'+l+'</small>'+(c?'</div>':'</a>'); };
  var top='<div class="lg3">'+bx(0,(x[4]?'T-':'')+o(x[1]),'Overall','All')+bx(1,x[0],'Legacy score')+bx(0,(x[5]?'T-':'')+d.p+x[2],'Position',d.p)+'</div><div class="lgtop">'+nums+'</div>';
  var mx=Math.max.apply(null,x[3].map(function(p){ return p[0]; }))||1;
  var how='<section><h2>Legacy score</h2><div class="lgw">'+x[3].map(function(p,k){ var L=p[1], inn='<span class="t"><i style="background:'+G.nm[k][1]+'"></i>'+G.nm[k][0]+'<small>'+G.nm[k][2]+'</small></span><b>'+f(p[0])+'</b><u><s style="width:'+Math.max(0,100*p[0]/mx).toFixed(1)+'%;background:'+G.nm[k][1]+'"></s></u>';
      if(!L.length) return '<div class="lgwi z">'+inn+'</div>';
      return '<details class="lgwi"><summary>'+inn+'</summary><table><tbody>'+L.map(function(q){ return '<tr><td>'+e(G.w[q[0]])+(G.w[q[1]]?'<small>'+e(G.w[q[1]])+'</small>':'')+'</td><td class="r'+(q[2]<0?' neg':'')+'">'+f(q[2])+'</td></tr>'; }).join('')+'</tbody><tfoot><tr><td>'+G.nm[k][0]+'</td><td class="r">'+f(p[0])+'</td></tr></tfoot></table></details>'; }).join('')
    +'<div class="lgwi tot"><span class="t">Legacy score</span><b>'+f(x[6])+'</b></div></div></section>';
  return [top,how]; };</script>"""


# ---------------------------------------------------------------- managers
MPARTS = [("win", "Winning", "#16305F"), ("sco", "Scoring", "#4A7BC8"), ("post", "Postseason", "#3E9A63"), ("hon", "Honors", "#D9A51F"), ("roster", "Roster moves", "#D96B3B"),
          ("line", "Lineups", "#2BA0A0"), ("rec", "Records", "#7D5BB0"), ("ply", "His players", "#C9608F"), ("lon", "Longevity", "#97A1B4"), ("low", "Lows", "#B5483A")]
MAWARD = {"Manager of the Year": 30, "GM of the Year": 30, "Executive of the Year": 15, "Waiver King of the Year": 15, "Best Draft": 15, "Heist of the Year": 10, "Pickup of the Year": 10,
          "Comeback of the Year": 8, "Game of the Year": 5, "Steal of the Draft": 5, "Luckiest Manager": 2, "Unluckiest Manager": 2}
MWHAT = [("Winning", "4 a win in any game, 2 a tie. A loss takes back 1."),
         ("Scoring", "2 for scoring the league average in a week, more for more and less for less. 3 extra for the week's high score. The week's low score earns nothing."),
         ("Postseason", "Championship 75, runner-up 30, 3rd 15, 5th 6. No. 1 seed 15, the other bye 8, playoff appearance 10, playoff win 8."),
         ("Honors", "Manager of the Year and GM of the Year 30. Executive of the Year, Waiver King and Best Draft 15. Heist and Pickup of the Year 10, Comeback 8, Game of the Year and Steal of the Draft 5, Luckiest and Unluckiest 2. Second place earns 60%, third 40%."),
         ("Roster moves", "10 a win added by his draft, 10 a win added by trades, 10 a win added by pickups. A part that lost him wins counts zero."),
         ("Lineups", "0.4 for every point his start/sit calls gained."),
         ("Records", "Every team and manager record he holds now. Each extra one counts a little less."),
         ("His players", "8 when his player wins Most Valuable Player, 3 for any other player award, 2 an All-Super League first team (second team 1), 2 a Weekly MVP."),
         ("Longevity", "5 a season and 0.25 a game."),
         ("Lows", "Worst Drop and Bust of the Draft take back 5 each, bad records a little, and never more than half of what his roster moves and lineups earned.")]
MBAD = re.compile(r"^(Worst|Fewest|Lowest score|Longest losing|Longest winless|Most losses|Most no-show|Most points against|Most points short|Most weekly low|Unluckiest|Biggest lead blown|Highest win chance lost|Earliest elimination|Costliest|Most points to miss|Best record to miss|Highest playoff odds to miss|Highest bye odds to miss|Most bench points)")
MSKIP = re.compile(r"^(c_s_ppg|g_comb|g_comblo|g_close|g_dull|g_excite|g_flips|(c_)?m_(trades|moves|allmv|starters|starterslo)|(c_)?s_(bentot|lucky|unlucky|pa)|f_luck|c_poapp|c_titles)$")          # shared by both sides, plain activity, or already counted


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
    how = ('<details class="wdd"><summary>How it adds up</summary><div class="wddb"><p>Every season adds to the last.</p><div class="wtw"><table class="wtab"><thead><tr><th>Part</th><th>What counts</th></tr></thead><tbody>'
           + "".join(f'<tr><td><b>{a}</b></td><td style="white-space:normal">{b}</td></tr>' for a, b in MWHAT) + '</tbody></table></div></div></details>')
    return f'<main class="wrap">{tabs(pre, 1)}<div class="lspod">{pod}</div><section>{leg}<div class="lsl">{rows}</div></section><section class="wsecs">{how}</section></main>'


def tabs(pre, k):
    return f'<nav class="lstb chips" aria-label="Rankings"><a href="#/legacy"{"" if k else " class=nx aria-current=page"}>Players</a><a href="#/legacy-managers"{" class=nx aria-current=page" if k else ""}>Managers</a></nav>'
