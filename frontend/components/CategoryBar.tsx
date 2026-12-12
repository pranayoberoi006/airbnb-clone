"use client";

import React, { useRef } from "react";
import {
  Castle,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gem,
  Home,
  Mountain,
  SlidersHorizontal,
  Tent,
  Tractor,
  Trees,
  Umbrella,
  Waves,
} from "lucide-react";
import { CategoryId, CategoryItem } from "@/types";

interface CategoryBarProps {
  categories: CategoryItem[];
  selectedCategory: CategoryId | null;
  activeFilterCount: number;
  onSelectCategory: (category: CategoryId | null) => void;
  onOpenFilters: () => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Flame,
  Umbrella,
  Home,
  Mountain,
  Gem,
  Trees,
  Tractor,
  Waves,
  Castle,
  Tent,
};

export default function CategoryBar({
  categories,
  selectedCategory,
  activeFilterCount,
  onSelectCategory,
  onOpenFilters,
}: CategoryBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = direction === "left" ? -320 : 320;
    scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <div className="relative z-30 bg-white border-b border-[#EBEBEB]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        <div className="flex items-center justify-between gap-4 py-3">
          {/* Scrollable Category Strip */}
          <div className="relative flex items-center flex-1 min-w-0">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              className="hidden md:flex items-center justify-center w-7 h-7 rounded-full border border-[#DDDDDD] bg-white shadow-sm hover:scale-105 transition-transform mr-2 shrink-0 cursor-pointer"
              aria-label="Scroll categories left"
            >
              <ChevronLeft className="w-4 h-4 text-[#222222]" />
            </button>

            <div
              ref={scrollRef}
              className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar scroll-smooth py-1"
            >
              {categories.map((cat) => {
                const IconComponent = ICON_MAP[cat.iconName] || Flame;
                const isActive = selectedCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      onSelectCategory(isActive ? null : cat.id)
                    }
                    className={`group flex flex-col items-center gap-1.5 pb-2 border-b-2 shrink-0 transition-all cursor-pointer ${
                      isActive
                        ? "border-[#222222] text-[#222222]"
                        : "border-transparent text-[#717171] hover:text-[#222222] hover:border-[#DDDDDD]"
                    }`}
                  >
                    <IconComponent
                      className={`w-6 h-6 transition-transform duration-150 group-hover:scale-105 ${
                        isActive ? "stroke-[2.2]" : "stroke-[1.75]"
                      }`}
                    />
                    <span
                      className={`text-xs whitespace-nowrap ${
                        isActive ? "font-semibold" : "font-medium"
                      }`}
                    >
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              className="hidden md:flex items-center justify-center w-7 h-7 rounded-full border border-[#DDDDDD] bg-white shadow-sm hover:scale-105 transition-transform ml-2 shrink-0 cursor-pointer"
              aria-label="Scroll categories right"
            >
              <ChevronRight className="w-4 h-4 text-[#222222]" />
            </button>
          </div>

          {/* Right: Filters Button */}
          <button
            type="button"
            onClick={onOpenFilters}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold shrink-0 transition-colors cursor-pointer ${
              activeFilterCount > 0
                ? "border-[#222222] bg-[#F7F7F7] text-[#222222]"
                : "border-[#DDDDDD] bg-white text-[#222222] hover:border-[#222222]"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#222222] text-white text-[11px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
