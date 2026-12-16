"""Keep only what the site needs on Vercel: the live production deployment (plus anything still building).
Every older deployment of this project is deleted, so Deployment Storage never piles up.
Needs a VERCEL_TOKEN secret. Does nothing without one."""
import json, os, sys, urllib.request, urllib.parse

TOKEN = os.environ.get("VERCEL_TOKEN", "").strip()
DOMAIN = "superleague.website"
API = "https://api.vercel.com"
if not TOKEN:
    print("no VERCEL_TOKEN set: skipping"); sys.exit(0)

def call(method, path, **q):
    url = API + path + ("?" + urllib.parse.urlencode(q) if q else "")
    req = urllib.request.Request(url, method=method, headers={"Authorization": f"Bearer {TOKEN}"})
    with urllib.request.urlopen(req, timeout=30) as r:
        b = r.read(); return json.loads(b) if b else {}

# which team (scope) and project serve the domain
try: teams = [t["id"] for t in call("GET", "/v2/teams").get("teams", [])]
except Exception as e: print("teams list not allowed for this token:", e); teams = []      # a token scoped to one team can't list teams: fine
try: me = call("GET", "/v2/user").get("user", {}); dteam = me.get("defaultTeamId")
except Exception as e: print("user not readable:", e); dteam = None
scopes = list(dict.fromkeys([None] + ([dteam] if dteam else []) + teams))
proj = team = None
for tid in scopes:
    q = {"teamId": tid} if tid else {}
    nxt = None
    while True:
        qq = dict(q, limit=100, **({"until": nxt} if nxt else {}))
        try: res = call("GET", "/v9/projects", **qq)
        except Exception as e: print("projects not readable in scope", tid, e); break
        for p in res.get("projects", []):
            try: doms = call("GET", f"/v9/projects/{p['id']}/domains", **q).get("domains", [])
            except Exception: doms = []
            if any(x.get("name", "").endswith(DOMAIN) for x in doms):
                proj, team = p, tid; break
        nxt = (res.get("pagination") or {}).get("next")
        if proj or not nxt: break
    if proj: break
if not proj:
    print(f"no project serves {DOMAIN}: skipping"); sys.exit(0)
q = {"teamId": team} if team else {}
cur = (((proj.get("targets") or {}).get("production") or {}).get("id"))
print("project", proj["name"], "live", cur)

deps, nxt = [], None
while True:
    res = call("GET", "/v6/deployments", projectId=proj["id"], limit=100, **q, **({"until": nxt} if nxt else {}))
    deps += res.get("deployments", [])
    nxt = (res.get("pagination") or {}).get("next")
    if not nxt: break
deps.sort(key=lambda d: -d.get("created", 0))
ready_prod = [d for d in deps if d.get("state") == "READY" and d.get("target") == "production"]
keep = {cur} | ({ready_prod[0]["uid"]} if ready_prod else set())
gone = 0
for d in deps:
    if d["uid"] in keep or d.get("state") in ("BUILDING", "QUEUED", "INITIALIZING"): continue
    try: call("DELETE", f"/v13/deployments/{d['uid']}", **q); gone += 1
    except Exception as e: print("could not delete", d["uid"], e)
print(f"kept {len(keep)}, deleted {gone} of {len(deps)}")
