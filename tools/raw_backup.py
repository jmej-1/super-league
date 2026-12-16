"""Keep a raw copy of everything Sleeper (and ESPN) gave us, so the season survives even if the API goes away.

Usage: python3 tools/raw_backup.py RAW_DIR DATA_DIR

Writes DATA_DIR/raw/<season>/:
  league.json, users.json, rosters.json, drafts.json, draft_picks_<id>.json, traded_picks.json,
  winners_bracket.json, losers_bracket.json, state.json         (rewritten when they change)
  matchups_<w>.json, tx_<w>.json                                  (rewritten when they change)
  stats_<w>.json.gz, proj_<w>.json.gz, sched_<w>.json.gz          (saved once the week is over, then never touched)
  players_<w>.json.gz                                             (one NFL player database snapshot per week)
A file is only written when its content changed, so the git history stays small.
"""
import gzip, json, os, sys

RAW, D = sys.argv[1], sys.argv[2]


def load(fn):
    try:
        with open(os.path.join(RAW, fn)) as f: return json.load(f)
    except Exception:
        return None


def put(path, obj, gz=False):
    txt = json.dumps(obj, sort_keys=True, separators=(",", ":"))
    if gz:
        if os.path.exists(path): return False
        with gzip.open(path, "wt", compresslevel=9) as f: f.write(txt)
        return True
    if os.path.exists(path) and open(path).read() == txt: return False
    with open(path, "w") as f: f.write(txt)
    return True


league = load("league.json")
if not league: sys.exit("no league.json: nothing backed up")
season = str(league.get("season") or "unknown")
OUT = os.path.join(D, "raw", season); os.makedirs(OUT, exist_ok=True)
state = load("state.json") or {}
cur = int(state.get("week") or state.get("display_week") or 0) if str(state.get("season")) == season else 99
n = 0
for fn in ("league.json", "users.json", "rosters.json", "drafts.json", "traded_picks.json", "winners_bracket.json", "losers_bracket.json", "state.json"):
    x = load(fn)
    if x is not None: n += put(os.path.join(OUT, fn), x)
for fn in sorted(os.listdir(RAW)):
    if fn.startswith("draft_picks_") and fn.endswith(".json"):
        x = load(fn)
        if x is not None: n += put(os.path.join(OUT, fn), x)
for w in range(1, 19):
    for k in ("matchups", "tx"):
        x = load(f"{k}_{w}.json")
        if x: n += put(os.path.join(OUT, f"{k}_{w}.json"), x)
    if w < cur:          # a finished week: NFL stats, projections and the schedule are final, keep one copy
        for k in ("stats", "proj", "sched"):
            x = load(f"{k}_{w}.json")
            if x: n += put(os.path.join(OUT, f"{k}_{w}.json.gz"), x, gz=True)
if cur and cur < 99:
    x = load("players.json")
    if x: n += put(os.path.join(OUT, f"players_{cur}.json.gz"), x, gz=True)
print(f"raw backup: {n} file(s) written to {OUT}")
