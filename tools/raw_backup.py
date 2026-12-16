"""Keep a raw copy of everything Sleeper (and ESPN) gave us, so the season survives even if the API goes away.

Usage: python3 tools/raw_backup.py RAW_DIR DATA_DIR

Writes DATA_DIR/raw/<season>/:
  league.json, users.json, rosters.json, drafts.json, draft_picks_<id>.json, traded_picks.json,
  winners_bracket.json, losers_bracket.json                       (rewritten only when they really change)
  matchups_<w>.json.gz, tx_<w>.json.gz, stats_<w>.json.gz,
  proj_<w>.json.gz, sched_<w>.json.gz                             (written once, a week after it ends so stat corrections are in, then never touched)
Storage: live weeks are never saved (their scores change every few minutes), every week is written exactly once and
compressed, and nothing is rewritten unless Sleeper's data itself changed, so the repo grows by a few MB a season, once.
"""
import gzip, json, os, sys

RAW, D = sys.argv[1], sys.argv[2]


def load(fn):
    try:
        with open(os.path.join(RAW, fn)) as f: return json.load(f)
    except Exception:
        return None


def strip(x):
    """Drop fields that change without the league changing (chat read markers and the like)."""
    if isinstance(x, dict): return {k: strip(v) for k, v in x.items() if not k.startswith("last_")}
    if isinstance(x, list): return [strip(v) for v in x]
    return x


def put(path, obj, gz=False):
    txt = json.dumps(strip(obj), sort_keys=True, separators=(",", ":"))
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
for fn in ("league.json", "users.json", "rosters.json", "drafts.json", "traded_picks.json", "winners_bracket.json", "losers_bracket.json"):
    x = load(fn)
    if x is not None: n += put(os.path.join(OUT, fn), x)
for fn in sorted(os.listdir(RAW)):
    if fn.startswith("draft_picks_") and fn.endswith(".json"):
        x = load(fn)
        if x is not None: n += put(os.path.join(OUT, fn), x)
for w in range(1, 19):
    if w >= cur - 1: break          # a week is saved once, a full week after it ends, so the NFL's stat corrections (Tue-Thu) are already in
    for k in ("matchups", "tx", "stats", "proj", "sched"):
        x = load(f"{k}_{w}.json")
        if x: n += put(os.path.join(OUT, f"{k}_{w}.json.gz"), x, gz=True)
print(f"raw backup: {n} file(s) written to {OUT}")
