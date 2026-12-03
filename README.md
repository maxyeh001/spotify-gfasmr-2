# Girlfriend ASMR — Muse version (Tam's copy)

A Spotify-style web player for girlfriend ASMR audio, live at
https://www.girlfriendasmr.com/.

This is **Tam's own copy** (GitHub: `tamnguyenlv001-droid`), built from Max
Yeh's `maxyeh001/spotify-gfasmr` Next.js 14 + Supabase app, with the Muse
version layered on top. Nothing here has been pushed to Max's repo.

## What is in this version

- **2,521 tracks, 26 artists, 26 playlists** — the full catalog from
  Soundgasm, streaming directly from `media.soundgasm.net` URLs. No audio
  files are downloaded or stored in this repo. Verification audios and
  non-consensual tracks were left out. See `data/gfasmr-full-catalog.csv`
  (and `data/README.md`).
- **Pink girly Spotify theme** — dark `#121212` background, pink accent
  `#ff5c93` instead of Spotify green, on the player, buttons, hearts,
  active tabs, headers and loading spinners.
- **Layout** — playlists as a single horizontal scroll row with pink
  left/right arrows (home Playlists section + new `/playlists` page),
  artists as wide list cards (icon left, name beside it) in a wrapping
  grid, Show all links on Trending / Artists / Playlists, and a mobile
  bottom tab bar (Home / Search / Liked) with the player sitting above it.
- Everything else from Max's app is kept: Supabase auth, likes, playlists,
  uploads, Stripe subscriptions, search, and the admin Bulk Import page.

## Stack

Next.js 14, React 18, Tailwind CSS, Supabase (PostgreSQL + Auth +
Storage), Stripe, Vercel.

## Deploy on Vercel (Tam's own project)

1. Create an **empty** repo on GitHub as `tamnguyenlv001-droid`
   (e.g. `girlfriend-asmr`) and push this folder to it — see
   "Push this copy" below.
2. In Vercel, **Add New → Project → Import** that repo.
   Framework preset: Next.js. No build settings to change.
3. Set these **Environment Variables** in the Vercel project (Production):
   - `NEXT_PUBLIC_SUPABASE_URL=https://vkagccnpzgcaopkmjxll.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=` — the anon/public key for the
     **GirlfriendASMR** Supabase project (`vkagccnpzgcaopkmjxll`,
     org BoyfriendASMR). Ask Max for it if you don't have it; Tam cannot
     view Vercel env vars on Max's project, and the key is not in this repo.
   - `NEXT_PUBLIC_MEDIA_BASE_URL=` — only needed for songs whose
     `song_path` is a storage path, not a full URL. The seed catalog uses
     full URLs, so this can be left unset for the import below.
   - `NEXT_PUBLIC_R2_PUBLIC_BASE_URL=` — only for artist images stored
     as paths; leave unset unless artist avatars are stored that way.
   - Stripe (only if subscriptions are used):
     `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`,
     `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`.
4. Deploy. Vercel gives you a `*.vercel.app` URL; point your domain at
   it when ready.

Local dev: copy `.env.example` to `.env.local`, fill in the values above,
then `npm install --ignore-scripts` (the Supabase CLI postinstall
download is blocked on some networks — `--ignore-scripts` skips it;
it is not needed to build) and `npm run dev`.

## Run the remote-URL import (adds the 2,521 tracks)

Target database: Supabase org **BoyfriendASMR**
(slug `khpwywscckgzebsswgft`, Free Plan), project **GirlfriendASMR** —
`https://vkagccnpzgcaopkmjxll.supabase.co` (ref `vkagccnpzgcaopkmjxll`,
us-east-1). Do **NOT** use the org's other project, **BoyfriendASMR**
(`https://sgoagbkdlvjtieqnhnsv.supabase.co`, us-east-2) — that is for
www.boyfriendasmr.com.

⚠️ **Billing flag (Dec 2, 2026 — do not change billing):** Supabase shows
"Grace period is over · Your projects will not be able to serve requests
when you use up your quota" on this org. Check the Free Plan quota
before running a 2,521-row import.

1. Log in to the deployed site as an **admin** user (the import route
   requires `profiles.role = 'admin'`; otherwise it returns 401/403).
2. Go to `/admin/import`.
3. Upload `data/gfasmr-full-catalog.csv` as the CSV file. Leave the
   audio and image uploads empty — every row has a full http(s) media
   URL in `song_path`, so no files are uploaded.
4. Click **Start Import**. Rows whose `song_path` URL is already in the
   database are skipped, so re-running it is safe.

What the import does per row: finds or creates the artist, inserts the
song with `song_path` = the Soundgasm media URL (the player plays http
URLs as-is — see `hooks/useLoadSongUrl.ts`), and links it to a playlist
named after the artist, ordered by play count. Titles have bracket
tags (`[F4M]`, `[JOI]`, …) stripped out; the tags are kept in the CSV's
`tags` column for reference (the `songs` table has no tags column).

Note: importing only adds songs/artists/playlists. The home page's
Trending Audios and Popular Artists come from the
`pinned_trending_songs` and `pinned_popular_artists` tables, so pin the
new artists/songs there separately if you want them featured.

## Merge back onto Max's stack later

Max's live stack is: GitHub `maxyeh001/spotify-gfasmr`, Vercel team
**Maxyeh001's projects**, project `spotifygf12e12e`, production domain
`www.girlfriendasmr.com`, Supabase project **GirlfriendASMR**
`vkagccnpzgcaopkmjxll`.

To merge this copy back:

1. Ask Max to review this repo (or open a pull request from Tam's repo
   into `maxyeh001/spotify-gfasmr`).
2. The files that changed vs Max's repo are: `app/api/import/route.ts`
   (remote-URL import + quote-aware CSV parser), `app/admin/import/page.tsx`
   (help text), `app/globals.css` + `tailwind.config.js` (pink theme),
   `app/(site)/page.tsx` (Playlists section), `app/layout.tsx` +
   `components/Player.tsx` (mobile bottom nav), `components/ArtistCard.tsx`,
   `components/PopularArtistsRow.tsx`, `components/HorizontalRow.tsx`
   (pink arrows, visible on mobile), `components/Button.tsx`,
   `components/PlayButton.tsx`, `components/ListItem.tsx`,
   `components/PlayerContent.tsx`, `components/LikeButton.tsx`,
   `components/AuthModal.tsx`, `components/Header.tsx`,
   `components/SidebarItem.tsx`, `app/playlist/[id]/page.tsx`, the four
   `loading.tsx` spinners, plus new files `app/playlists/page.tsx`,
   `components/MobileNav.tsx`, `data/gfasmr-full-catalog.csv`,
   `data/README.md`.
3. Once merged, Vercel auto-deploys Max's project to
   www.girlfriendasmr.com. Then run the import on the live site as
   above (admin login → `/admin/import` → upload the CSV).
4. Do not delete Max's repo or Vercel project; this copy is an
   addition to it, not a replacement.

## Push this copy (Tam creates the empty repo first)

```bash
cd ~/workspace/gfasmr-tam
git init
git add .
git commit -m "Girlfriend ASMR — Muse version: 2,521 tracks via Soundgasm URLs, pink girly Spotify theme"
git branch -M main
git remote add origin https://github.com/tamnguyenlv001-droid/girlfriend-asmr.git
git push -u origin main
```

(Replace `girlfriend-asmr` with the repo name Tam actually creates.
No secrets are in this folder — check `git status` before pushing and
never commit a real `.env.local`.)

## Verify locally (optional)

```bash
npm install --ignore-scripts
npx tsc --noEmit
npm run build
```

`tsc --noEmit` and `npm run build` both passed on Dec 2, 2026 for this
code. No browser verification was run.
