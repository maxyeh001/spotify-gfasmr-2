import { createClient } from "@supabase/supabase-js";

// Service-role client, same as /api/popular-artists: the anon key used
// by the server-component client cannot read the artists table (RLS),
// which is why the homepage stayed blank even after the fill-from-table
// fix. The service-role key IS set on Max's Vercel project (the API
// routes use it and return data).
function serviceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function getPopularArtists(limit = 12) {
  const supabase = serviceClient();

  // 1) Pinned popular artists first
  const { data: pinnedRows, error: pinnedErr } = await supabase
    .from("pinned_popular_artists")
    .select("position, artists(*)")
    .order("position", { ascending: true });

  if (pinnedErr) {
    console.error("Error loading pinned popular artists", pinnedErr);
  }

  const pinned = (pinnedRows ?? []).map((row: any) => row.artists).filter(Boolean);

  if (pinned.length >= limit) return pinned.slice(0, limit);

  // 2) Fill the rest from the artists table (homepage was blank
  //    when nothing was pinned)
  const pinnedIds = pinned.map((a: any) => a.id).filter((id: any) => id != null);
  let q = supabase
    .from("artists")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit - pinned.length);

  if (pinnedIds.length > 0) {
    q = q.not("id", "in", `(${pinnedIds.join(",")})`);
  }

  const { data: rest, error: restErr } = await q;

  if (restErr) {
    console.error("Error loading popular artists fallback", restErr);
    return pinned;
  }

  return [...pinned, ...(rest ?? [])].slice(0, limit);
}
