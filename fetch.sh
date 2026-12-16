#!/bin/bash
# Pull a fresh Super League export straight from Sleeper and ESPN into $1 (an empty folder).
set -e
OUT="$1"; DATA="${2:-}"; HERE="$(cd "$(dirname "$0")" && pwd)"; L=1395560684279836672; Y=2026; S=https://api.sleeper.app/v1
mkdir -p "$OUT"; cd "$OUT"
urls=(
  "league.json $S/league/$L" "rosters.json $S/league/$L/rosters" "users.json $S/league/$L/users"
  "drafts.json $S/league/$L/drafts" "state.json $S/state/nfl" "players.json $S/players/nfl"
  "traded_picks.json $S/league/$L/traded_picks" "winners_bracket.json $S/league/$L/winners_bracket" "losers_bracket.json $S/league/$L/losers_bracket"
)
for w in $(seq 1 18); do
  urls+=("stats_$w.json $S/stats/nfl/regular/$Y/$w" "proj_$w.json $S/projections/nfl/regular/$Y/$w"
         "matchups_$w.json $S/league/$L/matchups/$w" "tx_$w.json $S/league/$L/transactions/$w"
         "sched_$w.json https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=$Y&seasontype=2&week=$w")
done
printf '%s\n' "${urls[@]}" | xargs -P 12 -L 1 sh -c 'curl -sS -f -m 60 --retry 2 -o "$0" "$1"'
# every draft's picks (kept raw in the backup)
python3 -I -c "
import json
for d in json.load(open('drafts.json')): print(d['draft_id'])
" 2>/dev/null | while read -r id; do curl -sS -f -m 60 -o "draft_picks_$id.json" "$S/draft/$id/picks" || true; done
ls | wc -l
# Kalshi player props for games not yet started (optional: projections fall back to Sleeper alone)
python3 -I "$HERE/kalshi_fetch.py" "$OUT" || true
# play-by-play for every game that has started (finished games are cached in DATA/pbp and not pulled again)
if [ -n "$DATA" ]; then python3 -I "$HERE/pbp_fetch.py" "$OUT" "$DATA"; fi
# team logos: each manager's league avatar (or account avatar). Optional: skipped quietly where Sleeper's image server is blocked.
mkdir -p avatars
python3 -I -c "
import json
for u in json.load(open('users.json')):
    url = (u.get('metadata') or {}).get('avatar') or (('https://sleepercdn.com/avatars/' + u['avatar']) if u.get('avatar') else '')
    if url: print(u['display_name'] + ' ' + url)
" > avatars/urls.txt
while read -r name url; do curl -sS -f -m 30 -o "avatars/$name.img" "$url" 2>/dev/null || rm -f "avatars/$name.img"; done < avatars/urls.txt
