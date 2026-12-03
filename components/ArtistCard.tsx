"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLoadArtistImage } from "@/hooks/useLoadArtistImage";

type Artist = {
  id: string;
  name: string;
  slug?: string | null;
  avatar_path?: string | null;
};

// Wide list card (Muse version): icon on the left, name beside it —
// artists are listed in a wrapping grid, not a horizontal scroll row.
export function ArtistCard({ artist }: { artist: Artist }) {
  const router = useRouter();
  const avatarUrl = useLoadArtistImage(artist.avatar_path);

  return (
    <div
      onClick={() => router.push(`/artist/${artist.slug ?? artist.id}`)}
      className="
        group cursor-pointer rounded-md
        bg-neutral-800/40 hover:bg-neutral-800 transition
        p-3 flex items-center gap-3
      "
    >
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full">
        <Image
          fill
          src={avatarUrl || "/images/liked.png"}
          alt={artist.name}
          className="object-cover"
          sizes="56px"
        />
      </div>

      <div className="flex flex-col gap-y-0.5 min-w-0">
        <p className="text-white font-semibold truncate text-sm">
          {artist.name}
        </p>
        <p className="text-neutral-400 text-xs">Artist</p>
      </div>
    </div>
  );
}
