"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
  Star,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useAirbnb } from "@/context/AirbnbContext";
import { formatINR } from "@/lib/api";
import { GuestCount, Listing } from "@/types";

interface CheckoutModalProps {
  isOpen: boolean;
  listing: Listing;
  checkIn: Date;
  checkOut: Date;
  nights: number;
  guests: GuestCount;
  cleaningFee: number;
  serviceFee: number;
  totalPaid: number;
  onClose: () => void;
}

export default function CheckoutModal({
  isOpen,
  listing,
  checkIn,
  checkOut,
  nights,
  guests,
  cleaningFee,
  serviceFee,
  totalPaid,
  onClose,
}: CheckoutModalProps) {
  const router = useRouter();
  const { addBooking } = useAirbnb();
  const [paymentMethod, setPaymentMethod] = useState<"Card" | "UPI">("Card");
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [upiId, setUpiId] = useState("guest@okaxis");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const totalGuests = guests.adults + guests.children;

  const handleConfirmAndPay = async () => {
    setIsProcessing(true);
    try {
      await addBooking({
        listingId: listing.id,
        checkIn: format(checkIn, "yyyy-MM-dd"),
        checkOut: format(checkOut, "yyyy-MM-dd"),
        guestsCount: totalGuests,
        totalPrice: totalPaid,
        paymentMethod,
      });

      toast.success("Booking Confirmed!", {
        description: `Your stay in ${listing.location} is booked for ${nights} ${
          nights === 1 ? "night" : "nights"
        }.`,
      });
      onClose();
      router.push("/trips");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not complete reservation"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="w-full max-w-[620px] bg-white rounded-2xl border border-[#DDDDDD] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBEBEB]">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-[#F7F7F7] text-[#222222] cursor-pointer"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
          <h2
            id="checkout-modal-title"
            className="text-base font-bold text-[#222222]"
          >
            Confirm and pay
          </h2>
          <span className="w-8" />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Trip Summary Card */}
          <div className="flex gap-4 p-4 rounded-xl border border-[#DDDDDD] bg-[#FAFAFA]">
            <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#EBEBEB]">
              <Image
                src={listing.images[0]}
                alt={listing.title}
                fill
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#717171]">{listing.propertyType}</p>
                <h3 className="text-sm font-semibold text-[#222222] line-clamp-2">
                  {listing.title}
                </h3>
                <p className="text-xs text-[#717171] mt-0.5">
                  {listing.location}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-[#222222]">
                <Star className="w-3.5 h-3.5 fill-[#222222]" />
                <span>{listing.rating.toFixed(2)}</span>
                <span className="text-[#717171]">
                  ({listing.reviewCount} reviews)
                </span>
              </div>
            </div>
          </div>

          {/* Your Trip Details */}
          <div className="grid grid-cols-2 gap-4 text-sm border-b border-[#EBEBEB] pb-5">
            <div>
              <p className="font-semibold text-[#222222]">Dates</p>
              <p className="text-[#717171] mt-0.5">
                {format(checkIn, "d MMM yyyy")} –{" "}
                {format(checkOut, "d MMM yyyy")}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#222222]">Guests</p>
              <p className="text-[#717171] mt-0.5">
                {totalGuests} {totalGuests === 1 ? "guest" : "guests"} (
                {guests.adults} adults
                {guests.children > 0 ? `, ${guests.children} children` : ""})
              </p>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <h3 className="text-base font-semibold text-[#222222] mb-3">
              Pay with
            </h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                type="button"
                onClick={() => setPaymentMethod("Card")}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                  paymentMethod === "Card"
                    ? "border-[#222222] bg-[#F7F7F7] text-[#222222]"
                    : "border-[#DDDDDD] text-[#717171] hover:border-[#222222]"
                }`}
              >
                <CreditCard className="w-4 h-4" />
                Credit / Debit Card
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("UPI")}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                  paymentMethod === "UPI"
                    ? "border-[#222222] bg-[#F7F7F7] text-[#222222]"
                    : "border-[#DDDDDD] text-[#717171] hover:border-[#222222]"
                }`}
              >
                <Smartphone className="w-4 h-4" />
                UPI (GPay / PhonePe)
              </button>
            </div>

            {paymentMethod === "Card" ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-[#DDDDDD] px-3.5 py-2.5">
                  <label className="block text-[11px] font-semibold uppercase text-[#717171]">
                    Card number (Mock)
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full text-sm text-[#222222] focus:outline-none mt-0.5"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#DDDDDD] px-3.5 py-2.5">
                    <label className="block text-[11px] font-semibold uppercase text-[#717171]">
                      Expiry
                    </label>
                    <input
                      type="text"
                      defaultValue="09/29"
                      className="w-full text-sm text-[#222222] focus:outline-none mt-0.5"
                    />
                  </div>
                  <div className="rounded-xl border border-[#DDDDDD] px-3.5 py-2.5">
                    <label className="block text-[11px] font-semibold uppercase text-[#717171]">
                      CVV
                    </label>
                    <input
                      type="password"
                      defaultValue="123"
                      className="w-full text-sm text-[#222222] focus:outline-none mt-0.5"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#DDDDDD] px-3.5 py-2.5">
                <label className="block text-[11px] font-semibold uppercase text-[#717171]">
                  UPI ID (Mock)
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="w-full text-sm text-[#222222] focus:outline-none mt-0.5"
                />
              </div>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="border-t border-[#EBEBEB] pt-4 space-y-2 text-sm">
            <h3 className="text-base font-semibold text-[#222222] mb-2">
              Price details
            </h3>
            <div className="flex justify-between text-[#222222]">
              <span>
                {formatINR(listing.pricePerNight)} × {nights}{" "}
                {nights === 1 ? "night" : "nights"}
              </span>
              <span>{formatINR(listing.pricePerNight * nights)}</span>
            </div>
            <div className="flex justify-between text-[#222222]">
              <span>Cleaning fee</span>
              <span>{formatINR(cleaningFee)}</span>
            </div>
            <div className="flex justify-between text-[#222222]">
              <span>Airbnb service fee</span>
              <span>{formatINR(serviceFee)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#EBEBEB] font-bold text-base text-[#222222]">
              <span>Total (INR)</span>
              <span>{formatINR(totalPaid)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#EBEBEB] bg-white flex items-center justify-between gap-4">
          <span className="hidden sm:flex items-center gap-1.5 text-xs text-[#717171]">
            <Lock className="w-3.5 h-3.5" />
            Mocked secure checkout
          </span>
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleConfirmAndPay}
            className="flex-1 sm:flex-none px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white font-semibold text-sm transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            {isProcessing ? "Confirming..." : `Confirm and Pay ${formatINR(totalPaid)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
