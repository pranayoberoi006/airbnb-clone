"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LayoutDashboard, Luggage, Search } from "lucide-react";
import { useAirbnb } from "@/context/AirbnbContext";

function MobileBottomNavContent() {
  const pathname = usePathname();
  const { wishlistedIds, bookings } = useAirbnb();

  // On listing detail pages, the sticky mobile Reserve bar takes the bottom slot
  if (pathname.startsWith("/listings/")) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#EBEBEB] px-4 py-2 flex items-center justify-around shadow-[0_-2px_10px_rgba(0,0,0,0.05)]"
    >
      <Link
        href="/"
        className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold transition-colors ${
          pathname === "/" ? "text-[#FF385C]" : "text-[#717171]"
        }`}
      >
        <Search className="w-5 h-5 stroke-[2.2]" />
        <span>Explore</span>
      </Link>

      <Link
        href="/wishlists"
        className={`relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold transition-colors ${
          pathname === "/wishlists" ? "text-[#FF385C]" : "text-[#717171]"
        }`}
      >
        <Heart className="w-5 h-5 stroke-[2]" />
        <span>Wishlists</span>
        {wishlistedIds.length > 0 && (
          <span className="absolute top-0.5 right-2 w-4 h-4 rounded-full bg-[#FF385C] text-white text-[10px] flex items-center justify-center font-bold">
            {wishlistedIds.length}
          </span>
        )}
      </Link>

      <Link
        href="/trips"
        className={`relative flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold transition-colors ${
          pathname === "/trips" ? "text-[#FF385C]" : "text-[#717171]"
        }`}
      >
        <Luggage className="w-5 h-5 stroke-[2]" />
        <span>Trips</span>
        {bookings.length > 0 && (
          <span className="absolute top-0.5 right-1.5 w-4 h-4 rounded-full bg-[#222222] text-white text-[10px] flex items-center justify-center font-bold">
            {bookings.length}
          </span>
        )}
      </Link>

      <Link
        href="/hosting"
        className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold transition-colors ${
          pathname === "/hosting" ? "text-[#FF385C]" : "text-[#717171]"
        }`}
      >
        <LayoutDashboard className="w-5 h-5 stroke-[2]" />
        <span>Hosting</span>
      </Link>
    </nav>
  );
}

export default function MobileBottomNav() {
  return (
    <Suspense fallback={null}>
      <MobileBottomNavContent />
    </Suspense>
  );
}
