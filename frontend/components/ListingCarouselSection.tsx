"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ListingCard from "@/components/ListingCard";
import { Listing } from "@/types";

interface ListingCarouselSectionProps {
  title: string;
  listings: Listing[];
  wishlistedIds: string[];
  onToggleWishlist: (listing: Listing) => void;
  onTitleClick?: () => void;
}

export default function ListingCarouselSection({
  title,
  listings,
  wishlistedIds,
  onToggleWishlist,
  onTitleClick,
}: ListingCarouselSectionProps) {
  const [startIndex, setStartIndex] = useState(0);
  const pageSize = 7;

  if (listings.length === 0) return null;

  const canGoPrev = startIndex > 0;
  const canGoNext = startIndex + pageSize < listings.length;
  const visibleListings = listings.slice(startIndex, startIndex + pageSize);

  return (
    <section className="mb-9">
      <div className="flex items-center justify-between gap-4 mb-3.5">
        <button
          type="button"
          onClick={onTitleClick}
          className="text-lg sm:text-[20px] font-bold text-[#222222] tracking-tight hover:underline text-left cursor-pointer"
        >
          {title}
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => setStartIndex((prev) => Math.max(0, prev - 1))}
            aria-label={`Previous ${title}`}
            className="w-7 h-7 rounded-full border border-[#DDDDDD] bg-white hover:border-[#222222] disabled:opacity-35 flex items-center justify-center text-[#222222] transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canGoNext}
            onClick={() =>
              setStartIndex((prev) =>
                Math.min(Math.max(0, listings.length - pageSize), prev + 1)
              )
            }
            aria-label={`Next ${title}`}
            className="w-7 h-7 rounded-full border border-[#DDDDDD] bg-white hover:border-[#222222] disabled:opacity-35 flex items-center justify-center text-[#222222] transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
        {visibleListings.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            isWishlisted={wishlistedIds.includes(listing.id)}
            onToggleWishlist={onToggleWishlist}
            compact
          />
        ))}
      </div>
    </section>
  );
}
