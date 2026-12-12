"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import Navbar from "@/components/Navbar";
import { useAirbnb } from "@/context/AirbnbContext";
import { fetchListings } from "@/lib/api";
import { Listing } from "@/types";

export default function WishlistsPage() {
  const { wishlistedIds, toggleWishlist } = useAirbnb();
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      try {
        const res = await fetchListings({ page: 1, pageSize: 50 });
        if (active) {
          setAllListings(res.listings);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const savedListings = useMemo(
    () => allListings.filter((item) => wishlistedIds.includes(item.id)),
    [allListings, wishlistedIds]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar compact />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#222222] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore
        </Link>

        <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-5 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#222222] tracking-tight">
              Wishlists
            </h1>
            <p className="text-sm text-[#717171] mt-1">
              Stays you&apos;ve saved for your upcoming getaways
            </p>
          </div>
          {savedListings.length > 0 && (
            <span className="px-3.5 py-1.5 rounded-full bg-[#FF385C]/10 text-xs font-semibold text-[#FF385C]">
              {savedListings.length}{" "}
              {savedListings.length === 1 ? "saved stay" : "saved stays"}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse flex flex-col gap-3">
                <div className="aspect-square w-full rounded-xl bg-[#EBEBEB]" />
                <div className="h-4 w-2/3 rounded bg-[#EBEBEB]" />
                <div className="h-3.5 w-1/2 rounded bg-[#EBEBEB]" />
              </div>
            ))}
          </div>
        ) : savedListings.length === 0 ? (
          <div className="rounded-2xl border border-[#DDDDDD] p-10 sm:p-14 text-center max-w-xl mx-auto my-8">
            <div className="w-14 h-14 rounded-full bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center mx-auto mb-4">
              <Heart className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#222222] mb-2">
              No saved stays yet
            </h2>
            <p className="text-sm text-[#717171] mb-6">
              Tap the heart icon on any home you like to save it here for later.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] text-white text-sm font-semibold hover:opacity-95 transition-opacity"
            >
              Explore Airbnb
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                isWishlisted={wishlistedIds.includes(listing.id)}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
