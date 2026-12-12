"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Luggage,
  MapPin,
  Users,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useAirbnb } from "@/context/AirbnbContext";
import { formatINR } from "@/lib/api";

export default function TripsPage() {
  const { bookings, cancelBooking } = useAirbnb();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar compact />

      <main className="flex-1 max-w-[1100px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8">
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
              Trips
            </h1>
            <p className="text-sm text-[#717171] mt-1">
              Your upcoming stays and confirmed reservations
            </p>
          </div>
          {bookings.length > 0 && (
            <span className="px-3.5 py-1.5 rounded-full bg-[#F7F7F7] border border-[#DDDDDD] text-xs font-semibold text-[#222222]">
              {bookings.length} {bookings.length === 1 ? "trip" : "trips"}
            </span>
          )}
        </div>

        {bookings.length === 0 ? (
          <div className="rounded-2xl border border-[#DDDDDD] p-10 sm:p-14 text-center max-w-xl mx-auto my-8">
            <div className="w-14 h-14 rounded-full bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center mx-auto mb-4">
              <Luggage className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#222222] mb-2">
              No trips booked...yet!
            </h2>
            <p className="text-sm text-[#717171] mb-6">
              Time to dust off your bags and start planning your next adventure.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] text-white text-sm font-semibold hover:opacity-95 transition-opacity"
            >
              Start exploring
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((trip) => {
              const totalGuests = trip.guests.adults + trip.guests.children;
              const checkInLabel = format(parseISO(trip.checkIn), "d MMM yyyy");
              const checkOutLabel = format(
                parseISO(trip.checkOut),
                "d MMM yyyy"
              );

              return (
                <article
                  key={trip.id}
                  className="flex flex-col sm:flex-row gap-5 p-4 sm:p-5 rounded-2xl border border-[#DDDDDD] bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Thumbnail */}
                  <Link
                    href={`/listings/${trip.listingId}`}
                    className="relative w-full sm:w-52 aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden bg-[#F2F2F2] shrink-0"
                  >
                    <Image
                      src={trip.listingImage}
                      alt={trip.listingTitle}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {trip.status}
                        </span>
                        <span className="text-xs text-[#717171]">
                          Paid via {trip.paymentMethod}
                        </span>
                      </div>

                      <Link
                        href={`/listings/${trip.listingId}`}
                        className="text-lg font-bold text-[#222222] hover:underline line-clamp-1"
                      >
                        {trip.listingTitle}
                      </Link>

                      <p className="flex items-center gap-1.5 text-sm text-[#717171] mt-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{trip.listingLocation}</span>
                        <span>·</span>
                        <span>Hosted by {trip.hostName}</span>
                      </p>

                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-[#222222]">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Calendar className="w-4 h-4 text-[#717171]" />
                          {checkInLabel} – {checkOutLabel} ({trip.nights}{" "}
                          {trip.nights === 1 ? "night" : "nights"})
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Users className="w-4 h-4 text-[#717171]" />
                          {totalGuests} {totalGuests === 1 ? "guest" : "guests"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EBEBEB]">
                      <div>
                        <span className="text-xs text-[#717171] block">
                          Total paid
                        </span>
                        <span className="text-lg font-bold text-[#222222]">
                          {formatINR(trip.totalPaid)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <Link
                          href={`/listings/${trip.listingId}`}
                          className="px-4 py-2 rounded-xl border border-[#DDDDDD] hover:border-[#222222] text-sm font-semibold text-[#222222] transition-colors"
                        >
                          View stay
                        </Link>
                        <button
                          type="button"
                          onClick={() => cancelBooking(trip.id)}
                          className="px-4 py-2 rounded-xl border border-[#FF385C]/40 text-sm font-semibold text-[#FF385C] hover:bg-[#FF385C]/5 transition-colors cursor-pointer"
                        >
                          Cancel Reservation
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
