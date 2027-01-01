#!/usr/bin/env python3
"""What changed since the copy of the site people have open: one small file, so an update never has to republish the site.

  delta.py base SITE_DIR STATE             remember SITE_DIR as a version people may have open (the one Vercel is serving)
  delta.py make SITE_DIR STATE OUT_DIR     write OUT_DIR/all.json.gz (the changes since any remembered version), head.json.gz (its number) and one file per live matchup page

The site is pages (<div class="pg">) plus data variables. A page that changed is sent whole; data is sent as a patch: {"=": value}, {"~": {key: patch}, "-": [gone keys]}
for an object, {"@": {index: patch}, "n": length} for a list. Every patch says what a value IS now, never what to add, so applying one twice, or after an older one, is
safe. Once something has changed in a session it stays in every later file, so a page that saw it change also sees it change back."""
import sys, os, re, json, gzip, pickle, hashlib, glob

STAMP = re.compile(r"Updated (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d+, \d+:\d\d [AP]M")
DEC = json.JSONDecoder()
SKIP = {"BT", "DV", "KOS", "TA"}          # TA: the trade analyzer copies its numbers when it starts

def read(d):
    """{pages: {name: html}, vars: {name: value}, dv, stamp, week's matchup pages}"""
    h = open(f"{d}/index.html", encoding="utf8").read(); st = STAMP.search(h); h = STAMP.sub("Updated", h)
    cut = [m.start() for m in re.finditer(r'<div class="pg" data-p="', h)]; end = h.index("<script", cut[-1]); end = h.rfind("</div>", 0, end) + 6
    # the last page ends where the data begins; anything between pages is part of the page before it
    P = {}
    for a, b in zip(cut, cut[1:] + [end]):
        x = h[a:b].rstrip(); k = re.match(r'<div class="pg" data-p="([^"]*)"', x)[1]
        if k.startswith("game/") or k in ("player", "nfl", "not-found"): continue
        i = x.index(">") + 1; P[k] = x[i:x.rindex("</div>")]
    V = {}
    if "records" in P:
        m = re.search(r'(<script type="application/json" class="rdata">)(.*?)(</script>)', P["records"], re.S)
        V["@RD"] = json.loads(m[2]); P["records"] = P["records"][:m.start(2)] + P["records"][m.end(2):]
    for s in re.findall(r"<script>(.*?)</script>", h[end:], re.S):
        i = 0
        while True:
            m = re.compile(r"(?:^|var |;|,|\n)\s*(?:window\.)?([A-Z][A-Za-z0-9_]*)=(?=[\[{\"\d-])").search(s, i)
            if not m or "function" in s[i:m.start()]: break
            try: v, e = DEC.raw_decode(s, m.end())
            except ValueError: break
            V.setdefault(m[1], v); i = e
    G = {os.path.basename(f)[:-5]: STAMP.sub("Updated", open(f, encoding="utf8").read()) for f in glob.glob(f"{d}/gp/w*.html")}
    L = json.load(open(f"{d}/gp/live.json"))
    G = {k: v for k, v in G.items() if k.startswith(f"w{L['w']}-")}; L["b"] = 0
    V["@LIVE"] = L
    return dict(P=P, V={k: v for k, v in V.items() if k not in SKIP}, G=G, dv=re.search(r'DV="([^"]+)"', h)[1], st=st[0] if st else "")

def diff(x, y):
    """The patch that makes x into y, or None."""
    if type(x) is type(y) is dict:
        o = {k: p for k, v in y.items() for p in [diff(x[k], v) if k in x else {"=": v}] if p}; g = [k for k in x if k not in y]
        if not o and not g: return None
        return {"~": o, **({"-": g} if g else {})}
    if type(x) is type(y) is list:
        o = {}
        for k, v in enumerate(y):
            p = diff(x[k], v) if k < len(x) else {"=": v}
            if p: o[str(k)] = p
        if not o and len(x) == len(y): return None
        if len(o) > 3 + 0.6 * len(y): return {"=": y}
        return {"@": o, "n": len(y), "m": min(len(x), len(y))}
    return None if x == y and type(x) is type(y) else {"=": y}

NO = object()
def fresh(p, y):
    """An earlier patch, with today's values."""
    if y is NO: return None
    if "~" in p and isinstance(y, dict):
        o = {k: q for k, v in p["~"].items() for q in [fresh(v, y.get(k, NO))] if q}; g = [k for k in set(p.get("-", [])) | set(p["~"]) if k not in y]
        o.update({k: {"=": y[k]} for k in p.get("-", []) if k in y})
        return {"~": o, **({"-": sorted(g)} if g else {})}
    if "@" in p and isinstance(y, list):          # m: the shortest it has been. Someone may have it cut to that, so everything past it goes along
        o = {k: q for k, v in p["@"].items() for q in [fresh(v, y[int(k)] if int(k) < len(y) else NO)] if q}
        o.update({str(k): {"=": y[k]} for k in range(p["m"], len(y))}); return {"@": o, "n": len(y), "m": min(p["m"], len(y))}
    return {"=": y}

def merge(a, b):
    if not a or not b: return a or b
    for t in ("~", "@"):
        if t in a and t in b:
            o = dict(a[t])
            for k, v in b[t].items(): o[k] = merge(o.get(k), v)
            r = {t: o}
            if t == "@": r["n"] = b["n"]; r["m"] = min(a["m"], b["m"])
            elif a.get("-") or b.get("-"): r["-"] = sorted((set(a.get("-", [])) | set(b.get("-", []))) - {k for k in o})
            return r
    return a if "=" in a else b

def main():
    cmd, site, state = sys.argv[1:4]; N = read(site)
    try: S = pickle.load(open(state, "rb"))
    except Exception: S = dict(bases={}, pages=set(), vars={}, code=None)
    code = N["dv"].rsplit("-", 1)[1]
    if cmd == "base":
        if S["code"] != code: S = dict(bases={}, pages=set(), vars={}, code=code)          # new code: what older pages have open can't be patched into it
        S["bases"][N["dv"]] = dict(P={k: hashlib.md5(v.encode()).digest() for k, v in N["P"].items()}, V=pickle.dumps(N["V"], 4))
        for k in list(S["bases"])[:-6]: del S["bases"][k]
    else:
        out = sys.argv[4]; os.makedirs(out, exist_ok=True)
        if code != S["code"]: sys.exit("new code since the base: needs a new base")
        V = {k: p for k, v in S["vars"].items() for p in [fresh(v, N["V"].get(k, NO))] if p}
        for B in S["bases"].values():
            S["pages"] |= {k for k, v in N["P"].items() if B["P"].get(k) != hashlib.md5(v.encode()).digest()}
            p = diff(pickle.loads(B["V"]), N["V"])
            for k, q in ((p or {}).get("~") or {}).items(): V[k] = merge(V.get(k), q)
        S["vars"] = V; import time
        H = dict(v=int(time.time()), at=N["st"], **{"from": list(S["bases"])}, g={k: hashlib.md5(v.encode()).hexdigest()[:8] for k, v in N["G"].items()})
        A = dict(H, pages={k: N["P"][k] for k in sorted(S["pages"]) if k in N["P"]}, vars=V)
        def put(name, x):
            with open(f"{out}/{name}", "wb") as f: f.write(gzip.compress(x.encode("utf8"), 9, mtime=0))
        put("head.json.gz", json.dumps(H, separators=(",", ":"))); put("all.json.gz", json.dumps(A, separators=(",", ":"), ensure_ascii=False))
        for k, v in N["G"].items(): put(k + ".html.gz", v)
        print("delta", len(A["pages"]), "pages", len(V), "data sets", {f: os.path.getsize(f"{out}/{f}") for f in sorted(os.listdir(out))})
    pickle.dump(S, open(state, "wb"), 4)

if __name__ == "__main__": main()
