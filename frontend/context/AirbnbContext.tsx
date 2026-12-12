"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  cancelBookingApi,
  createBookingApi,
  fetchGuestTripsApi,
  fetchWishlistsApi,
  toggleWishlistApi,
} from "@/lib/api";
import { Booking, Listing } from "@/types";

interface ComingSoonPayload {
  title: string;
  description: string;
}

interface CreateBookingInput {
  listingId: string;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  totalPrice: number;
  paymentMethod: "Card" | "UPI";
}

interface AirbnbContextValue {
  wishlistedIds: string[];
  toggleWishlist: (listing: Listing) => Promise<void>;
  bookings: Booking[];
  refreshBookings: () => Promise<void>;
  addBooking: (input: CreateBookingInput) => Promise<Booking>;
  cancelBooking: (bookingId: string) => Promise<void>;
  isHostMode: boolean;
  toggleHostMode: () => void;
  setGuestMode: () => void;
  comingSoon: ComingSoonPayload | null;
  openComingSoon: (title: string, description: string) => void;
  closeComingSoon: () => void;
}

const AirbnbContext = createContext<AirbnbContextValue | undefined>(undefined);

export function AirbnbProvider({ children }: { children: React.ReactNode }) {
  const [wishlistedIds, setWishlistedIds] = useState<string[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isHostMode, setIsHostMode] = useState(false);
  const [comingSoon, setComingSoon] = useState<ComingSoonPayload | null>(null);

  const refreshBookings = useCallback(async () => {
    try {
      const trips = await fetchGuestTripsApi();
      setBookings(trips);
    } catch {
      // Backend might be restarting
    }
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const [trips, wishlists] = await Promise.all([
          fetchGuestTripsApi(),
          fetchWishlistsApi(),
        ]);
        setBookings(trips);
        setWishlistedIds(wishlists);
      } catch {
        // Ignore initial network errors
      }
    }
    init();
  }, []);

  const toggleWishlist = async (listing: Listing) => {
    try {
      const res = await toggleWishlistApi(listing.id);
      setWishlistedIds(res.listingIds);
      if (res.wishlisted) {
        toast.success("Saved to Wishlists", {
          description: `${listing.title} · ${listing.location}`,
        });
      } else {
        toast("Removed from Wishlists", { description: listing.location });
      }
    } catch {
      toast.error("Could not update wishlist");
    }
  };

  const addBooking = async (input: CreateBookingInput): Promise<Booking> => {
    const created = await createBookingApi(input);
    setBookings((prev) => [created, ...prev]);
    return created;
  };

  const cancelBooking = async (bookingId: string) => {
    try {
      await cancelBookingApi(bookingId);
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      toast("Reservation cancelled", {
        description: "Your dates have been released and refund initiated.",
      });
    } catch {
      toast.error("Failed to cancel reservation");
    }
  };

  const toggleHostMode = () => {
    setIsHostMode((prev) => {
      const next = !prev;
      toast(next ? "Switched to Hosting mode" : "Switched to Travelling mode", {
        description: next
          ? "Manage your listings, pricing, and reservations."
          : "Explore stays & experiences around the world.",
      });
      return next;
    });
  };

  const setGuestMode = () => {
    setIsHostMode(false);
  };

  const openComingSoon = (title: string, description: string) => {
    setComingSoon({ title, description });
  };

  const closeComingSoon = () => setComingSoon(null);

  return (
    <AirbnbContext.Provider
      value={{
        wishlistedIds,
        toggleWishlist,
        bookings,
        refreshBookings,
        addBooking,
        cancelBooking,
        isHostMode,
        toggleHostMode,
        setGuestMode,
        comingSoon,
        openComingSoon,
        closeComingSoon,
      }}
    >
      {children}
    </AirbnbContext.Provider>
  );
}

export function useAirbnb() {
  const ctx = useContext(AirbnbContext);
  if (!ctx) {
    throw new Error("useAirbnb must be used within an AirbnbProvider");
  }
  return ctx;
}
