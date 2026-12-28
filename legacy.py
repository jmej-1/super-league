"""Legacy score: everything a player has done in the Super League, as one number that adds up over his career.

Fixed points per achievement, set on principle and the same every season, so seasons stack and any two careers compare.
What he's remembered for comes first: awards and runner-up finishes, where he finished a season at his position and on his own team, and the postseason. Totals still
count for every start, enough to break ties and to carry a great season with no hardware. The yardstick: an MVP award is worth 60 (one player a year), finishing a season No. 1 at his position 20, 1 WAR 9.
Nothing can push a score below zero: every low only takes back part of the good thing it's the opposite of (a cut takes back half a
pickup, a bust most of his draft spot, a dreadful start just that start)."""
import json, math, os, re
from collections import Counter

PARTS = [("hon", "Honors", "#D9A51F"), ("fin", "Season finishes", "#C2185B"), ("post", "Postseason", "#3E9A63"), ("dom", "Dominance", "#4A7BC8"), ("prod", "Production", "#16305F"),
         ("mom", "Big moments", "#D96B3B"), ("rec", "Records", "#7D5BB0"), ("win", "Winning", "#2BA0A0"), ("dem", "Demand", "#C9608F"), ("lon", "Longevity", "#97A1B4"), ("low", "Lows", "#B5483A")]
AWARD = {"MVP": 60, "Championship MVP": 40, "All-Super League Teams": 20, "Rookie of the Year": 20, "Most Efficient Player": 15, "Undrafted Player of the Year": 15,
         "Team MVP": 12, "Sixth Man of the Year": 10, "Steal of the Draft": 8, "Benchwarmer of the Year": 3}
RUNNER = {2: .6, 3: .4, 4: .25, 5: .15}          # share of the award for each place behind the winner, MVP voting included; lower than fifth but still getting votes is .05
FINISH = {1: 20, 2: 12, 3: 8, 4: 5, 5: 5}          # a season's rank at his position, by points as a starter; sixth to tenth is 2 at running back and receiver
FPOS = {"K": .5, "DEF": .5}          # kickers and defenses: half
PSCALE = .6; PLAYOFF = {1: 1.0, 2: 1.5, 3: 2.0}          # regular production, and how much extra a playoff start counts by round
SKIP = re.compile(r"^(p_bench|p[yc]_(ben|benppg|fa|fawar|luck|unluck|ss|sslo))$")          # not his doing: bench and free-agent points, his supporting cast, his manager's calls
BAD = re.compile(r"(lo|_loss|_lstreak|_winless|_noshow)$")
WHAT = [("Honors", "Most Valuable Player 60, Championship MVP 40, All-Super League and Rookie of the Year 20, Most Efficient and Undrafted Player 15, All-Super League second team and Team MVP 12, Sixth Man 10, Steal of the Draft 8, Benchwarmer 3. Runners-up count too: second place earns 60% of the award, third 40%, fourth 25%, fifth 15%. MVP voting works the same way. Kickers and defenses get half for All-Super League."),
        ("Season finishes", "Finishing a season as the top scorer at his position is 20, second 12, third 8, fourth or fifth 5. Sixth to tenth is 2 for running backs and receivers. Leading his fantasy team in points is 10 (5 for a quarterback). Being its top running back or receiver is 5, any other position 2.5. Leading a team takes 7 starts for it. Kickers and defenses get half for where they finish at their position."),
        ("Postseason", "What he does in a playoff start counts double in the Wild Card, two and a half times in the semifinal and triple in the final. On top of that: making the playoffs 3, a finals appearance 3, a start 1 in the Wild Card, 2 in the semifinal and 3 in the final, doubled with a win in the first two. A ring is 10 for everyone on the roster and 25 more for starting the final."),
        ("Dominance", "These stack: 0.75 for being the best starter on his team that week, 1.25 more for Game MVP, 3 more for Weekly MVP. Also 2 a week as the top starter at his position, 0.75 a week in the top three. 1 for a 30-point start, 3 for a 40."),
        ("Production", "Every start adds up its points, WAR and PAA. An average start is worth about half a point, a WAR 9. A bad start is worth nothing, and it never costs him another one."),
        ("Big moments", "1 for every 1% of championship probability his plays added, and 3 for every full win of win probability."),
        ("Records", "Every record he holds now: league records count most, then his position, then rookie books. Each extra one counts a little less."),
        ("Winning", "0.75 a win as a starter. A loss takes back 0.25."),
        ("Demand", "Being drafted is worth 1 to 8, more the earlier he goes. A trade for him 2, a pickup 1. Getting cut takes back 0.5."),
        ("Longevity", "1 a season, 0.25 a start, 0.1 a week on a roster."),
        ("Lows", "Bust of the Draft takes back three quarters of his draft spot. Bad records take back up to a quarter of his production. The league's worst starter in a week gets nothing for that start. No score goes below zero.")]


def records(RD, seasons):
    """{player: weight of the records he holds}, highs and lows."""
    L = RD["L"]; A = L["all"] if L["all"] != "=" else L[max(k for k in L if k.isdigit())]
    hi, lo = Counter(), Counter()
    for k, E in A.items():
        m = re.match(r"(p|py|pc)_(\w+?)_(ALL|ROOK\w*|QB|RB|WR|TE|K|DEF)$", k)
        if not m or not isinstance(E, list) or not E: continue
        fam, st, bk = m.groups(); full = f"{fam}_{st}"
        if SKIP.search(full) or (fam == "py" and seasons < 2): continue          # one season in, the season and career books are the same book
        w = 3.0 if bk == "ALL" else 0.75 if bk == "ROOK" else 0.35 if bk.startswith("ROOK") else 1.5
        top = [e for e in E if abs(float(e[8]) - float(E[0][8])) < 1e-9]
        if len(top) > 3: continue          # a crowd sharing a number isn't a record
        for i in {e[2] for e in top}: (lo if BAD.search(full) else hi)[i] += w / len(top)
    return hi, lo


def season_line(i, y, S, cred, lvw, dpick, fw, med, tb=0, wm=None, fin=(0, 0, 0)):
    """One season's points in every part that adds up year by year (honors and records come from the all-time lists).
    lvw: the weeks he was the league's worst starter; med: a typical start at his position this season; fin: his season's rank at his position, teams he led in points, teams he led at his position."""
    c = dict.fromkeys([k for k, _, _ in PARTS], 0.0)
    W0 = [x for x in S["w"] if x[2] and x[3] is not None and x[8] not in (3, 4, 5) and x[13] != 0 and x[9] is not None]
    W = [x for x in W0 if x[0] not in lvw]
    ros = [x for x in S["w"] if x[1] and x[1] != -1]
    if not ros and not S.get("x"): return c, {}
    rk = lambda x: int(str(x[12][0]).replace("T-", "")) if x[12] else 99
    war = sum(x[9] for x in W0); pts = sum(x[3] for x in W0); wins = sum(x[6] == 1 for x in W0); losses = sum(x[6] == 0 for x in W0)
    n1 = sum(rk(x) == 1 for x in W); n3 = sum(2 <= rk(x) <= 3 for x in W); m, g = len(S.get("m", [])) if wm is None else wm, len(S.get("g", []))
    val = lambda x: max(0.0, .75 * max(0.0, x[3]) / med + 15 * x[9] + .05 * (x[10] or 0)) * PSCALE
    c["prod"] = sum(val(x) for x in W)
    c["dom"] = 3 * m + 1.25 * g + .75 * tb + 2 * n1 + .75 * n3 + sum(3 if x[3] >= 40 else 1 if x[3] >= 30 else 0 for x in W)
    c["win"] = max(0.0, .75 * wins - .25 * losses)
    c["fin"] = FPOS.get(S.get("_p"), 1) * (FINISH.get(fin[0], 2 if 6 <= fin[0] <= 10 and S.get("_p") in ("RB", "WR") else 0)) + (5 if S.get("_p") == "QB" else 10) * fin[1] + (5 if S.get("_p") in ("RB", "WR") else 2.5) * fin[2]
    c["lon"] = 1 + .25 * len(W) + .1 * len(ros)
    un = sum(1 for t in S.get("x", []) if t[2] == "+" and t[3] == "Veto undone")
    pk = sum(1 for t in S.get("x", []) if t[2] == "+" and t[3] in ("Waiver", "Free agent")); tr = max(0, sum(1 for t in S.get("x", []) if t[2] == "+" and t[3] == "Trade") - un)
    dr = min(sum(1 for t in S.get("x", []) if t[2] == "-" and t[3] in ("Waiver", "Free agent")), pk + tr + (1 if dpick else 0))
    dv = 1 + 7 * (max(0, 131 - dpick) / 130) ** 1.5 if dpick else 0
    c["dem"] = dv + pk + 2 * tr - .5 * dr
    po = S.get("po", [])
    k_ = lambda w: min(3, max(1, w - fw + 3))          # 1 Wild Card, 2 semifinal, 3 final: each round is worth more than the last
    bye = any(x[8] == 5 for x in ros if x[0] == fw - 2) and any(g_[0] == fw - 2 for g_ in S.get("pgr", []))
    fa = any(g_[0] == fw for g_ in S.get("pgr", []))
    c["post"] = (3 if S.get("pgr") else 0) + (1 if bye else 0) + (3 if fa else 0) + .5 * len([g_ for g_ in S.get("pgr", []) if not any(x[0] == g_[0] for x in po) and not (bye and g_[0] == fw - 2)]) \
        + sum(k_(x[0]) + (k_(x[0]) if x[3] and x[0] < fw else 0) + PLAYOFF[k_(x[0])] * next((val(z) + .25 + (.75 if x[3] else 0) for z in W if z[0] == x[0]), 0.0) for x in po)
    wpa = sum(v[0] for v in cred.values()); cpa = sum(v[1] for v in cred.values())
    c["mom"] = max(0.0, 100 * cpa) + 3 * max(0.0, wpa)
    return c, dict(fin=1 if any(x[0] == fw and x[3] for x in po) else 0, war=war, pts=pts, st=len(W0), w=wins, l=losses, n1=n1, m=m, g=g, tb=tb, wpa=wpa, cpa=cpa, pa=1 if S.get("pgr") else 0, po=len(po), pw=sum(1 for x in po if x[3]),
                   ros=len(ros), dv=dv, pk=pk, tr=tr, dr=dr, dn=1 if dpick else 0, f1=1 if fin[0] == 1 else 0, fr=fin[0] if 0 < fin[0] <= 10 else 0, tl=fin[1], tp=fin[2], lv=len([x for x in W0 if x[0] in lvw]))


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
    ks = FPOS.get(S.s.pos(i), 1); v = sum(AWARD.get(x[1], 3) * (ks if "All-Super" in x[1] else 1) for x in S._paw.get(i, []) if x[1] != "Champion")
    for x in S._pru.get(i, []):
        if x[1] == "Runner-up": continue
        v += 12 * ks if "2nd team" in x[1] else AWARD.get(x[1], 3) * RUNNER.get(x[2], .05)
    return v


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
        c, ln = season_line(i, yr, dict((d["sea"] or {}).get(yr) or {"w": []}, _p=d["p"]), byp.get(i, {}), lvw.get(i, set()), s.dpick.get(i), s.L.get("playoff_week_start", 15) + 2, math.sqrt(med.get(d["p"], 10.0) * mid), tbw[i], wmv[i], FN.get(i, (0, 0, 0)))
        if ln: now[i] = [c, ln, d["p"], d["n"]]
    yrs = sorted({y for y in hist if y != yr} | {yr}); hi, lo = records(S._RD, len(yrs)); out = []
    for i in set(now) | {j for y in yrs if y != yr for j in hist[y]}:
        rows = [(y, (now if y == yr else hist[y]).get(i)) for y in yrs]; rows = [(y, x) for y, x in rows if x]
        c = dict.fromkeys([k for k, _, _ in PARTS], 0.0); T = Counter()
        for _, x in rows:
            for k in c: c[k] += x[0].get(k, 0)
            T.update(x[1])
        won = [x[1] for x in S._paw.get(i, [])]; ru = S._pru.get(i, [])
        rings = {str(x[0]) for x in S._paw.get(i, []) if x[1] == "Champion"}; c["post"] += 10 * len(rings)
        c["hon"] = honors(S, i)
        for y, x in rows:          # started the final and won it, not just on the team
            if y in rings and x[1].get("fin"): c["post"] += 25
        c["rec"] = 3 * hi[i] ** .65 if hi[i] else 0.0
        bust = {str(x[0]) for x in getattr(S, "_pdb", {}).get(i, []) if x[1] == "Bust of the Draft"}
        c["low"] = -min(.5 * lo[i], .25 * c["prod"]) - sum(.75 * x[1].get("dv", 0) for y, x in rows if y in bust)
        v = max(0.0, sum(c.values())); x = rows[-1][1]
        out.append(dict(id=i, v=v, c=c, T=dict(T), p=x[2], n=re.sub(r"\s*\(R\)$", "", x[3]), won=won, ru=len([x for x in ru if x[1] != "MVP"]), mv=[x for x in ru if x[1] == "MVP"], bust=len(bust), lo=lo[i], y=[a for a, _ in rows]))
    out.sort(key=lambda e: (-e["v"], e["n"])); pr = Counter()
    for k, e in enumerate(out, 1): pr[e["p"]] += 1; e["k"], e["pk"] = k, pr[e["p"]]
    for k, _, _ in PARTS:
        for n, e in enumerate(sorted(out, key=lambda e: -e["c"][k]), 1): e.setdefault("r", {})[k] = n
    if S.title_game():          # the season is over: save its line, so later seasons add to it
        hist[yr] = {i: [{k: round(float(a), 3) for k, a in x[0].items() if a}, {k: round(float(a), 4) for k, a in x[1].items()}, x[2], x[3]] for i, x in now.items()}
        json.dump(hist, open(f_, "w"), separators=(",", ":"))
    return out


def notes(e):
    """What's behind each part, in a few words."""
    T = e["T"]; pl = lambda n, a, b=None: f"{n:g} {a if n == 1 else (b or a + 's')}"
    aw = Counter("Most Valuable Player" if a == "MVP" else a for a in e["won"] if a != "Champion")
    return dict(prod=f"{T.get('pts', 0):,.1f} points, {T.get('war', 0):+.2f} WAR", dom=", ".join(x for x in (f"{T['m']}x Weekly MVP" if T.get("m") else "", f"{T['g']}x Game MVP" if T.get("g") else "", pl(T["n1"], f"week as {e['p']}1", f"weeks as {e['p']}1") if T.get("n1") else "") if x),
                fin=", ".join(x for x in ((f"{e['p']}{T['fr']:g} on the season" if len(e["y"]) == 1 else f"{T['f1']:g}x season {e['p']}1" if T.get("f1") else "") if T.get("fr") else "", ("led his team in points" if T["tl"] == 1 else f"led his team in points {T['tl']:g} times") if T.get("tl") else "", f"team's top {e['p']}" if T.get("tp") and not T.get("tl") and e["p"] in ("RB", "WR") else "") if x),
                hon=", ".join(x for x in (pl(sum(aw.values()), "award") if aw else "", (f"{len(e['mv'])}x MVP votes" if len(e["mv"]) > 1 else "MVP votes") if e["mv"] else "", pl(e["ru"], "runner-up", "runners-up") if e["ru"] else "") if x),
                post=", ".join(x for x in ("Champion" if "Champion" in e["won"] else "", pl(T["pa"], "appearance") if T.get("pa") else "", f"{T['pw']}-{T['po'] - T['pw']} as a starter" if T.get("po") else "") if x),
                mom=f"{100 * T.get('cpa', 0):+.1f}% title odds, {T.get('wpa', 0):+.2f} wins of WPA", rec="", win=f"{T.get('w', 0):g}-{T.get('l', 0):g} as a starter", lon=f"{pl(T.get('st', 0), 'start')}, {pl(T.get('ros', 0), 'week')} rostered",
                dem=", ".join(x for x in (("Drafted" if T.get("dn") == 1 and len(e["y"]) == 1 else f"Drafted {T['dn']:g} times") if T.get("dn") else "", f"traded for {'once' if T['tr'] == 1 else str(int(T['tr'])) + ' times'}" if T.get("tr") else "", pl(T["pk"], "pickup") if T.get("pk") else "", pl(T["dr"], "cut") if T.get("dr") else "") if x),
                low=", ".join(x for x in ("Bust of the Draft" if e["bust"] else "", "bad records" if e["lo"] else "") if x))


CSS = """
.lsx{--g:#F2D46B;position:relative;overflow:hidden;margin:18px 0 12px;padding:24px;border-radius:14px;color:#fff;background:radial-gradient(120% 140% at 0 0,#223f7c 0,#0e1d41 46%,#081128 100%);box-shadow:inset 0 0 0 1px rgba(242,212,107,.45),0 14px 34px rgba(8,17,40,.2);display:grid;grid-template-columns:auto minmax(0,1fr);gap:26px 32px;align-items:center}
.lsring{position:relative;width:196px;height:196px}.lsring svg{width:100%;height:100%;transform:rotate(-90deg);display:block}
.lsring .in{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.lsring b{font:900 72px/.9 var(--disp);color:var(--g)}.lsring em{font:800 17px/1.2 var(--disp);font-style:normal;color:#fff;margin-top:6px}
.lsx h2{margin:0;padding:0;border:0;font:900 30px/1.05 var(--disp);color:#fff}.lsrk{display:flex;flex-wrap:wrap;gap:8px 22px;margin:10px 0 14px}.lsrk div{line-height:1.1}.lsrk b{font:900 34px/1 var(--disp);color:var(--g)}.lsrk small{display:block;font-size:12.5px;color:rgba(255,255,255,.75);margin-top:3px}
.lsnx{margin:0;font-size:14px;color:rgba(255,255,255,.8)}.lsnx a{color:var(--g);font-weight:700}
.lspt{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 30px;border-top:1px solid rgba(255,255,255,.14);padding-top:18px}
.lsp{align-content:start;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:baseline}.lsp span{font:700 14px var(--body)}.lsp b{font:800 19px/1 var(--disp)}.lsp i{grid-column:1/-1;height:7px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden}.lsp i u{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#C9A227,#F2D46B)}
.lsp small{grid-column:1/-1;font-size:12px;color:rgba(255,255,255,.62);min-height:15px}.lsp.neg b{color:#FFAE9F}.lsp.neg i u{background:#D8674F}
.lstb{margin:22px 0 0}
.lspod{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:14px;margin:26px 0 22px;align-items:stretch}
.lspc{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:180px;padding:18px;border-radius:14px;text-decoration:none;color:#fff;background:radial-gradient(120% 140% at 0 0,#223f7c 0,#0e1d41 50%,#081128 100%);overflow:hidden}
.lspc .no{position:absolute;right:14px;top:2px;font:900 118px/1 var(--disp);color:rgba(255,255,255,.08)}.lspc strong{font:900 27px/1.05 var(--disp)}.lspc small{color:rgba(255,255,255,.72);font-size:13px;margin-top:4px}.lspc .sc{font:900 54px/1 var(--disp);color:#D7DEEA;margin-bottom:auto}
.lspc.k1{box-shadow:inset 0 0 0 2px #E2AE2A,0 14px 34px rgba(201,162,39,.25)}.lspc.k1 .sc{font-size:92px;color:#F2D46B}.lspc.k1 strong{font-size:38px}.lspc.k3 .sc{color:#E0A878}.lspc:hover{filter:brightness(1.08)}
.lsleg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:12px 0 6px;font-size:12.5px;color:var(--mute)}.lsleg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.lsl{background:#fff;border:1px solid var(--rule);border-radius:12px;overflow:hidden}
.lsr{display:grid;grid-template-columns:34px minmax(0,220px) minmax(0,1fr) 58px;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid #EEF1F5;text-decoration:none;color:var(--ink)}.lsr:hover{background:#F6F8FC}
.lsr .rk{font:800 17px var(--disp);color:var(--mute);text-align:center}.lsr .nm b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lsr .nm small{color:var(--mute);font-size:12px}.lsr .sc{font:900 24px/1 var(--disp);text-align:right}
.lsb{display:flex;height:14px;border-radius:4px;overflow:hidden;gap:1px}.lsb i{display:block;height:100%}.lsr[hidden]{display:none}
.lsmore{display:block;width:100%;padding:13px;border:0;background:#fff;font:700 14px var(--body);color:var(--ink);cursor:pointer}
@media(max-width:760px){.lsx{padding:18px 16px;grid-template-columns:1fr;gap:16px;justify-items:center;text-align:center}.lsrk{justify-content:center}.lspt{width:100%;gap:12px 18px;text-align:left}.lsring{width:172px;height:172px}.lsring b{font-size:62px}
.lspod{grid-template-columns:1fr 1fr}.lspc.k1{grid-column:1/-1}.lspc{min-height:138px;padding:14px}.lspc strong{font-size:21px}.lspc .sc{font-size:42px}
.lsr{grid-template-columns:26px minmax(0,1fr) 52px;gap:4px 10px;padding:10px 12px}.lsr .lsb{grid-column:2/-1;grid-row:2;height:9px}.lsr .sc{font-size:22px}}
"""


def page(S, L, pre, E):
    top = max(e["v"] for e in L); tm = lambda e: ", ".join(dict.fromkeys(S.s.M[x[1]] for x in (S._lgPD.get(e["id"]) or {"sea": {}})["sea"].get(str(S.yr), {"w": []})["w"] if x[1] in S.s.M))
    href = lambda e: f'{pre}player/{e["id"]}/legacy'
    pod = "".join(f'<a class="lspc k{k}" href="#/player/{e["id"]}/legacy"><span class="no">{k}</span><span class="sc">{e["v"]:.0f}</span><strong>{E(e["n"])}</strong><small>{e["p"]}, {E(tm(e))}</small></a>' for k, e in enumerate(L[:3], 1))
    rows = ""
    for e in L:
        ex = " data-x hidden" if e["k"] > 50 else ""
        bar = "".join(f'<i style="width:{100 * e["c"][k] / top:.2f}%;background:{c}" title="{n} {e["c"][k]:.1f}"></i>' for k, n, c in PARTS if e["c"][k] > 0.05)
        rows += f'<a class="lsr" data-p="{e["p"]}" href="#/player/{e["id"]}/legacy"{ex}><span class="rk">{e["k"]}</span><span class="nm"><b>{E(e["n"])}</b><small>{e["p"]}, {E(tm(e))}</small></span><span class="lsb">{bar}</span><span class="sc">{e["v"]:.0f}</span></a>'
    js = ("var b=event.target.closest(`button`);if(!b)return;var m=this.closest(`main`),p=b.dataset.p;[].forEach.call(this.children,function(x){x.setAttribute(`aria-pressed`,x===b)});"
          "var n=0;[].forEach.call(m.querySelectorAll(`.lsr`),function(r){var ok=p===`All`||r.dataset.p===p;if(ok)n++;r.hidden=!ok||n>50;r.toggleAttribute(`data-x`,ok&&n>50);if(!r.dataset.k)r.dataset.k=r.querySelector(`.rk`).textContent;r.querySelector(`.rk`).textContent=p===`All`?r.dataset.k:n});"
          "m.querySelector(`.lsmore`).hidden=n<=50")
    more = "var m=this.closest(`main`),pb=m.querySelector(`.lsf [aria-pressed=true]`),p=pb?pb.dataset.p:`All`;[].forEach.call(m.querySelectorAll(`.lsr[data-x]`),function(x){if(p===`All`||x.dataset.p===p)x.hidden=false});this.hidden=true"
    filt = f'<div class="rtog chips lsf" role="group" aria-label="Position" onclick="{js}">' + "".join(f'<button type="button" data-p="{p}" aria-pressed="{"true" if p == "All" else "false"}">{p}</button>' for p in ("All", "QB", "RB", "WR", "TE", "K", "DEF")) + "</div>"
    leg = '<div class="lsleg">' + "".join(f'<span><i style="background:{c}"></i>{n}</span>' for k, n, c in PARTS if k != "low") + "</div>"
    how = ('<details class="wdd"><summary>How it adds up</summary><div class="wddb"><p>Nothing resets. Every season adds to the last.</p><div class="wtw"><table class="wtab"><thead><tr><th>Part</th><th>What counts</th></tr></thead><tbody>'
           + "".join(f"<tr><td><b>{a}</b></td><td style=\"white-space:normal\">{b}</td></tr>" for a, b in WHAT) + '</tbody></table></div>'
           + "</div></details>")
    return (f'<main class="wrap">{tabs(pre, 0)}<div class="lspod">{pod}</div><section>{filt}{leg}<div class="lsl">{rows}<button type="button" class="lsmore" onclick="{more}">Show everyone</button></div></section><section class="wsecs">{how}</section></main>')


def client(L):
    """The compact version each player's Legacy tab draws from."""
    out = {}
    for e in L:
        up = L[e["k"] - 2] if e["k"] > 1 else None; nt = notes(e)
        out[e["id"]] = [round(e["v"]), e["k"], e["pk"], 0, round(e["v"] / L[0]["v"], 3), [max(1, round(up["v"]) - round(e["v"])), up["n"]] if up else 0,          # the ring fills toward the best score ever
                        [[round(e["c"][k], 1), e["r"][k], nt[k]] for k, _, _ in PARTS]]
    mx = [round(max(abs(e["c"][k]) for e in L), 1) for k, _, _ in PARTS]
    return dict(n=len(L), mx=mx, nm=[n for _, n, _ in PARTS], p=out)


JS = r"""<script>window.lgScore=function(id,d){ var G=window.LGS, x=G&&G.p[id]; if(!x) return '';
  var o=function(n){ var a=n%100,b=n%10; return n+(a>10&&a<14?'th':b===1?'st':b===2?'nd':b===3?'rd':'th'); }, C=2*Math.PI*88;
  return '<section class="lsx"><div class="lsring" role="img" aria-label="Legacy score '+x[0]+'"><svg viewBox="0 0 196 196"><circle cx="98" cy="98" r="88" fill="none" stroke="rgba(255,255,255,.13)" stroke-width="11"/><circle cx="98" cy="98" r="88" fill="none" stroke="#E9C04A" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+(C*Math.max(.01,x[4])).toFixed(1)+' '+C.toFixed(1)+'"/></svg><div class="in"><b>'+x[0]+'</b></div></div>'
    +'<div><h2>Legacy score</h2><div class="lsrk"><div><b>'+o(x[1])+'</b><small>all time, of '+G.n+'</small></div><div><b>'+o(x[2])+'</b><small>among '+d.p+(d.p==='DEF'?'':'s')+'</small></div></div><p class="lsnx">'+(x[5]?x[5][0]+' behind '+x[5][1]+'. ':'')+'<a href="#/legacy">All-time rankings</a></p></div>'
    +'<div class="lspt">'+x[6].map(function(p,k){ if(k===10&&!p[0]) return ''; var neg=p[0]<0; return '<div class="lsp'+(neg?' neg':'')+'"><span>'+G.nm[k]+'</span><b>'+(neg?'\u2212':'')+Math.abs(p[0])+'</b><i><u style="width:'+(G.mx[k]?Math.min(100,100*Math.abs(p[0])/G.mx[k]):0).toFixed(1)+'%"></u></i><small>'+[p[2],!neg&&p[0]>0&&p[1]<=10?o(p[1])+' all time':''].filter(Boolean).join('. ')+'</small></div>'; }).join('')+'</div></section>'; };</script>"""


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
    o = lambda n: f"{n}{'th' if 10 < n % 100 < 14 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"; C = 2 * math.pi * 88
    up = L[e["k"] - 2] if e["k"] > 1 else None; f = e["v"] / L[0]["v"]; nt = mnotes(e); h = ""
    for k, n, _ in MPARTS:
        v = e["c"][k]
        if k == "low" and v > -.05: continue
        mx = max(abs(x["c"][k]) for x in L) or 1
        h += f'<div class="lsp{" neg" if v < 0 else ""}"><span>{n}</span><b>{"−" if v < 0 else ""}{abs(v):.1f}</b><i><u style="width:{100 * abs(v) / mx:.1f}%"></u></i><small>' + ". ".join(x for x in (nt[k], f"{o(e['r'][k])} of {len(L)}" if v > 0 else "") if x) + "</small></div>"
    return (f'<section class="lsx"><div class="lsring" role="img" aria-label="Legacy score {e["v"]:.0f}"><svg viewBox="0 0 196 196"><circle cx="98" cy="98" r="88" fill="none" stroke="rgba(255,255,255,.13)" stroke-width="11"/><circle cx="98" cy="98" r="88" fill="none" stroke="#E9C04A" stroke-width="11" stroke-linecap="round" stroke-dasharray="{C * max(.01, f):.1f} {C:.1f}"/></svg><div class="in"><b>{e["v"]:.0f}</b></div></div>'
            f'<div><h2>Legacy score</h2><div class="lsrk"><div><b>{o(e["k"])}</b><small>all time, of {len(L)} managers</small></div></div><p class="lsnx">' + (f'{max(1, round(up["v"]) - round(e["v"]))} behind {up["n"]}. ' if up else "") + f'<a href="#/legacy-managers">All-time rankings</a></p></div><div class="lspt">{h}</div></section>')


def mpage(S, L, pre, E):
    top = max(e["v"] for e in L); M = {e["id"]: S.TN(e["id"]) for e in L}; u = lambda e: S.turl(e["id"], pre)
    rk = lambda e: f"{e['T']['w']:g}-{e['T']['l']:g}"
    pod = "".join(f'<a class="lspc k{k}" href="{u(e)}"><span class="no">{k}</span><span class="sc">{e["v"]:.0f}</span><strong>{E(e["n"])}</strong><small>{E(M[e["id"]])}, {rk(e)}</small></a>' for k, e in enumerate(L[:3], 1))
    rows = "".join(f'<a class="lsr" href="{u(e)}"><span class="rk">{e["k"]}</span><span class="nm"><b>{E(e["n"])}</b><small>{E(M[e["id"]])}, {rk(e)}</small></span><span class="lsb">'
                   + "".join(f'<i style="width:{100 * e["c"][k] / top:.2f}%;background:{c}" title="{n} {e["c"][k]:.1f}"></i>' for k, n, c in MPARTS if e["c"][k] > .05) + f'</span><span class="sc">{e["v"]:.0f}</span></a>' for e in L)
    leg = '<div class="lsleg">' + "".join(f'<span><i style="background:{c}"></i>{n}</span>' for k, n, c in MPARTS if k != "low") + "</div>"
    how = ('<details class="wdd"><summary>How it adds up</summary><div class="wddb"><p>Nothing resets. Every season adds to the last.</p><div class="wtw"><table class="wtab"><thead><tr><th>Part</th><th>What counts</th></tr></thead><tbody>'
           + "".join(f'<tr><td><b>{a}</b></td><td style="white-space:normal">{b}</td></tr>' for a, b in MWHAT) + '</tbody></table></div></div></details>')
    return f'<main class="wrap">{tabs(pre, 1)}<div class="lspod">{pod}</div><section>{leg}<div class="lsl">{rows}</div></section><section class="wsecs">{how}</section></main>'


def tabs(pre, k):
    return f'<nav class="lstb chips" aria-label="Rankings"><a href="#/legacy"{"" if k else " class=nx aria-current=page"}>Players</a><a href="#/legacy-managers"{" class=nx aria-current=page" if k else ""}>Managers</a></nav>'
