import { Header } from "@/components/Header";

import { getTrendingSongs } from "@/actions/getTrendingSongs";
import { getPopularArtists } from "@/actions/getPopularArtists";
import { getPopularSongs } from "@/actions/getPopularSongs";
import { getPlaylists } from "@/actions/getPlaylists";

import TrendingSongsRow from "@/components/TrendingSongsRow";
import PopularArtistsRow from "@/components/PopularArtistsRow";
import PopularSongsGridStatic from "@/components/PopularSongsGridStatic";
import HorizontalRow from "@/components/HorizontalRow";
import { PlaylistCard } from "@/components/PlaylistCard";

export const revalidate = 0;

// Limits for homepage
const TRENDING_LIMIT = 20;
const ARTISTS_LIMIT = 20;
const PLAYLISTS_LIMIT = 20;

// ~5 rows on desktop (6 columns × 5 rows)
const POPULAR_SONGS_LIMIT = 36;

export default async function Home() {
  const [trendingAll, popularArtistsAll, popularSongs, playlists] =
    await Promise.all([
      getTrendingSongs(),
      getPopularArtists(),
      getPopularSongs(POPULAR_SONGS_LIMIT),
      getPlaylists(PLAYLISTS_LIMIT),
    ]);

  const trending = trendingAll.slice(0, TRENDING_LIMIT);
  const popularArtists = popularArtistsAll.slice(0, ARTISTS_LIMIT);

  return (
    <div className="bg-[#121212] rounded-lg h-full w-full overflow-hidden overflow-y-auto">
      <Header>
        <div className="h-2" />
      </Header>

      {/* TRENDING SONGS */}
      <section className="px-6 mb-8">
        <div className="flex justify-between items-center">
          <h2 className="text-white text-xl font-semibold">Trending Audios</h2>
          <a
            href="/trending"
            className="text-neutral-400 hover:text-white text-sm"
          >
            Show all
          </a>
        </div>

        <TrendingSongsRow songs={trending} />
      </section>

      {/* POPULAR ARTISTS */}
      <section className="px-6 mb-8">
        <div className="flex justify-between items-center">
          <h2 className="text-white text-xl font-semibold">Popular Artists</h2>
          <a
            href="/artists/popular"
            className="text-neutral-400 hover:text-white text-sm"
          >
            Show all
          </a>
        </div>

        <PopularArtistsRow artists={popularArtists} />
      </section>

      {/* PLAYLISTS — single horizontal scroll row with ‹ › arrows */}
      {playlists.length > 0 && (
        <section className="px-6 mb-8">
          <div className="flex justify-between items-center">
            <h2 className="text-white text-xl font-semibold">Playlists</h2>
            <a
              href="/playlists"
              className="text-neutral-400 hover:text-white text-sm"
            >
              Show all
            </a>
          </div>

          <HorizontalRow>
            {playlists.map((pl) => (
              <div key={pl.id} className="w-[180px] shrink-0">
                <PlaylistCard
                  id={pl.id}
                  name={pl.name}
                  imagePath={pl.image_path}
                  subtitle={pl.description ?? undefined}
                />
              </div>
            ))}
          </HorizontalRow>
        </section>
      )}

      {/* POPULAR SONGS */}
      <section className="px-6 mb-10">
        <h2 className="text-white text-xl font-semibold">Popular Audios</h2>

        <PopularSongsGridStatic songs={popularSongs} />
      </section>
    </div>
  );
}
