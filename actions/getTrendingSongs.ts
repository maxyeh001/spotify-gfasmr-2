import { createClient } from "@supabase/supabase-js";

// Service-role client, same as /api/popular-songs: the anon key used
// by the server-component client cannot read the songs/artists tables
// (RLS), which is why the homepage stayed blank even after the
// fill-from-table fix. The service-role key IS set on Max's Vercel
// project (the API routes use it and return data).
function serviceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function getTrendingSongs(limit = 12) {
  const supabase = serviceClient();

  // 1) Pinned trending songs first
  const { data: pinnedRows, error: pinnedErr } = await supabase
    .from("pinned_trending_songs")
    .select("position, songs(*, artists(slug))")
    .order("position", { ascending: true });

  if (pinnedErr) {
    console.error("Error loading pinned trending songs", pinnedErr);
  }

  const pinned = (pinnedRows ?? [])
    .map((row: any) => {
      const s = row.songs;
      if (!s) return null;
      return { ...s, artist_slug: s.artists?.slug ?? null };
    })
    .filter(Boolean);

  if (pinned.length >= limit) return pinned.slice(0, limit);

  // 2) Fill the rest with most-viewed songs (this is what the
  //    Popular Songs page does, and why the homepage was blank
  //    when nothing was pinned)
  const pinnedIds = pinned.map((s: any) => s.id).filter((id: any) => id != null);
  let q = supabase
    .from("songs")
    .select("*, artists(slug)")
    .order("views", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit - pinned.length);

  if (pinnedIds.length > 0) {
    q = q.not("id", "in", `(${pinnedIds.join(",")})`);
  }

  const { data: rest, error: restErr } = await q;

  if (restErr) {
    console.error("Error loading trending fallback songs", restErr);
    return pinned;
  }

  const restSongs = (rest ?? []).map((s: any) => ({
    ...s,
    artist_slug: s.artists?.slug ?? null,
  }));

  return [...pinned, ...restSongs].slice(0, limit);
}
