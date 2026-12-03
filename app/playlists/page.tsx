import { Header } from "@/components/Header";
import { PlaylistCard } from "@/components/PlaylistCard";
import { getPlaylists } from "@/actions/getPlaylists";

export const revalidate = 0;

export default async function PlaylistsPage() {
  const playlists = await getPlaylists(100);

  return (
    <div className="bg-[#121212] rounded-lg h-full w-full overflow-hidden overflow-y-auto">
      <Header>
        <h1 className="text-white text-3xl font-semibold">All playlists</h1>
      </Header>

      <div className="px-6 py-6">
        {playlists.length === 0 ? (
          <p className="text-neutral-400">No playlists yet.</p>
        ) : (
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(180px,180px))]">
            {playlists.map((pl) => (
              <PlaylistCard
                key={pl.id}
                id={pl.id}
                name={pl.name}
                imagePath={pl.image_path}
                subtitle={pl.description ?? undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
