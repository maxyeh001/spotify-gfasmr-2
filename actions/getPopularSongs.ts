import { createClient } from "@supabase/supabase-js";

// Service-role client, same as /api/popular-songs: the anon key used
// by the server-component client cannot read the songs table (RLS),
// which is why the homepage stayed blank even after the fill-from-table
// fix. The service-role key IS set on Max's Vercel project (the API
// routes use it and return data).
function serviceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function getPopularSongs(limit = 100) {
  const supabase = serviceClient();

  // Same direct query the Popular Songs page (/api/popular-songs)
  // uses: most-viewed songs first. The old version used the
  // get_weighted_random_songs RPC, which returned nothing on the
  // homepage, so Popular Audios was blank there even though the
  // Popular Songs page showed songs.
  const { data, error } = await supabase
    .from("songs")
    .select("*, artists(slug)")
    .order("views", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error loading popular songs", error);
    return [];
  }

  return (data ?? []).map((s: any) => ({
    ...s,
    artist_slug: s.artists?.slug ?? null,
  }));
}
