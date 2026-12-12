"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { List, Map as MapIcon, SearchX, SlidersHorizontal } from "lucide-react";
import CategoryBar from "@/components/CategoryBar";
import FilterModal from "@/components/FilterModal";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import ListingCarouselSection from "@/components/ListingCarouselSection";
import Navbar from "@/components/Navbar";
import Pagination from "@/components/Pagination";
import { useAirbnb } from "@/context/AirbnbContext";
import { fetchListings } from "@/lib/api";
import {
  CATEGORIES,
  DEFAULT_MAX_PRICE,
  DEFAULT_MIN_PRICE,
  MOCK_LISTINGS,
} from "@/lib/mockData";
import {
  CategoryId,
  DateRangeFilter,
  FilterState,
  GuestCount,
  Listing,
  PaginatedListingsResponse,
} from "@/types";

const INITIAL_FILTERS: FilterState = {
  minPrice: DEFAULT_MIN_PRICE,
  maxPrice: DEFAULT_MAX_PRICE,
  propertyTypes: [],
  amenities: [],
};

const ListingsMap = dynamic(() => import("@/components/ListingsMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[calc(100vh-200px)] min-h-[500px] rounded-2xl bg-[#EBEBEB] animate-pulse flex items-center justify-center text-sm text-[#717171]">
      Loading interactive map...
    </div>
  ),
});

export default function HomePage() {
  const { wishlistedIds, toggleWishlist, isHostMode, toggleHostMode } =
    useAirbnb();

  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(
    null
  );
  const [location, setLocation] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeFilter>({});
  const [guests, setGuests] = useState<GuestCount>({ adults: 0, children: 0 });
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<PaginatedListingsResponse>({
    listings: [],
    total: 0,
    page: 1,
    pageSize: 14,
    totalPages: 1,
  });

  const [recentRowListings, setRecentRowListings] = useState<Listing[]>(
    MOCK_LISTINGS.slice(0, 8)
  );
  const [goaManaliRowListings, setGoaManaliRowListings] = useState<Listing[]>(
    MOCK_LISTINGS.slice(8, 16)
  );

  const totalGuests = guests.adults + guests.children;

  const loadListings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetchListings({
        category: selectedCategory,
        location,
        dateRange,
        guests: totalGuests,
        filters,
        page: currentPage,
        pageSize: 14,
      });
      setData(res);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory, location, dateRange, totalGuests, filters, currentPage]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  useEffect(() => {
    async function loadCarousels() {
      try {
        const page1 = await fetchListings({ page: 1, pageSize: 20 });
        const all = page1.listings;
        if (all.length > 0) {
          setRecentRowListings(all);
          const goaManaliFirst = [
            ...all.filter(
              (l) =>
                l.location.includes("Manali") ||
                l.location.includes("Goa") ||
                l.location.includes("Udaipur")
            ),
            ...all.filter(
              (l) =>
                !l.location.includes("Manali") &&
                !l.location.includes("Goa") &&
                !l.location.includes("Udaipur")
            ),
          ];
          setGoaManaliRowListings(goaManaliFirst);
        }
      } catch {
        // Fallback to initial mock slices
      }
    }
    loadCarousels();
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (
      filters.minPrice !== DEFAULT_MIN_PRICE ||
      filters.maxPrice !== DEFAULT_MAX_PRICE
    ) {
      count += 1;
    }
    count += filters.propertyTypes.length;
    count += filters.amenities.length;
    return count;
  }, [filters]);

  const isDefaultExploreView =
    !selectedCategory &&
    !location.trim() &&
    totalGuests === 0 &&
    activeFilterCount === 0 &&
    currentPage === 1;

  const handleResetAll = () => {
    setSelectedCategory(null);
    setLocation("");
    setDateRange({});
    setGuests({ adults: 0, children: 0 });
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
    setShowMap(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar
        location={location}
        dateRange={dateRange}
        guests={guests}
        onSearchSubmit={({ location: loc, dateRange: dr, guests: g }) => {
          setLocation(loc);
          setDateRange(dr);
          setGuests(g);
          setCurrentPage(1);
        }}
        onResetHome={handleResetAll}
      />

      {/* Show CategoryBar only when filtering/searching (removed from default view to match airbnb.co.in) */}
      {!isDefaultExploreView && (
        <CategoryBar
          categories={CATEGORIES}
          selectedCategory={selectedCategory}
          activeFilterCount={activeFilterCount}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setCurrentPage(1);
          }}
          onOpenFilters={() => setIsFilterOpen(true)}
        />
      )}

      {isHostMode && (
        <div className="bg-[#FFF8F6] border-b border-[#FFD6DE]">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="text-[#222222]">
              <span className="font-semibold text-[#FF385C]">Host Mode:</span>{" "}
              Previewing marketplace as a Host.
            </p>
            <button
              type="button"
              onClick={toggleHostMode}
              className="font-semibold text-[#222222] underline cursor-pointer"
            >
              Back to Guest view
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 py-6 sm:py-7">
        {showMap ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-[#717171]">
                Showing{" "}
                <span className="font-semibold text-[#222222]">
                  {data.listings.length}
                </span>{" "}
                stays on map
              </p>
              <button
                type="button"
                onClick={() => setIsFilterOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DDDDDD] bg-white hover:border-[#222222] text-xs sm:text-sm font-semibold text-[#222222] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters</span>
              </button>
            </div>
            <ListingsMap listings={data.listings} />
          </section>
        ) : (
          <>
            {/* Default Explore 7-Card Horizontal Carousels */}
            {isDefaultExploreView && (
          <>
            <ListingCarouselSection
              title="Recently added & featured stays →"
              listings={recentRowListings}
              wishlistedIds={wishlistedIds}
              onToggleWishlist={toggleWishlist}
            />

            <ListingCarouselSection
              title="Popular stays in Manali, Goa & Udaipur →"
              listings={goaManaliRowListings}
              wishlistedIds={wishlistedIds}
              onToggleWishlist={toggleWishlist}
              onTitleClick={() => {
                setLocation("Goa");
                setCurrentPage(1);
              }}
            />
          </>
        )}

        {/* Active Search / Filter Summary */}
        {(location ||
          selectedCategory ||
          totalGuests > 0 ||
          activeFilterCount > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <p className="text-sm text-[#717171]">
              Found{" "}
              <span className="font-semibold text-[#222222]">{data.total}</span>{" "}
              {data.total === 1 ? "stay" : "stays"}
              {location ? ` in "${location}"` : ""}
              {totalGuests > 0 ? ` for ${totalGuests} guests` : ""}
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="text-sm font-semibold text-[#222222] underline hover:text-[#717171] cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Section Heading + Filters Button for Main Grid */}
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-lg sm:text-[20px] font-bold text-[#222222] tracking-tight">
            Explore all stays
          </h2>
          {isDefaultExploreView && (
            <button
              type="button"
              onClick={() => setIsFilterOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DDDDDD] bg-white hover:border-[#222222] text-xs sm:text-sm font-semibold text-[#222222] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {Array.from({ length: 14 }).map((_, i) => (
              <div key={i} className="animate-pulse flex flex-col gap-2">
                <div className="aspect-square w-full rounded-2xl bg-[#EBEBEB]" />
                <div className="h-3.5 w-3/4 rounded bg-[#EBEBEB]" />
                <div className="h-3 w-2/3 rounded bg-[#EBEBEB]" />
              </div>
            ))}
          </div>
        ) : data.listings.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 px-4">
            <div className="w-14 h-14 rounded-full bg-[#F7F7F7] flex items-center justify-center mb-4">
              <SearchX className="w-7 h-7 text-[#717171]" />
            </div>
            <h2 className="text-xl font-semibold text-[#222222] mb-1">
              No exact matches
            </h2>
            <p className="text-sm text-[#717171] max-w-md mb-6">
              Try changing or removing some of your filters, adjusting your
              dates, or searching a broader destination.
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="px-6 py-3 rounded-xl bg-[#222222] hover:bg-black text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
              {data.listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isWishlisted={wishlistedIds.includes(listing.id)}
                  onToggleWishlist={toggleWishlist}
                  compact
                />
              ))}
            </div>

            <Pagination
              currentPage={data.page}
              totalPages={data.totalPages}
              totalItems={data.total}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </>
        )}
          </>
        )}
      </main>

      {/* Floating Airbnb "Show map" / "Show list" Pill Toggle */}
      <button
        type="button"
        onClick={() => {
          setShowMap((prev) => !prev);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-40 bg-[#222222] hover:bg-black text-white rounded-full px-5 py-3 shadow-xl flex items-center gap-2 text-sm font-semibold transition-transform hover:scale-105 active:scale-95 cursor-pointer"
      >
        {showMap ? (
          <>
            <span>Show list</span>
            <List className="w-4 h-4" />
          </>
        ) : (
          <>
            <span>Show map</span>
            <MapIcon className="w-4 h-4" />
          </>
        )}
      </button>

      <Footer />

      <FilterModal
        isOpen={isFilterOpen}
        filters={filters}
        onClose={() => setIsFilterOpen(false)}
        onApply={(newFilters) => {
          setFilters(newFilters);
          setCurrentPage(1);
        }}
      />
    </div>
  );
}
