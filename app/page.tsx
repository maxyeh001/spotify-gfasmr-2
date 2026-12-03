// Fallback page — the "/" route is rewritten to /index.html (the
// Simple Spotify static site) in next.config.js, so this is only
// reached if the rewrite is bypassed.
export default function Page() {
  return null;
}
