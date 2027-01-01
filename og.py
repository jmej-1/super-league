"""Link previews (iMessage, group chats, social apps).

The site is one page that draws itself with JavaScript, and link-preview bots don't run JavaScript. So every build also
writes, for each shareable address, a tiny HTML file with Open Graph tags (title, description, picture) plus the picture
itself. middleware.js hands those files to preview bots only; people always get the real site.

Files: <out>/og/<key>.html and <out>/og/<key>.jpg (1200x630)."""
import os, re, html, datetime
from PIL import Image, ImageDraw, ImageFont, ImageFilter

VER = __import__('time').strftime('%m%d%H%M')
SITE = "https://superleague.website"
W_, H_ = 1200, 630
NAVY, NAVY2, GOLD, CHALK, MUTE, TURF = (11, 26, 58), (18, 40, 84), (224, 180, 58), (238, 242, 248), (160, 176, 204), (31, 122, 74)
PAGES = {
    "standings": ("Standings", "Records, points and where every team stands."),
    "schedule": ("Schedule", "Every week's matchups, scores and win chances."),
    "playoffs": ("Playoff picture", "Playoff, bye and title odds for all 10 teams."),
    "records": ("Record book", "Single game, season and career records."),
    "teams": ("Teams", "All 10 teams and managers."),
    "players": ("Players", "Every player's points, WAR and starts."),
    "news": ("Super League Desk", "Recaps, previews and features."),
    "races": ("Awards", "MVP, Rookie of the Year and every award race."),
    "awards": ("Awards", "Every Super League award and its winners."),
    "trades": ("Trades", "Every trade, graded."),
    "transactions": ("Transactions", "Every add, drop and waiver claim."),
    "draft": ("Draft", "The 2026 draft, graded."),
    "h2h": ("Head to head", "Every manager against every other."),
    "excitement": ("Most exciting games", "Every game ranked by excitement."),
    "analyzer": ("Trade analyzer", "Test a trade before you send it."),
    "statlab": ("Stat Lab", "Any two stats, any stretch of the season."),
    "super-league": ("The Super League", "The league: its history, seasons, champions and rules."),
    "legacy": ("All-time legacy", "Every player in Super League history, ranked."),
    "about": ("League info", "Rules, scoring, lineups and the playoff format."),
    "glossary": ("Stat definitions", "What every number on the site means."),
    "mvp": ("Weekly and Game MVPs", "The best player of every week and every game."),
    "money": ("Money", "Buy-ins, winnings and every manager's all-time net."),
}

def _ord(k): return f'{k}{"st" if k % 10 == 1 and k != 11 else "nd" if k % 10 == 2 and k != 12 else "rd" if k % 10 == 3 and k != 13 else "th"}'

def _font(fd, name, size):
    try: return ImageFont.truetype(os.path.join(fd, name), size)
    except OSError: return ImageFont.load_default()

class Cards:
    def __init__(s, S, out, data_dir):
        s.S, s.out, s.D = S, os.path.join(out, "og"), data_dir
        os.makedirs(s.out, exist_ok=True)
        fd = os.path.join(os.path.dirname(os.path.abspath(__file__)), "og_fonts")
        s.disp = lambda n: _font(fd, "big-shoulders-display-latin-800-normal.ttf", n)
        s.bold = lambda n: _font(fd, "instrument-sans-latin-600-normal.ttf", n)
        s.reg = lambda n: _font(fd, "instrument-sans-latin-500-normal.ttf", n)
        s.hist = []
        lh = os.path.join(data_dir, "logo_history.txt")
        if os.path.exists(lh):
            for l in open(lh):
                if l.startswith("#") or not l.strip(): continue
                ts, r, fn = l.rstrip("\n").split("|")[:3]
                s.hist.append((datetime.datetime.strptime(ts, "%Y-%m-%dT%H:%MZ").replace(tzinfo=datetime.timezone.utc), int(r), fn))
        s.hist.sort()
        import logos; s.book = logos.book(data_dir)
        s._lc = {}
        s.n = 0

    # ---------- pieces
    def logo(s, r, w=None, size=200):
        f = os.path.join(s.D, "logos", f"{s.S.s.M[r]}.png")
        b = s.book.get((int(s.S.yr), int(w), r)) if w is not None else None
        if b: f = os.path.join(s.D, "logo_book", b[0])          # the week's own logo, for good
        elif w is not None:
            at = s.S.wk_start(w)
            if at is not None:
                if at.tzinfo is None: at = at.replace(tzinfo=datetime.timezone.utc)
                for ts, rr, fn in reversed(s.hist):
                    if rr == r and at < ts and os.path.exists(os.path.join(s.D, "logos_old", fn)): f = os.path.join(s.D, "logos_old", fn)
        k = (f, size)
        if k in s._lc: return s._lc[k]
        try: im = Image.open(f).convert("RGBA").resize((size, size), Image.LANCZOS)
        except OSError: im = Image.new("RGBA", (size, size), NAVY2 + (255,))
        m = Image.new("L", (size * 4, size * 4), 0); ImageDraw.Draw(m).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
        im.putalpha(m.resize((size, size), Image.LANCZOS)); s._lc[k] = im
        return im

    def base(s, label):
        im = Image.new("RGB", (W_, H_), NAVY); d = ImageDraw.Draw(im)
        for y in range(H_):                                     # a quiet vertical fade
            t = y / H_; d.line([(0, y), (W_, y)], fill=tuple(int(NAVY[i] * (1 - t * .35) + NAVY2[i] * t * .35) for i in range(3)))
        d.rectangle((0, H_ - 14, W_, H_), fill=GOLD)
        sh = os.path.join(s.D, "brand", "shield.png")
        x = 56
        if os.path.exists(sh):
            g = Image.open(sh).convert("RGBA"); g.thumbnail((46, 46)); im.paste(g, (56, 44), g); x = 56 + g.width + 14
        d.text((x, 50), "Super League", font=s.bold(30), fill=CHALK)
        if label:
            tw = d.textlength(label, font=s.bold(26)); d.text((W_ - 56 - tw, 54), label, font=s.bold(26), fill=GOLD)
        return im, d

    def fit(s, d, text, fontf, size, maxw, minsize=40):
        while size > minsize and d.textlength(text, font=fontf(size)) > maxw: size -= 4
        f = fontf(size)
        if d.textlength(text, font=f) > maxw:
            while text and d.textlength(text + "...", font=f) > maxw: text = text[:-1]
            text = text.rstrip() + "..."
        return text, f

    def wrap(s, d, text, f, maxw, lines=3):
        words, out, cur = text.split(), [], ""
        for w in words:
            t = (cur + " " + w).strip()
            if d.textlength(t, font=f) <= maxw: cur = t
            else:
                if cur: out.append(cur)
                cur = w
        if cur: out.append(cur)
        if len(out) > lines:
            out = out[:lines]; last = out[-1]
            while last and d.textlength(last + "...", font=f) > maxw: last = last[:-1]
            out[-1] = last.rstrip() + "..."
        return out

    def save(s, key, im, title, desc, path):
        im.save(os.path.join(s.out, f"{key}.jpg"), "JPEG", quality=86, optimize=True)
        s.page(key, title, desc, key, path)

    def page(s, key, title, desc, img, path):
        e = lambda v: html.escape(v, quote=True)
        t = f"{title} | Super League" if title != "Super League 2026" else title
        page = (
            f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{e(t)}</title>'
            f'<meta name="description" content="{e(desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="Super League">'
            f'<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{SITE}{e(path)}">'
            f'<meta property="og:image" content="{SITE}/og/{img}.jpg?v={VER}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
            f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(desc)}">'
            f'<meta name="twitter:image" content="{SITE}/og/{img}.jpg?v={VER}"></head><body><a href="{e(path)}">{e(title)}</a></body></html>')
        for k_ in {key, re.sub(r"-([a-z])([a-z]*)$", lambda m: "-" + m.group(1).upper() + m.group(2), key), key.lower()}:   # /week12/Jesse and /week12/jesse alike
            open(os.path.join(s.out, f"{k_}.html"), "w").write(page)
        # The same card at the page's own address, for everyone: link previews read it no matter who's asking, and a person's
        # browser swaps in the full site right away (same address, so the site opens on the right page).
        if path and path != "/":
            stub = page.replace("<body>", '<body><script>fetch("/index.html").then(function(r){return r.text()}).then(function(t){document.open();document.write(t);document.close()})</script><noscript>', 1).replace("</body>", "</noscript></body>", 1)
            parts = path.strip("/").split("/")
            for v in {tuple(parts), tuple(parts[:-1] + [parts[-1].lower()]), tuple(parts[:-1] + [parts[-1][:1].upper() + parts[-1][1:].lower()])}:
                d_ = os.path.join(s.out, "..", "..", "stubs", *v); os.makedirs(d_, exist_ok=True)
                open(os.path.join(d_, "index.html"), "w").write(stub)
        s.n += 1

    # ---------- cards
    def odds(s):
        try:
            oh = s.S.oh_ext(); return oh[-1][2] if oh else {}
        except Exception: return {}

    def home(s, O):
        S = s.S; im, d = s.base(f"Week {S.s.nxt}" if S.s.nxt else "")
        d.text((56, 130), "Super League 2026", font=s.disp(118), fill=CHALK)
        st = S.stand; sz = 96; gap = (W_ - 112 - sz * 10) / 9
        for k, r in enumerate(st):
            x = int(56 + k * (sz + gap)); lg = s.logo(r, None, sz); im.paste(lg, (x, 330), lg)
            d.text((x + sz / 2, 440), S.rec_str(r), font=s.bold(24), fill=CHALK, anchor="ma")
            d.text((x + sz / 2, 474), f"#{k + 1}", font=s.reg(22), fill=MUTE, anchor="ma")
        lead = st[0]; PP = {r: (S.post_path(r) if hasattr(S, "post_path") else None) for r in S.s.R}
        if any(PP.values()):          # the postseason: who's still playing for the title, and their odds
            al_ = sorted([r for r in S.s.R if (PP[r] or {}).get("alive")], key=lambda r: -((O.get(r) or O.get(str(r)) or (0, 0, 0))[2]))
            champ_ = [r for r in S.s.R if (PP[r] or {}).get("finish") == 1]
            if champ_: dsc = f"{S.TN(champ_[0])} ({S.s.M[champ_[0]]}) won the {S.yr} title."
            else: dsc = "Title odds: " + ", ".join(f"{S.s.M[r]} {(O.get(r) or O.get(str(r)) or (0, 0, 0))[2] * 100:.0f}%" for r in al_) + "."
        else: dsc = f"{S.TN(lead)} leads at {S.rec_str(lead)}."
        s.save("home", im, "Super League 2026", dsc + " Standings, odds, records and the weekly Desk.", "/")

    def pagecards(s):
        for k, (t, desc) in PAGES.items():
            im, d = s.base("")
            d.text((56, 190), t, font=s.disp(150), fill=CHALK)
            for j, ln in enumerate(s.wrap(d, desc, s.reg(40), W_ - 112, 2)): d.text((56, 400 + j * 54), ln, font=s.reg(40), fill=MUTE)
            s.save(f"page-{k}", im, t, desc, f"/{k}")

    def team(s, r, O):
        S = s.S; im, d = s.base(f"{S.yr} season")
        lg = s.logo(r, None, 300); im.paste(lg, (56, 150), lg)
        name, f = s.fit(d, S.TN(r), s.disp, 104, W_ - 440)
        d.text((400, 160), name, font=f, fill=CHALK)
        d.text((404, 290), S.s.M[r], font=s.bold(40), fill=GOLD)
        place = S.stand.index(r) + 1
        o = O.get(r) or O.get(str(r)); pp = S.post_path(r) if hasattr(S, "post_path") else None
        if pp:          # the postseason: the record counts every game; the seed and what's left
            rec_ = S.rec_all(r)[0]; sd_ = _ord(pp["seed"])
            fin_ = pp.get("finish")
            st_ = ("Won the title" if fin_ == 1 else f"Finished {_ord(fin_)}" if fin_ else
                   (f'{o[2] * 100:.0f}% to win the title' if (pp.get("alive") and o) else (f'Plays in the {pp["status"]} game ' + pp.get("sub", "")).strip() if pp["status"].endswith("place") else pp["status"] + (" " + pp["sub"] if pp.get("sub") else "")))
            d.text((404, 360), f"{rec_}, {sd_} seed", font=s.reg(36), fill=CHALK)
            d.text((404, 410), st_, font=s.reg(32), fill=MUTE)
            desc = f"{S.s.M[r]}'s team: {rec_}, the {sd_} seed. {st_}."
        else:
            d.text((404, 360), f"{S.rec_str(r)}, #{place} in the standings", font=s.reg(36), fill=CHALK)
            if o: d.text((404, 410), f"Playoffs {o[0] * 100:.0f}%   Bye {o[1] * 100:.0f}%   Title {o[2] * 100:.0f}%", font=s.reg(32), fill=MUTE)
            desc = f"{S.s.M[r]}'s team: {S.rec_str(r)}, #{place} in the standings." + (f" {o[0] * 100:.0f}% to make the playoffs." if o else "")
        img = f"team-{S.s.M[r].lower()}"
        im.save(os.path.join(s.out, f"{img}.jpg"), "JPEG", quality=86, optimize=True)
        for path in (f"/{S.s.M[r]}",):
            s.page(img, f"Team: {S.TN(r)} ({S.s.M[r]})", desc, img, path)

    def gstate(s, w, a, b):
        """(points a, points b, win chance a, label)"""
        S = s.S; s_ = S.s
        if w in s_.G:
            sa, sb = s_.G[w]["scores"][a], s_.G[w]["scores"][b]
            return sa, sb, 1.0 if sa > sb else 0.0 if sb > sa else 0.5, "Final"
        with S.lineups(): A, B = S.upcoming(w, a), S.upcoming(w, b); p = S.win_p(A, B)
        if S.wk_live(w):
            na, nb = S.now_pts(w, a), S.now_pts(w, b)
            if (na or 0) + (nb or 0) > 0: return na, nb, p, "In progress"
        return A[0], B[0], p, "Projected"

    def game(s, w, a, b):
        S = s.S; im, d = s.base(f"Week {w}")
        pa, pb, p, lab = s.gstate(w, a, b)
        for side, r, x, pts, q in ((0, a, 90, pa, p), (1, b, W_ - 90 - 230, pb, 1 - p)):
            lg = s.logo(r, w, 230); im.paste(lg, (x, 140), lg)
            cx = x + 115
            nm, f = s.fit(d, S.TN(r, w), s.bold, 34, 420, 22)
            d.text((cx, 388), nm, font=f, fill=CHALK, anchor="ma")
            d.text((cx, 430), S.s.M[r], font=s.reg(28), fill=MUTE, anchor="ma")
            won = lab == "Final" and q == 1.0
            sc = f"{pts:.2f}".rstrip("0").rstrip(".") if lab == "Final" else f"{pts:.1f}"
            d.text((cx, 478), sc, font=s.disp(84), fill=GOLD if (won or (lab != "Final" and q > .5)) else CHALK, anchor="ma")
        d.text((W_ / 2, 180), lab, font=s.bold(30), fill=GOLD, anchor="mm")
        if lab != "Final":
            d.text((W_ / 2, 275), f"{max(p, 1 - p) * 100:.0f}%", font=s.disp(110), fill=CHALK, anchor="mm")
            d.text((W_ / 2, 350), f"{S.s.M[a] if p >= .5 else S.s.M[b]} to win", font=s.reg(28), fill=MUTE, anchor="mm")
        else:
            d.text((W_ / 2, 300), "vs", font=s.disp(90), fill=MUTE, anchor="mm")
        img = f"g-{w}-{min(a, b)}-{max(a, b)}"
        im.save(os.path.join(s.out, f"{img}.jpg"), "JPEG", quality=86, optimize=True)
        if lab == "Final":
            wi, lo = (a, b) if pa >= pb else (b, a); hi_, lw_ = max(pa, pb), min(pa, pb)
            desc = f"{S.s.M[wi]} beat {S.s.M[lo]} {hi_:.2f} to {lw_:.2f}."
        elif lab == "In progress":
            desc = f"{S.s.M[a]} {pa:.1f}, {S.s.M[b]} {pb:.1f}. {S.s.M[a] if p >= .5 else S.s.M[b]} is {max(p, 1 - p) * 100:.0f}% to win."
        else:
            desc = f"Projected {pa:.1f} to {pb:.1f}. {S.s.M[a] if p >= .5 else S.s.M[b]} is {max(p, 1 - p) * 100:.0f}% to win."
        rl_ = S.plab(w, a, b) if (w > S.s.last and hasattr(S, "plab")) else ""
        title = f"{rl_ + ' game' if rl_.endswith('place') else rl_ or 'Game'}: {S.s.M[a]} vs {S.s.M[b]}" + ("" if rl_ else f", Week {w}")
        x, y = sorted((a, b))
        s.page(img, title, desc, img, f"/game/w{w}-{x}-{y}")
        for r in (a, b):
            s.page(f"game-{w}-{S.s.M[r].lower()}", title, desc, img, f"/week{w}/{S.s.M[r].lower()}")
        return pa, pb, p, lab

    def week(s, w, pairs):
        S = s.S; im, d = s.base("")
        d.text((56, 110), f"Week {w}", font=s.disp(110), fill=CHALK)
        y = 250; sz = 56
        st = None
        for a, b in pairs:
            pa, pb, p, lab = s.gstate(w, a, b); st = lab
            la, lb = s.logo(a, w, sz), s.logo(b, w, sz)
            im.paste(la, (56, y), la); d.text((130, y + 12), S.s.M[a], font=s.bold(32), fill=CHALK)
            sa = f"{pa:.1f}"; d.text((560, y + 8), sa, font=s.disp(44), fill=GOLD if (pa > pb if lab == "Final" else p > .5) else CHALK, anchor="ra")
            im.paste(lb, (W_ - 56 - sz, y), lb); d.text((W_ - 130, y + 12), S.s.M[b], font=s.bold(32), fill=CHALK, anchor="ra")
            sb = f"{pb:.1f}"; d.text((640, y + 8), sb, font=s.disp(44), fill=GOLD if (pb > pa if lab == "Final" else p < .5) else CHALK)
            d.text((W_ / 2, y + 30), "-", font=s.bold(30), fill=MUTE, anchor="mm")
            y += 70
        if st: d.text((W_ - 56, 140), st if st != "Projected" else "Projected", font=s.bold(30), fill=GOLD, anchor="ra")
        desc = "Final scores for every matchup." if st == "Final" else "Every matchup, scores and win chances."
        s.save(f"week-{w}", im, f"Week {w} scoreboard", desc, f"/week{w}")

    def story(s, n):
        S = s.S; im, d = s.base(f"Week {n['week']}" if n.get("week") else "Super League Desk")
        d.text((56, 118), {"dunn": 'Ricky "Sources" Dunn', "ortiz": "Dr. Marcus Ortiz", "vance": "Tony Vance"}.get(str(n.get("by", "")).strip().lower(), "Super League Desk"), font=s.bold(28), fill=GOLD)
        ts = [int(t) for t in str(n.get("teams", "")).replace(" ", "").split(",") if t.isdigit()][:4]
        tw = W_ - 112
        f = s.disp(82)
        lines = s.wrap(d, n["title"], f, tw, 3)
        if len(lines) == 3 and ts: f = s.disp(70); lines = s.wrap(d, n["title"], f, tw, 3)
        y = 168
        for ln in lines: d.text((56, y), ln, font=f, fill=CHALK); y += int(f.size * 1.02)
        if ts:
            x = 56; wk = n.get("week")
            for r in ts:
                if r in S.s.M:
                    lg = s.logo(r, int(wk) if str(wk).isdigit() else None, 84); im.paste(lg, (x, H_ - 14 - 40 - 84), lg); x += 100
        key = f"news-{n['slug']}"
        desc = re.sub(r"\{[tpm]:[^}]*\}", "", n.get("dek", "")).strip() or "From the Super League Desk."
        s.save(key, im, n["title"], desc, f"/story/{n.get('url') or n['slug']}")

    def pcard(s, i, dd, r_own):
        """A player's own preview picture: name, position and NFL team, whose roster he's on, and his season in four numbers."""
        S = s.S; sea = (dd.get("sea") or {}).get(str(S.yr)) or {}; sm = sea.get("s") or [0, 0, 0, 0, 0]
        im, d = s.base(f"Player, {S.yr} season")
        name, f = s.fit(d, dd.get("n", "Player"), s.disp, 120, W_ - 112)
        d.text((56, 120), name, font=f, fill=CHALK)
        d.text((60, 262), ", ".join(x for x in [dd.get("p") or "", dd.get("tf") or dd.get("t") or ""] if x), font=s.bold(36), fill=GOLD)
        if r_own:
            lg = s.logo(r_own, None, 64); im.paste(lg, (60, 318), lg)
            d.text((140, 334), f"On {S.TN(r_own)} ({S.s.M[r_own]})", font=s.reg(32), fill=CHALK)
        else: d.text((60, 334), "Not on a Super League roster", font=s.reg(32), fill=MUTE)
        st_, pts_ = int(sm[0] or 0), float(sm[1] or 0)
        cells = [("Points", f"{pts_:.1f}"), ("Starts", str(st_)), ("WAR", f"{float(sm[3] or 0):+.2f}"), ("PAA", f"{float(sm[4] or 0):+.1f}")]
        cw = (W_ - 112) / 4
        for k, (lab, v) in enumerate(cells):
            x = 56 + k * cw
            d.text((x, 420), v, font=s.disp(76), fill=CHALK)
            d.text((x + 2, 520), lab, font=s.reg(28), fill=MUTE)
        key = f"pl-{i}"
        im.save(os.path.join(s.out, f"{key}.jpg"), "JPEG", quality=84, optimize=True)
        return key, (f"{pts_:.1f} points in {st_} start{'s' if st_ != 1 else ''}" if st_ else "")

    def players(s):
        S = s.S; s_ = S.s
        try: PD = S.players_data()
        except Exception: return
        own = {}
        for i, dd in PD.items():
            if dd.get("o"): own[i] = int(dd["o"])
        for i, dd in PD.items():
            sea = (dd.get("sea") or {}).get(str(S.yr)) or {}
            sm = sea.get("s") or []
            bits = [dd.get("p") or "", (dd.get("t") or "FA")]
            if i in own: bits.append(f"on {S.TN(own[i])} ({s_.M[own[i]]})")
            img, line_ = "page-players", ""
            if (sm and sm[0]) or i in own:          # anyone who has started or is on a roster gets his own card
                try: img, line_ = s.pcard(i, dd, own.get(i))
                except Exception as ex: print("og player", i, ex)
            desc = ", ".join(b for b in bits if b) + "." + (f" {line_} this season." if line_ else "")
            sl_ = (S.player_slugs() or {}).get(i); t_ = "Player: " + dd.get("n", "Player")
            s.page(f"player-{i}", t_, desc, img, f"/{sl_}" if sl_ else f"/player/{i}")
            if sl_: s.page(f"p-{sl_}", t_, desc, img, f"/{sl_}")

    def seasons(s):          # the season pages: /2026, its playoffs, championship and draft (pictures shared with the matching pages)
        S = s.S; y = S.yr
        for sub, t, dsc, img in (("", f"{y} Super League season", f"The {y} season: standings, results, playoffs and awards.", "home"),
                                 ("playoffs", f"{y} Super League playoffs", f"The {y} playoffs: the bracket, every game and the consolation games.", "page-playoffs"),
                                 ("championship", f"{y} Super League championship", f"The {y} title game.", "page-playoffs"),
                                 ("draft", f"{y} Super League draft", f"The {y} draft, pick by pick, graded.", "page-draft")):
            s.page(f"season-{y}" + (f"-{sub}" if sub else ""), "Season: " + t, dsc, img, f"/{y}" + (f"/{sub}" if sub else ""))

    def rivalries(s):
        S = s.S
        try: RV = S.rivalry_pages("")
        except Exception as ex: print("og rivalries", ex); return
        for k, (t, body) in RV.items():
            tx = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", body))).strip()
            m = re.search(r"The [^.]{3,80} rivalry is [^.]+\.(?: [^.]+\.)?", tx)
            s.page(f"rivalry-{k.lower()}", "Rivalry: " + t, (m.group(0) if m else f"{t}: every game, the series and the records."), "page-h2h", f"/rivalry/{k}")

    def awards(s):          # each award page: the award, its winner big, 2nd and 3rd smaller
        S = s.S; s_ = S.s; f_ = os.path.join(s.D, "awards_hist.txt")
        if not os.path.exists(f_): return
        byn = {v.lower(): k for k, v in s_.M.items()}
        R = {}
        for l in open(f_):
            if l.startswith("#") or not l.strip(): continue
            p = l.rstrip("\n").split("|")
            if len(p) < 8 or not p[2].isdigit(): continue
            R.setdefault(p[1], {}).setdefault(int(p[0]), {})[int(p[2])] = p
        slug = lambda a: re.sub(r"[^a-z0-9]+", "-", a.lower()).strip("-")
        what = getattr(S, "AW_MEASURE", {}) or {}; lng = getattr(S, "AW_LONG", {}) or {}

        def who_of(p):
            _, _, _, id_, nm, sub, val, link = p[:8]
            if link.startswith("team/"):
                r = int(id_) if id_.isdigit() and int(id_) in s_.M else byn.get(sub.lower())
                who = s_.M.get(r, sub) if r else sub
                return r, who, (nm if r and nm != who else "")
            own = (sub.split(", ", 1)[1] if ", " in sub else "").split(" / ")[0].strip().lower()
            return byn.get(own), re.sub(r"\s*\(R\)$", "", nm), sub

        for aw in sorted(set(R) | set(what)):
            ys = R.get(aw, {}); y = max(ys) if ys else None; rows = ys.get(y, {}) if y else {}
            key = f"award-{slug(aw)}"
            im, d = s.base(f"{y} season" if y else "")
            t_, f = s.fit(d, aw, s.disp, 96, W_ - 112, 56)
            d.text((56, 112), t_, font=f, fill=CHALK)
            if rows.get(1):
                r, who, line2 = who_of(rows[1]); val = rows[1][6]
                x = 56
                if r: lg = s.logo(r, None, 132); im.paste(lg, (56, 236), lg); x = 56 + 132 + 28
                d.text((x, 236), f"{y} winner", font=s.bold(28), fill=GOLD)
                wn, wf = s.fit(d, who, s.disp, 80, W_ - 56 - x, 44); d.text((x, 270), wn, font=wf, fill=CHALK)
                sub_ = ", ".join(z for z in (line2, val) if z)
                if sub_: d.text((x, 362), s.fit(d, sub_, s.reg, 30, W_ - 56 - x)[0], font=s.reg(30), fill=MUTE)
                d.line((56, 430, W_ - 56, 430), fill=NAVY2, width=2)
                cw = (W_ - 112) / 2
                for k, pl in enumerate((2, 3)):
                    if not rows.get(pl): continue
                    r2, w2, _ = who_of(rows[pl]); x0 = 56 + k * cw; xx = x0
                    if r2: lg = s.logo(r2, None, 64); im.paste(lg, (int(x0), 458), lg); xx = x0 + 80
                    d.text((xx, 456), _ord(pl), font=s.bold(24), fill=GOLD)
                    d.text((xx, 486), s.fit(d, w2, s.bold, 32, cw - (xx - x0) - 20)[0], font=s.bold(32), fill=CHALK)
                    d.text((xx, 528), s.fit(d, rows[pl][6], s.reg, 24, cw - (xx - x0) - 20)[0], font=s.reg(24), fill=MUTE)
            else:
                d.text((56, 260), "Winner to be decided", font=s.bold(40), fill=MUTE)
            desc = lng.get(aw) or (f"Measured by {what[aw]}." if aw in what else f"The Super League {aw}.")
            s.save(key, im, aw, desc, f"/award/{slug(aw)}")

    def run(s):
        S = s.S; s_ = S.s; O = s.odds()
        s.home(O); s.pagecards()
        for f_ in (s.seasons, s.rivalries, s.awards):
            try: f_()
            except Exception as ex: print("og", f_.__name__, ex)
        for r in s_.R: s.team(r, O)
        weeks = {}
        for w, a, b, done in S.games: weeks.setdefault(w, []).append((a, b))
        for w, pairs in sorted(weeks.items()):
            for a, b in pairs: s.game(w, a, b)
            s.week(w, pairs)
        for n in S.news_list():
            try: s.story(n)
            except Exception as ex: print("og story", n.get("slug"), ex)
        s.players()
        return s.n

def make(S, out, data_dir):
    try:
        n = Cards(S, out, data_dir).run(); print(f"og: {n} preview pages")
    except Exception as ex:                       # previews must never break the site build
        import traceback; traceback.print_exc(); print("og: skipped", ex)
