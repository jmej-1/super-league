"""Manager tendencies: an all-time tracker that tests, every update, whether any manager habit is real enough to move projections.

Each tendency is a number per manager per week. Two questions, both answered with the data so far (all seasons):
  1. Overall: is the league as a whole off in one direction?  (one-sample t-test of every manager-week, p < ALPHA)
  2. Manager by manager: do managers really differ, or is the spread just week-to-week noise?  (one-way ANOVA across managers,
     p < ALPHA). If they do, each manager's own adjustment is his deviation from the league mean shrunk by how reliable a
     manager mean is (ICC(1,k), so a short or noisy track record barely moves anything).
Only what passes is applied; everything else is reported and left at zero. Holes (an empty starting spot nobody could fill)
are rare events, so they get a Fisher exact test per manager instead (his holes left vs. everyone else's).
"""
from collections import Counter, defaultdict
import numpy as np
from scipy import stats

ALPHA = 0.05


def _icc_k(groups):
    """ICC(1,k): reliability of a manager's mean (between-manager variance share, one-way random effects)."""
    k = np.mean([len(g) for g in groups]); n = len(groups)
    allv = np.concatenate(groups); gm = allv.mean()
    msb = sum(len(g) * (np.mean(g) - gm) ** 2 for g in groups) / (n - 1)
    msw = sum(((np.asarray(g) - np.mean(g)) ** 2).sum() for g in groups) / (len(allv) - n)
    return max(0.0, (msb - msw) / msb) if msb > 0 else 0.0


def weekly(s):
    """Per manager, per finished week: the series each tendency is tested on."""
    S = defaultdict(lambda: defaultdict(list))
    for w in s.weeks:
        sp = s.SP.get(w) if getattr(s, "SP_SL", None) is None else s.SP_SL.get(w, s.SP.get(w))   # tested against Sleeper, what the history used
        if not sp: continue
        for r, d in s.W[w].items():
            st = [(i, p) for i, p in d["S"] if i != "0"]
            allp = [(i, s.pos(i), sp.get(i, 0.0)) for i, _ in d["S"] + d["B"] if i != "0"]
            S["gap"][r].append(s.best(allp)[0] - sum(sp.get(i, 0.0) for i, _ in st))          # points of projection left on the bench
            S["resid"][r].append(sum(p for _, p in st) - sum(sp.get(i, 0.0) for i, _ in st))   # beat (or missed) his own lineup's projection
            prev = s.W.get(w - 1, {}).get(r)
            if prev:
                had = {i for i, _ in prev["S"] + prev["B"]}
                S["stream"][r].append(sum(sp.get(i, 0.0) for i, _ in st if i not in had))    # projection brought in by new starters
    return S


def holes(s):
    E = Counter(); F = Counter()
    for w in s.weeks:
        byes = set(s.byes.get(w, []))
        for r, d in s.W[w].items():
            prev = s.W.get(w - 1, {}).get(r)
            if not prev: continue
            had = [i for i, _ in prev["S"] + prev["B"] if i != "0"]
            for k, (i, _) in enumerate(d["S"]):
                ok = s.slots[k] if k < len(s.slots) else set()
                if len(ok) != 1: continue
                p_ = next(iter(ok))
                av = [j for j in had if s.pos(j) == p_ and (s.PL.get(j, {}).get("team") if j.isdigit() else j) not in byes]
                if i == "0": E[r] += 1
                elif not av and i not in had: F[r] += 1
    return E, F


LABEL = {"gap": "Lineup points left on the bench (by projection)", "resid": "Beats his lineup's projection",
         "stream": "Projection added by newly picked-up starters"}


def analyze(s):
    S = weekly(s); out = {}
    for key, D in S.items():
        R = [r for r in s.R if len(D[r]) >= 3]
        groups = [np.asarray(D[r], float) for r in R]
        if not groups: continue          # too early in the season for any manager to have 3 weeks: nothing to test yet
        allv = np.concatenate(groups); gm = float(allv.mean())
        p_all = float(stats.ttest_1samp(allv, 0.0).pvalue) if allv.std() > 0 else 1.0
        p_mgr = float(stats.f_oneway(*groups).pvalue) if len(groups) > 1 else 1.0
        icc = _icc_k(groups)
        per = {r: dict(mean=float(np.mean(g)), n=len(g), adj=(icc * (float(np.mean(g)) - gm)) if p_mgr < ALPHA else 0.0) for r, g in zip(R, groups)}
        out[key] = dict(label=LABEL.get(key, key), n=len(allv), mean=gm, p_all=p_all, p_mgr=p_mgr, icc=icc, per=per,
                        overall=(gm if p_all < ALPHA else 0.0), managers=p_mgr < ALPHA)
    E, F = holes(s); tot_E, tot_F = sum(E.values()), sum(F.values())
    hp = {}
    for r in s.R:
        a, b = E[r], F[r]; c, d = tot_E - a, tot_F - b
        hp[r] = dict(left=a, filled=b, p=float(stats.fisher_exact([[a, b], [c, d]], alternative="greater")[1]) if a + b else 1.0)
    out["holes"] = dict(label="Leaves an unfillable starting spot empty", per=hp, left=tot_E, filled=tot_F)
    return out


def mean_adjust(T, r, kind="proj"):
    """Points to add to a team's projected score from the tendencies that passed. The projection already assumes the best
    lineup, so a real lineup-gap habit comes off; a real beat-the-projection habit goes on. Streaming isn't a score shift
    (the waiver logic already adds pickups), so it is reported only."""
    a = 0.0
    if "gap" in T: a -= T["gap"]["overall"] + T["gap"]["per"].get(r, {}).get("adj", 0.0)
    if "resid" in T: a += T["resid"]["overall"] + T["resid"]["per"].get(r, {}).get("adj", 0.0)
    return a


def report(s, T):
    o = ["", "## Manager tendencies (tested every update, all seasons)", "",
         "A habit only moves projections if it passes: overall, a t-test that the whole league is off in one direction; by manager, "
         f"an ANOVA that managers really differ (p < {ALPHA}), with each manager's number shrunk by how reliable his average is (ICC). "
         "Everything else stays at zero.", "",
         "| Tendency | League avg / week | Overall p | Managers differ p | Reliability (ICC) | Applied |", "|---|---|---|---|---|---|"]
    for k in ("gap", "resid", "stream"):
        if k not in T: continue
        x = T[k]; ap = []
        if x["overall"]: ap.append(f"league {x['overall']:+.2f}")
        if x["managers"]: ap.append("per manager")
        if k == "stream": ap = ["report only"]
        o.append(f"| {x['label']} | {x['mean']:+.2f} | {x['p_all']:.3f} | {x['p_mgr']:.3f} | {x['icc']:.2f} | {', '.join(ap) or 'no (noise)'} |")
    H = T.get("holes")
    if H:
        o += ["", f"**Empty spots:** {H['left']} left empty, {H['filled']} filled league-wide. Fisher exact test, each manager vs. everyone else:", ""]
        o += [f"- {s.M[r]}: left {v['left']}, filled {v['filled']}, p = {v['p']:.3f}" + (" (real habit)" if v["p"] < ALPHA else "") for r, v in sorted(H["per"].items(), key=lambda t: t[1]["p"]) if v["left"] + v["filled"]]
    adj = {r: mean_adjust(T, r) for r in s.R}
    if any(abs(v) > 0.005 for v in adj.values()):
        o += ["", "Applied to each team's projected score: " + ", ".join(f"{s.M[r]} {v:+.2f}" for r, v in sorted(adj.items(), key=lambda t: t[1]))]
    return o
