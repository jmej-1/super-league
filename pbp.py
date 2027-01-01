"""Play-by-play fantasy points and in-game win probability.

ESPN play text names players as "F.Last". Each play is turned into fantasy points for the Super League scoring
(yards, catches, TDs, picks, fumbles, kicks, defense), then every player's running total is anchored to his real
Sleeper final: whatever the text missed (2-pt tries, return yards, stat corrections) is spread evenly over the game clock,
so the end of every game is exact and the swings in between are the real plays."""
import os, re, json, glob, math, datetime as dt
from collections import defaultdict
from scipy.stats import norm

def ncdf(x): return 0.5 * math.erfc(-x / 1.4142135623730951)          # the normal curve: same numbers as scipy's, a hundred times faster

def disk(name, key, make):
    """A finished week's slow pieces never change, so an update loop that runs all day works them out once: kept in $SLCACHE (off when it isn't set).
    key: everything the answer depends on. This file's own code is part of it."""
    d = os.environ.get("SLCACHE")
    if not d: return make()
    import hashlib, pickle
    global _SRC
    try: _SRC
    except NameError: _SRC = open(__file__, "rb").read()
    fn = os.path.join(d, name + "_" + hashlib.sha1(_SRC + pickle.dumps(key, 4)).hexdigest() + ".pkl")
    try:
        with open(fn, "rb") as f: return pickle.load(f)
    except Exception: pass
    v = make()
    try:
        os.makedirs(d, exist_ok=True)
        with open(fn + ".tmp", "wb") as f: pickle.dump(v, f, 4)
        os.replace(fn + ".tmp", fn)
    except Exception as ex: print("cache", ex)
    return v

ESPN = {"WSH": "WAS"}
XTD_ = {"Interception Return Touchdown", "Fumble Return Touchdown"}        # defensive touchdowns: not charged to the defense that gave them up (return TDs on kicks are)
TCODE = {"LA": "LAR", "HST": "HOU", "BLT": "BAL", "CLV": "CLE", "ARZ": "ARI", "WSH": "WAS", "JAC": "JAX", "SD": "LAC", "OAK": "LV"}   # team codes inside ESPN's play text
SUF = re.compile(r"\s+(Jr\.?|Sr\.?|II|III|IV|V)$")
YDS = re.compile(r" for (-?\d+) yards?| for no gain")
FGD = re.compile(r"(\d+) yard field goal")
ISO = "%Y-%m-%dT%H:%M:%SZ"

def key_of(full):
    full = SUF.sub("", full.strip())
    if " " not in full: return None
    first, rest = full.split(" ", 1)
    return f"{first[0]}.{rest}"

def LAT(t):
    """Each lateral in a play: (where the man's name starts, the yards he ran), in order."""
    return [(m.start(1), int(m.group(2)) if m.group(2) else 0) for m in re.finditer(r"Lateral to ([A-Z][a-z]{0,2}\.\s?[A-Z][A-Za-z'\-\.]*)[^.]*?(?:for (-?\d+) yards?|for no gain)", t)]

def keys_of(full):
    """Every way ESPN writes a name: 'B.Robinson', and 'Bi.Robinson' / 'Bri.Thomas' when two players share the short form."""
    k = key_of(full)
    if not k: return []
    first, rest = SUF.sub("", full.strip()).split(" ", 1)
    return [k] + [f"{first[:n]}.{rest}" for n in (2, 3) if len(first) > n]

def tier(pa):
    return 10 if pa == 0 else 7 if pa <= 6 else 4 if pa <= 13 else 1 if pa <= 20 else 0 if pa <= 27 else -1 if pa <= 34 else -4

PA_AVG, PA_SD = 22.0, 10.0                       # an NFL offense scores about 22, give or take 10
_Z = [norm.ppf((k + 0.5) / 41) for k in range(41)]
def exp_tier(pa_now, f):
    """Expected points-allowed bonus at the final, given points allowed so far and the share of the game played."""
    left = max(0.0, 1.0 - f)
    if left <= 0: return float(tier(pa_now))
    m, sd = PA_AVG * left, PA_SD * math.sqrt(left)
    return sum(tier(pa_now + max(0, round(m + z * sd))) for z in _Z) / len(_Z)
E0 = None

DEFP = {}
def def_proj(w, D=None):
    """{team: (projected points allowed, projected points from sacks, turnovers, touchdowns and the rest)} for a week, from Week 16 of 2026 on."""
    if w not in DEFP:
        DEFP[w] = {}; fn = os.path.join(D or PDIR, f"def_proj_{w}.txt")
        if os.path.exists(fn):
            for l in open(fn):
                x = l.rstrip("\n").split("|")
                if len(x) == 3 and not l.startswith("#"): DEFP[w][x[0]] = (float(x[1]), float(x[2]))
    return DEFP[w]
PDIR = "data"
DEF_PRIOR, DEF_TRAIL = 6.0, 0.15          # live pace counts as games against 6 of the projection; an opponent 14+ behind has to throw: 15% more sacks and turnovers
def exp_tier_vs(pa_now, f, mu):
    left = max(0.0, 1.0 - f)
    if left <= 0: return float(tier(pa_now))
    return sum(tier(pa_now + max(0, round(mu * left + z * PA_SD * math.sqrt(left)))) for z in _Z) / len(_Z)

def def_left(pa_now, f, pj, dp=None, cur=0.0, mg=0):
    """What a defense whose game is on is still expected to add: the points-allowed bonus it should end with instead of the one it has right now
    (every defense starts on the shutout bonus), plus what it should still get from sacks and turnovers. Below zero when the bonus is due to shrink.
    dp: its projected points allowed and sack-and-turnover points; cur: its points so far without the bonus; mg: how far its own team is ahead.
    Tested on every defense, Weeks 5-14 of 2026, at seven points of the game: misses the final by 3.96 (root mean square), 3.97 without dp, 6.01 when the bonus was just added on top."""
    global E0
    left = max(0.0, 1.0 - f)
    if not dp:
        if E0 is None: E0 = exp_tier(0, 0.0)
        return exp_tier(pa_now, f) - tier(pa_now) + (pj - E0) * left
    mu, st = dp; e0 = exp_tier_vs(0, 0.0, mu)
    rate = (st * DEF_PRIOR + cur) / (DEF_PRIOR + f) * (1 + DEF_TRAIL * max(-1.0, min(1.0, mg / 14)))
    return exp_tier_vs(pa_now, f, mu) - tier(pa_now) + (rate + pj - st - e0) * left

def load(D):
    global PDIR
    PDIR = D; DEFP.clear()
    G = {}
    for f in glob.glob(os.path.join(D, "pbp", "*.json")):
        try: g = json.load(open(f))
        except Exception: continue
        g["away"] = ESPN.get(g["away"], g["away"]); g["home"] = ESPN.get(g["home"], g["home"])
        g["tid"] = {k: ESPN.get(v, v) for k, v in (g.get("tid") or {}).items()}
        G[g["id"]] = g
    # Plays the official stats don't count, checked by hand (week|team in the game|quarter|clock m:ss|start of the play text):
    # ESPN's feed keeps them, so they're dropped here
    fx = os.path.join(D, "pbp_fix.txt")
    if os.path.exists(fx):
        for l in open(fx):
            if l.startswith("#") or l.count("|") < 4: continue
            w_, t_, q_, c_, tx_ = l.rstrip("\n").split("|", 4)
            mm, ss = (c_.split(":") + ["0"])[:2]
            for g in G.values():
                if g.get("w") != int(w_) or t_ not in (g["away"], g["home"]): continue
                g["plays"] = [p for p in g["plays"] if not (p[1] == int(q_) and p[2] == int(mm) * 60 + int(ss) and p[4].strip().startswith(tx_.strip()))]
    # Points the play text can't show, checked by hand against the official stats (week|team in the game|quarter|clock m:ss|start of
    # the play text|who gets them|points|why): ESPN cut the text short, or wrote the wrong tackler
    ad = os.path.join(D, "pbp_add.txt")
    if os.path.exists(ad):
        for l in open(ad):
            if l.startswith("#") or l.count("|") < 6: continue
            w_, t_, q_, c_, tx_, who_, pt_ = l.rstrip("\n").split("|")[:7]
            mm, ss = (c_.split(":") + ["0"])[:2]
            for g in G.values():
                if g.get("w") == int(w_) and t_ in (g["away"], g["home"]): g.setdefault("_adds", []).append((int(q_), int(mm) * 60 + int(ss), tx_.strip(), who_, float(pt_)))
    return G

def frac_of(period, clock):
    return max(0.0, min(1.0, ((period - 1) * 900 + (900 - clock)) / 3600)) if period <= 4 else 1.0

AMBIG = set()          # (game, short name, players) the build couldn't tell apart, for the check log

FULL_ = r"[A-Z][A-Za-z'\.\-]+(?: [A-Z][A-Za-z'\.\-]+)+?"
def _xtra(ex):
    """The try after a touchdown, from ESPN's short summary form, in the long form the parser reads."""
    ex = (ex or "").strip()
    m = re.match(r"(" + FULL_ + r") Kick$", ex)
    if m: return f" {key_of(m.group(1))} extra point is GOOD."
    m = re.match(r"(" + FULL_ + r") PAT (failed|blocked)$", ex)
    if m: return f" {key_of(m.group(1))} extra point is {'BLOCKED' if m.group(2) == 'blocked' else 'No Good'}."
    m = re.match(r"(" + FULL_ + r") Pass to (" + FULL_ + r") for Two-Point Conversion$", ex)
    if m: return f" TWO-POINT CONVERSION ATTEMPT. {key_of(m.group(1))} pass to {key_of(m.group(2))} is complete. ATTEMPT SUCCEEDS."
    m = re.match(r"(" + FULL_ + r") (?:Run|Rush) for Two-Point Conversion$", ex)
    if m: return f" TWO-POINT CONVERSION ATTEMPT. {key_of(m.group(1))} rushes up the middle. ATTEMPT SUCCEEDS."
    return ""

_NMX = r"[A-Z][a-z]{0,3}\.\s?[A-Z][A-Za-z'\-]+(?:\s(?:Jr|Sr|II|III|IV)\.?)?"
ELIG_ = re.compile(rf"{_NMX}(?:,\s*{_NMX})*(?:,?\s*and\s+{_NMX})?\s+reported in as eligible\.?\s*")

def norm_text(txt):
    """ESPN writes some plays in a short summary form with full names ('Jalen Coker 26 Yd pass from Bryce Young (X Kick)',
    'Kirk Cousins Pass Complete for 5 Yds to Michael Mayer'). Rewrite those in the long play-by-play form so they score like any other."""
    t = txt.strip().rstrip(".")
    m = re.match(r"^(" + FULL_ + r") (\d+) Yd pass from (" + FULL_ + r")\s*(?:\((.*)\))?$", t)
    if m: return f"{key_of(m.group(3))} pass short to {key_of(m.group(1))} for {m.group(2)} yards, TOUCHDOWN." + _xtra(m.group(4))
    m = re.match(r"^(" + FULL_ + r") (\d+) Yd Run\s*(?:\((.*)\))?$", t)
    if m: return f"{key_of(m.group(1))} up the middle for {m.group(2)} yards, TOUCHDOWN." + _xtra(m.group(3))
    m = re.match(r"^(" + FULL_ + r") Pass Complete for (-?\d+) Yds? to (" + FULL_ + r") \3 Fumble (" + FULL_ + r") -?\d+ Yd Fumble Recovery$", t)
    if m: return f"{key_of(m.group(1))} pass short to {key_of(m.group(3))} for {m.group(2)} yards. FUMBLES ({key_of(m.group(4))}), RECOVERED by @D-{key_of(m.group(4))}."      # @D: the defense, filled in once the play's teams are known
    m = re.match(r"^(" + FULL_ + r") Pass Complete for (-?\d+) Yds? to (" + FULL_ + r")$", t)
    if m: return f"{key_of(m.group(1))} pass short to {key_of(m.group(3))} for {m.group(2)} yards."
    m = re.search(r"(?:^|Pnlty )(" + FULL_ + r") (-?\d+) Yd Rush$", t)
    if m and " Yd Rush" in t: return f"{key_of(m.group(1))} up the middle for {m.group(2)} yards."
    return txt

def parse_game(g, cands, rank=None):
    """cands: {team: [(pid, key)]}. Returns (times, fracs, cum) with cum[pid] = running fantasy points after each play."""
    away, home = g["away"], g["home"]
    keys = {}                                    # key -> [(pid, team)]
    for t in (away, home):
        for pid, k in cands.get(t, []):
            for k_ in (k if isinstance(k, (list, tuple)) else [k]):
                if k_: keys.setdefault(k_, []).append((pid, t))
    pat = re.compile(r"(?<![A-Za-z])(" + "|".join(sorted((re.escape(k) for k in keys), key=len, reverse=True)) + r")(?![a-z])") if keys else None
    plays = g["plays"]
    # fill missing wall clocks from the neighbours
    last = None
    for p in plays:
        if p[0]: last = p[0]
        elif last: p[0] = last
    first = next((p[0] for p in plays if p[0]), None)
    for p in plays:
        if not p[0]: p[0] = first or g["kick"].replace("Z", ":00Z")
    # ESPN sometimes stamps a game's last plays hours (or a day) late. A jump of more than 50 minutes between plays
    # never happens in a real game (halftime is ~20), so pull everything after it back to a minute after the play before.
    import datetime as _dt
    fmt_ = "%Y-%m-%dT%H:%M:%SZ"; shift = _dt.timedelta(0); prev = None
    for p in plays:
        tt = _dt.datetime.strptime(p[0], fmt_) - shift
        if prev is not None and tt - prev > _dt.timedelta(minutes=50):
            shift += tt - prev - _dt.timedelta(minutes=1); tt = prev + _dt.timedelta(minutes=1)
        p[0] = tt.strftime(fmt_); prev = tt
    run = defaultdict(float); times, fracs, cum, pas, info = [], [], [], [], []
    last_spot = (None, None); last_passer = {}                     # (offense, where the last play ended): the line of scrimmage for a dropped snap
    pa = {away: 0, home: 0}                      # points each defense has allowed
    ex_ = {away: 0, home: 0}                     # of those, scored by the other team's defense or special teams: not the defense's fault
    for p in plays:
        r0 = dict(run)
        wc, per, clk, typ, txt, asc, hsc, ofid = p[:8]; tov = p[8] if len(p) > 8 else 0
        txt = norm_text(txt)
        txt = re.sub(r"extra point is Blocked", "extra point is BLOCKED", txt)
        txt = ELIG_.sub("", txt)                    # "L.Borom reported in as eligible.": a lineman's name, never the man on the play
        if re.search(r"the play was REVERSED\.", txt):                # a replay reversal: ESPN writes the original call, then the real one
            txt = re.split(r"the play was REVERSED\.\s*", txt, 1)[1] or txt
        off = g["tid"].get(str(ofid)); dfn = home if off == away else away if off == home else None
        # Forced fumbles, from the play as ESPN wrote it (before any rewrite below folds an own recovery into a run): 1 to the team
        # that didn't have the ball for every "FUMBLES (tackler)", whoever recovers. The ball changes hands at each recovery by the other team.
        if "FUMBLES" in txt and "No Play" not in txt and typ != "Penalty" and off in (away, home):
            sf_ = re.search(r"PENALTY on ([A-Z]{2,3})-.{0,80}?enforced in End Zone, SAFETY", txt)
            ps_ = dfn if ((re.search(r"\b(kicks|punts)\b", txt) and typ != "Sack") or -1 < txt.find("INTERCEPTED") < txt.find("FUMBLES")) else off      # a pick, then a fumble on the return: the defense had it
            if not (sf_ and TCODE.get(sf_.group(1), sf_.group(1)) == ps_):
                fz_ = list(re.finditer(r"FUMBLES(?: \(([^)]*)\))?", txt)); d0_ = off if (re.search(r"\b(kicks|punts)\b", txt) and typ != "Sack") else dfn      # the defense at the snap, or the kicking team
                for n_, f_ in enumerate(fz_):
                    ot_ = home if ps_ == away else away if ps_ == home else None
                    # only the team on defense (or covering the kick) at the snap: the old offense stripping it back on a return isn't a defense stat
                    if ot_ and ot_ == d0_ and f_.group(1) is not None and not f_.group(1).startswith("Aborted"): run[ot_] += 1
                    rm_ = re.search(r"(?:RECOVERED|recovered) by ([A-Z]{2,3})-", txt[f_.end():fz_[n_ + 1].start() if n_ + 1 < len(fz_) else len(txt)])
                    if rm_ and TCODE.get(rm_.group(1), rm_.group(1)) in (away, home): ps_ = TCODE.get(rm_.group(1), rm_.group(1))
        om_ = re.search(r"FUMBLES[^.]*?(?:recovered|RECOVERED) by ([A-Z]{2,3})-[A-Za-z'\.\- ]+? at (?:[A-Z]{2,3} )?\d+\.\s+(\S.*)$", txt)
        if om_ and off and TCODE.get(om_.group(1), om_.group(1)) == off and " pass " in om_.group(2):
            txt = om_.group(2)                     # a botched snap the offense fell on, then a pass: the pass is the play
        # A dropped snap he picks back up: not a fumble that matters, and the play is what he did next. A run counts from the line of
        # scrimmage to where he ended (ESPN writes the yards to the drop and then the yards after it); a pass after it is just a pass.
        if "@D-" in txt: txt = txt.replace("@D-", (dfn or "XX") + "-")
        mp_ = re.search(r"([A-Z][a-z]{0,3}\.\s?[A-Z][A-Za-z'\-]+) pass ", txt)
        if mp_ and off: last_passer[off] = mp_.group(1)
        rt_ = re.match(r"^\s*(" + FULL_ + r") (\d+) Yd (Interception Return|Fumble Recovery|Fumble Return|Punt Return|Kickoff Return|Blocked Punt Return)\s*(?:\((.*)\))?\s*$", txt)
        if rt_:          # a return touchdown in ESPN's summary form: who took it back, plus the kick after (and, on a pick-six, the passer threw it)
            ret_ = key_of(rt_.group(1)); qb_ = last_passer.get(off) if "Interception" in rt_.group(3) else None
            txt = (f"{qb_} pass INTERCEPTED by {ret_}. " if qb_ else "") + f"{ret_} for {rt_.group(2)} yards, TOUCHDOWN." + _xtra(rt_.group(4))
            typ = {"Interception Return": "Interception Return Touchdown", "Punt Return": "Punt Return Touchdown", "Kickoff Return": "Kickoff Return Touchdown",
                   "Blocked Punt Return": "Blocked Punt Touchdown", "Fumble Recovery": "Fumble Recovery (Own) Touchdown"}.get(rt_.group(3), "Fumble Return Touchdown")   # "Fumble Recovery": the offense fell on its own fumble in the end zone      # ESPN's own label on these is sometimes wrong ("Fumble Recovery (Own)" on a pick-six)
        # A fumble his own team falls on, then someone else carries it on: the last man to run it gets the yards from the line of
        # scrimmage to where he was stopped (the official way to credit it); the man who fumbled keeps what he'd gained before it.
        ow2_ = re.search(r"FUMBLES(?: \([^)]*\))?(?: at (?:[A-Z]{2,3} )?\d+)?, recovered by ([A-Z]{2,3})-\S+ at [^.]*?\d+\.\s+(.*)$", txt)
        if ow2_ and off and TCODE.get(ow2_.group(1), ow2_.group(1)) == off and " pass " not in txt and "Lateral" not in txt:
            pre2_ = txt[:ow2_.start()]; fq2_ = lambda tm, yl: int(yl) if (not tm or TCODE.get(tm, tm) == off) else 100 - int(yl)
            m1_ = re.search(r" to (?:([A-Z]{2,3}) )?(\d+) for (-?\d+) yards?", pre2_)
            ls_ = list(re.finditer(r"(?:Handoff to |Lateral to )?([A-Z][a-z]{0,3}\.\s?[A-Z][A-Za-z'\-]+)(?: [a-z ]+?)? (?:to|ob at|pushed ob at|ran ob at) (?:([A-Z]{2,3}) )?(\d+) for (-?\d+) yards?", ow2_.group(2)))
            los3_ = last_spot[1] if last_spot[0] == off else None
            ab_ = "(Aborted)" in txt[:ow2_.start() + 20] and not m1_ and los3_ is not None      # a dropped snap a teammate picked up and ran with
            if ab_ and ls_:
                L_ = ls_[-1]; net_ = max(0, (100 if "TOUCHDOWN" in ow2_.group(2) else fq2_(L_.group(2), L_.group(3))) - los3_)
                txt = f"{L_.group(1)} up the middle to {(L_.group(2) + ' ') if L_.group(2) else ''}{L_.group(3)} for {net_} yards." + (" TOUCHDOWN." if "TOUCHDOWN" in ow2_.group(2) else ""); typ = "Rush"
            elif m1_ and ls_:
                los2_ = fq2_(m1_.group(1), m1_.group(2)) - int(m1_.group(3)); L_ = ls_[-1]
                net_ = (100 if "TOUCHDOWN" in ow2_.group(2) else fq2_(L_.group(2), L_.group(3))) - los2_
                txt = pre2_.rstrip() + f" Lateral to {L_.group(1)} to {(L_.group(2) + ' ') if L_.group(2) else ''}{L_.group(3)} for {net_} yards." + (" TOUCHDOWN." if "TOUCHDOWN" in ow2_.group(2) else "")
        own_ = re.search(r"FUMBLES(?: \(([^)]*)\))?(?: at ([A-Z]{2,3}) (\d+))?, and recovers at (?:[A-Z]{2,3} )?\d+\.\s+(\S.*)$", txt)
        los_ = last_spot[1] if last_spot[0] == off else None
        sm_ = list(re.finditer(r" (?:to|at) (?:([A-Z]{2,3}) )?(\d+)(?=[ .,;])", txt))
        if sm_ and off and "No Play" not in txt and typ not in ("Kickoff", "Punt", "Penalty"):
            fq_ = lambda tm, yl: int(yl) if (not tm or TCODE.get(tm, tm) == off) else 100 - int(yl)
            last_spot = (off, fq_(sm_[-1].group(1), sm_[-1].group(2)))
        if own_ and off and (own_.group(1) is None or own_.group(1).startswith("Aborted")) and "RECOVERED by" not in txt[:own_.start()]:
            rest_ = own_.group(4); pre_ = txt[:own_.start()]
            fp_ = lambda tm, yl: int(yl) if (not tm or TCODE.get(tm, tm) == off) else 100 - int(yl)
            if re.search(r" pass |sacked|spiked|kneels", rest_):
                txt = re.match(r"\s*(?:\([^)]*\)\s*)?", pre_).group(0) + rest_
                typ = "Pass Incompletion" if "incomplete" in rest_ else "Pass Reception" if " pass " in rest_ else typ
            else:
                m1_ = re.search(r" to (?:([A-Z]{2,3}) )?(\d+) for (-?\d+) yards?", pre_)
                st_ = (fp_(m1_.group(1), m1_.group(2)) - int(m1_.group(3))) if m1_ else los_ if los_ is not None else (fp_(own_.group(2), own_.group(3)) if own_.group(2) else None)
                m2_ = list(re.finditer(r" (?:to|ob at|out of bounds at|at) (?:([A-Z]{2,3}) )?(\d+) for (?:-?\d+ yards?|no gain)", rest_))
                en_ = 100 if "TOUCHDOWN" in rest_ else (fp_(m2_[-1].group(1), m2_[-1].group(2)) if m2_ else None)
                fs_ = fp_(own_.group(2), own_.group(3)) if own_.group(2) else None
                if st_ is not None and en_ is not None and en_ < st_ and fs_ is not None and not m1_: st_ = en_      # a dropped snap he couldn't get back past the line: no run (the lost ground is the fumble's), 0 yards
                txt = re.sub(r"for -?\d+ yards?|for no gain", f"for {en_ - st_} yards", rest_, count=1) if (st_ is not None and en_ is not None) else rest_
                typ = "Rush"
        if typ == "Penalty" and "No Play" not in txt and re.search(r" pass | for -?\d+ yards?| for no gain|INTERCEPTED|sacked", txt.split("PENALTY")[0]):
            typ = "Pass Interception Return" if "INTERCEPTED" in txt else "Sack" if "sacked" in txt else "Play"      # the foul came after the play: the play stands
        if typ == "Pass Incompletion" and "INTERCEPTED" in txt and "No Play" not in txt: typ = "Pass Interception Return"
        if "No Play" in txt or typ in ("Penalty", "Timeout", "Official Timeout", "End Period", "End of Half", "End of Game", "Two-minute warning"):
            hits = []
        else:
            hits = []
            if pat:
                for m in pat.finditer(txt):
                    opts = keys[m.group(1)]
                    if len(opts) > 1:
                        # two players ESPN writes the same way ('B.Robinson': Bijan and Brian, both ATL). Same team as the
                        # offense first; then the one actually playing: points this week, then not on IR/out.
                        same = [x for x in opts if x[1] == off] or [x for x in opts if x[1] in (away, home)] or opts
                        # what the name is doing in the sentence says what position it should be
                        aft = txt[m.end():m.end() + 14]
                        want = ("QB",) if re.match(r"\s*(pass|sacked|scrambles|spiked|kneels)", aft) else ("K",) if re.match(r"\s*(extra point|\d+ yard field goal|kicks)", aft) \
                            else ("P",) if re.match(r"\s*punts", aft) else ("RB", "WR", "TE", "QB")
                        POS_ = (rank or {}).get("_pos") or {}
                        rk = lambda x: (rank or {}).get(x[0], 0) + (8 if POS_.get(x[0]) in want else 0)
                        same = sorted(same, key=lambda x: -rk(x))
                        if len(same) > 1 and rk(same[0]) == rk(same[1]):
                            AMBIG.add((f"W{g['w']} {away}@{home}", m.group(1), tuple(sorted(x[0] for x in same))))
                        pick = same[0]
                    else: pick = opts[0]
                    hits.append((m.start(), (pick or opts[0])[0], (pick or opts[0])[1]))
        yd_m = YDS.search(txt); yd = int(yd_m.group(1)) if (yd_m and yd_m.group(1)) else 0
        fum_ = re.search(r"FUMBLES", txt); yd_q = None
        if fum_ and off and yd_m and "Lateral" not in txt[:fum_.start()] and "No Play" not in txt:
            # A fumble: the yards are measured to where the ball was first touched or recovered, not to where he lost it
            # (the official way: a ball that squirts back costs him those yards, one that rolls forward gains them)
            fq3_ = lambda tm, yl: int(yl) if (not tm or TCODE.get(tm, tm) == off) else 100 - int(yl)
            s1_ = re.search(r" (?:to|ob at|pushed ob at|ran ob at|at) (?:([A-Z]{2,3}) )?(-?\d+) for (?:-?\d+ yards?|no gain)", txt[:fum_.start()])
            r1_ = re.search(r"(?:touched at|RECOVERED by [A-Z]{2,3}-\S+ at|recovered by [A-Z]{2,3}-\S+ at|and recovers at|ball out of bounds at) (?:([A-Z]{2,3}) )?(-?\d+)", txt[fum_.start():])
            if s1_ and r1_ and not re.search(r"End Zone|in End Zone", txt[fum_.start():fum_.start() + r1_.end()]):
                b_ = yd + fq3_(r1_.group(1), r1_.group(2)) - fq3_(s1_.group(1), s1_.group(2))
                own3_ = re.search(r"(?:RECOVERED|recovered) by ([A-Z]{2,3})-", txt[fum_.start():])
                if own3_ and TCODE.get(own3_.group(1), own3_.group(1)) == off and "touched at" not in txt and not re.search(r" for (?:-?\d+ yards?|no gain)", txt[fum_.start() + r1_.end():]): yd_q = yd      # a teammate fell on it: the throw still gained what it gained
                yd = b_ if (b_ < yd or "and recovers at" in txt) else min(b_, max(yd, 0))     # backward (or he fell on it himself): to the recovery; forward: only back up to the line of scrimmage
        pen_ = re.search(r"PENALTY on ([A-Z]{2,3})-[^,]*, [^,]*, (?:\d+ yards?, )?enforced at ([A-Z]{2,3}) (\d+)", txt)
        if pen_ and yd > 0 and off and "declined" not in pen_.group(0) and "No Play" not in txt and TCODE.get(pen_.group(1), pen_.group(1)) == off:
            # a foul by the offense during the play, enforced at the spot: he keeps only the yards he'd gained by that spot
            fpos = lambda tm, yl: yl if TCODE.get(tm, tm) == off else 100 - yl
            em_ = re.search(r" (?:to|ob at|out of bounds at|at) ([A-Z]{2,3}) (\d+) for -?\d+ yards?", txt[:pen_.start()])
            end_ = 100 if "TOUCHDOWN" in txt[:pen_.start()] else (fpos(em_.group(1), int(em_.group(2))) if em_ else None)
            if end_ is not None:
                st0_ = end_ - yd; sp_ = fpos(pen_.group(2), int(pen_.group(3)))
                yd = max(0, min(yd, sp_ - st0_))
        td = "TOUCHDOWN" in txt and "NULLIFIED" not in txt; td_all = td
        tdp_ = txt.find("TOUCHDOWN")
        if td and off and any(TCODE.get(m.group(1), m.group(1)) != off and m.start() < tdp_ for m in re.finditer(r"(?:RECOVERED|recovered) by ([A-Z]{2,3})-", txt)):
            td = False                             # the other team took it the other way: their touchdown, not the offense's
        names = [h[1] for h in hits]
        main0 = re.split(r"TWO-POINT CONVERSION|extra point|FUMBLES", txt)[0]
        scrim = not re.search(r"\b(kicks|punts|field goal|extra point is|Kickoff)\b", main0) and typ not in ("Kickoff", "Punt", "Field Goal Good", "Field Goal Missed", "Blocked Field Goal", "Extra Point Good", "Extra Point Missed")
        is_pass = scrim and " pass " in main0 and not re.search(r"incomplete|INTERCEPTED|sacked|spiked", main0)
        is_rush = scrim and not is_pass and " pass " not in main0 and not re.search(r"sacked|spiked|INTERCEPTED", main0) and bool(re.search(r"for (-?\d+) yards?|for no gain", main0))
        if is_pass and names:
            # the passer is the name before " pass ", the catcher the first name after " to ": either may not be in a matchup
            pm_ = re.search(r" pass ", txt); main_ = re.split(r"TWO-POINT CONVERSION|extra point", txt)[0]
            cut_q = 0
            for m_ in re.finditer(r"reported in as eligible\.\s*|Direct snap to [^.]*\.[A-Za-z'\-]*\.?\s*", txt): cut_q = m_.end()
            qb = next((h[1] for h in reversed(hits) if pm_ and cut_q <= h[0] < pm_.start()), None)      # the passer: never the man the ball was snapped to on a trick play
            m = re.search(r" to ([A-Z][^ ]*)", main_[pm_.end():] if pm_ else main_)
            st_ = (pm_.end() + m.start()) if (pm_ and m) else None
            rc = next((h[1] for h in hits if st_ is not None and abs(h[0] - (st_ + 4)) <= 1), None)   # the name right after " to"
            # laterals: the catcher gets the catch and his yards up to the lateral; each man after gets receiving yards for what he
            # ran (no catch); the last one gets the touchdown; the passer gets passing yards for the whole play
            fz0_ = txt.find("FUMBLES")
            ch = [(st_, yd)] + [(st_l, ly) for st_l, ly in LAT(main_) if fz0_ < 0 or st_l < fz0_]      # laterals after a fumble are a recovery, not part of the pass
            chq_ = ch[:1] if fz0_ >= 0 else ch      # passing yards: the catch and its laterals; if the laterals end in a fumble, the catch alone
            pyd_ = sum(v for _, v in chq_) + ((yd_q - yd) if yd_q is not None else 0)
            if fz0_ >= 0 and len(ch) > 1 and off:          # laterals that end in a fumble: the passer's yards run from the line of scrimmage to where it was recovered
                fqp_ = lambda tm, yl: int(yl) if (not tm or TCODE.get(tm, tm) == off) else 100 - int(yl)
                c_ = re.search(r" to (?:([A-Z]{2,3}) )?(-?\d+) for (-?\d+) yards?", main_[pm_.end():] if pm_ else main_)
                r_ = re.search(r"(?:RECOVERED|recovered) by [A-Z]{2,3}-\S+ at (?:([A-Z]{2,3}) )?(-?\d+)", txt[fz0_:])
                if c_ and r_: pyd_ = fqp_(r_.group(1), r_.group(2)) - (fqp_(c_.group(1), c_.group(2)) - int(c_.group(3)))
            if qb: run[qb] += pyd_ * 0.04 + (4 if td else 0)
            for k_, (pos_, v) in enumerate(ch):
                who_ = next((h[1] for h in hits if pos_ is not None and abs(h[0] - pos_) <= 1), None) if k_ else rc
                if not who_: continue                    # a passer who catches his own deflected pass gets the catch too
                run[who_] += (0.5 if k_ == 0 else 0) + v * 0.1 + (6 if td and k_ == len(ch) - 1 else 0)
        elif is_rush and names:
            cut = 0
            for m_ in re.finditer(r"reported in as eligible\.\s*|Direct snap to [^.]*\.[A-Za-z'\-]*\.?\s*", txt): cut = m_.end()
            fm = re.search(r"(?<![A-Za-z])[A-Z][a-z]{0,2}\.\s?[A-Z]", txt[cut:])
            ru = next((h[1] for h in hits if fm and abs(h[0] - (cut + fm.start())) <= 1), None)   # the runner: the first name after any eligibility / direct-snap notes
            ch = [(None, yd)] + LAT(main0)                                    # a run with laterals: each man gets his own rushing yards, the last the TD
            for k_, (pos_, v) in enumerate(ch):
                who_ = ru if k_ == 0 else next((h[1] for h in hits if abs(h[0] - pos_) <= 1), None)
                if who_: run[who_] += v * 0.1 + (6 if td and k_ == len(ch) - 1 else 0)
        elif typ in ("Pass Interception Return", "Interception Return Touchdown") or ("INTERCEPTED" in txt and "No Play" not in txt and typ != "Penalty"):      # a pick ESPN filed under the fumble that followed it
            pm_i = re.search(r" pass ", txt)            # the pick is the passer's: the name before " pass ", never the man it was meant for (or snapped to)
            cut_i = 0
            for m_ in re.finditer(r"reported in as eligible\.\s*|Direct snap to [^.]*\.[A-Za-z'\-]*\.?\s*", txt): cut_i = m_.end()
            qb_i = next((h[1] for h in reversed(hits) if pm_i and cut_i <= h[0] < pm_i.start()), None)
            if qb_i: run[qb_i] += -2
            if dfn: run[dfn] += 2 + (6 if td else 0)
        elif typ in ("Sack",) and dfn:
            if "No Play" not in txt: run[dfn] += 1             # a sack wiped out by a defensive foul doesn't count
        elif typ == "Safety" and dfn and "NULLIFIED" not in txt and "No Play" not in txt:
            run[dfn] += 2 + (1 if "sacked" in txt else 0)
        elif typ == "Field Goal Good" and names:
            m = FGD.search(txt); d_ = int(m.group(1)) if m else 30
            run[names[0]] += 2 + 0.1 * max(0, d_ - 30)
        elif typ in ("Field Goal Missed", "Blocked Field Goal"):
            if names: run[names[0]] += -1
            if typ == "Blocked Field Goal" and dfn: run[dfn] += 1             # the block counts for the defense whether or not the kicker is anyone's
        if "extra point is GOOD" in txt or "extra point is No Good" in txt or "extra point is BLOCKED" in txt:
            m = re.search(r"([A-Z][A-Za-z'\-\. ]{1,25}) extra point is (GOOD|No Good|BLOCKED)", txt)
            kk = next((h[1] for h in hits if m and h[0] >= m.start() - 1 and h[0] <= m.end()), None)
            if kk: run[kk] += 0.5 if m.group(2) == "GOOD" else -1
        m2 = re.search(r"TWO-POINT CONVERSION ATTEMPT\.(.*?)ATTEMPT SUCCEEDS", txt)
        if m2 and "NULLIFIED" not in m2.group(1):           # a good two-point try: 2 to the passer and the catcher, or the runner
            h2 = [h[1] for h in hits if m2.start(1) <= h[0] < m2.end(1)]
            if " pass to " in m2.group(1): h2 = h2[:2]
            else: h2 = h2[:1]
            for x in dict.fromkeys(h2): run[x] += 2
        lost = False
        mf_ = re.search(r"MUFFS catch,(?: touched at [^,]*,)? RECOVERED by ([A-Z]{2,3})-", txt)
        if mf_ and "No Play" not in txt and "FUMBLES" not in txt:      # a muffed kick the kicking team falls on: a special teams recovery (1), and a TD if they take it in
            rcm_ = TCODE.get(mf_.group(1), mf_.group(1))
            if rcm_ in (away, home) and rcm_ == off:
                run[rcm_] += 1 + (6 if td_all else 0); lost = True
        if "FUMBLES" in txt and typ not in ("Penalty",) and "No Play" not in txt:
            # Every fumble on the play, in order (a play can change hands twice). The team with the ball is the offense, or on a
            # kickoff or punt the return team; a fumble is lost when the other team recovers, and the ball is then theirs.
            # Scrimmage: recovery 2, forced 1. Kicks and punts: special teams recovery 1, forced 1. The fumbler is charged 2.
            kick_ = bool(re.search(r"\b(kicks|punts)\b", txt)) and typ not in ("Sack",)
            poss = (dfn if (kick_ or -1 < txt.find("INTERCEPTED") < txt.find("FUMBLES")) else off)
            if poss is None and hits: poss = hits[0][2]
            fz = list(re.finditer(r"FUMBLES(?: \(([^)]*)\))?", txt)); last_rec = None
            saf_ = re.search(r"PENALTY on ([A-Z]{2,3})-.{0,80}?enforced in End Zone, SAFETY", txt)
            if saf_ and TCODE.get(saf_.group(1), saf_.group(1)) == poss: fz = []        # his own team's foul in the end zone: a safety, the ball never changed hands
            for n_, fm_ in enumerate(fz):
                end_ = fz[n_ + 1].start() if n_ + 1 < len(fz) else len(txt)
                rm = re.search(r"RECOVERED by ([A-Z]{2,3})-", txt[fm_.end():end_])
                rec = TCODE.get(rm.group(1), rm.group(1)) if rm else None
                tb_ = not rm and re.search(r"out of bounds in End Zone, Touchback", txt[fm_.end():end_])
                if tb_ and poss in (away, home):                  # out the back of the end zone: the other team's ball, nobody recovered it
                    fb = fumbler(txt, [h for h in hits if h[2] == poss], fm_.start())
                    if fb: run[fb] += -2
                    lost = True; continue
                oth_ = (home if poss == away else away if poss == home else None)
                # (forced fumbles are counted above, from the play as written)
                if rec is not None and poss is not None and rec != poss and rec in (away, home):
                    fb = fumbler(txt, [h for h in hits if h[2] == poss], fm_.start())
                    if fb: run[fb] += -2
                    run[rec] += (1 if kick_ and n_ == 0 else 2); lost = True; poss = rec; last_rec = rec
            if lost and td_all and last_rec and last_rec == poss: run[last_rec] += 6                      # the recovering team took it in
        if dfn and re.match(r"\s*Team Safety", txt): run[dfn] += 2              # the offense gave up a safety on purpose (ESPN's summary line)
        if re.search(r"Defensive (?:PAT|2pt|Two-Point) Conversion", txt) or typ == "Defensive 2pt Conversion":      # the defense took back a try for 2
            up2_ = [t_ for t_, d_ in ((away, asc - pa[home]), (home, hsc - pa[away])) if d_ > 0]
            sc2_ = up2_[0] if len(up2_) == 1 else dfn
            if sc2_: run[sc2_] += 2
        # the rest of the league's defense / special teams rules
        if dfn and "sacked" in txt.split("TWO-POINT")[0] and typ not in ("Sack", "Safety") and "No Play" not in txt: run[dfn] += 1          # a sack logged under another play type (a sack fumble)
        if dfn and (typ.startswith("Blocked") or "extra point is BLOCKED" in txt or re.search(r"[Pp]unt is BLOCKED", txt)) and typ != "Blocked Field Goal":
            run[dfn] += 1                                                                  # blocked punt or extra point (field goals above)
        if typ in ("Kickoff Return Touchdown", "Punt Return Touchdown", "Blocked Punt Touchdown") or (typ.endswith("Return Touchdown") and "Interception" not in typ and not tov and not lost):
            scr = away if asc > pa[home] else home if hsc > pa[away] else None             # whoever's score went up returned it
            if scr: run[scr] += 6
        # a defense's points-allowed bonus is settled at the final, so it isn't counted mid-game: it rides in with the anchor,
        # spread over the game clock, instead of showing up as +10 at kickoff
        # points scored by the other team's defense or special teams (a return TD, a safety, a defensive two-point return) don't
        # count against this team's defense: the Sleeper rule. Found by the kind of play, not the scoreboard, which ESPN sometimes posts a row late.
        up_ = [t_ for t_, d_ in ((away, asc - pa[home]), (home, hsc - pa[away])) if d_ > 0]
        xk_ = None
        kk_ = bool(re.search(r"\b(kicks|punts|punt is BLOCKED)\b", txt))
        if ((not kk_ and (typ in XTD_ or (td_all and re.search(r"INTERCEPTED", txt)))) or (lost and td_all)) and "No Play" not in txt: xk_ = 6      # a fumble on a kick taken in by the kicking team counts too
        elif (typ == "Safety" or re.search(r"\bSAFETY\b|Team Safety", txt)) and "No Play" not in txt and "NULLIFIED" not in txt: xk_ = 2
        if xk_:
            sc_ = up_[0] if len(up_) == 1 else (off if (xk_ == 2 and re.search(r"INTERCEPTED|RECOVERED by", txt)) else dfn)
            if sc_ in (away, home): ex_[home if sc_ == away else away] += xk_
            if __import__("os").environ.get("EXDBG"): print("EXCL", g.get("w"), sc_, xk_, typ, up_, "|", txt[:110])
        pa[home] = asc; pa[away] = hsc                     # points each defense has allowed so far
        for q_, c_, tx_, who_, pt_ in g.get("_adds", []):
            if q_ == per and c_ == clk and (p[4] or "").strip().startswith(tx_): run[who_] += pt_
        times.append(wc); fracs.append(frac_of(per, clk)); cum.append(dict(run)); pas.append({**pa, **{t_ + "#d": pa[t_] - ex_[t_] for t_ in pa}}); info.append((per, clk, txt, asc, hsc, {k: round(v - r0.get(k, 0.0), 2) for k, v in run.items() if abs(v - r0.get(k, 0.0)) > 1e-9}))
    # ESPN sometimes leads a game with stray rows stamped at kickoff but carrying a later game clock (halftime, end of game).
    # Drop any row whose clock is ahead of a later row's: the clock only moves forward.
    # Keep the longest run of rows where the clock never goes backward (stray rows at the start or end fall out).
    import bisect
    tails = []; tix = []; par = [-1] * len(fracs)
    for k, f_ in enumerate(fracs):
        j = bisect.bisect_right(tails, f_ + 1e-9)
        if j == len(tails): tails.append(f_); tix.append(k)
        else: tails[j] = f_; tix[j] = k
        par[k] = tix[j - 1] if j else -1
    keep = []; k = tix[-1] if tix else -1
    while k >= 0: keep.append(k); k = par[k]
    keep.reverse()
    if len(keep) < len(fracs):
        ks_ = set(keep); extra = {}; nxt = None
        for k in range(len(fracs) - 1, -1, -1):               # a dropped row's play still happened: it rides along on the next row kept
            if k in ks_: nxt = k
            elif info[k][5]: extra.setdefault(nxt if nxt is not None else keep[-1], []).insert(0, info[k])
        info = [info[k] + (extra.get(k, []),) for k in keep]
        times = [times[k] for k in keep]; fracs = [fracs[k] for k in keep]; cum = [cum[k] for k in keep]; pas = [pas[k] for k in keep]
    g["_info"] = info                              # (quarter, clock, play text, away score, home score) for each row kept
    return times, fracs, cum, pas

NM_ = r"[A-Z][A-Za-z'\-]*\.[A-Z][A-Za-z'\-\.]*"
def fumbler(txt, hits, at=None):
    """The ball carrier on the fumble the other team recovered: 'X FUMBLES' names him; otherwise the catcher or the man lateraled to
    in that stretch of the play, or else its runner."""
    k = [m.start() for m in re.finditer(r"FUMBLES", txt)]
    lost = at if at is not None else next((x for x in k if "RECOVERED by" in txt[x:x + 120]), k[-1] if k else None)
    if lost is None: return None
    seg0 = max(txt.rfind(". ", 0, lost) + 2 if txt.rfind(". ", 0, lost) >= 0 else 0, 0)
    seg = txt[:lost]
    m = re.search("(" + NM_ + r")\s+$", seg)
    pr_ = max(seg.rfind("recovered by"), seg.rfind("RECOVERED by"))
    after_ = [h for h in hits if pr_ >= 0 and pr_ < h[0] < lost]
    if m: pos = m.start(1)
    elif pr_ >= 0 and after_ is not None:      # he'd picked up an earlier fumble and lost it again: the last man to carry it (not a tackler)
        nm_ = [x for x in re.finditer(NM_, seg) if x.start() > pr_ and seg.rfind("(", 0, x.start()) <= seg.rfind(")", 0, x.start())]
        if nm_: return next((h[1] for h in hits if abs(h[0] - nm_[-1].start()) <= 1), None)
        return None
    else:
        c = [x for x in re.finditer(r"(?:pass [^.]*? to|[Ll]ateral to) (" + NM_ + ")", seg)]
        if c: pos = c[-1].start(1)
        else:
            r_ = [h for h in hits if h[0] < lost]
            s0 = [h for h in r_ if h[0] >= txt.rfind(". ", 0, lost)] or r_
            return s0[0][1] if s0 else None
    return next((h[1] for h in hits if abs(h[0] - pos) <= 1), None)

def game_paths(G, w, actual, team_of, name_of, pos_of, extra=(), rank=None):
    """For every NFL game in week w: {team: (times, fracs, {pid: [cum...]})} anchored to actual finals.
    actual: {pid: final pts} (players who played that week). team_of(pid) -> NFL team."""
    cands = defaultdict(list)
    for pid in set(actual) | set(extra):          # extra: everyone on an NFL roster, for games still in progress (no finals yet)
        t = team_of(pid)
        if not t: continue
        cands[t].append((pid, keys_of(name_of(pid)) if pid.isdigit() else None))
    out = {}
    for g in G.values():
        if g["w"] != w: continue
        times, fracs, cum, pas = parse_game(g, cands, rank)
        if not times: continue
        ids = {pid for t in (g["away"], g["home"]) for pid, _ in cands.get(t, [])} | {g["away"], g["home"]}
        paths = {}
        last_f = fracs[-1] if g.get("final") else None
        for pid in ids:
            seq = [c.get(pid, 0.0) for c in cum]
            if pid in actual and g.get("final"):          # anchor: what the plays miss of his real final goes onto his own plays
                miss = actual[pid] - seq[-1] - (tier(pas[-1].get(pid + "#d", pas[-1].get(pid, 0))) if not pid.isdigit() else 0)   # a defense's final bonus is added live, below
                if abs(miss) > 1e-9:
                    steps = [abs(seq[0])] + [abs(seq[k] - seq[k - 1]) for k in range(1, len(seq))]; tot_ = sum(steps)
                    if tot_ > 1e-9:                       # in proportion to each of his plays, so the line only moves when he does something
                        acc = 0.0; out_ = []
                        for v, st_ in zip(seq, steps): acc += st_; out_.append(v + miss * acc / tot_)
                        seq = out_
                    else: seq = seq[:-1] + [seq[-1] + miss]          # no plays found for him: it all lands at the final whistle
            paths[pid] = seq
        for t_ in (g["away"], g["home"]): paths[("pa", t_)] = [x.get(t_, 0) for x in pas]; paths[("pad", t_)] = [x.get(t_ + "#d", x.get(t_, 0)) for x in pas]
        for t_ in (g["away"], g["home"]): paths[("dp", t_)] = def_proj(w).get(t_)
        paths[("opp", g["away"])] = g["home"]; paths[("opp", g["home"])] = g["away"]
        paths[("info",)] = g.get("_info") or []; paths[("game",)] = (g["away"], g["home"])
        rec = (times, fracs, paths, g.get("final"))
        out[g["away"]] = rec; out[g["home"]] = rec
    return out

SCRIPT_START = float(os.environ.get("SL_SCRIPT_START", "0.5"))     # fraction of the game played when the effect starts
SCRIPT_SCALE = float(os.environ.get("SL_SCRIPT_SCALE", "1.5"))     # 1 = the sizes below at the final whistle. 1.5 fit best on Weeks 1-11 (calibration, Nov 24)
WP_SD_SCALE = float(os.environ.get("SL_WP_SD", "1.1"))            # in-week win chances: spread x1.1. Fixes underdogs coming back more often than the model said, with no loss in overall accuracy (Weeks 1-11)

def script_mult(pos, margin, f):
    """Game script, late and close. Second half only, ramping to full strength at the final whistle.
    Trailing by 1-16: passing game (QB/WR/TE) up to +20%, RB -10%, K +10%. Leading by 1-16: RB +10%, passing game -10%.
    Blowouts (17+) get half of that. Tied, first half, defenses: no change."""
    st, S = SCRIPT_START, SCRIPT_SCALE
    if S == 0 or f <= st or margin == 0 or pos not in ("QB", "WR", "TE", "RB", "K"): return 1.0
    late = min(1.0, (f - st) / (1 - st)) * (0.5 if abs(margin) > 16 else 1.0) * S
    if margin < 0: d = {"QB": .20, "WR": .20, "TE": .20, "RB": -.10, "K": .10}[pos]
    else: d = {"QB": -.10, "WR": -.10, "TE": -.10, "RB": .10, "K": 0.0}[pos]
    return 1.0 + d * late

def live_margins(pbp_dir):
    """{team: (own score - opponent score, fraction of game played)} for games in progress, from the latest play."""
    out = {}
    for fn in glob.glob(os.path.join(pbp_dir, "*.json")):
        try: g = json.load(open(fn))
        except Exception: continue
        if g.get("final") or not g.get("plays"): continue
        p = g["plays"][-1]; a, h = p[5], p[6]
        per, clk = p[1], p[2]
        f = min(1.0, ((min(per, 4) - 1) * 900 + (900 - clk)) / 3600) if per else 0.0
        out[g["away"]] = (a - h, f); out[g["home"]] = (h - a, f)
        for x, y in (("WSH", "WAS"), ("WAS", "WSH")):
            if x in out and y not in out: out[y] = out[x]
    return out

def wp_timeline(sides, paths, kick, cv, corr, pos_of):
    """sides: (A, B) lists of (pid, team, proj, actual or None). Returns [(iso time, pA, ptsA, ptsB)] at every play that moves either side,
    plus kickoffs and finals. Before kickoff a player is his projection; during his game, points so far plus the share of his projection left;
    after the final, his real points."""
    # collect (time, team, index) for teams in play
    tl = []
    seen_t = set()
    for X in sides:
        for pid, t, pj, act in X:
            if t in paths and t not in seen_t:
                seen_t.add(t)
                for k, tm in enumerate(paths[t][0]): tl.append((tm, t, k))
    tl.sort()
    st = {}                                       # team -> index of last play seen
    def side_state(X, back=None):          # back: the moment just before this play, the clock where it is now but the points and the score as they were
        mu = var = lk = 0.0
        for pid, t, pj, act in X:
            k = st.get(t)
            if t not in paths or k is None:
                mu += pj; var += (cv.get(pos_of(pid), 0.6) * pj) ** 2
                continue
            times, fracs, pp, fin = paths[t]
            f = fracs[k]
            if fin and k == len(times) - 1: f = 1.0
            zero = bool(back) and t in back and back[t] is None          # his game's first play: nobody has anything yet
            if back and t in back: k = back[t] or 0
            cur = 0.0 if zero else pp.get(pid, [0.0] * len(times))[k]
            left = max(0.0, 1.0 - f)
            if not pid.isdigit() and ("pa", pid) in pp:     # a defense: its points-allowed bonus is the expected one at the final, from the real score and time left
                pn = 0 if zero else pp[("pad", pid)][k]
                o = pp.get(("opp", t)); mg = (pp[("pa", o)][k] - pp[("pa", t)][k]) if o and not zero else 0
                mu += cur + tier(pn) + def_left(pn, f, pj, pp.get(("dp", pid)), cur, mg); var += (cv.get(pos_of(pid), 0.6) * pj) ** 2 * left; lk += cur + tier(pn)
            else:
                o = pp.get(("opp", t)); mg = (pp[("pa", o)][k] - pp[("pa", t)][k]) if o and not zero else 0
                m = script_mult(pos_of(pid), mg, f)
                mu += cur + pj * left * m; var += (cv.get(pos_of(pid), 0.6) * pj * m) ** 2 * left; lk += cur
        return mu, math.sqrt(var) * corr * (WP_SD_SCALE if st else 1.0), lk     # wider spread only once the week's games are under way
    def val(pid, t, k):                           # a player's fantasy points after play k of his game (a defense counts its points-allowed tier)
        pp = paths[t][2]
        if k is None: return float(tier(0)) if not pid.isdigit() and ("pa", pid) in pp else 0.0
        v = pp.get(pid, [0.0] * (k + 1))[k]
        if not pid.isdigit() and ("pa", pid) in pp: v += tier(pp[("pad", pid)][k])
        return v
    gid = lambda t: (paths[t][2].get(("game",)) or id(paths[t][2])) if t in paths else t     # the NFL game a team is in
    out = []; prev = None; ev = []; seen_k = {}; back = {}
    def chance(x, y):
        (ma, sa, la), (mb, sb, lb) = x, y
        return (1.0 if ma > mb else 0.0 if mb > ma else 0.5) if sa + sb == 0 else min(max(float(ncdf((ma - mb) / math.hypot(sa, sb))), 1e-6), 1 - 1e-6)   # points still to play: never 0 or 100
    for j, (tm, t, k) in enumerate(tl):
        before = st.get(t); st[t] = k; back.setdefault(t, before)
        # what this play did for anyone in the matchup
        pp = paths[t][2]; inf = (pp.get(("info",)) or [None] * (k + 1))
        pk = (gid(t),) + tuple(inf[k][:3]) if k < len(inf) and inf[k] else (gid(t), k)
        if pk not in seen_k:                       # each play once, though both of its NFL teams have players in the matchup
            seen_k[pk] = 1
            aw, hm = pp.get(("game",), ("", ""))
            if k < len(inf) and inf[k]:
                rows_ = list(inf[k][6]) if len(inf[k]) > 6 else []
                for n_, I in enumerate(rows_ + [inf[k]]):            # plays the time filter folded in first, then the row's own play
                    q, clk, txt, asc, hsc = I[:5]; dl = I[5] if len(I) > 5 else {}
                    who = []
                    for sd, X in enumerate(sides):
                        for pid, tt, pj, act in X:
                            if tt not in paths or gid(tt) != gid(t): continue
                            d = dl.get(pid, 0.0)                               # what this play itself was worth to him
                            if I is inf[k] and not pid.isdigit() and ("pa", pid) in pp and before is not None:
                                d += tier(pp[("pad", pid)][k]) - tier(pp[("pad", pid)][before])
                            if abs(d) > 1e-6: who.append((pid, sd, round(d, 2), tt))
                    if who: ev.append(dict(t=t, q=q, c=clk, txt=txt, aw=aw, hm=hm, asc=asc, hsc=hsc, who=who))
        if j + 1 < len(tl) and tl[j + 1][0] == tm and gid(tl[j + 1][1]) == gid(t): continue   # the same play (same game, same second): one point
        (ma, sa, la), (mb, sb, lb) = side_state(sides[0]), side_state(sides[1])
        p = chance((ma, sa, la), (mb, sb, lb))
        # his chance just before the play, with the same clock: p minus this is the play alone, this minus the row before is time running off
        pre = (chance(side_state(sides[0], back), side_state(sides[1], back)) if sa + sb > 0 else (prev[1] if prev else 0.5)) if ev else p
        row = (tm, p, la, lb, ma, mb, ev, pre)         # time, A's win chance, points so far, projected finals, what happened, A's chance just before it
        if prev is None or abs(p - prev[1]) > 1e-4 or abs(la - prev[2]) > 1e-6 or abs(lb - prev[3]) > 1e-6 or ev: out.append(row); prev = row
        ev = []; back = {}
    return out

def thin(rows, n=160):
    """Keep the shape (and both extremes) with at most about n points."""
    if len(rows) <= n: return rows
    lo = min(range(len(rows)), key=lambda k: rows[k][1]); hi = max(range(len(rows)), key=lambda k: rows[k][1])
    step = len(rows) / n
    keep = {int(k * step) for k in range(n)} | {0, len(rows) - 1, lo, hi}
    # keep big jumps too
    for k in range(1, len(rows)):
        if abs(rows[k][1] - rows[k - 1][1]) > 0.04: keep |= {k - 1, k}
        if len(rows[k]) > 6 and rows[k][6]: keep.add(k)          # every play that scored for someone in the matchup stays
    return [rows[k] for k in sorted(keep)]
