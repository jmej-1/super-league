// Link previews: chat apps and social sites fetch a link with a bot that doesn't run JavaScript, so they'd only ever see the
// generic page title. For those bots, hand back a tiny page with that address's title, description and preview picture
// (built into /og by og.py). Everyone else gets the real site untouched.
import { SLC } from './statlab_core.js';

export const config = { matcher: ['/((?!og/|api/|gp/|favicon|robots|.*\\.(?:jpg|png|ico|txt|xml|js|css|woff2)$).*)'] };

const BOT = /facebookexternalhit|Facebot|Twitterbot|Slackbot|Discordbot|WhatsApp|TelegramBot|LinkedInBot|Applebot|Googlebot|bingbot|Embedly|redditbot|SkypeUriPreview|Pinterest|vkShare|iframely|Snapchat|Iframely/i;
const PAGES = new Set(['super-league', 'money', 'standings', 'schedule', 'playoffs', 'records', 'teams', 'players', 'news', 'races', 'trades', 'transactions', 'draft', 'h2h', 'excitement', 'analyzer', 'statlab', 'awards', 'legacy', 'about', 'glossary', 'mvp', 'stories']);

function keyFor(path) {
  const p = decodeURIComponent(path).replace(/\/+$/, '').toLowerCase().replace(/\.html?$/, '').replace(/^\/(index|home)$/, '');
  if (!p) return 'home';
  let m;
  if ((m = /^\/week(\d+)\/([^\/]+)/.exec(p))) return `game-${m[1]}-${m[2]}`;
  if ((m = /^\/week(\d+)$/.exec(p))) return `week-${m[1]}`;
  if ((m = /^\/news\/([^\/]+)/.exec(p))) return `news-${m[1]}`;
  if ((m = /^\/player\/([^\/]+)/.exec(p))) return `player-${m[1]}`;
  if ((m = /^\/game\/w(\d+)-(\d+)-(\d+)/.exec(p))) return `g-${m[1]}-${m[2]}-${m[3]}`;
  if ((m = /^\/(\d{4})(?:\/(playoffs|championship|draft))?$/.exec(p))) return `season-${m[1]}${m[2] ? '-' + m[2] : ''}`;
  if ((m = /^\/rivalry\/([^\/]+)/.exec(p))) return `rivalry-${m[1]}`;
  if ((m = /^\/award\/([^\/]+?)(?:\.html)?$/.exec(p))) return `award-${m[1]}`;
  const seg = p.split('/')[1] === 'team' ? p.split('/')[2] : p.split('/')[1];
  if (seg === 'legacy-managers') return 'page-legacy';
  if (PAGES.has(seg)) return `page-${seg}`;
  return `team-${seg}`;
}

export default async function middleware(req) {
  if (!BOT.test(req.headers.get('user-agent') || '')) return;          // people: carry on to the site
  const url = new URL(req.url);
  const sl = /^\/statlab\/(.+)$/.exec(url.pathname.replace(/\/+$/, ''));
  if (sl) {                                                            // a shared Stat Lab chart: its own title, words and picture
    try { return await statlabCard(url, decodeURIComponent(sl[1])); } catch (e) { /* fall back to the plain Stat Lab card */ }
  }
  const seg_ = decodeURIComponent(url.pathname).replace(/\/+$/, '').toLowerCase().split('/')[1] || '';
  for (const k of [keyFor(url.pathname), ...(seg_ ? [`p-${seg_}`] : []), 'home']) {       // p-: a player at his short address, /purdy
    const r = await fetch(new URL(`/og/${k}.html`, url));
    if (!r.ok) continue;
    const t = await r.text();
    if (t.length > 20000 || t.indexOf('og:title') < 0) continue;          // a missing card comes back as the whole site (the catch-all rewrite): not a card, try the next
    return new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
  }
}

const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
async function statlabCard(url, state) {
  const d = await (await fetch(new URL('/gp/statlab.json', url))).json();
  const ST = SLC.dec(state, d.cur); if (!d.y[ST.yr]) ST.yr = d.cur;
  const txt = SLC.describe(d, ST), { P } = SLC.points(d, ST), S_ = ST.b ? SLC.SD(ST.b) : SLC.SD(ST.a), key = ST.b ? 'y' : 'x';
  const lead = P.slice().sort((p, q) => (S_.low ? p[key] - q[key] : q[key] - p[key]))[0];
  const title = `${txt.title} | Super League Stat Lab`;
  const desc = txt.sub.charAt(0).toUpperCase() + txt.sub.slice(1) + '.' + (lead ? ` Leader in ${S_.label}: ${lead.lb} (${SLC.F(S_.key, lead[key])}).` : '');
  const img = new URL(`/api/statlab-og?s=${encodeURIComponent(state)}&v=${(d.v || '')}`, url).toString();
  const page = url.toString();
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}">`
    + `<meta property="og:type" content="website"><meta property="og:site_name" content="Super League"><meta property="og:title" content="${esc(txt.title)}"><meta property="og:description" content="${esc(desc)}">`
    + `<meta property="og:url" content="${esc(page)}"><meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`
    + `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(txt.title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(img)}"></head><body></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
