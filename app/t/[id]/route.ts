// Dynamic track page: /t/<id> serves a real SEO page for ANY track in the
// catalog, so Reddit / X / Discord show the track title for every shared link
// (not just the top-1,000 with static pages). One smart route, not 32,899
// static pages — mass static pages would be thin content under Google's
// guidelines, and the sitemap stays small (top tracks + shared ones only).
//
// Data comes from the same catalog files the player uses:
//   public/assets/lib-v3/tracks-0.js … tracks-5.js  (track id/title/artist/src/plays/tags)
//   public/assets/lib-v3/meta.js                     (artist name/img/totals)
// Loaded once per server instance and cached in memory. The 998 static
// /assets/track/*.html pages stay in the repo as the revert path: re-adding
// the /t/:id rewrite in next.config.js restores them instantly.

import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const SITE = 'https://mommy.girlfriendasmr.com';
const CANONICAL_HOST = 'mommy.girlfriendasmr.com';

type Track = {
  id: number;
  title: string;
  artist: string;
  src: string;
  grad: number;
  plays: string;
  dur: number | null;
  tags: string[];
};

type ArtistRec = {
  name: string;
  age: number;
  img: string;
  tracks: number;
  plays: number;
  tags: string[];
  top: Track | null;
};

type Catalog = {
  byId: Map<number, Track>;
  byArtist: Map<string, ArtistRec>;
  siteRank: Map<number, number>;
  artistRank: Map<number, number>;
  artistTrackCount: Map<string, number>;
};

let cache: Catalog | null = null;
let loading: Promise<Catalog> | null = null;

function playsNum(t: Track): number {
  return parseInt(String(t.plays || '0').replace(/,/g, ''), 10) || 0;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

async function loadCatalog(): Promise<Catalog> {
  if (cache) return cache;
  if (loading) return loading;
  loading = (async (): Promise<Catalog> => {
    const base = path.join(process.cwd(), 'public', 'assets', 'lib-v3');

    const metaRaw = await fs.readFile(path.join(base, 'meta.js'), 'utf8');
    const meta = JSON.parse(
      metaRaw.replace(/^window\.GA_META=/, '').replace(/;\s*$/, ''),
    );
    const byArtist = new Map<string, ArtistRec>();
    for (const a of meta.artists as ArtistRec[]) byArtist.set(a.name, a);

    const byId = new Map<number, Track>();
    for (let n = 0; n < 6; n++) {
      const raw = await fs.readFile(path.join(base, `tracks-${n}.js`), 'utf8');
      const start = raw.indexOf('[{');
      const arr: Track[] = JSON.parse(raw.slice(start, raw.lastIndexOf(']') + 1));
      for (const t of arr) byId.set(t.id, t);
    }

    const all = [...byId.values()].sort((a, b) => playsNum(b) - playsNum(a));
    const siteRank = new Map<number, number>();
    all.forEach((t, i) => siteRank.set(t.id, i + 1));

    const grouped = new Map<string, Track[]>();
    for (const t of byId.values()) {
      const list = grouped.get(t.artist);
      if (list) list.push(t);
      else grouped.set(t.artist, [t]);
    }
    const artistRank = new Map<number, number>();
    const artistTrackCount = new Map<string, number>();
    for (const [artist, list] of grouped) {
      list.sort((a, b) => playsNum(b) - playsNum(a));
      list.forEach((t, i) => artistRank.set(t.id, i + 1));
      artistTrackCount.set(artist, list.length);
    }

    cache = { byId, byArtist, siteRank, artistRank, artistTrackCount };
    return cache;
  })();
  return loading;
}

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPage(track: Track, artist: ArtistRec | undefined, cat: Catalog, extraQuery = ''): string {
  const id = track.id;
  const slug = track.artist;
  const plays = playsNum(track);
  const playsFmt = fmt(plays);
  const siteRank = cat.siteRank.get(id) ?? 0;
  const artistRank = cat.artistRank.get(id) ?? 0;
  const artistTracks = artist?.tracks ?? cat.artistTrackCount.get(slug) ?? 0;
  const artistPlays = artist?.plays ?? 0;
  const img = artist?.img || '';
  const imgAbs = img ? SITE + img : '';
  const audioSrc = track.src.startsWith('/') ? SITE + track.src : track.src;
  const tagsBracket = (track.tags || []).map((t) => `[${t}]`).join('');
  const aboutLine =
    track.tags && track.tags.length
      ? `What it's about: ${track.tags.join(' · ')}.`
      : '';
  const aboutFragment =
    track.tags && track.tags.length ? ` (${track.tags.join(', ')})` : '';
  const titleText = `${track.title} — ${slug}${tagsBracket ? ' ' + tagsBracket : ''} | Girlfriend ASMR`;
  // SEO, Dec 11 2026: tracks with under 100 plays have no search demand
  // (verification audios, near-zero plays) and Google was leaving hundreds
  // of low-play track pages crawled-but-not-indexed. Noindex them so Google
  // focuses on artist pages and top tracks. "follow" keeps link equity
  // flowing, and this is reversible — raise the threshold later if needed.
  // Artist pages are NOT touched: audited Dec 11, all 1,121 have 133–211
  // word intros and real plays, even the smallest ones.
  const shortDesc = `Listen to \u201c${track.title}\u201d by ${slug}${aboutFragment} \u2014 girlfriend ASMR audio with ${playsFmt} plays on Girlfriend ASMR. Free, adults only (18+).`;
  const longDesc = `\u201c${track.title}\u201d is an explicit adult girlfriend ASMR recording by ${slug}, played ${playsFmt} times on Girlfriend ASMR \u2014 the #${fmt(siteRank)} most-played track on the site.${aboutLine ? ' ' + aboutLine : ''} ${slug} has ${fmt(artistTracks)} tracks and ${fmt(artistPlays)} plays in total, and this is her #${fmt(artistRank)} most-played recording. Open it in the full Girlfriend ASMR player to listen free \u2014 no sign-up, adults only (18+).`;
  // UTM tags on the incoming link (e.g. ?utm_source=reddit&utm_campaign=...)
  // are forwarded to the player, so GA4 keeps the real source. Without this
  // the instant redirect drops them and the visit shows up as "direct".
  const playerUrl = `${SITE}/u/${slug}/audio?track=${id}${extraQuery ? '&' + extraQuery : ''}`;
  const pageUrl = `${SITE}/t/${id}`;

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: slug, item: `${SITE}/u/${slug}` },
          { '@type': 'ListItem', position: 3, name: track.title, item: pageUrl },
        ],
      },
      {
        '@type': 'AudioObject',
        name: track.title,
        description: longDesc,
        contentUrl: audioSrc,
        url: pageUrl,
        ...(imgAbs ? { image: imgAbs } : {}),
        inLanguage: 'en',
        isAccessibleForFree: true,
        byArtist: { '@type': 'Person', name: slug, url: `${SITE}/u/${slug}` },
        interactionStatistic: {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/ListenAction',
          userInteractionCount: plays,
        },
      },
    ],
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="dark" />
<meta name="rating" content="adult" />
<meta name="rating" content="RTA-5042-1996-1400-1577-RTA" />
<meta name="description" content="${esc(shortDesc)}" />
${plays < 100 ? '<meta name="robots" content="noindex, follow" />\n' : ''}<link rel="canonical" href="${pageUrl}" />
<meta property="og:title" content="${esc(titleText)}" />
<meta property="og:description" content="${esc(shortDesc)}" />
<meta property="og:type" content="music.song" />
<meta property="og:url" content="${pageUrl}" />
${imgAbs ? `<meta property="og:image" content="${imgAbs}" />\n` : ''}<meta property="og:site_name" content="Girlfriend ASMR" />
<meta property="og:audio" content="${esc(audioSrc)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(titleText)}" />
<meta name="twitter:description" content="${esc(shortDesc)}" />
${imgAbs ? `<meta name="twitter:image" content="${imgAbs}" />\n` : ''}<title>${esc(titleText)}</title>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-8C83CDHLL6"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-8C83CDHLL6');</script>
<script type="text/javascript">
(function() {
  var s = document.createElement('script');
  s.type = 'text/javascript';
  s.async = true;
  s.src = 'https://t.contentsquare.net/uxa/2d90fe7dfaa44.js';
  var x = document.getElementsByTagName('script')[0];
  x.parentNode.insertBefore(s, x);
})();
</script>
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600;800&family=Zen+Maru+Gothic:wght@500;700;900&family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet">
<style>
  :root{color-scheme:dark;--bg:#12060d;--panel:#1d0d16;--main:#1a0a13;--grad1:#2e1421;--grad2:#200d17;--card:#25101b;--card-hover:#2e1622;--ink:#ecd7de;--muted:#b98fa1;--faint:#8a6577;--pink:#b44a6c;--pink-strong:#dd8aa6;--pink-soft:#9c6478;--pink-tint:#351625;--line:#3a1e2d;--shadow:0 10px 30px rgba(0,0,0,.5);--radius:14px}
  *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Maru Gothic","Noto Sans JP",system-ui,sans-serif;line-height:1.5}
  .wrap{max-width:980px;margin:0 auto;padding:10px}
  .main{background:linear-gradient(180deg,var(--grad1) 0,var(--grad2) 250px,var(--main) 440px);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;box-shadow:var(--shadow);padding:26px 24px 34px}
  .crumbs{font-size:13px;font-weight:800;color:var(--faint)}.crumbs a{color:var(--muted);text-decoration:none}.crumbs a:hover{color:var(--pink-strong)}
  .head{display:flex;gap:22px;align-items:flex-end;margin-top:14px}.head img{width:160px;height:160px;border-radius:50%;object-fit:cover;background:var(--pink-tint)}
  h1{font-family:"Shippori Mincho",serif;font-size:clamp(28px,4.5vw,44px);margin:4px 0 8px;line-height:1.12}
  .kicker{font-size:13px;font-weight:900}.kicker span{color:var(--pink-strong);letter-spacing:.2em;margin-left:8px}
  .meta{color:var(--muted);font-weight:700;font-size:14px}
  .tags{color:var(--pink-strong);font-weight:700;font-size:14.5px;margin:10px 0 0;overflow-wrap:anywhere}
  .about{color:var(--ink);font-weight:600;font-size:15px;margin:12px 0 0}
  .desc{max-width:700px;color:var(--ink);font-size:15.5px;line-height:1.7}
  h2{font-size:21px;margin:28px 0 6px}.note{color:var(--muted);font-size:14px}
  .cta{display:inline-block;background:var(--pink);color:#fff;font-weight:900;text-decoration:none;border-radius:999px;padding:12px 22px;margin-top:18px}
  audio{width:100%;max-width:560px;margin-top:12px}
  footer{color:var(--faint);font-size:13px;text-align:center;margin-top:36px}
  @media(max-width:560px){.head{flex-direction:column;align-items:flex-start}.main{padding:20px 16px 28px}}
</style>
<script>window.location.replace(${JSON.stringify(playerUrl)});</script>
</head>
<body>
<div class="wrap"><div class="main">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${SITE}/">Home</a> › <a href="${SITE}/u/${esc(slug)}">${esc(slug)}</a> › <span>${esc(track.title)}</span></nav>
<header class="head">
${img ? `<img src="${img}" alt="Portrait of ${esc(slug)}" width="160" height="160">\n` : ''}<div><div class="kicker">Track <span>トラック</span></div><h1>${esc(track.title)}</h1>
<p class="meta">${esc(slug)} • ${playsFmt} plays • Adults only (18+)</p></div>
</header>
${tagsBracket ? `\n<p class="tags">${esc(tagsBracket)}</p>` : ''}
${aboutLine ? `<p class="about">${esc(aboutLine)}</p>\n` : ''}<p class="desc">${esc(longDesc)}</p>
<h2>Listen</h2><audio controls preload="none" src="${esc(audioSrc)}"></audio><p class="note">${esc(track.title)} — ${esc(slug)}</p>
<a class="cta" href="${playerUrl}">▶ Open in the full player</a>
<p class="note">More from ${esc(slug)}: <a href="${SITE}/u/${esc(slug)}">All ${fmt(artistTracks)} tracks by ${esc(slug)}</a> — plus <a href="/blog/girlfriend-asmr-for-sleep">girlfriend ASMR for sleep</a>.</p>
<p class="note">Opening this track in the full Girlfriend ASMR player… If it does not open, tap the button above.</p>
<footer>Sakura petals, soft voices, and a girl who's happy you're home. Okaeri. ♡</footer>
</div></div>
</body>
</html>
`;
}

export async function GET(
  req: Request,
  { params }: { params: { id: string } },
): Promise<Response> {
  const host = new URL(req.url).hostname;
  // Track pages are adult content: they live on the mommy host only.
  // Every other host redirects to the mommy host (same as the /u/ redirects).
  if (host !== CANONICAL_HOST) {
    return Response.redirect(`${SITE}/t/${params.id}`, 301);
  }
  if (!/^\d+$/.test(params.id)) {
    return new Response('Track not found', { status: 404 });
  }
  let cat: Catalog;
  try {
    cat = await loadCatalog();
  } catch {
    return new Response('Track not found', { status: 404 });
  }
  const track = cat.byId.get(Number(params.id));
  if (!track) {
    return new Response('Track not found', { status: 404 });
  }
  const artist = cat.byArtist.get(track.artist);
  // Forward only UTM tags (never anything else) to the player URL.
  const incoming = new URL(req.url).searchParams;
  const fwd = new URLSearchParams();
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const v = incoming.get(k);
    if (v) fwd.set(k, v);
  }
  return new Response(renderPage(track, artist, cat, fwd.toString()), {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
