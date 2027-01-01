"""Manager and team pages: one short profile with a Career / year control, and a page of its own for every subject.
team() in site_builder works the numbers out; this lays them out."""
import html, json, re
E = lambda x: html.escape(str(x))
BRK = ("Wild Card", "Semifinal", "Championship")


def series(games):
    """Every finished game against each opponent: {op: dict(w, l, t, n, pf, pa, k={r,p,c: [w, l, t]})}."""
    H = {}
    for g in games:
        h = H.setdefault(g["op"], dict(w=0, l=0, t=0, n=0, pf=0.0, pa=0.0, k={k: [0, 0, 0] for k in "rpc"}))
        j = 0 if g["me"] > g["th"] else 1 if g["me"] < g["th"] else 2
        h["wlt"[j]] += 1; h["n"] += 1; h["pf"] += g["me"]; h["pa"] += g["th"]; h["k"][g["k"]][j] += 1
    return H


def extremes(H):
    """(best, worst): the opponents sharing the best and the worst record. Win percentage first, unrounded, then more meetings."""
    if not H: return [], []
    p = lambda o: (2 * H[o]["w"] + H[o]["t"], 2 * H[o]["n"])
    from fractions import Fraction as F
    a = {o: (F(*p(o)), H[o]["n"]) for o in H}; b = {o: (-F(*p(o)), H[o]["n"]) for o in H}
    hi, lo = max(a.values()), max(b.values())
    return [o for o in H if a[o] == hi], [o for o in H if b[o] == lo]


def rec(h): return f'{h["w"]}-{h["l"]}' + (f'-{h["t"]}' if h["t"] else "")


def render(s_, r, L):
    G = type("G", (), L); s = s_.s; M = s_.M; yr = s_.yr; pre = "../"; seasons = sorted(G.seasons, reverse=True); pp = G.pp; ordn = G.ordn; tu = G.tu
    me = f"team/{M[r]}"; U = lambda k="", y=None: f"#/{me}" + (f"/{y}" + (f"-{k}" if k else "") if y else f"/{k}" if k else "")
    lab = lambda w, o: (s_.plab(w, r, o) if getattr(s_, "plab", None) else "") or ""
    RS = s.L.get("regular_season_weeks", 14)
    games = []
    for x in G.cres:
        l_ = lab(x["w"], x["op"]) if x["w"] > RS else ""
        games.append(dict(y=yr, w=x["w"], lab=l_ or f'Week {x["w"]}', k="r" if x["w"] <= RS else "p" if l_ in BRK else "c", op=x["op"], me=x["me"], th=x["th"], u=s_.gurl_r(x["w"], r, pre)))
    f2 = lambda v: f"{v:,.2f}"; sg = lambda v, n=2: f"{v:+.{n}f}"; cls = lambda v, e=.005: "pos" if v > e else "neg" if v < -e else "muted"
    wl = lambda ks: rec(dict(zip("wlt", [sum(1 for g in games if g["k"] in ks and (g["me"] > g["th"], g["me"] < g["th"], g["me"] == g["th"])[j]) for j in range(3)])))
    nk = lambda ks: sum(1 for g in games if g["k"] in ks)
    gp = lambda pr: f'<a href="#/player/{pr}">{E(s_.pn(pr))}</a>'

    # ---- the four figures, each opening what it's made of
    lg = next((e for e in getattr(s_, "_lgm", None) or [] if e["id"] == r), None)
    fig = lambda u, v, k, sub="", a="": f'<a href="{u}"{a}><b>{v}</b><span>{k}</span>' + (f"<small>{sub}</small>" if sub else "") + "</a>"
    dash = lambda ks: wl(ks) if nk(ks) else "–"
    figs_all = (fig(U("games"), dash("rpc"), "Record") + fig(U("games") + "?games=playoffs", dash("p"), "Playoffs")
                + fig(U("games"), f"{s_.PFa[r] / max(1, s_.NGa[r]):.1f}" if games else "–", "Points per game")
                + (fig(U("legacy"), f'{lg["v"]:.0f}', "Legacy", f'{ordn(lg["k"])} of {len(s.R)}') if lg else fig("#/legacy-managers", "–", "Legacy")))
    seed = pp["seed"] if pp else G.st_rk
    figs_yr = (fig(U("games", yr) + "?games=regular", dash("r"), "Regular season") + fig("#/standings", ordn(seed), "Seed" if pp else "In the standings")
               + fig("#/standings", ordn(G.pf_reg), "In points", "regular season", ' data-goto="stand" data-sv="points"') + fig(U("games", yr), dash("rpc"), "Every game"))

    # ---- header
    old = [o for ts, rr, o, n_ in s_.name_hist() if rr == r and o and o != s_.TN(r)]; old = list(dict.fromkeys(reversed(old)))
    frm = f'<span class="mgf">Formerly {E(", ".join(old))}</span>' if old else ""
    def seg(v):
        y_ = (f'<a href="{U("", seasons[0])}" data-v="{seasons[0]}"{" aria-current=true" if v != "all" else ""}>{seasons[0]}</a>' if len(seasons) == 1 else
              f'<label class="mgy{" on" if v != "all" else ""}"><select aria-label="Season"><option value="">Season</option>' + "".join(f'<option value="{y}"{" selected" if str(y) == str(v) else ""}>{y}</option>' for y in seasons) + "</select></label>")
        return f'<nav class="mgseg" aria-label="Career or season"><a href="{U()}" data-v="all"{" aria-current=true" if v == "all" else ""}>Career</a>{y_}</nav>'
    def head(v):
        a, b = (M[r], f'{E(s_.TN(r))}, since {seasons[-1]}') if v == "all" else (s_.TN(r), f'<a href="{U()}">{E(M[r])}</a>, {v}')
        return (f'<section class="field mgh"><div class="wrap"><div class="mgid">{s_.logo(r, pre, "mgl")}<div><h1 tabindex="-1">{E(a)}</h1><p>{b}{frm}</p></div>{seg(v)}</div>'
                f'<div class="mgfig">{figs_all if v == "all" else figs_yr}</div></div></section>')

    # ---- season story
    strip = '<ol class="mgst" aria-label="Results by week">'
    byes = {g["w"] for g in (pp["games"] if pp else []) if g["lab"] == "Bye"}; gw = {g["w"]: g for g in games}
    for w in sorted(set(gw) | {w for w in byes if w in s.G}):
        if w in gw:
            g = gw[w]; c = "W" if g["me"] > g["th"] else "L" if g["me"] < g["th"] else "T"
            strip += f'<li><a class="{c.lower()}" href="{g["u"]}" aria-label="{E(g["lab"])}: {c} {f2(g["me"])} to {f2(g["th"])} vs {E(M[g["op"]])}"><small>{w}</small><b>{c}</b></a></li>'
        else: strip += f'<li><span class="y" aria-label="Week {w}: bye"><small>{w}</small><b>Bye</b></span></li>'
    strip += "</ol>"
    fate = s_.fate(r); fin = pp["finish"] if pp else None
    srow = "".join(f'<a class="mgr" href="{U("", y)}"><b>{y}</b><span>{E(s_.TN(r))}<small>{wl("r")} regular season, {ordn(seed)} {"seed" if pp else "place"}</small></span><em>{E(fate or "In progress")}</em><i aria-hidden="true"></i></a>' for y in seasons[:3])
    titles = 1 if pp and pp["title"] else 0
    po = f'<div class="mgpo"><span><b>{G.papp_}</b>{"playoff trip" if G.papp_ == 1 else "playoff trips"}</span><span><b>{G.fin_}</b>{"final" if G.fin_ == 1 else "finals"}</span><span><b>{titles}</b>{"title" if titles == 1 else "titles"}</span></div>'
    sec = lambda h, body, more="": f'<section class="mgs"><header><h2>{h}</h2>{more}</header>{body}</section>'
    go = lambda u, t: f'<a class="mgm" href="{u}">{t}</a>'
    story_all = sec("Seasons", po + srow + strip, go(U("games"), "Game log"))
    nx = pp["nxt"] if pp else None
    if G.upnext and s.nxt:
        live = s_.wk_live(G.wk0); l_ = lab(G.wk0, [x for x in s_.game_of[(G.wk0, r)] if x != r][0]) if G.wk0 > RS else ""
        mt = f'<p class="mgn"><b>{"Live" if live else "Up next"}</b>{"" if l_ else " Week " + str(G.wk0)}</p><div class="faceoffs dk">{s_.faceoff(G.wk0, *s_.game_of[(G.wk0, r)], pre)}</div>'
    elif games:
        g = games[-1]; c = "Won" if g["me"] > g["th"] else "Lost" if g["me"] < g["th"] else "Tied"
        mt = f'<a class="mgr fin" href="{g["u"]}"><b>{c[0]}</b><span>{c} {f2(g["me"])} to {f2(g["th"])} vs {E(M[g["op"]])}<small>{E(g["lab"])}, final</small></span><em>{E(fate)}</em><i aria-hidden="true"></i></a>'
    else: mt = '<p class="muted">No games yet.</p>'
    nn = max(1, len(games)); pf, pa = sum(g["me"] for g in games), sum(g["th"] for g in games)
    sp = [("Points", f2(pf), f"{pf / nn:.1f} a game"), ("Allowed", f2(pa), f"{pa / nn:.1f} a game"), ("Margin", sg((pf - pa) / nn), "a game")]
    if nk("p"): sp.append(("Playoffs", wl("p"), ""))
    if nk("c"): sp.append(("Consolation", wl("c"), ""))
    story_yr = sec("Season", mt + (('<dl class="mgd">' + "".join(f"<div><dt>{k}</dt><dd>{v}<small>{x}</small></dd></div>" for k, v, x in sp) + "</dl>") if games else "") + strip, go(U("games", yr), "Game log"))

    # ---- head to head
    H = series(games); best, worst = extremes(H); rv = lambda o: f'#/rivalry/{s_.rv_slug(r, o)}?for={M[r].lower()}'
    def h2(y):
        more = go(U("h2h", y), "All opponents")
        if not H: return sec("Head to head", '<p class="muted">No finished games yet.</p>')
        def row(k, L_):
            nm = "".join(f'<a href="{rv(o)}">{s_.logo(o, pre, "mgi")}<b>{E(M[o])}</b></a>' for o in L_[:3]) + (f'<a class="mgx" href="{U("h2h", y)}">+{len(L_) - 3} tied</a>' if len(L_) > 3 else "")
            return f'<div class="mgo"><span>{k}</span><div>{nm}</div><strong>{rec(H[L_[0]])}</strong></div>'
        if len(H) == 1: b_ = row("Only matchup", best)
        elif set(best) == set(worst): b_ = row("Everyone", best)
        else: b_ = row("Best record", best) + row("Worst record", worst)
        mg = {o: (H[o]["pf"] - H[o]["pa"]) / H[o]["n"] for o in H}; bm = max(mg, key=lambda o: mg[o])
        if len(H) > 1: b_ += f'<div class="mgo mgq"><span>Best average margin</span><div><a href="{rv(bm)}">{s_.logo(bm, pre, "mgi")}<b>{E(M[bm])}</b></a></div><strong>{sg(mg[bm])}<small>{H[bm]["n"]} game{"" if H[bm]["n"] == 1 else "s"}</small></strong></div>'
        return sec("Head to head", b_, more)

    # ---- team building
    line = lambda u, k, v, sub: f'<a class="mgr bd" href="{u}"><span>{k}<small>{sub}</small></span><em>{v}</em><i aria-hidden="true"></i></a>'
    war = sum(v[2] for v in G.rst.values()); tp = max(G.rst, key=lambda i: G.rst[i][2]) if G.rst else None
    mine = [d for d in G.dv_rows if d["r"] == r]; bp = max(mine, key=lambda d: d["gap"]) if mine else None
    slot = lambda d: f'{(d["pick"] - 1) // len(s.R) + 1}.{(d["pick"] - 1) % len(s.R) + 1:02d}'
    SS = G.SSd["season"][r]; ntr, nad = G.ntr_, G.nad_; ndr = sum(1 for t in s.tx if t["type"] in ("waiver", "free_agent", "commissioner") and t["status"] == "complete" for i_, rr in (t["drops"] or []) if rr == r)
    pl = lambda n, x: f'{n} {x}{"" if n == 1 else "s"}'
    def build(y):
        return sec("Team building",
                   line(U("roster" if y else "players", y), "Roster" if y else "Players", f"{sg(war)} WAR", f"{E(s_.pn(tp))} leads, {sg(G.rst[tp][2])}" if tp else "No starts yet")
                   + line(U("draft", y), "Draft", f"{ordn(G.drank)} of {len(s.R)}", f"{'Best' if y or len(seasons) > 1 else str(yr) + ', best'} pick {E(s_.pn(bp['i']))}, {slot(bp)}" if bp else "")
                   + line(U("moves", y), "Moves", pl(nad, "pickup"), pl(ntr, "trade") + f", {pl(ndr, 'drop')}")
                   + line(U("lineups", y), "Start / sit", f"{sg(SS, 1)} pts", f"{100 * G.eff:.1f}% lineup efficiency, regular season"))

    # ---- honors and records
    SEED = "#1 seed"; won = [a for a in G.taw_ if a != SEED] + [a for a, _ in G.db1_]; npl = G.nph_
    AW = s_.AWD_ if hasattr(s_, "AWD_") else (lambda a: a)
    hi = max(games, key=lambda g: g["me"]) if games else None
    def hons(y):
        R = f"#/{me}/records" if not y else f"#/{me}/{y}/records"
        b_ = line(U("awards", y), "Honors", pl(len(won), "award"), E(", ".join(AW(a) for a in won[:2]) + (f" and {len(won) - 2} more" if len(won) > 2 else "")) if won else (f"{pl(npl, 'player award')} here" if npl else "None yet"))
        b_ += line(R, f"{y} team records" if y else "Franchise records", f2(hi["me"]) if hi else "–", f"Highest score, {E(hi['lab'])} vs {E(M[hi['op']])}" if hi else "No games yet")
        return sec("Honors and records", b_ + f'<a class="mgheld" href="#/records?held={M[r].lower()}{"&season=" + str(y) if y else ""}" data-held="{r}" data-y="{y or ""}">League records held</a>')
    prof = lambda a, y: f'<div class="tpanel mgp" data-t="overview"><div class="mgc">{a}{h2(y)}</div><div class="mgc">{build(y)}{hons(y)}</div></div>'

    # ---- detail pages
    def panel(t, y, h, body, sub=""):
        bk = f'<a class="mgb" href="{U("", y)}">{E(s_.TN(r) if y else M[r])}{", " + str(y) if y else ""}</a>'
        return f'<div class="tpanel mgdt" data-t="{t}" hidden><header class="mgdh">{bk}<h2 class="mgt" tabindex="-1">{h}</h2>{f"<p>{sub}</p>" if sub else ""}</header>{body}</div>'
    S = lambda h, b: f"<section><h3 class=\"mgh3\">{h}</h3>{b}</section>"
    ks = [k for k in "rpc" if nk(k)]; KN = dict(r=("regular", "Regular season"), p=("playoffs", "Playoffs"), c=("consolation", "Consolation"))
    filt = ('<div class="mgfl chips" role="group" aria-label="Games"><button type="button" data-k="" aria-pressed="true">All</button>' + "".join(f'<button type="button" data-k="{KN[k][0]}" aria-pressed="false">{KN[k][1]}</button>' for k in ks) + "</div>") if len(ks) > 1 else ""
    data = f'<script type="application/json" class="mgj">{json.dumps([[g["y"], g["w"], g["lab"], KN[g["k"]][0], M[g["op"]], s_.logo_cls(g["op"], None), round(g["me"], 2), round(g["th"], 2), g["u"].replace("../", "#/").replace(".html", ""), s_.rv_slug(r, g["op"])] for g in games], separators=(",", ":"))}</script>'
    glog = f'{filt}<p class="mgsum" aria-live="polite"></p>'
    facts = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in G.sk_rows)
    games_all = panel("games", None, "Games", glog + '<div class="mglog"></div>' + S("Seasons", G.byseason) + S("Games over .500 and luck", G.fr) + f'<dl class="mgd mgf2">{facts}</dl>')
    k_ = "regular"; rows = []
    for x in G.sched:
        m = re.match(r'<tr class="phd">.*?>(\w+)</td>', x)
        if m: k_ = "playoffs" if m[1] == "Playoffs" else "consolation"
        rows.append(x.replace("<tr ", f'<tr data-k="{k_}" ', 1))
    sched = G.sched_t.replace("".join(G.sched), "".join(rows))
    luck = G.stat("Wins", str(s_.Wa[r])) + G.stat('<span class="tip" tabindex="0" data-tip="The wins a typical schedule would have given these scores: each week, the share of the league he outscored.">xWins</span>', f"{s_.xwa[r]:.1f}") + G.stat("Luck", f"{G.lk:+.1f}", f"{ordn(G.lrank)} luckiest of {len(s.R)}" + (f", {G.lk_reg:+.1f} in the regular season" if s_.pxg[r] else ""))
    games_yr = panel("games", yr, "Games", glog + sched + S("Weekly scores", G.chart) + S("Season totals", G.season_stats) + G.seed_or_post
                     + S("Luck", f'<div class="stats" style="grid-template-columns:repeat(3,1fr)">{luck}</div>{s_.luck_chart(G.luck_rows, f"{s_.TN(r)} {yr} wins and xWins by game")}'))
    def opps(y):
        return panel("h2h", y, "Opponents", f'{filt}<label class="mgck"><input type="checkbox" class="mgtwo"> At least two meetings</label><div class="mgopp"></div>')
    prow = sorted(G.rst.items(), key=lambda kv: -kv[1][2]); every = list(prow) + [(i, [0, 0.0, 0.0]) for i in G.on if i not in G.rst]
    stn = lambda i: E(G.stints(G.on.get(i, []), i in G.FR_))
    plt = ('<input class="mgq1" type="search" placeholder="Find a player" aria-label="Find a player"><div class="scroll"><table class="mgtb" data-sort><thead><tr><th>Player</th><th class="r">Starts</th><th class="r">Points</th><th class="r" aria-sort="descending">WAR</th><th class="xd">On the team</th></tr></thead><tbody>'
           + "".join(f'<tr data-n="{E(s.nm(i).lower())}"><td><b>{s_.plink(i, pre, s.nm(i))}</b> <small>{s.pos(i)}{"" if i in G.FR_ else ", former"}</small></td><td class="r">{v[0]}</td><td class="r">{f2(v[1]) if v[0] else "–"}</td><td class="r {cls(v[2])}">{sg(v[2]) if v[0] else "–"}</td><td class="xd"><a href="{U("roster", yr)}">{yr}</a> {stn(i)}</td></tr>' for i, v in every)
           + f'</tbody></table></div>')
    players = panel("players", None, "Players", plt, f"{len(every)} players, starts for {E(M[r])} only, every game")
    cur, tot = len([i for i in G.on if i in G.FR_]), len(G.on)
    ros = re.sub(r'<label class="swt">.*?</label>', f'<div class="chips mgcur" role="group" aria-label="Who to show"><button type="button" data-c="1" aria-pressed="true">{"Final" if G.EW_ else "Current"} roster ({cur})</button><button type="button" data-c="0" aria-pressed="false">Everyone ({tot})</button></div>', G.roster_all, flags=re.S).replace('class="rost"', 'class="rost curonly"', 1)
    roster = panel("roster", yr, "Roster", f'<div class="mgwar">{s_.war_pos_strip(r)}</div>{ros}', "Every game, starts for this team")
    dsum = ('<div class="scroll"><table class="mgtb"><thead><tr><th>Year</th><th class="r">Grade</th><th class="r">Rank</th><th class="r">Kept</th><th>Best pick</th><th class="xd">Worst pick</th></tr></thead><tbody>'
            + "".join(f'<tr><td><a href="{U("draft", y)}"><b>{y}</b></a></td><td class="r {cls(G.dv_team[r])}">{sg(G.dv_team[r])}</td><td class="r">{ordn(G.drank)}</td><td class="r">{sum(1 for d in G.mine_d if G.kept_(d["id"]))} of {len(G.mine_d)}</td>'
                      + (lambda a, b: f'<td>{gp(a["i"])} <small>{slot(a)}, {sg(a["gap"])}</small></td><td class="xd">{gp(b["i"])} <small>{slot(b)}, {sg(b["gap"])}</small></td>')(max(mine, key=lambda d: d["gap"]), min(mine, key=lambda d: d["gap"])) + "</tr>" for y in seasons if mine) + "</tbody></table></div>")
    draft_all = panel("draft", None, "Draft", dsum)
    draft_yr = panel("draft", yr, "Draft", G.draft_t, "Starts, WAR and grades cover the regular season")
    # one log: trades, pickups and drops together, newest first
    LOG = []; nm = s_.pn; J = lambda L_: ", ".join(s_.pa(i, nm(i)) for i in L_)
    for t in s.trade_res:
        for x in t["sides"]:
            if x["r"] != r: continue
            v = x["pts"] / s.ppw; w_ = ", ".join(E(M[y["r"]]) for y in t["sides"] if y["r"] != r)
            LOG.append((t["w"], t.get("when") or "", "trade", f'<a href="#/trades/t{t["k"]}">Trade with {w_}</a>', J(x["got"]), J(x["gave"]), f'<b class="{cls(v)}">{sg(v)}</b>' if t["w"] <= s.last else ""))
    for t in s.trades:
        if t["vetoed"] and r in t["sides"]: got, gave = t["sides"][r]; LOG.append((t["w"], t.get("when") or "", "veto", f'Vetoed trade with {", ".join(E(M[x]) for x in t["sides"] if x != r)}', J(got), J(gave), "Vetoed"))
    KD = {"waiver": "Waiver claim", "free_agent": "Free agent", "commissioner": "Commissioner"}
    for n_, t in enumerate(s.tx):
        if t["type"] not in KD or r not in t["rosters"] or t["status"] != "complete": continue
        ad = [i for i, x in t["adds"] if x == r]; dr = [i for i, x in t["drops"] if x == r]
        if ad or dr: LOG.append((t["w"], t.get("when") or "", "pickup" if ad else "drop", KD[t["type"]], J(ad), J(dr), ""))
    LOG.sort(key=lambda x: (x[0], x[1]), reverse=True); ct = {k: sum(1 for x in LOG if x[2] == k) for k in ("trade", "pickup", "drop", "veto")}
    KL = [("trade", "Trades"), ("pickup", "Pickups"), ("drop", "Drops only"), ("veto", "Vetoed")]
    def log():
        b_ = '<div class="mgfl mgty chips" role="group" aria-label="Type of move"><button type="button" data-k="" aria-pressed="true">All ' + f'{len(LOG)}</button>' + "".join(f'<button type="button" data-k="{k}" aria-pressed="false">{n} {ct[k]}</button>' for k, n in KL if ct[k]) + "</div>"
        return b_ + '<div class="mgmv">' + "".join(f'<div data-k="{k}"><small>Week {w}</small><div><span>{how}</span>' + (f'<p><i class="pos">In</i>{a}</p>' if a else "") + (f'<p><i class="neg">Out</i>{d}</p>' if d else "") + f'</div><em>{v}</em></div>' for w, _, k, how, a, d, v in LOG) + "</div>" if LOG else '<p class="muted">No moves yet.</p>'
    T2 = lambda a, ra, b, rb: f'<div class="grid2">{S(a, f"<table class=pt><tbody>{ra}</tbody></table>")}{S(b, f"<table class=pt><tbody>{rb}</tbody></table>")}</div>'
    hl = T2("Best pickups <small>wins added, regular season</small>", G.picks_t, "Worst drops", G.drops_t) + (T2("Best trades", G.best_tr, "Worst trades", G.worst_tr) if ntr else "")
    cnt = f"{pl(ntr, 'trade')}, {pl(nad, 'pickup')}, {pl(ndr, 'drop')}"
    moves_all = panel("moves", None, "Moves", hl + S("Every move", "".join(f'<a class="mgr bd" href="{U("moves", y)}"><span>{y}<small>{cnt}</small></span><i aria-hidden="true"></i></a>' for y in seasons)), cnt)
    moves_yr = panel("moves", yr, "Moves", hl + S("Every move", log()), cnt)
    cz = G.mine_calls; up = sum(1 for c in cz if c["v"] > 0 and not c["dup"]); dn = sum(1 for c in cz if c["v"] < 0 and not c["dup"]); dup = sum(1 for c in cz if c["dup"] and c["v"]); ev = len(cz) - up - dn - dup
    st = (f'<div class="stats">{G.stat("Start / sit", f"{sg(SS, 1)}", f"points from lineup calls, {ordn(G.ss_rk)} of {len(s.R)}")}{G.stat("Paid off", str(up), f"of {len(cz)} calls")}{G.stat("Backfired", str(dn))}'
          + (G.stat("Even", str(ev), "no gain or loss") if ev else "") + (G.stat("Two-sided", str(dup), "the other half of a call already counted") if dup else "") + "</div>")
    lineups = lambda y: panel("lineups", y, "Start / sit", st + T2("Best calls", G.best_calls, "Worst calls", G.worst_calls) + S("Hindsight", G.lineup))
    # honors: what was won first, then the places, then how the season came out
    def honors(y):
        L_ = s_.team_honors(r, y) if y else s_.team_honors(r); DUB = ("Benchwarmer of the Year", "Bust of the Draft", "Worst Drop of the Year")
        dub = [(str(yr), 1, a, s_.TN(r), d_, f"award/{s_.aw_slug(a)}.html", "team") for a, d_ in G.db1_ if a not in {x[2] for x in L_ if x[1] == 1}]
        w_ = [x for x in L_ if x[1] == 1] + dub; res = []
        if pp and pp["title"]: w_.insert(0, (str(yr), 1, "Champion", s_.TN(r), f"{yr} title", "playoffs.html", "team"))
        if pp: res.append(f'{ordn(pp["seed"])} seed')
        if fin: res.append("Champion" if fin == 1 else f"Finished {ordn(fin)}")
        elif fate: res.append(fate)
        tm = [x for x in w_ if x[6] == "team" and x[2] not in DUB]; py = [x for x in w_ if x[6] == "player" and x[2] not in DUB]; db = [x for x in w_ if x[2] in DUB]; ru = [x for x in L_ if x[1] > 1]
        bl = lambda h, X: S(f"{h} <small>{len(X)}</small>", G.medal_cards(X, True)) if X else ""
        b_ = bl("Won by " + E(M[r]), tm) + bl("Won by his players", py) + bl("Dubious", db) + bl("Runner-up finishes", ru) or '<p class="muted">No awards yet.</p>'
        return panel("awards", y, "Honors", b_ + S("Season results", "<p>" + "; ".join(f"{yr}: {E(', '.join(res))}" for _ in [0]) + "</p>") + S("Weekly honors", G.tcounts_ + G.aw))
    leg = f'<div class="tpanel mgdt" data-t="legacy" hidden><header class="mgdh"><a class="mgb" href="{U()}">{E(M[r])}</a></header>@@LGM{r}@@</div>'
    return (f'<div class="tview mgv" data-v="all">{head("all")}<main class="wrap mgw">{data}{prof(story_all, None)}{games_all}{opps(None)}{players}{draft_all}{moves_all}{lineups(None)}{honors(None)}{leg}</main></div>'
            f'<div class="tview mgv" data-v="{yr}" data-cur="1" hidden>{head(str(yr))}<main class="wrap mgw">{data}{prof(story_yr, yr)}{games_yr}{opps(yr)}{roster}{draft_yr}{moves_yr}{lineups(yr)}{honors(yr)}</main></div>{s_.footer(pre)}')
