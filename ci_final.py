#!/usr/bin/env python3
"""Has a game gone final since the last update? Exit 0 if so (rebuild now), 1 if not. Reads ESPN's scoreboard against done= in data/live.txt."""
import json, os, re, sys, urllib.request
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
try:
    kv = dict(l.rstrip("\n").split("=", 1) for l in open(os.path.join(D, "live.txt")) if re.match(r"(week|done)=", l))
    done = set(kv.get("done", "").split(","))
    y = next(f[1] for f in (l.split("|") for l in open(os.path.join(D, "schedule.txt"))) if f[0] == "1")[:4]          # the season: the year Week 1 was played
    u = f"https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates={y}&seasontype=2&week={kv['week']}"
    for e in json.load(urllib.request.urlopen(u, timeout=20))["events"]:
        if e["status"]["type"]["completed"]:
            for c in e["competitions"][0]["competitors"]:
                a = c["team"]["abbreviation"]
                if {"WSH": "WAS"}.get(a, a) not in done: print("final:", e["shortName"]); sys.exit(0)
except SystemExit: raise
except Exception as x: print("skip:", x)
sys.exit(1)
