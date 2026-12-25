// Mommy homepage, served with mommy head tags in the RAW html.
// public/index.html is shared by both hosts and its static head declares
// the www canonical/title; JavaScript rewrote them after load on mommy.
// Google reads the raw html first, so mommy "/" is rewritten here
// (next.config.js, mommy host only) and the head is swapped server-side
// to the same values setupSideHead() sets in the browser. The page body
// and app are untouched — same file, correct first signal.

import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const TITLE = 'Girlfriend ASMR NSFW — Free Explicit Girlfriend ASMR Audio & Roleplays';
const DESC =
  'Listen free to explicit girlfriend ASMR audio and roleplays — 1,991 artists and 35,133 adult tracks. Adults only (18+). No sign-up, always free.';
const URL_HOME = 'https://mommy.girlfriendasmr.com/';

let cached: string | null = null;

async function mommyHtml(): Promise<string> {
  if (cached) return cached;
  const file = path.join(process.cwd(), 'public', 'index.html');
  let html = await fs.readFile(file, 'utf8');
  html = html
    .replace(
      /<link rel="canonical" id="metaCanonical" href="[^"]*" \/>/,
      `<link rel="canonical" id="metaCanonical" href="${URL_HOME}" />`,
    )
    .replace(
      /<meta name="description" id="metaDesc" content="[^"]*" \/>/,
      `<meta name="description" id="metaDesc" content="${DESC}" />`,
    )
    .replace(
      /<meta property="og:title" id="ogTitle" content="[^"]*" \/>/,
      `<meta property="og:title" id="ogTitle" content="${TITLE}" />`,
    )
    .replace(
      /<meta property="og:description" id="ogDesc" content="[^"]*" \/>/,
      `<meta property="og:description" id="ogDesc" content="${DESC}" />`,
    )
    .replace(
      /<meta property="og:url" id="ogUrl" content="[^"]*" \/>/,
      `<meta property="og:url" id="ogUrl" content="${URL_HOME}" />`,
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${TITLE}" />`,
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${DESC}" />`,
    )
    .replace(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`)
    .replace(
      '</head>',
      '<meta name="rating" content="RTA-5042-1996-1400-1577-RTA" /></head>',
    );
  cached = html;
  return html;
}

export async function GET() {
  const html = await mommyHtml();
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, must-revalidate',
    },
  });
}
