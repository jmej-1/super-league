"""The team logo book: which logo (and team name) every team had in every week of every season, written down once the week starts and never changed after.
data/logo_weeks.txt   season|week|roster|logo file in data/logo_book|team name
data/logo_book/       each different logo once, named {Manager}_{fingerprint}.png
The logo a team has at a week's first kickoff is that week's logo. Today's logos live in data/logos, as always."""
import os, hashlib, shutil, datetime
P = "%Y-%m-%dT%H:%MZ"
def rows(f): return [l.rstrip("\n").split("|") for l in open(f) if l.strip() and not l.startswith("#")] if os.path.exists(f) else []
def key(f): return hashlib.sha1(open(f, "rb").read()).hexdigest()[:8]
def book(D):
    """{(season, week, roster): (file, team name)}"""
    return {(int(y), int(w), int(r)): (fn, nm) for y, w, r, fn, nm in rows(f"{D}/logo_weeks.txt")}
def lock(D, now=None):
    now = now or datetime.datetime.utcnow(); yr = None; T = {}
    for l in open(f"{D}/league.txt"):
        if l.startswith("season="): yr = int(l.strip().split("=")[1])
        if l.startswith("roster="): a, m, u, tn = l.rstrip("\n").split("|")[:4]; T[int(a.split("=")[1])] = (m, tn or u, u)
    first = {}
    for x in rows(f"{D}/schedule.txt"):
        w, k = int(x[0]), datetime.datetime.strptime(x[1], P)
        if w <= 17 and (w not in first or k < first[w]): first[w] = k
    if not yr or not first or min(first.values()).year != yr: return []          # the schedule on file isn't this season's yet
    have = book(D); new = []
    old = sorted((datetime.datetime.strptime(a, P), int(r), fn) for a, r, fn, *_ in rows(f"{D}/logo_history.txt"))
    names = sorted((datetime.datetime.strptime(a, P), int(r), o) for a, r, o, *_ in rows(f"{D}/team_names.txt"))
    for w, k in sorted(first.items()):
        if k > now: continue
        for r, (m, tn, u) in T.items():
            if (yr, w, r) in have: continue
            f = next((f"{D}/logos_old/{fn}" for ts, rr, fn in old if rr == r and k < ts and os.path.exists(f"{D}/logos_old/{fn}")), f"{D}/logos/{m}.png")
            nm = next((o or u for ts, rr, o in names if rr == r and k < ts), tn)
            if not os.path.exists(f): continue
            fn = f"{m}_{key(f)}.png"; os.makedirs(f"{D}/logo_book", exist_ok=True)
            if not os.path.exists(f"{D}/logo_book/{fn}"): shutil.copy(f, f"{D}/logo_book/{fn}")
            new.append(f"{yr}|{w}|{r}|{fn}|{nm}")
    if new:
        h = not os.path.exists(f"{D}/logo_weeks.txt")
        with open(f"{D}/logo_weeks.txt", "a") as o:
            if h: o.write("# season|week|roster|logo file in data/logo_book|team name (what each team had at the week's first kickoff; written once, never changed)\n")
            o.write("\n".join(new) + "\n")
    return new
if __name__ == "__main__":
    import sys; print(len(lock(sys.argv[1] if len(sys.argv) > 1 else "data")), "weeks added")
