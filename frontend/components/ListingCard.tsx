"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
import { formatINR } from "@/lib/api";
import { Listing } from "@/types";

interface ListingCardProps {
  listing: Listing;
  isWishlisted: boolean;
  onToggleWishlist: (listing: Listing) => void;
  compact?: boolean;
}

export default function ListingCard({
  listing,
  isWishlisted,
  onToggleWishlist,
  compact = false,
}: ListingCardProps) {
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [heartPop, setHeartPop] = useState(false);

  const images = listing.images;
  const totalImages = images.length;

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? totalImages - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === totalImages - 1 ? 0 : prev + 1));
  };

  const handleDotClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    setCurrentImageIndex(index);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeartPop(true);
    setTimeout(() => setHeartPop(false), 280);
    onToggleWishlist(listing);
  };

  const badgeLabel = listing.isGuestFavorite
    ? "Guest favourite"
    : listing.isSuperhost
    ? "Superhost"
    : null;

  return (
    <article
      onClick={() => router.push(`/listings/${listing.id}`)}
      className="group cursor-pointer flex flex-col w-full"
    >
      {/* Square Image Carousel Container */}
      <div
        className={`relative aspect-square w-full overflow-hidden bg-[#F2F2F2] ${
          compact ? "rounded-2xl" : "rounded-xl"
        }`}
      >
        <Image
          src={images[currentImageIndex]}
          alt={`${listing.title} - photo ${currentImageIndex + 1}`}
          fill
          sizes={
            compact
              ? "(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 15vw"
              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          }
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {!compact && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/30 to-transparent" />
        )}

        {/* Top-left Badge: Guest favourite / Superhost */}
        {badgeLabel && (
          <div
            className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 shadow-sm font-semibold text-[#222222] tracking-tight ${
              compact ? "text-[11px]" : "text-xs"
            }`}
          >
            {badgeLabel}
          </div>
        )}

        {/* Top-right Animated Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            isWishlisted ? "Remove from wishlist" : "Save to wishlist"
          }
          className={`absolute top-2.5 right-2.5 p-1 rounded-full transition-transform duration-200 cursor-pointer ${
            heartPop ? "scale-125" : "hover:scale-110 active:scale-95"
          }`}
        >
          <Heart
            className={`${compact ? "w-5 h-5" : "w-6 h-6"} transition-colors duration-200 ${
              isWishlisted
                ? "fill-[#FF385C] text-[#FF385C]"
                : "fill-black/45 text-white stroke-[2]"
            }`}
          />
        </button>

        {/* Left / Right Hover Arrows */}
        {totalImages > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label="Previous image"
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center text-[#222222] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={handleNextImage}
              aria-label="Next image"
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200 absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center text-[#222222] cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </>
        )}

        {/* Bottom Pagination Dots */}
        {!compact && totalImages > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => handleDotClick(e, idx)}
                aria-label={`View image ${idx + 1}`}
                className={`rounded-full transition-all cursor-pointer ${
                  idx === currentImageIndex
                    ? "w-2 h-2 bg-white shadow-sm"
                    : "w-1.5 h-1.5 bg-white/60 hover:bg-white/90"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Card Details */}
      {compact ? (
        <div className="mt-2 flex flex-col gap-0.5">
          <h3 className="text-[13.5px] font-semibold text-[#222222] leading-snug truncate">
            {listing.title}
          </h3>
          <p className="text-[12px] text-[#717171] truncate">
            {listing.location}
          </p>
          <p className="text-[12px] text-[#717171] truncate">
            {formatINR(listing.pricePerNight)} for 1 night · ★{" "}
            {listing.rating.toFixed(2)}
          </p>
        </div>
      ) : (
        <div className="mt-2.5 flex flex-col gap-0.5">
          <h3 className="text-[15px] font-semibold text-[#222222] leading-snug truncate">
            {listing.location}
          </h3>

          <p className="text-sm text-[#717171] truncate">{listing.title}</p>
          <p className="text-sm text-[#717171] truncate">
            {listing.distanceOrDates}
          </p>

          <div className="mt-1 flex items-center gap-1.5 text-sm text-[#717171]">
            <span className="font-semibold text-[#222222]">
              {formatINR(listing.pricePerNight)}
            </span>
            <span>for 1 night</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-[#222222] font-medium">
              <Star className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" />
              {listing.rating.toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </article>
  );
}
