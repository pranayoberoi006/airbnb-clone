"use client";

import React from "react";
import { Sparkles, X } from "lucide-react";
import { useAirbnb } from "@/context/AirbnbContext";

export default function ComingSoonModal() {
  const { comingSoon, closeComingSoon } = useAirbnb();

  if (!comingSoon) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      onClick={closeComingSoon}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-[#DDDDDD] shadow-2xl p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeComingSoon}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#F7F7F7] text-[#222222] cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-[#FF385C]/10 text-[#FF385C] flex items-center justify-center mb-4">
          <Sparkles className="w-6 h-6" />
        </div>

        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F7F7F7] text-xs font-semibold text-[#717171] mb-2">
          Coming Soon
        </span>

        <h2
          id="coming-soon-title"
          className="text-xl font-bold text-[#222222] mb-2"
        >
          {comingSoon.title}
        </h2>
        <p className="text-sm text-[#717171] leading-relaxed mb-6">
          {comingSoon.description}
        </p>

        <button
          type="button"
          onClick={closeComingSoon}
          className="w-full py-3 rounded-xl bg-[#222222] hover:bg-black text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
