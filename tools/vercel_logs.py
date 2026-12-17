"""Print the build log of the newest failed Vercel deployment (or the one named on the command line), so a failed deploy
can be read from GitHub Actions. Needs the VERCEL_TOKEN secret."""
import json, os, sys, urllib.request, urllib.parse
TOKEN = os.environ.get("VERCEL_TOKEN", "").strip(); API = "https://api.vercel.com"
if not TOKEN: print("no VERCEL_TOKEN"); sys.exit(0)
def call(path, **q):
    url = API + path + ("?" + urllib.parse.urlencode(q) if q else "")
    with urllib.request.urlopen(urllib.request.Request(url, headers={"Authorization": f"Bearer {TOKEN}"}), timeout=30) as r:
        b = r.read(); return json.loads(b) if b else {}
scopes = [None]
try: scopes.append(call("/v2/user").get("user", {}).get("defaultTeamId"))
except Exception: pass
for tid in [t for t in scopes if t is not None] + [None]:
    q = {"teamId": tid} if tid else {}
    try: deps = call("/v6/deployments", limit=20, **q).get("deployments", [])
    except Exception as e: print("scope", tid, e); continue
    want = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else None
    dep = next((d for d in deps if (d["uid"] == want if want else d.get("state") == "ERROR")), None)
    if not dep: continue
    print("deployment", dep["uid"], dep.get("state"), dep.get("url"))
    ev = call(f"/v3/deployments/{dep['uid']}/events", builds=1, limit=-1, **q)
    for e in (ev if isinstance(ev, list) else ev.get("events", [])):
        t = (e.get("payload") or {}).get("text") or e.get("text")
        if t: print(t)
    break
