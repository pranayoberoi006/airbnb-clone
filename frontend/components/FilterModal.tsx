"use client";

import React, { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import {
  AMENITIES_LIST,
  DEFAULT_MAX_PRICE,
  DEFAULT_MIN_PRICE,
  PROPERTY_TYPES,
} from "@/lib/mockData";
import { Amenity, FilterState, PropertyType } from "@/types";

interface FilterModalProps {
  isOpen: boolean;
  filters: FilterState;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
}

export default function FilterModal({
  isOpen,
  filters,
  onClose,
  onApply,
}: FilterModalProps) {
  const [draft, setDraft] = useState<FilterState>(filters);

  useEffect(() => {
    if (isOpen) {
      setDraft(filters);
    }
  }, [isOpen, filters]);

  if (!isOpen) return null;

  const togglePropertyType = (type: PropertyType) => {
    setDraft((prev) => ({
      ...prev,
      propertyTypes: prev.propertyTypes.includes(type)
        ? prev.propertyTypes.filter((t) => t !== type)
        : [...prev.propertyTypes, type],
    }));
  };

  const toggleAmenity = (amenity: Amenity) => {
    setDraft((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleClearAll = () => {
    const reset: FilterState = {
      minPrice: DEFAULT_MIN_PRICE,
      maxPrice: DEFAULT_MAX_PRICE,
      propertyTypes: [],
      amenities: [],
    };
    setDraft(reset);
  };

  const handleApply = () => {
    onApply({
      ...draft,
      minPrice: Math.min(draft.minPrice, draft.maxPrice),
      maxPrice: Math.max(draft.minPrice, draft.maxPrice),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-modal-title"
    >
      <div className="w-full max-w-[560px] bg-white rounded-2xl shadow-2xl border border-[#DDDDDD] flex flex-col max-h-[88vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBEBEB]">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-[#F7F7F7] text-[#222222] cursor-pointer"
            aria-label="Close filters"
          >
            <X className="w-5 h-5" />
          </button>
          <h2
            id="filter-modal-title"
            className="text-base font-bold text-[#222222]"
          >
            Filters
          </h2>
          <span className="w-8" />
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {/* Price Range */}
          <section>
            <h3 className="text-lg font-semibold text-[#222222] mb-1">
              Price range
            </h3>
            <p className="text-sm text-[#717171] mb-4">
              Nightly prices before fees and taxes
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#DDDDDD] px-3.5 py-2.5 focus-within:border-[#222222]">
                <label
                  htmlFor="min-price"
                  className="block text-xs text-[#717171] mb-0.5"
                >
                  Minimum (₹)
                </label>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-[#222222]">₹</span>
                  <input
                    id="min-price"
                    type="number"
                    min={0}
                    max={100000}
                    step={500}
                    value={draft.minPrice}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        minPrice: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full text-sm font-medium text-[#222222] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#DDDDDD] px-3.5 py-2.5 focus-within:border-[#222222]">
                <label
                  htmlFor="max-price"
                  className="block text-xs text-[#717171] mb-0.5"
                >
                  Maximum (₹)
                </label>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-[#222222]">₹</span>
                  <input
                    id="max-price"
                    type="number"
                    min={500}
                    max={100000}
                    step={500}
                    value={draft.maxPrice}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        maxPrice: Number(e.target.value) || DEFAULT_MAX_PRICE,
                      }))
                    }
                    className="w-full text-sm font-medium text-[#222222] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Property Type */}
          <section>
            <h3 className="text-lg font-semibold text-[#222222] mb-1">
              Type of place
            </h3>
            <p className="text-sm text-[#717171] mb-4">
              Search rooms, entire homes, or shared stays
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PROPERTY_TYPES.map((type) => {
                const selected = draft.propertyTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => togglePropertyType(type)}
                    className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all cursor-pointer text-center ${
                      selected
                        ? "border-[#222222] bg-[#222222] text-white"
                        : "border-[#DDDDDD] bg-white text-[#222222] hover:border-[#222222]"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Amenities */}
          <section>
            <h3 className="text-lg font-semibold text-[#222222] mb-4">
              Amenities
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {AMENITIES_LIST.map((amenity) => {
                const checked = draft.amenities.includes(amenity);
                return (
                  <label
                    key={amenity}
                    onClick={() => toggleAmenity(amenity)}
                    className="flex items-center gap-3 py-1.5 cursor-pointer select-none group"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        checked
                          ? "bg-[#222222] border-[#222222] text-white"
                          : "border-[#B0B0B0] bg-white group-hover:border-[#222222]"
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                    <span className="text-sm text-[#222222]">{amenity}</span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#EBEBEB] bg-white">
          <button
            type="button"
            onClick={handleClearAll}
            className="text-sm font-semibold text-[#222222] underline hover:text-[#717171] cursor-pointer"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-6 py-3 rounded-xl bg-[#222222] hover:bg-black text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Show places
          </button>
        </div>
      </div>
    </div>
  );
}
