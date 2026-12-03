"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiHome } from "react-icons/hi";
import { BiSearch } from "react-icons/bi";
import { AiFillHeart } from "react-icons/ai";
import { twMerge } from "tailwind-merge";

// Mobile bottom tabs, Spotify-style (Muse version). Hidden on desktop,
// where the sidebar is used instead. The player sits above it on mobile
// (see Player.tsx max-md:bottom-14).
export const MobileNav = () => {
  const pathname = usePathname();
  const tabs = [
    { icon: HiHome, label: "Home", href: "/", active: pathname === "/" },
    {
      icon: BiSearch,
      label: "Search",
      href: "/search",
      active: pathname === "/search",
    },
    {
      icon: AiFillHeart,
      label: "Liked",
      href: "/liked",
      active: pathname === "/liked",
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-black/95 border-t border-neutral-800 flex items-stretch justify-around">
      {tabs.map(({ icon: Icon, label, href, active }) => (
        <Link
          key={label}
          href={href}
          className={twMerge(
            "flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
            active ? "text-[#ff5c93]" : "text-neutral-400"
          )}
        >
          <Icon size={22} />
          {label}
        </Link>
      ))}
    </nav>
  );
};
