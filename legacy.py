"""Legacy score: everything a player has done in the Super League, as one number that adds up over his career.

Fixed points per achievement, set on principle and the same every season, so seasons stack and any two careers compare.
The yardstick: an MVP award is worth 30, a championship as a starter about the same, and 1 WAR 20."""
import json, math, os, re
from collections import Counter

PARTS = [("prod", "Production", "#16305F"), ("dom", "Dominance", "#4A7BC8"), ("hon", "Honors", "#D9A51F"), ("post", "Postseason", "#3E9A63"),
         ("mom", "Big moments", "#D96B3B"), ("rec", "Records", "#7D5BB0"), ("win", "Winning", "#2BA0A0"), ("lon", "Longevity", "#97A1B4"), ("low", "Lows", "#B5483A")]
TIERS = [(1000, "Immortal"), (600, "Legend"), (400, "Icon"), (200, "Superstar"), (100, "Star"), (50, "Standout"), (15, "Contributor"), (0, "Rostered")]
AWARD = {"MVP": 30, "Championship MVP": 30, "All-Super League Teams": 14, "Rookie of the Year": 12, "Most Efficient Player": 10, "Undrafted Player of the Year": 8,
         "Team MVP": 8, "Sixth Man of the Year": 6, "Steal of the Draft": 5, "Benchwarmer of the Year": 2}
SKIP = re.compile(r"^(p_bench|p[yc]_(ben|benppg|fa|fawar|luck|unluck|ss|sslo))$")          # not his doing: bench and free-agent points, his supporting cast, his manager's calls
BAD = re.compile(r"(lo|_loss|_lstreak|_winless|_noshow)$")
WHAT = [("Production", "20 a WAR, every start counted. A season below replacement counts zero, so a bad year never erases a good one."),
        ("Dominance", "5 a Weekly MVP, 2 a Game MVP, 2 a week as the top starter at his position, 0.75 a week in the top three. 1 for a 30-point start, 3 for a 40."),
        ("Honors", "Most Valuable Player and Championship MVP 30, All-Super League 14 (second team 7), Rookie of the Year 12, Most Efficient 10, Undrafted Player and Team MVP 8, Sixth Man 6, Steal of the Draft 5, Benchwarmer 2. Second place earns 40% of the award, third 20%, other MVP votes 10%."),
        ("Postseason", "Championship 10, plus 15 for starting the final. 5 for starting and losing it. Playoff appearance 3, playoff start 2, playoff win as a starter 3, and 0.3 a point of PAA in playoff starts."),
        ("Big moments", "1 for every 1% of championship probability his plays added, and 3 for every full win of win probability."),
        ("Records", "Every record he holds now: league records count most, then his position, then rookie books. Each extra one counts a little less. Losing a record loses its points."),
        ("Winning", "0.75 a win as a starter."),
        ("Longevity", "1 a season, 0.25 a start, 0.1 a week on a roster, 1 per 100 points started, and up to 3 for his draft spot."),
        ("Lows", "Bust of the Draft costs 8, being the league's worst starter in a week 2, and holding a bad record a little.")]


def tier(v): return next(n for t, n in TIERS if v >= t)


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


def season_line(i, y, S, cred, lvp, dpick, fw):
    """One season's points in every part that adds up year by year (honors and records come from the all-time lists)."""
    c = dict.fromkeys([k for k, _, _ in PARTS], 0.0)
    W = [x for x in S["w"] if x[2] and x[3] is not None and x[8] not in (3, 4, 5) and x[13] != 0 and x[9] is not None]
    ros = [x for x in S["w"] if x[1] and x[1] != -1]
    if not ros: return c, {}
    rk = lambda x: int(str(x[12][0]).replace("T-", "")) if x[12] else 99
    war = sum(x[9] for x in W); pts = sum(x[3] for x in W); wins = sum(x[6] == 1 for x in W); losses = sum(x[6] == 0 for x in W)
    n1 = sum(rk(x) == 1 for x in W); n3 = sum(2 <= rk(x) <= 3 for x in W); m, g = len(S.get("m", [])), len(S.get("g", []))
    c["prod"] = 20 * max(0.0, war)
    c["dom"] = 5 * m + 2 * g + 2 * n1 + .75 * n3 + sum(3 if x[3] >= 40 else 1 if x[3] >= 30 else 0 for x in W)
    c["win"] = .75 * wins
    c["lon"] = 1 + .25 * len(W) + .1 * len(ros) + pts / 100 + (3 * max(0, 131 - dpick) / 130 if dpick else 0)
    po = S.get("po", [])
    c["post"] = (3 if S.get("pgr") else 0) + sum(2 + (3 if x[3] else 0) + .3 * max(0.0, next((z[10] or 0 for z in W if z[0] == x[0]), 0.0)) for x in po)
    wpa = sum(v[0] for (w, r, j), v in cred.items() if j == i); cpa = sum(v[1] for (w, r, j), v in cred.items() if j == i)
    c["mom"] = max(0.0, 100 * cpa) + 3 * max(0.0, wpa)
    c["low"] = -2.0 * lvp
    return c, dict(fin=1 if any(x[0] == fw and x[3] for x in po) else 0, war=war, pts=pts, st=len(W), w=wins, l=losses, n1=n1, m=m, g=g, wpa=wpa, cpa=cpa, pa=1 if S.get("pgr") else 0, po=len(po), pw=sum(1 for x in po if x[3]), ros=len(ros))


def compute(S, PD):
    """[{id, score, rank, pos rank, tier, parts, line}] for everyone who has ever been rostered for a game, best first."""
    s = S.s; yr = str(S.yr); D = os.path.dirname(S.logo_dir); f_ = os.path.join(D, "legacy_hist.json")
    hist = json.load(open(f_)) if os.path.exists(f_) else {}          # finished seasons, saved once each: {year: {player: [parts, line, position, name]}}
    if getattr(S, "_pcred", None) is None: S.play_impacts()
    cred = S._pcred or {}; byp = {}
    for k, v in cred.items(): byp.setdefault(k[2], {})[k] = v
    if getattr(S, "_RD", None) is None: S._RD = S.records_data()
    lv = Counter(a["lvp"][0] for a in s.awards); now = {}
    for i, d in PD.items():
        c, ln = season_line(i, yr, (d["sea"] or {}).get(yr) or {"w": []}, byp.get(i, {}), lv[i], s.dpick.get(i), s.L.get("playoff_week_start", 15) + 2)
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
        for a in won:
            if a != "Champion": c["hon"] += AWARD.get(a, 3)
        rs = {str(x[0]) for x in ru if x[1] == "Runner-up"}; c["post"] += 5 * len(rs)
        for y, x in rows:          # started the final and won it, not just on the team
            if y in rings and x[1].get("fin"): c["post"] += 15
        for x in ru:
            if x[1] == "Runner-up": continue
            c["hon"] += 7 if "2nd team" in x[1] else AWARD.get(x[1], 3) * {2: .4, 3: .2}.get(x[2], .1)
        c["rec"] = 3 * hi[i] ** .65 if hi[i] else 0.0
        c["low"] -= .5 * lo[i] + 8 * len(S._pdb.get(i, []))
        v = max(0.0, sum(c.values())); x = rows[-1][1]
        out.append(dict(id=i, v=v, c=c, T=dict(T), p=x[2], n=re.sub(r"\s*\(R\)$", "", x[3]), won=won, ru=len(ru), y=[a for a, _ in rows]))
    out.sort(key=lambda e: (-e["v"], e["n"])); pr = Counter()
    for k, e in enumerate(out, 1): pr[e["p"]] += 1; e["k"], e["pk"], e["t"] = k, pr[e["p"]], tier(e["v"])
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
    return dict(prod=f"{T.get('war', 0):+.2f} WAR", dom=", ".join(x for x in (f"{T['m']}x Weekly MVP" if T.get("m") else "", f"{T['g']}x Game MVP" if T.get("g") else "", pl(T["n1"], f"week as {e['p']}1", f"weeks as {e['p']}1") if T.get("n1") else "") if x),
                hon=", ".join(x for x in (pl(sum(aw.values()), "award") if aw else "", pl(e["ru"], "runner-up", "runners-up") if e["ru"] else "") if x),
                post=", ".join(x for x in ("Champion" if "Champion" in e["won"] else "", pl(T["pa"], "appearance") if T.get("pa") else "", f"{T['pw']}-{T['po'] - T['pw']} as a starter" if T.get("po") else "") if x),
                mom=f"{100 * T.get('cpa', 0):+.1f}% title odds, {T.get('wpa', 0):+.2f} wins of WPA", rec="", win=f"{T.get('w', 0):g}-{T.get('l', 0):g} as a starter", lon=f"{pl(T.get('st', 0), 'start')}, {pl(T.get('ros', 0), 'week')} rostered", low="")


CSS = """
.lsx{--g:#F2D46B;position:relative;overflow:hidden;margin:18px 0 12px;padding:24px;border-radius:14px;color:#fff;background:radial-gradient(120% 140% at 0 0,#223f7c 0,#0e1d41 46%,#081128 100%);box-shadow:inset 0 0 0 1px rgba(242,212,107,.45),0 14px 34px rgba(8,17,40,.2);display:grid;grid-template-columns:auto minmax(0,1fr);gap:26px 32px;align-items:center}
.lsring{position:relative;width:196px;height:196px}.lsring svg{width:100%;height:100%;transform:rotate(-90deg);display:block}
.lsring .in{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.lsring b{font:900 72px/.9 var(--disp);color:var(--g)}.lsring em{font:800 17px/1.2 var(--disp);font-style:normal;color:#fff;margin-top:6px}
.lsx h2{margin:0;padding:0;border:0;font:900 30px/1.05 var(--disp);color:#fff}.lsrk{display:flex;flex-wrap:wrap;gap:8px 22px;margin:10px 0 14px}.lsrk div{line-height:1.1}.lsrk b{font:900 34px/1 var(--disp);color:var(--g)}.lsrk small{display:block;font-size:12.5px;color:rgba(255,255,255,.75);margin-top:3px}
.lsnx{margin:0;font-size:14px;color:rgba(255,255,255,.8)}.lsnx a{color:var(--g);font-weight:700}
.lspt{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 30px;border-top:1px solid rgba(255,255,255,.14);padding-top:18px}
.lsp{align-content:start;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:baseline}.lsp span{font:700 14px var(--body)}.lsp b{font:800 19px/1 var(--disp)}.lsp i{grid-column:1/-1;height:7px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden}.lsp i u{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#C9A227,#F2D46B)}
.lsp small{grid-column:1/-1;font-size:12px;color:rgba(255,255,255,.62);min-height:15px}.lsp.neg b{color:#FFAE9F}.lsp.neg i u{background:#D8674F}
.lspod{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:14px;margin:26px 0 22px;align-items:stretch}
.lspc{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:180px;padding:18px;border-radius:14px;text-decoration:none;color:#fff;background:radial-gradient(120% 140% at 0 0,#223f7c 0,#0e1d41 50%,#081128 100%);overflow:hidden}
.lspc .no{position:absolute;right:14px;top:2px;font:900 118px/1 var(--disp);color:rgba(255,255,255,.08)}.lspc strong{font:900 27px/1.05 var(--disp)}.lspc small{color:rgba(255,255,255,.72);font-size:13px;margin-top:4px}.lspc .sc{font:900 54px/1 var(--disp);color:#D7DEEA;margin-bottom:auto}
.lspc.k1{box-shadow:inset 0 0 0 2px #E2AE2A,0 14px 34px rgba(201,162,39,.25)}.lspc.k1 .sc{font-size:92px;color:#F2D46B}.lspc.k1 strong{font-size:38px}.lspc.k3 .sc{color:#E0A878}.lspc:hover{filter:brightness(1.08)}
.lsleg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:12px 0 6px;font-size:12.5px;color:var(--mute)}.lsleg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.lsl{background:#fff;border:1px solid var(--rule);border-radius:12px;overflow:hidden}.lstr{padding:9px 16px;background:var(--paper);border-bottom:1px solid var(--rule);display:flex;justify-content:space-between;font:800 15px var(--disp)}.lstr small{font:600 12px var(--body);color:var(--mute)}
.lsr{display:grid;grid-template-columns:34px minmax(0,220px) minmax(0,1fr) 58px;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid #EEF1F5;text-decoration:none;color:var(--ink)}.lsr:hover{background:#F6F8FC}
.lsr .rk{font:800 17px var(--disp);color:var(--mute);text-align:center}.lsr .nm b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lsr .nm small{color:var(--mute);font-size:12px}.lsr .sc{font:900 24px/1 var(--disp);text-align:right}
.lsb{display:flex;height:14px;border-radius:4px;overflow:hidden;gap:1px}.lsb i{display:block;height:100%}.lsr[hidden],.lstr[hidden]{display:none}
.lsmore{display:block;width:100%;padding:13px;border:0;background:#fff;font:700 14px var(--body);color:var(--ink);cursor:pointer}
@media(max-width:760px){.lsx{padding:18px 16px;grid-template-columns:1fr;gap:16px;justify-items:center;text-align:center}.lsrk{justify-content:center}.lspt{width:100%;gap:12px 18px;text-align:left}.lsring{width:172px;height:172px}.lsring b{font-size:62px}
.lspod{grid-template-columns:1fr 1fr}.lspc.k1{grid-column:1/-1}.lspc{min-height:138px;padding:14px}.lspc strong{font-size:21px}.lspc .sc{font-size:42px}
.lsr{grid-template-columns:26px minmax(0,1fr) 52px;gap:4px 10px;padding:10px 12px}.lsr .lsb{grid-column:2/-1;grid-row:2;height:9px}.lsr .sc{font-size:22px}}
"""


def page(S, L, pre, E):
    top = max(e["v"] for e in L); tm = lambda e: ", ".join(dict.fromkeys(S.s.M[x[1]] for x in (S._lgPD.get(e["id"]) or {"sea": {}})["sea"].get(str(S.yr), {"w": []})["w"] if x[1] in S.s.M))
    href = lambda e: f'{pre}player/{e["id"]}/legacy'
    pod = "".join(f'<a class="lspc k{k}" href="#/player/{e["id"]}/legacy"><span class="no">{k}</span><span class="sc">{e["v"]:.0f}</span><strong>{E(e["n"])}</strong><small>{e["p"]}, {E(tm(e))}. {e["t"]}</small></a>' for k, e in enumerate(L[:3], 1))
    rows, cur = "", None; CN = Counter(e["t"] for e in L); lo_ = dict((n, t) for t, n in TIERS)
    for e in L:
        ex = " data-x hidden" if e["k"] > 50 else ""
        if e["t"] != cur:
            cur = e["t"]; rows += f'<div class="lstr" data-t="{cur}"{ex}><span>{cur}</span><small>{lo_[cur]:,}+</small></div>'
        bar = "".join(f'<i style="width:{100 * e["c"][k] / top:.2f}%;background:{c}" title="{n} {e["c"][k]:.1f}"></i>' for k, n, c in PARTS if e["c"][k] > 0.05)
        rows += f'<a class="lsr" data-p="{e["p"]}" href="#/player/{e["id"]}/legacy"{ex}><span class="rk">{e["k"]}</span><span class="nm"><b>{E(e["n"])}</b><small>{e["p"]}, {E(tm(e))}</small></span><span class="lsb">{bar}</span><span class="sc">{e["v"]:.0f}</span></a>'
    js = ("var b=event.target.closest(`button`);if(!b)return;var m=this.closest(`main`),p=b.dataset.p;[].forEach.call(this.children,function(x){x.setAttribute(`aria-pressed`,x===b)});"
          "var n=0;[].forEach.call(m.querySelectorAll(`.lsr`),function(r){var ok=p===`All`||r.dataset.p===p;if(ok)n++;r.hidden=!ok||n>50;r.toggleAttribute(`data-x`,ok&&n>50);if(!r.dataset.k)r.dataset.k=r.querySelector(`.rk`).textContent;r.querySelector(`.rk`).textContent=p===`All`?r.dataset.k:n});"
          "[].forEach.call(m.querySelectorAll(`.lstr`),function(t){var x=t.nextElementSibling,s=false;while(x&&x.classList.contains(`lsr`)){if(!x.hidden)s=true;x=x.nextElementSibling}t.hidden=!s;t.toggleAttribute(`data-x`,!s)});m.querySelector(`.lsmore`).hidden=n<=50")
    more = "var m=this.closest(`main`),pb=m.querySelector(`.lsf [aria-pressed=true]`),p=pb?pb.dataset.p:`All`;[].forEach.call(m.querySelectorAll(`.lsr[data-x]`),function(x){if(p===`All`||x.dataset.p===p)x.hidden=false});[].forEach.call(m.querySelectorAll(`.lstr`),function(t){var x=t.nextElementSibling;while(x&&x.classList.contains(`lsr`)){if(!x.hidden){t.hidden=false;break}x=x.nextElementSibling}});this.hidden=true"
    filt = f'<div class="rtog chips lsf" role="group" aria-label="Position" onclick="{js}">' + "".join(f'<button type="button" data-p="{p}" aria-pressed="{"true" if p == "All" else "false"}">{p}</button>' for p in ("All", "QB", "RB", "WR", "TE", "K", "DEF")) + "</div>"
    leg = '<div class="lsleg">' + "".join(f'<span><i style="background:{c}"></i>{n}</span>' for k, n, c in PARTS if k != "low") + "</div>"
    how = ('<details class="wdd"><summary>How it adds up</summary><div class="wddb"><p>Nothing resets. Every season adds to the last.</p><div class="wtw"><table class="wtab"><thead><tr><th>Part</th><th>What counts</th></tr></thead><tbody>'
           + "".join(f"<tr><td><b>{a}</b></td><td style=\"white-space:normal\">{b}</td></tr>" for a, b in WHAT) + '</tbody></table></div>'
           + '<div class="wtw"><table class="wtab"><thead><tr><th>Tier</th><th>Score</th><th>Players</th></tr></thead><tbody>' + "".join(f"<tr><td><b>{n}</b></td><td>{t:,}+</td><td>{CN[n]}</td></tr>" for t, n in TIERS) + "</tbody></table></div></div></details>")
    return (f'<main class="wrap"><div class="lspod">{pod}</div><section>{filt}{leg}<div class="lsl">{rows}<button type="button" class="lsmore" onclick="{more}">Show everyone</button></div></section><section class="wsecs">{how}</section></main>')


def client(L):
    """The compact version each player's Legacy tab draws from."""
    out = {}
    for e in L:
        nx = next(((t, n) for t, n in reversed(TIERS) if t > e["v"]), None); lo = max(t for t, _ in TIERS if t <= e["v"]); nt = notes(e)
        out[e["id"]] = [round(e["v"]), e["k"], e["pk"], e["t"], round((e["v"] - lo) / (nx[0] - lo), 3) if nx else 1, [math.ceil(nx[0] - e["v"]), nx[1]] if nx else 0,
                        [[round(e["c"][k], 1), e["r"][k], nt[k]] for k, _, _ in PARTS]]
    mx = [round(max(abs(e["c"][k]) for e in L), 1) for k, _, _ in PARTS]
    return dict(n=len(L), mx=mx, nm=[n for _, n, _ in PARTS], p=out)


JS = r"""<script>window.lgScore=function(id,d){ var G=window.LGS, x=G&&G.p[id]; if(!x) return '';
  var o=function(n){ var a=n%100,b=n%10; return n+(a>10&&a<14?'th':b===1?'st':b===2?'nd':b===3?'rd':'th'); }, C=2*Math.PI*88;
  return '<section class="lsx"><div class="lsring" role="img" aria-label="Legacy score '+x[0]+'"><svg viewBox="0 0 196 196"><circle cx="98" cy="98" r="88" fill="none" stroke="rgba(255,255,255,.13)" stroke-width="11"/><circle cx="98" cy="98" r="88" fill="none" stroke="#E9C04A" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+(C*Math.max(.01,x[4])).toFixed(1)+' '+C.toFixed(1)+'"/></svg><div class="in"><b>'+x[0]+'</b><em>'+x[3]+'</em></div></div>'
    +'<div><h2>Legacy score</h2><div class="lsrk"><div><b>'+o(x[1])+'</b><small>all time, of '+G.n+'</small></div><div><b>'+o(x[2])+'</b><small>among '+d.p+(d.p==='DEF'?'':'s')+'</small></div></div><p class="lsnx">'+(x[5]?x[5][0]+' from '+x[5][1]+'. ':'')+'<a href="#/legacy">All-time rankings</a></p></div>'
    +'<div class="lspt">'+x[6].map(function(p,k){ if(k===8&&!p[0]) return ''; var neg=p[0]<0; return '<div class="lsp'+(neg?' neg':'')+'"><span>'+G.nm[k]+'</span><b>'+(neg?'\u2212':'')+Math.abs(p[0])+'</b><i><u style="width:'+(G.mx[k]?Math.min(100,100*Math.abs(p[0])/G.mx[k]):0).toFixed(1)+'%"></u></i><small>'+[p[2],!neg&&p[0]>0&&p[1]<=10?o(p[1])+' all time':''].filter(Boolean).join('. ')+'</small></div>'; }).join('')+'</div></section>'; };</script>"""
