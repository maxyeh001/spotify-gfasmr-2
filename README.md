# Girlfriend ASMR — Simple Spotify

This is Tam's Simple Spotify site (Girlfriend ASMR), a static site.
It replaced the placeholder Next.js app in this repo on Dec 2, 2026.

- `index.html` — the whole app (player, library, search, playlists)
- `assets/artists.js` — the track library: 2,517 tracks across 26 artists,
  streaming from Soundgasm (plus 2 local Arielliee MP3s)
- `assets/style.css` — pink girly Spotify theme
- `assets/artist-*.svg` — one anime icon per artist

No build step, no database. Vercel deploys it as a static site to
girlfriendasmr.com. The old Next.js app is still in this repo's git
history (before commit "Simple Spotify replaces placeholder app").
