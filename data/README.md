# Girlfriend ASMR — full catalog seed

`gfasmr-full-catalog.csv` is the Muse version's full catalog, generated from
`all-audio-media.json`: **2,521 tracks, 26 artists, 26 playlists**
(one playlist per artist, named after the artist, ordered by play count).

Columns: `audio_file, image_file, title, artist_name, artist_bio,
playlist_name, playlist_position, audio_path, image_path, song_path, plays,
page_url, tags`

- `song_path` is the direct `media.soundgasm.net` streaming URL. The player
  (`hooks/useLoadSongUrl.ts`) plays http `song_path` values as-is — nothing
  is downloaded.
- `audio_file` is blank on every row: remote-URL rows need no uploaded file.
- Titles have bracket tags (`[F4M]`, `[JOI]`, …) stripped out; the tags are
  kept in the `tags` column for reference. The `songs` table has no tags
  column, so the import ignores it.
- `plays` / `page_url` are reference only (no matching columns).

## How to run the import (on girlfriendasmr.com)

Target: Supabase org **BoyfriendASMR** (slug `khpwywscckgzebsswgft`,
Free Plan), project **GirlfriendASMR** —
`https://vkagccnpzgcaopkmjxll.supabase.co` (ref
`vkagccnpzgcaopkmjxll`, us-east-1). Do NOT use the other project in the
org, **BoyfriendASMR** (`https://sgoagbkdlvjtieqnhnsv.supabase.co`,
us-east-2) — that one is for www.boyfriendasmr.com.

Deploy: Vercel team **Maxyeh001's projects**, project
`spotifygf12e12e`, linked to `maxyeh001/spotify-gfasmr`, with
`www.girlfriendasmr.com` as a production domain. Pushing to GitHub
deploys it (Vercel env vars are not viewable by Tam).

⚠️ Billing flag (Dec 2, 2026 — do not change billing): Supabase shows
"Grace period is over · Your projects will not be able to serve requests
when you use up your quota" on this org. Check the Free Plan quota
before running a 2,521-row import.

1. Log in as an **admin** user (the import route requires
   `profiles.role = 'admin'`; otherwise it returns 401/403).
2. Go to `/admin/import`.
3. Upload `data/gfasmr-full-catalog.csv` as the CSV file. Leave the audio
   and image uploads empty.
4. Click **Start Import**. Rows whose `song_path` URL is already in the
   database are skipped, so re-running it is safe.

Note: importing only adds songs/artists/playlists. The home page's
Trending Audios and Popular Artists come from the `pinned_trending_songs`
and `pinned_popular_artists` tables, so pin the new artists/songs there
separately if you want them featured.
