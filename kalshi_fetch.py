#!/usr/bin/env python3
"""Pull Kalshi player-prop prices for every game this week that hasn't kicked off yet.

Usage: python3 -I kalshi_fetch.py RAW_DIR
Reads RAW_DIR/state.json (current week) and RAW_DIR/sched_{w}.json (ESPN kickoffs), writes RAW_DIR/kalshi_{w}.json:
{"ts": pull time, "games": {"AWAYHOME": {"kick": iso, "teams": [away, home], "m": [[series, player, strike, price], ...]}}}
Prices are the bid/ask midpoint (last trade when the spread is wide). Kalshi's public API needs no key.
Anything that fails is skipped quietly: projections then fall back to Sleeper alone.
"""
import sys, os, json, time, urllib.request, urllib.error
from datetime import datetime, timedelta, timezone

RAW = sys.argv[1]
B = "https://api.elections.kalshi.com/trade-api/v2"
SER = ["KXNFLTD", "KXNFLREC", "KXNFLRECYDS", "KXNFLRSHYDS", "KXNFLPASSYDS", "KXNFLPASSTDS", "KXNFLPASSINT"]
KAL = {"JAX": "JAC", "WSH": "WAS"}          # ESPN code -> Kalshi code (everything else matches)
MON = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split()


def get(u):
    for k in range(5):
        try:
            time.sleep(0.25)
            return json.load(urllib.request.urlopen(urllib.request.Request(B + u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30))
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(2 * (k + 1)); continue
            return {}
        except Exception:
            time.sleep(2)
    return {}


def et(dt):
    """US Eastern date (Kalshi names events by the Eastern date). DST: 2nd Sunday of March to 1st Sunday of November."""
    y = dt.year
    m2 = datetime(y, 3, 8, 7, tzinfo=timezone.utc); m2 += timedelta(days=(6 - m2.weekday()) % 7)
    n1 = datetime(y, 11, 1, 6, tzinfo=timezone.utc); n1 += timedelta(days=(6 - n1.weekday()) % 7)
    return dt - timedelta(hours=4 if m2 <= dt < n1 else 5)


def main():
    try:
        st = json.load(open(os.path.join(RAW, "state.json")))
        w = int(st.get("week") or st.get("display_week"))   # "week" flips right after MNF; display_week waits until Wednesday
        ev = json.load(open(os.path.join(RAW, f"sched_{w}.json"))).get("events", [])
    except Exception as e:
        print("kalshi: no week/schedule", e); return
    if w < 14: print("kalshi: blending starts Week 14"); return
    now = datetime.now(timezone.utc); games = {}
    for e in ev:
        k = datetime.strptime(e["date"], "%Y-%m-%dT%H:%MZ").replace(tzinfo=timezone.utc)
        if k <= now: continue                                   # started: its projection is already frozen
        c = e["competitions"][0]["competitors"]
        home = next(x for x in c if x["homeAway"] == "home")["team"]["abbreviation"]
        away = next(x for x in c if x["homeAway"] == "away")["team"]["abbreviation"]
        d = et(k); code = f"{d:%y}{MON[d.month - 1]}{d:%d}{KAL.get(away, away)}{KAL.get(home, home)}"
        m = []
        for s in SER:
            for x in get(f"/markets?event_ticker={s}-{code}&limit=1000").get("markets", []):
                try:
                    b, a = float(x.get("yes_bid_dollars") or 0), float(x.get("yes_ask_dollars") or 0)
                    p = (a + b) / 2 if a > 0 and a - b <= 0.15 else float(x.get("last_price_dollars") or 0)
                    if x.get("floor_strike") is None or not p: continue
                    m.append([s, (x.get("yes_sub_title") or "").split(":")[0].strip(), float(x["floor_strike"]), round(p, 4)])
                except Exception:
                    continue
        if m: games[away + home] = {"kick": k.strftime("%Y-%m-%dT%H:%MZ"), "teams": [away, home], "m": m}
    out = os.path.join(RAW, f"kalshi_{w}.json")
    json.dump({"ts": now.strftime("%Y-%m-%dT%H:%MZ"), "week": w, "games": games}, open(out, "w"))
    print(f"kalshi: week {w}, {len(games)} games, {sum(len(g['m']) for g in games.values())} markets")


if __name__ == "__main__":
    main()
