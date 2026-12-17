// The picture a shared Stat Lab chart shows in a text or a chat: the chart's own dots (or bars), its title and its leaders.
// /api/statlab-og?s=<the chart's settings, as in its /statlab/... address>
import { ImageResponse } from '@vercel/og';
import { SLC } from '../statlab_core.js';

// Runs as a regular (Node) function: the image library is too big for an edge function on this plan.

const PCOL = { QB: '#B6412E', RB: '#1F7A52', WR: '#2F6DB5', TE: '#C98A12', K: '#7A5AA6', DEF: '#5D6576' };
const h = (type, style, children) => ({ type, props: { style, children } });
const NAVY = '#0B1A3A', GOLD = '#E2AE2A', INK = '#0B1A36', MUTE = '#8E9AB3';

function scatter(P, A_, B_) {
  const W = 700, H = 500, L = 18, R = 18, T = 18, B = 18;
  const xs = P.map(p => p.x), ys = P.map(p => p.y);
  let [x0, x1] = [Math.min(...xs), Math.max(...xs)], [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  if (x0 === x1) { x0 -= 1; x1 += 1; } if (y0 === y1) { y0 -= 1; y1 += 1; }
  const px = (x1 - x0) * 0.08, py = (y1 - y0) * 0.08; x0 -= px; x1 += px; y0 -= py; y1 += py;
  const X = v => L + (W - L - R) * (v - x0) / (x1 - x0), Y = v => H - B - (H - T - B) * (v - y0) / (y1 - y0);
  const n = P.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0; P.forEach(p => { sxx += (p.x - mx) ** 2; sxy += (p.x - mx) * (p.y - my); });
  const b = sxx ? sxy / sxx : 0, a = my - b * mx;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" rx="18" fill="#ffffff"/>`;
  for (let k = 1; k < 5; k++) { svg += `<line x1="${L}" x2="${W - R}" y1="${T + (H - T - B) * k / 5}" y2="${T + (H - T - B) * k / 5}" stroke="#EDF0F5" stroke-width="2"/>`; }
  if (n >= 5 && sxx) svg += `<line x1="${X(x0)}" y1="${Y(a + b * x0)}" x2="${X(x1)}" y2="${Y(a + b * x1)}" stroke="${GOLD}" stroke-width="5" opacity="0.9"/>`;
  P.forEach(p => { svg += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="9" fill="${p.pd ? '#fff' : (PCOL[p.p] || '#888')}" stroke="${p.pd ? (PCOL[p.p] || '#888') : '#fff'}" stroke-width="${p.pd ? 3 : 2}" fill-opacity="0.9"/>`; });
  svg += '</svg>';
  // name tags for the players furthest from the middle (text goes on top as plain boxes; the picture itself has no text)
  const zx = Math.sqrt(sxx / n) || 1, zy = Math.sqrt(P.reduce((t, p) => t + (p.y - my) ** 2, 0) / n) || 1;
  const far = P.slice().sort((p, q) => (((q.x - mx) / zx) ** 2 + ((q.y - my) / zy) ** 2) - (((p.x - mx) / zx) ** 2 + ((p.y - my) / zy) ** 2));
  const top = [], boxes = [];
  for (const p of far) {                       // up to 5 names, skipping any that would sit on top of one already placed
    if (top.length >= 5) break;
    const x = X(p.x), y = Y(p.y), w = p.lb.length * 11 + 14, left = x > W - 230, bx = left ? x - 14 - w : x + 14;
    if (boxes.some(q => bx < q[0] + q[2] && bx + w > q[0] && Math.abs(y - q[1]) < 30)) continue;
    boxes.push([bx, y, w]); top.push(p);
  }
  const tags = top.map(p => {
    const x = X(p.x), y = Y(p.y), left = x > W - 220;
    return h('div', { position: 'absolute', top: y - 16, left: left ? undefined : x + 14, right: left ? W - x + 14 : undefined, fontSize: 21, fontWeight: 700, color: INK, background: 'rgba(255,255,255,0.85)', padding: '1px 6px', borderRadius: 6 }, p.lb);
  });
  return h('div', { display: 'flex', position: 'relative', width: W, height: H }, [
    { type: 'img', props: { src: 'data:image/svg+xml;base64,' + btoa(svg), width: W, height: H, style: { position: 'absolute', top: 0, left: 0 } } }, ...tags]);
}

function bars(P, A_, low) {
  const s = P.slice().sort((p, q) => (A_.low ? p.x - q.x : q.x - p.x)); if (low) s.reverse();
  const top = s.slice(0, 8), hi = Math.max(...top.map(p => Math.abs(p.x)), 1e-9);
  return h('div', { display: 'flex', flexDirection: 'column', width: 700, height: 500, background: '#fff', borderRadius: 18, padding: '22px 26px', justifyContent: 'space-between' },
    top.map((p, k) => h('div', { display: 'flex', alignItems: 'center', gap: 14 }, [
      h('div', { width: 260, fontSize: 22, fontWeight: 700, color: INK, overflow: 'hidden', whiteSpace: 'nowrap' }, `${k + 1}. ${p.lb}`),
      h('div', { display: 'flex', height: 30, width: Math.max(6, 260 * Math.abs(p.x) / hi), background: p.pd ? '#fff' : (PCOL[p.p] || '#888'), border: `3px solid ${PCOL[p.p] || '#888'}`, borderRadius: 6 }, []),
      h('div', { fontSize: 24, fontWeight: 700, color: INK }, SLC.F(A_.key, p.x)),
    ])));
}

export async function GET(req) {
  const url = new URL(req.url);
  const d = await (await fetch(new URL('/gp/statlab.json', url))).json();
  const ST = SLC.dec(url.searchParams.get('s') || '', d.cur);
  if (!d.y[ST.yr]) ST.yr = d.cur;
  const { P } = SLC.points(d, ST), A_ = SLC.SD(ST.a), B_ = ST.b ? SLC.SD(ST.b) : null, txt = SLC.describe(d, ST);
  const key = B_ ? 'y' : 'x', S_ = B_ || A_, lead = P.slice().sort((p, q) => (S_.low ? p[key] - q[key] : q[key] - p[key])).slice(0, 3);
  const chart = !P.length ? h('div', { display: 'flex', width: 700, height: 500, background: '#fff', borderRadius: 18, alignItems: 'center', justifyContent: 'center', fontSize: 28, color: MUTE }, 'Nobody fits this chart')
    : B_ ? scatter(P, A_, B_) : bars(P, A_, ST.low);
  return new ImageResponse(
    h('div', { display: 'flex', width: 1200, height: 630, background: NAVY, padding: 50, gap: 40, borderBottom: `10px solid ${GOLD}` }, [
      h('div', { display: 'flex', flexDirection: 'column', width: 360, gap: 34 }, [
        h('div', { display: 'flex', flexDirection: 'column', gap: 14 }, [
          h('div', { fontSize: 26, fontWeight: 700, color: GOLD }, 'Super League Stat Lab'),
          h('div', { fontSize: B_ ? 46 : 52, fontWeight: 800, color: '#fff', lineHeight: 1.05 }, txt.title),
          h('div', { fontSize: 22, color: '#B8C2D6', lineHeight: 1.35 }, txt.sub),
        ]),
        B_ ? h('div', { display: 'flex', flexDirection: 'column', gap: 6 }, [
          h('div', { fontSize: 20, color: MUTE }, `Leaders: ${S_.label}${S_.low ? ' (lowest)' : ''}`),
          ...lead.map((p, k) => h('div', { display: 'flex', justifyContent: 'space-between', fontSize: 25, color: '#fff' }, [
            h('div', { display: 'flex', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: 250 }, `${k + 1}. ${p.lb}`),
            h('div', { fontWeight: 700, color: GOLD }, SLC.F(S_.key, p[key])),
          ])),
        ]) : h('div', { fontSize: 20, color: MUTE }, `${P.length} players ranked. Top ${Math.min(8, P.length)} shown.`),
      ]),
      chart,
    ]),
    { width: 1200, height: 630, headers: { 'cache-control': 'public, max-age=3600, s-maxage=3600' } });
}
