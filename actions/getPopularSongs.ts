import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

export async function getPopularSongs(limit = 100) {
  const supabase = createServerComponentClient({ cookies });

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
