"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Edit3,
  Home,
  IndianRupee,
  Plus,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import Footer from "@/components/Footer";
import HostListingModal from "@/components/HostListingModal";
import Navbar from "@/components/Navbar";
import {
  CreateListingPayload,
  DEFAULT_HOST_ID,
  createListingApi,
  deleteListingApi,
  fetchHostBookingsApi,
  fetchListings,
  formatINR,
  updateListingApi,
} from "@/lib/api";
import { Booking, Listing } from "@/types";

type HostTab = "listings" | "reservations";

export default function HostingDashboardPage() {
  const [activeTab, setActiveTab] = useState<HostTab>("listings");
  const [hostListings, setHostListings] = useState<Listing[]>([]);
  const [incomingBookings, setIncomingBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);

  const loadHostData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [listingsRes, bookingsRes] = await Promise.all([
        fetchListings({ hostId: DEFAULT_HOST_ID, pageSize: 50 }),
        fetchHostBookingsApi(DEFAULT_HOST_ID),
      ]);
      setHostListings(listingsRes.listings);
      setIncomingBookings(bookingsRes);
    } catch {
      toast.error("Could not load host dashboard data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHostData();
  }, [loadHostData]);

  const totalEarnings = useMemo(
    () => incomingBookings.reduce((sum, b) => sum + b.totalPaid, 0),
    [incomingBookings]
  );

  const handleSaveListing = async (
    payload: CreateListingPayload,
    editingId?: string
  ) => {
    if (editingId) {
      const updated = await updateListingApi(editingId, payload);
      setHostListings((prev) =>
        prev.map((item) => (item.id === editingId ? updated : item))
      );
      toast.success("Listing updated!");
    } else {
      const created = await createListingApi({
        ...payload,
        hostId: DEFAULT_HOST_ID,
      });
      setHostListings((prev) => [created, ...prev]);
      toast.success("New listing published!", {
        description: `${created.title} is now live on Explore.`,
      });
    }
  };

  const handleDeleteListing = async (listing: Listing) => {
    try {
      await deleteListingApi(listing.id);
      setHostListings((prev) => prev.filter((item) => item.id !== listing.id));
      toast("Listing deleted", { description: listing.title });
    } catch {
      toast.error("Failed to delete listing");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar compact />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#222222] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore
        </Link>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#222222] tracking-tight">
              Host Dashboard
            </h1>
            <p className="text-sm text-[#717171] mt-1">
              Welcome back, Aarav · Manage your stays & incoming reservations
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingListing(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Create New Listing
          </button>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="p-5 rounded-2xl border border-[#DDDDDD] bg-[#FAFAFA] flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center shrink-0">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
                Total Listings
              </p>
              <p className="text-2xl font-bold text-[#222222]">
                {hostListings.length}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[#DDDDDD] bg-[#FAFAFA] flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
                Active Bookings
              </p>
              <p className="text-2xl font-bold text-[#222222]">
                {incomingBookings.length}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[#DDDDDD] bg-[#FAFAFA] flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#222222]/10 text-[#222222] flex items-center justify-center shrink-0">
              <IndianRupee className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
                Total Earnings
              </p>
              <p className="text-2xl font-bold text-[#222222]">
                {formatINR(totalEarnings)}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 border-b border-[#EBEBEB] mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("listings")}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "listings"
                ? "border-[#222222] text-[#222222]"
                : "border-transparent text-[#717171] hover:text-[#222222]"
            }`}
          >
            Your Listings ({hostListings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reservations")}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "reservations"
                ? "border-[#222222] text-[#222222]"
                : "border-transparent text-[#717171] hover:text-[#222222]"
            }`}
          >
            Incoming Reservations ({incomingBookings.length})
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-32 rounded-2xl bg-[#EBEBEB] animate-pulse"
              />
            ))}
          </div>
        ) : activeTab === "listings" ? (
          hostListings.length === 0 ? (
            <div className="rounded-2xl border border-[#DDDDDD] p-12 text-center">
              <p className="text-base font-semibold text-[#222222] mb-2">
                You don&apos;t have any listings yet
              </p>
              <p className="text-sm text-[#717171] mb-5">
                Create your first stay to start welcoming guests.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingListing(null);
                  setIsModalOpen(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#222222] text-white text-sm font-semibold cursor-pointer"
              >
                Create New Listing
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {hostListings.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl border border-[#DDDDDD] bg-white hover:shadow-md transition-shadow"
                >
                  <Link
                    href={`/listings/${item.id}`}
                    className="relative w-full sm:w-36 aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden bg-[#F2F2F2] shrink-0"
                  >
                    <Image
                      src={item.images[0]}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
                          {item.propertyType} · {item.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#222222]">
                          <Star className="w-3.5 h-3.5 fill-[#222222]" />
                          {item.rating.toFixed(2)}
                        </span>
                      </div>

                      <Link
                        href={`/listings/${item.id}`}
                        className="text-base font-bold text-[#222222] hover:underline line-clamp-1 mt-0.5"
                      >
                        {item.title}
                      </Link>
                      <p className="text-sm text-[#717171] truncate">
                        {item.location}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EBEBEB]">
                      <p className="text-sm font-bold text-[#222222]">
                        {formatINR(item.pricePerNight)}{" "}
                        <span className="font-normal text-[#717171]">
                          / night
                        </span>
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingListing(item);
                            setIsModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDDDDD] hover:border-[#222222] text-xs font-semibold text-[#222222] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteListing(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#FF385C]/40 hover:bg-[#FF385C]/5 text-xs font-semibold text-[#FF385C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : incomingBookings.length === 0 ? (
          <div className="rounded-2xl border border-[#DDDDDD] p-12 text-center">
            <p className="text-base font-semibold text-[#222222]">
              No incoming reservations yet
            </p>
            <p className="text-sm text-[#717171] mt-1">
              Confirmed guest bookings for your listings will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {incomingBookings.map((booking) => (
              <article
                key={booking.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border border-[#DDDDDD] bg-white"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#F2F2F2] shrink-0">
                    <Image
                      src={booking.listingImage}
                      alt={booking.listingTitle}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        {booking.status}
                      </span>
                      <span className="text-xs font-semibold text-[#222222]">
                        Guest: {booking.guestName || "Guest"}
                      </span>
                    </div>
                    <Link
                      href={`/listings/${booking.listingId}`}
                      className="text-base font-bold text-[#222222] hover:underline line-clamp-1"
                    >
                      {booking.listingTitle}
                    </Link>
                    <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#717171] mt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {format(parseISO(booking.checkIn), "d MMM")} –{" "}
                        {format(parseISO(booking.checkOut), "d MMM yyyy")}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        {booking.guestsCount ?? booking.guests.adults} guests
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <span className="block text-xs text-[#717171]">
                    Payout ({booking.paymentMethod})
                  </span>
                  <span className="text-lg font-bold text-[#222222]">
                    {formatINR(booking.totalPaid)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />

      <HostListingModal
        isOpen={isModalOpen}
        editingListing={editingListing}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveListing}
      />
    </div>
  );
}
