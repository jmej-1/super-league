#!/bin/bash
# The game-day loop (GitHub Actions). While games are on it pulls Sleeper, ESPN and Kalshi, rebuilds the whole site and posts what changed, over and over with no
# timer: each pass starts when the last one ends, about a minute apart. Open pages take the changes in by themselves (live.js), so nothing has to be republished.
# The data itself is committed (which also republishes the site on Vercel) when a game goes final, once an hour, and at the end.
cd "$(dirname "$0")"; HERE="$PWD"; export SLCACHE=/tmp/slc SLFAST=1 CI=1
RAW=/tmp/raw_live; ST=/tmp/delta.pkl; OUTD=/tmp/delta_out; S=https://api.sleeper.app/v1; L=1395560684279836672; Y=2026; STOP=$(( $(date +%s) + ${MAXSEC:-19800} ))
week(){ sed -n 's/^week=//p' data/live.txt; }; finals(){ sed -n 's/^done=//p' data/live.txt; }
LOGS="inj_snap.txt odds_log.txt live_wp.txt match_log.txt power_log.txt"; KEPT=0          # the running logs keep one entry every 15 minutes, not one a pass
logs_back(){ for f in $LOGS; do [ -f /tmp/gd_logs/$f ] && cp /tmp/gd_logs/$f data/$f; done; true; }
logs_keep(){ mkdir -p /tmp/gd_logs; for f in $LOGS; do [ -f data/$f ] && cp data/$f /tmp/gd_logs/$f; done; KEPT=$(date +%s); }
pull(){ # pull LABEL URL... : several files at once, each swapped in only if it arrived whole
  printf '%s\n' "$@" | xargs -P 10 -L 1 sh -c 'curl -sS -f -m 40 --retry 1 -o "'$RAW'/$0.new" "$1" && mv "'$RAW'/$0.new" "'$RAW'/$0"' 2>/dev/null; true; }
build(){ rm -rf "$1"; python3 superleague.py data "$1" > /tmp/gd_build.log 2>&1 && [ -s "$1/site/index.html" ] && [ -s "$1/site/gp/live.json" ]; }
base_head(){ # the version now on the main branch: what Vercel serves, and what people have open
  rm -rf /tmp/wt; git worktree prune; git worktree add -q -f /tmp/wt HEAD && ( cd /tmp/wt && build /tmp/o_base ) && python3 delta.py base /tmp/o_base/site $ST; BASE=$(git rev-parse HEAD); }
save(){ python3 tools/raw_backup.py "$RAW" data >/dev/null 2>&1; python3 proj_log.py data >/dev/null 2>&1; git add data
  if ! git diff --cached --quiet; then git commit -q -m "Auto update $(date -u +%Y-%m-%dT%H:%MZ)"
    for i in 1 2 3; do git pull -q --rebase --autostash -X theirs origin main && git push -q && break; sleep 4; done; python3 delta.py base /tmp/o_live/site $ST; BASE=$(git rev-parse HEAD); fi; LASTC=$(date +%s); DONE0="$(finals)"; }
post(){ python3 delta.py make /tmp/o_live/site $ST $OUTD || return 1          # 1: new code since the base
  gh release view live >/dev/null 2>&1 || gh release create live --prerelease --title "Live data" --notes "What changed on superleague.website since it was last published. Replaced about every minute on game days." >/dev/null
  if gh release upload live --clobber $(ls $OUTD/*.gz | grep -v '/head') >/dev/null && gh release upload live --clobber $OUTD/head.json.gz >/dev/null; then          # head last: it says the rest is ready
    [ -n "$SEEN" ] || { sleep 12; SEEN=1; echo "site answers: $(curl -s -m 20 'https://superleague.website/api/live?k=head' | head -c 200) | all: $(curl -s -m 20 --compressed -o /dev/null -w '%{http_code} %{size_download} bytes %{content_type}' 'https://superleague.website/api/live?k=all')"; }
  else echo "upload failed: the next pass sends it again"; fi; return 0; }

rm -rf $RAW $ST /tmp/gd_logs; base_head; logs_keep; KEPT=0; PASS=0; bash fetch.sh $RAW data > /tmp/gd_fetch.log 2>&1 || exit 1
FULL=$(date +%s); KAL=$FULL; LASTC=0; DONE0="$(finals)"
while :; do
  T0=$(date +%s)
  logs_back; PASS=$(( PASS + 1 ))
  if python3 ingest.py $RAW data > /tmp/gd_ingest.log 2>&1 && build /tmp/o_live; then
    post || { base_head; post; }
    if [ "$(finals)" != "$DONE0" ] || [ $(( T0 - LASTC )) -ge 3600 ]; then save; logs_keep; elif [ $(( T0 - KEPT )) -ge 900 ]; then logs_keep; fi
  else echo "pass failed"; tail -3 /tmp/gd_ingest.log /tmp/gd_build.log; fi
  echo "pass $(( $(date +%s) - T0 ))s"
  G=$(python3 ci_gate.py); live=$(echo "$G" | sed -n 's/.*live=\([01]\).*/\1/p'); soon=$(echo "$G" | sed -n 's/.*soon=\([01]\).*/\1/p')
  [ "$PASS" -lt "${PASSES:-0}" ] && live=1          # a trial run: PASSES in a row, game or not
  { [ "$live" = 1 ] || [ "$soon" = 1 ]; } && [ $(date +%s) -lt $STOP ] || break
  if [ "$live" = 1 ]; then W=$(( 40 - ( $(date +%s) - T0 ) )); [ $W -gt 0 ] && sleep $W; else sleep 600; fi          # hours before a kickoff: every ten minutes is plenty
  # someone pushed (new code or a new story): what people have open is about to change
  git fetch -q origin main; if [ "$(git rev-parse origin/main)" != "$BASE" ]; then git pull -q --rebase --autostash -X theirs origin main; base_head; fi
  w=$(week); [ -n "$w" ] || w=18; p=$(( w - 1 )); N=$(date +%s)
  pull "matchups_$w.json $S/league/$L/matchups/$w" "stats_$w.json $S/stats/nfl/regular/$Y/$w" "proj_$w.json $S/projections/nfl/regular/$Y/$w" "rosters.json $S/league/$L/rosters" \
       "tx_$w.json $S/league/$L/transactions/$w" "tx_$p.json $S/league/$L/transactions/$p" "state.json $S/state/nfl" \
       "sched_$w.json https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=$Y&seasontype=2&week=$w"
  if [ $(( N - FULL )) -ge 900 ]; then pull "players.json $S/players/nfl" "users.json $S/league/$L/users" "league.json $S/league/$L"; FULL=$N; fi          # injury tags, team names and logos
  if [ $(( N - KAL )) -ge 240 ]; then timeout 60 python3 -I kalshi_fetch.py $RAW > /tmp/gd_kalshi.log 2>&1; KAL=$N; fi
  timeout 90 python3 -I pbp_fetch.py $RAW data > /tmp/gd_pbp.log 2>&1
done
save
