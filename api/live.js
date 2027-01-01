// What changed since the copy of the site someone has open. The game-day loop (gameday.sh) posts it to the repo's "live" release; this hands it to the page,
// and Vercel's cache means everyone watching shares one read every few seconds.
export const config = { runtime: 'edge' };
const AT = 'https://github.com/jmej-1/super-league/releases/download/live/';
export default async function handler(req) {
  const k = new URL(req.url).searchParams.get('k') || '';
  const page = /^w\d{1,2}-\d{1,2}-\d{1,2}$/.test(k);
  if (!page && k !== 'head' && k !== 'all') return new Response('', { status: 404 });
  const r = await fetch(AT + k + (page ? '.html' : '.json') + '.gz', { cache: 'no-store' }).catch(() => null);
  if (!r || !r.ok) return new Response('', { status: 503, headers: { 'cache-control': 'public, max-age=0, s-maxage=5' } });
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip')), { headers: { 'content-type': (page ? 'text/html' : 'application/json') + '; charset=utf-8',
    'cache-control': k === 'head' ? 'public, max-age=0, s-maxage=8, stale-while-revalidate=20' : 'public, max-age=0, s-maxage=60' } });
}
