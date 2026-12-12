"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: PaginationProps) {
  if (totalItems === 0) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Listings pagination"
      className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-10 pb-6 border-t border-[#EBEBEB] mt-10"
    >
      <p className="text-sm text-[#717171]">
        Showing page <span className="font-semibold text-[#222222]">{currentPage}</span>{" "}
        of <span className="font-semibold text-[#222222]">{totalPages}</span>{" "}
        ({totalItems} {totalItems === 1 ? "stay" : "stays"})
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="flex items-center gap-1 px-3.5 py-2 rounded-full border border-[#DDDDDD] text-sm font-medium text-[#222222] hover:border-[#222222] disabled:opacity-40 disabled:hover:border-[#DDDDDD] transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="flex items-center gap-1">
          {pages.map((page) => {
            const isActive = page === currentPage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={isActive ? "page" : undefined}
                className={`w-9 h-9 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#222222] text-white"
                    : "text-[#222222] hover:bg-[#F7F7F7]"
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="flex items-center gap-1 px-3.5 py-2 rounded-full border border-[#DDDDDD] text-sm font-medium text-[#222222] hover:border-[#222222] disabled:opacity-40 disabled:hover:border-[#DDDDDD] transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
}
