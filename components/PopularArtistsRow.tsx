"use client";

import { ArtistCard } from "@/components/ArtistCard";

type Artist = {
  id: string;
  name: string;
  avatar_path?: string | null;
};

type Props = {
  artists: Artist[];
};

// Artists are listed (wrapping grid of wide list cards), not scrolled.
export default function PopularArtistsRow({ artists }: Props) {
  return (
    <div className="mt-4 grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
      {artists.map((artist) => (
        <ArtistCard key={artist.id} artist={artist} />
      ))}
    </div>
  );
}
