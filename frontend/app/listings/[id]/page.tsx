"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AirVent,
  ArrowLeft,
  Award,
  CalendarCheck,
  Car,
  ChevronDown,
  Grid,
  Heart,
  KeyRound,
  Laptop,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  Share,
  ShieldCheck,
  Star,
  User,
  Utensils,
  Waves,
  Wifi,
  X,
} from "lucide-react";
import { DateRange, DayPicker } from "react-day-picker";
import {
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isBefore,
  parseISO,
  startOfDay,
} from "date-fns";
import { toast } from "sonner";
import CheckoutModal from "@/components/CheckoutModal";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useAirbnb } from "@/context/AirbnbContext";
import {
  createReviewApi,
  fetchListingById,
  fetchReviewsApi,
  formatINR,
} from "@/lib/api";
import { Amenity, GuestCount, Listing, Review } from "@/types";

const AMENITY_ICONS: Record<
  Amenity,
  React.ComponentType<{ className?: string }>
> = {
  WiFi: Wifi,
  Pool: Waves,
  Kitchen: Utensils,
  AC: AirVent,
  "Free parking": Car,
  Workspace: Laptop,
};

function ListingDetailContent() {
  const params = useParams<{ id: string }>();
  const {
    wishlistedIds,
    toggleWishlist,
    openComingSoon,
  } = useAirbnb();

  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>();
  const [guests, setGuests] = useState<GuestCount>({ adults: 2, children: 0 });
  const [isGuestMenuOpen, setIsGuestMenuOpen] = useState(false);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [res, revs] = await Promise.all([
          fetchListingById(params.id),
          fetchReviewsApi(params.id),
        ]);
        if (active) {
          setListing(res);
          setReviews(revs);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [params.id]);

  const bookedDays = useMemo(() => {
    const ranges = listing?.bookedRanges ?? [];
    const dates: Date[] = [];
    for (const r of ranges) {
      try {
        const start = parseISO(r.from);
        const end = parseISO(r.to);
        if (!isBefore(end, start)) {
          dates.push(...eachDayOfInterval({ start, end }));
        }
      } catch {
        // Ignore malformed dates
      }
    }
    return dates;
  }, [listing]);

  const isWishlisted = listing ? wishlistedIds.includes(listing.id) : false;
  const totalGuests = guests.adults + guests.children;

  const nights = useMemo(() => {
    if (!selectedRange?.from || !selectedRange?.to) return 0;
    return Math.max(
      0,
      differenceInCalendarDays(selectedRange.to, selectedRange.from)
    );
  }, [selectedRange]);

  const cleaningFee = 1200;
  const subtotal = listing ? listing.pricePerNight * nights : 0;
  const serviceFee = Math.round(subtotal * 0.12);
  const totalPaid = subtotal + (nights > 0 ? cleaningFee + serviceFee : 0);

  const hasOverlappingBookedDates = (from: Date, to: Date): boolean => {
    const selectedDays = eachDayOfInterval({ start: from, end: to });
    const bookedSet = new Set(bookedDays.map((d) => format(d, "yyyy-MM-dd")));
    return selectedDays.some((d) => bookedSet.has(format(d, "yyyy-MM-dd")));
  };

  const handleReserveClick = () => {
    if (!listing) return;
    if (!selectedRange?.from || !selectedRange?.to || nights <= 0) {
      toast.error("Please select check-in and check-out dates", {
        description: "Choose at least 1 night from the availability calendar.",
      });
      return;
    }
    if (hasOverlappingBookedDates(selectedRange.from, selectedRange.to)) {
      toast.error("Selected dates include unavailable nights", {
        description: "Please pick dates that are not already booked.",
      });
      return;
    }
    setIsCheckoutOpen(true);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
    } catch {
      // Ignore clipboard permission errors
    }
    toast.success("Link copied to clipboard!");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;
    if (!reviewComment.trim()) {
      toast.error("Please write a short review before submitting.");
      return;
    }
    try {
      const created = await createReviewApi({
        listingId: listing.id,
        authorName: reviewAuthor || "Guest Traveller",
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviews((prev) => [created, ...prev]);
      setListing((prev) =>
        prev ? { ...prev, reviewCount: prev.reviewCount + 1 } : prev
      );
      setReviewAuthor("");
      setReviewRating(5);
      setReviewComment("");
      toast.success("Review published!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit review"
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar compact />
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 animate-pulse">
          <div className="h-8 w-1/2 bg-[#EBEBEB] rounded-lg mb-4" />
          <div className="h-[420px] w-full bg-[#EBEBEB] rounded-2xl mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-6 w-1/3 bg-[#EBEBEB] rounded" />
              <div className="h-24 w-full bg-[#EBEBEB] rounded" />
            </div>
            <div className="h-72 bg-[#EBEBEB] rounded-2xl" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar compact />
        <main className="flex-1 flex flex-col items-center justify-center px-4 text-center py-20">
          <h1 className="text-2xl font-bold text-[#222222] mb-2">
            Listing not found
          </h1>
          <p className="text-sm text-[#717171] mb-6">
            The stay you are looking for may have been removed or moved.
          </p>
          <Link
            href="/"
            className="px-6 py-3 rounded-xl bg-[#222222] text-white text-sm font-semibold"
          >
            Back to Explore
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const updateGuests = (type: "adults" | "children", delta: number) => {
    setGuests((prev) => {
      const next = { ...prev, [type]: Math.max(0, prev[type] + delta) };
      if (next.adults < 1) next.adults = 1;
      if (next.adults + next.children > listing.maxGuests) {
        toast.info(`Maximum ${listing.maxGuests} guests allowed for this stay.`);
        return prev;
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white overflow-x-hidden">
      <Navbar compact />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#222222] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore
        </Link>

        {/* Title & Actions Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl sm:text-[26px] font-bold text-[#222222] tracking-tight">
              {listing.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-[#222222] mt-1.5">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Star className="w-4 h-4 fill-[#222222]" />
                {listing.rating.toFixed(2)}
              </span>
              <span>·</span>
              <a href="#reviews" className="font-semibold underline">
                {listing.reviewCount} reviews
              </a>
              <span>·</span>
              <span className="font-semibold underline text-[#717171]">
                {listing.location}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg hover:bg-[#F7F7F7] text-sm font-semibold text-[#222222] underline cursor-pointer"
            >
              <Share className="w-4 h-4" />
              Share
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(listing)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg hover:bg-[#F7F7F7] text-sm font-semibold text-[#222222] underline cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  isWishlisted
                    ? "fill-[#FF385C] text-[#FF385C]"
                    : "text-[#222222]"
                }`}
              />
              {isWishlisted ? "Saved" : "Save"}
            </button>
          </div>
        </div>

        {/* 5-Photo Bento Grid */}
        <div className="relative grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 h-[320px] sm:h-[400px] md:h-[440px] rounded-2xl overflow-hidden mb-10">
          {/* Large Left Photo */}
          <div
            onClick={() => setShowAllPhotos(true)}
            className="relative md:col-span-2 md:row-span-2 bg-[#F2F2F2] cursor-pointer group overflow-hidden"
          >
            <Image
              src={listing.images[0]}
              alt={listing.title}
              fill
              priority
              className="object-cover group-hover:brightness-95 transition-all duration-300"
            />
          </div>

          {/* 4 Right Photos */}
          {listing.images.slice(1, 5).map((img, i) => (
            <div
              key={i}
              onClick={() => setShowAllPhotos(true)}
              className="relative hidden md:block bg-[#F2F2F2] cursor-pointer group overflow-hidden"
            >
              <Image
                src={img}
                alt={`${listing.title} photo ${i + 2}`}
                fill
                className="object-cover group-hover:brightness-95 transition-all duration-300"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={() => setShowAllPhotos(true)}
            className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 hover:bg-white border border-[#222222] text-xs sm:text-sm font-semibold text-[#222222] shadow-md cursor-pointer"
          >
            <Grid className="w-4 h-4" />
            Show all photos
          </button>
        </div>

        {/* Two-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left Column */}
          <div className="lg:col-span-7 min-w-0 space-y-8">
            {/* Host Info */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EBEBEB]">
              <div>
                <h2 className="text-xl font-semibold text-[#222222]">
                  {listing.propertyType} hosted by {listing.hostName}
                </h2>
                <p className="text-sm text-[#717171] mt-1">
                  {listing.maxGuests} guests · {listing.bedrooms} bedrooms ·{" "}
                  {listing.beds} beds · {listing.bathrooms} bathrooms
                </p>
              </div>
              <div className="flex items-center gap-3">
                {listing.isSuperhost && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F7F7] border border-[#DDDDDD] text-xs font-semibold text-[#222222]">
                    <Award className="w-3.5 h-3.5 text-[#FF385C]" />
                    Superhost
                  </span>
                )}
                <div className="w-12 h-12 rounded-full bg-[#222222] text-white flex items-center justify-center font-bold text-lg">
                  {listing.hostName.charAt(0)}
                </div>
              </div>
            </div>

            {/* Host Actions (Coming Soon Modals) */}
            <div className="flex flex-wrap gap-3 pb-6 border-b border-[#EBEBEB]">
              <button
                type="button"
                onClick={() =>
                  openComingSoon(
                    `Message ${listing.hostName}`,
                    "Real-time guest-to-host messaging will be available once FastAPI WebSockets are connected."
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#222222] text-sm font-semibold text-[#222222] hover:bg-[#F7F7F7] transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Message Host
              </button>
              <button
                type="button"
                onClick={() =>
                  openComingSoon(
                    "Identity Verification",
                    "Government ID & selfie verification powered by DigiLocker / Stripe Identity is coming soon."
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DDDDDD] text-sm font-semibold text-[#222222] hover:border-[#222222] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#FF385C]" />
                Verify Identity
              </button>
            </div>

            {/* Property Highlights */}
            <div className="space-y-5 pb-6 border-b border-[#EBEBEB]">
              <div className="flex items-start gap-4">
                <KeyRound className="w-6 h-6 text-[#222222] shrink-0 mt-0.5" />
                <div>
                  <p className="text-base font-semibold text-[#222222]">
                    Self check-in
                  </p>
                  <p className="text-sm text-[#717171]">
                    Check yourself in seamlessly with the smart lockbox.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <MapPin className="w-6 h-6 text-[#222222] shrink-0 mt-0.5" />
                <div>
                  <p className="text-base font-semibold text-[#222222]">
                    Great location
                  </p>
                  <p className="text-sm text-[#717171]">
                    95% of recent guests gave the location a 5-star rating.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <CalendarCheck className="w-6 h-6 text-[#222222] shrink-0 mt-0.5" />
                <div>
                  <p className="text-base font-semibold text-[#222222]">
                    Free cancellation before check-in
                  </p>
                  <p className="text-sm text-[#717171]">
                    Get a full refund if you change your plans up to 48 hours
                    before arrival.
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="pb-6 border-b border-[#EBEBEB]">
              <h3 className="text-lg font-semibold text-[#222222] mb-2">
                About this space
              </h3>
              <p className="text-[15px] text-[#222222] leading-relaxed">
                {listing.description}
              </p>
            </div>

            {/* Amenities */}
            <div className="pb-6 border-b border-[#EBEBEB]">
              <h3 className="text-lg font-semibold text-[#222222] mb-4">
                What this place offers
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {listing.amenities.map((amenity) => {
                  const Icon = AMENITY_ICONS[amenity] || Wifi;
                  return (
                    <div
                      key={amenity}
                      className="flex items-center gap-3 text-[15px] text-[#222222]"
                    >
                      <Icon className="w-5 h-5 text-[#222222]" />
                      <span>{amenity}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive Availability Calendar */}
            <div
              id="availability-calendar"
              className="pb-6 border-b border-[#EBEBEB]"
            >
              <h3 className="text-lg font-semibold text-[#222222] mb-1">
                {nights > 0
                  ? `${nights} ${nights === 1 ? "night" : "nights"} in ${
                      listing.location
                    }`
                  : "Select check-in date"}
              </h3>
              <p className="text-sm text-[#717171] mb-4">
                {selectedRange?.from && selectedRange?.to
                  ? `${format(selectedRange.from, "d MMM yyyy")} – ${format(
                      selectedRange.to,
                      "d MMM yyyy"
                    )}`
                  : "Strikethrough dates are already booked"}
              </p>

              <div className="airbnb-day-picker inline-block rounded-2xl border border-[#DDDDDD] p-4 bg-white overflow-x-auto max-w-full">
                <DayPicker
                  mode="range"
                  selected={selectedRange}
                  onSelect={(range) => {
                    if (
                      range?.from &&
                      range?.to &&
                      hasOverlappingBookedDates(range.from, range.to)
                    ) {
                      toast.error("Some dates in this range are already booked");
                      return;
                    }
                    setSelectedRange(range);
                  }}
                  disabled={[
                    { before: startOfDay(new Date()) },
                    ...bookedDays,
                  ]}
                  modifiers={{ booked: bookedDays }}
                  modifiersClassNames={{
                    booked: "line-through text-[#B0B0B0] opacity-50",
                  }}
                />
              </div>

              {selectedRange?.from && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setSelectedRange(undefined)}
                    className="text-sm font-semibold text-[#222222] underline cursor-pointer"
                  >
                    Clear dates
                  </button>
                </div>
              )}
            </div>

            {/* Reviews Section */}
            <section id="reviews" className="space-y-6">
              <div className="flex items-center gap-2 text-xl font-bold text-[#222222]">
                <Star className="w-5 h-5 fill-[#222222]" />
                <span>
                  {listing.rating.toFixed(2)} · {listing.reviewCount} reviews
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA]"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-full bg-[#222222] text-white flex items-center justify-center text-sm font-semibold">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#222222]">
                          {rev.author}
                        </p>
                        <p className="text-xs text-[#717171]">{rev.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 mb-2">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-[#222222] text-[#222222]"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#222222] leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>

              {/* Leave a Review Form */}
              <form
                onSubmit={handleReviewSubmit}
                className="p-5 rounded-2xl border border-[#DDDDDD] bg-white space-y-4"
              >
                <h4 className="text-base font-semibold text-[#222222]">
                  Leave a Review
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="Your name"
                    className="px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm focus:outline-none focus:border-[#222222]"
                  />
                  <div className="flex items-center justify-between px-3.5 py-2 rounded-xl border border-[#DDDDDD]">
                    <span className="text-sm text-[#717171]">Rating</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setReviewRating(num)}
                          className="cursor-pointer p-0.5"
                          aria-label={`Rate ${num} stars`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              num <= reviewRating
                                ? "fill-[#FF385C] text-[#FF385C]"
                                : "text-[#DDDDDD]"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share what you loved about this stay..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm focus:outline-none focus:border-[#222222]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#222222] hover:bg-black text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Submit review
                </button>
              </form>
            </section>
          </div>

          {/* Right Column: Sticky Booking Card */}
          <div className="lg:col-span-5 min-w-0">
            <div className="sticky top-24 rounded-2xl border border-[#DDDDDD] bg-white p-6 shadow-[0_6px_24px_rgba(0,0,0,0.1)]">
              <div className="flex items-baseline justify-between mb-5">
                <div>
                  <span className="text-2xl font-bold text-[#222222]">
                    {formatINR(listing.pricePerNight)}
                  </span>{" "}
                  <span className="text-sm text-[#717171]">for 1 night</span>
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold text-[#222222]">
                  <Star className="w-3.5 h-3.5 fill-[#222222]" />
                  <span>{listing.rating.toFixed(2)}</span>
                </div>
              </div>

              {/* Date + Guests Selector Box */}
              <div className="rounded-xl border border-[#B0B0B0] overflow-visible mb-4">
                <a
                  href="#availability-calendar"
                  className="grid grid-cols-2 border-b border-[#B0B0B0] hover:bg-[#F7F7F7] rounded-t-xl transition-colors"
                >
                  <div className="p-3 border-r border-[#B0B0B0]">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#222222]">
                      Check-in
                    </span>
                    <span className="block text-sm text-[#222222] mt-0.5">
                      {selectedRange?.from
                        ? format(selectedRange.from, "dd/MM/yyyy")
                        : "Add date"}
                    </span>
                  </div>
                  <div className="p-3">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#222222]">
                      Checkout
                    </span>
                    <span className="block text-sm text-[#222222] mt-0.5">
                      {selectedRange?.to
                        ? format(selectedRange.to, "dd/MM/yyyy")
                        : "Add date"}
                    </span>
                  </div>
                </a>

                {/* Guests Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsGuestMenuOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between p-3 text-left hover:bg-[#F7F7F7] rounded-b-xl transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#222222]">
                        Guests
                      </span>
                      <span className="block text-sm text-[#222222] mt-0.5">
                        {totalGuests}{" "}
                        {totalGuests === 1 ? "guest" : "guests"}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#222222] transition-transform ${
                        isGuestMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isGuestMenuOpen && (
                    <div className="absolute left-0 right-0 top-[calc(100%+6px)] bg-white rounded-xl border border-[#DDDDDD] shadow-xl p-4 z-30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#222222]">
                            Adults
                          </p>
                          <p className="text-xs text-[#717171]">Age 13+</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => updateGuests("adults", -1)}
                            disabled={guests.adults <= 1}
                            className="w-8 h-8 rounded-full border border-[#DDDDDD] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-4 text-center text-sm font-medium">
                            {guests.adults}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateGuests("adults", 1)}
                            className="w-8 h-8 rounded-full border border-[#DDDDDD] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#222222]">
                            Children
                          </p>
                          <p className="text-xs text-[#717171]">Ages 2–12</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => updateGuests("children", -1)}
                            disabled={guests.children <= 0}
                            className="w-8 h-8 rounded-full border border-[#DDDDDD] flex items-center justify-center disabled:opacity-30 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-4 text-center text-sm font-medium">
                            {guests.children}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateGuests("children", 1)}
                            className="w-8 h-8 rounded-full border border-[#DDDDDD] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsGuestMenuOpen(false)}
                        className="w-full text-right text-xs font-semibold underline text-[#222222] cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Reserve Button */}
              <button
                type="button"
                onClick={handleReserveClick}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white font-semibold text-base transition-opacity cursor-pointer shadow-sm"
              >
                Reserve
              </button>

              <p className="text-center text-xs text-[#717171] mt-3">
                You won&apos;t be charged yet
              </p>

              {/* Dynamic Price Breakdown */}
              {nights > 0 && (
                <div className="mt-5 pt-5 border-t border-[#EBEBEB] space-y-3 text-sm">
                  <div className="flex justify-between text-[#222222]">
                    <span className="underline">
                      {formatINR(listing.pricePerNight)} × {nights}{" "}
                      {nights === 1 ? "night" : "nights"}
                    </span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#222222]">
                    <span className="underline">Cleaning fee</span>
                    <span>{formatINR(cleaningFee)}</span>
                  </div>
                  <div className="flex justify-between text-[#222222]">
                    <span className="underline">Airbnb service fee</span>
                    <span>{formatINR(serviceFee)}</span>
                  </div>
                  <div className="flex justify-between pt-4 border-t border-[#EBEBEB] font-bold text-base text-[#222222]">
                    <span>Total</span>
                    <span>{formatINR(totalPaid)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Sticky Mobile Bottom Booking Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#DDDDDD] px-4 py-3 flex items-center justify-between gap-4 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
        <div>
          <p className="text-base font-bold text-[#222222]">
            {nights > 0 ? formatINR(totalPaid) : formatINR(listing.pricePerNight)}{" "}
            <span className="text-xs font-normal text-[#717171]">
              {nights > 0 ? `total (${nights} nights)` : "for 1 night"}
            </span>
          </p>
          <a
            href="#availability-calendar"
            className="text-xs font-semibold text-[#222222] underline"
          >
            {selectedRange?.from && selectedRange?.to
              ? `${format(selectedRange.from, "d MMM")} – ${format(
                  selectedRange.to,
                  "d MMM"
                )}`
              : "Select dates"}
          </a>
        </div>
        <button
          type="button"
          onClick={handleReserveClick}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] text-white text-sm font-semibold shadow-sm cursor-pointer shrink-0"
        >
          Reserve
        </button>
      </div>

      {/* Show All Photos Gallery Modal */}
      {showAllPhotos && (
        <div
          className="fixed inset-0 z-50 bg-white overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-[#EBEBEB]">
            <button
              type="button"
              onClick={() => setShowAllPhotos(false)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-[#F7F7F7] text-sm font-semibold text-[#222222] cursor-pointer"
            >
              <X className="w-5 h-5" />
              Close gallery
            </button>
            <span className="text-sm font-semibold text-[#222222]">
              {listing.title}
            </span>
            <span className="w-20" />
          </div>
          <div className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {listing.images.map((img, i) => (
              <div
                key={i}
                className={`relative rounded-2xl overflow-hidden bg-[#F2F2F2] ${
                  i === 0 ? "sm:col-span-2 aspect-[16/10]" : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={img}
                  alt={`${listing.title} gallery photo ${i + 1}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {selectedRange?.from && selectedRange?.to && nights > 0 && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          listing={listing}
          checkIn={selectedRange.from}
          checkOut={selectedRange.to}
          nights={nights}
          guests={guests}
          cleaningFee={cleaningFee}
          serviceFee={serviceFee}
          totalPaid={totalPaid}
          onClose={() => setIsCheckoutOpen(false)}
        />
      )}
    </div>
  );
}

export default function ListingDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-sm text-[#717171]">
          Loading stay details...
        </div>
      }
    >
      <ListingDetailContent />
    </Suspense>
  );
}
