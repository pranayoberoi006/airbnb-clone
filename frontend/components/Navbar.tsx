"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Heart,
  LayoutDashboard,
  Luggage,
  MapPin,
  Menu,
  Minus,
  Plus,
  Search,
  User,
  X,
} from "lucide-react";
import { DayPicker, DateRange } from "react-day-picker";
import { format } from "date-fns";
import { toast } from "sonner";
import { useAirbnb } from "@/context/AirbnbContext";
import { DateRangeFilter, ExploreTab, GuestCount } from "@/types";

interface NavbarProps {
  location?: string;
  dateRange?: DateRangeFilter;
  guests?: GuestCount;
  onSearchSubmit?: (params: {
    location: string;
    dateRange: DateRangeFilter;
    guests: GuestCount;
  }) => void;
  onResetHome?: () => void;
  compact?: boolean;
}

const DEFAULT_DATE_RANGE: DateRangeFilter = {};
const DEFAULT_GUESTS: GuestCount = { adults: 0, children: 0 };

const POPULAR_DESTINATIONS = [
  "Manali, India",
  "Goa, India",
  "Udaipur, India",
  "Coorg, India",
  "Bali, Indonesia",
  "Kyoto, Japan",
];

type SearchTab = "location" | "dates" | "guests";

function GlobeIllustIcon() {
  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id="globeGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF4D2" />
          <stop offset="55%" stopColor="#E6C37A" />
          <stop offset="100%" stopColor="#B8893A" />
        </radialGradient>
      </defs>
      {/* Stand */}
      <path d="M12 31h12M18 27v4" stroke="#7A5C2E" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M9.5 10.5A12 12 0 0 1 26.5 27.5" fill="none" stroke="#8C6D3F" strokeWidth="2" strokeLinecap="round" />
      {/* Sphere */}
      <circle cx="18" cy="16" r="9.5" fill="url(#globeGrad)" stroke="#9C7838" strokeWidth="1.2" />
      {/* Continents */}
      <path d="M14 11c1.8-.5 3.5.4 3.2 2-.2 1.2-1.8 1.5-2 2.8-.2 1.1.8 2 .2 3.2-.6 1.2-2.2 1-3-.2-.8-1.2-.5-3.4.3-5.2.4-1 .8-2.2 1.3-2.6z" fill="#6F9A5B" opacity="0.85" />
      <path d="M21 12c1.5.5 2.8 2 2.4 3.8-.3 1.4-1.8 2-2.8 1.4-.9-.6-.8-2-.5-3.2.2-.8.4-1.7.9-2z" fill="#6F9A5B" opacity="0.85" />
    </svg>
  );
}

function HouseIllustIcon() {
  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
      {/* Tree */}
      <rect x="27" y="21" width="2.2" height="8" rx="1" fill="#7C5338" />
      <circle cx="28.1" cy="17.5" r="5" fill="#4CAF50" />
      <circle cx="26.5" cy="16.5" r="2.2" fill="#81C784" />
      {/* House Base */}
      <rect x="7" y="16" width="18" height="13" rx="1.5" fill="#F5F5F5" stroke="#D1D1D1" strokeWidth="1" />
      {/* Roof */}
      <path d="M4.5 17L16 7.5L27.5 17H4.5Z" fill="#FF385C" stroke="#D92347" strokeWidth="1" strokeLinejoin="round" />
      {/* Chimney */}
      <rect x="20.5" y="9" width="3" height="5" rx="0.5" fill="#C92A4A" />
      {/* Door & Window */}
      <rect x="14" y="21" width="4" height="8" rx="0.8" fill="#5D4037" />
      <rect x="9" y="19.5" width="3.5" height="3.5" rx="0.6" fill="#90CAF9" stroke="#64B5F6" strokeWidth="0.7" />
    </svg>
  );
}

function BalloonIllustIcon() {
  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="balloonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF6B4A" />
          <stop offset="100%" stopColor="#E31C5F" />
        </linearGradient>
      </defs>
      {/* Ropes */}
      <line x1="15" y1="24" x2="16" y2="27.5" stroke="#8D6E63" strokeWidth="1.2" />
      <line x1="21" y1="24" x2="20" y2="27.5" stroke="#8D6E63" strokeWidth="1.2" />
      {/* Basket */}
      <rect x="14.5" y="27.5" width="7" height="4.5" rx="1" fill="#A16B47" stroke="#6D4C41" strokeWidth="0.9" />
      {/* Balloon */}
      <path d="M18 4C11.5 4 8 9 8 14.2C8 19.3 12.8 23.2 15 24.5H21C23.2 23.2 28 19.3 28 14.2C28 9 24.5 4 18 4Z" fill="url(#balloonGrad)" />
      {/* Stripes */}
      <path d="M18 4C15 7.5 14.2 12 14.2 15.5C14.2 19.5 15.5 22.8 16.5 24.5H19.5C20.5 22.8 21.8 19.5 21.8 15.5C21.8 12 21 7.5 18 4Z" fill="#FFB74D" opacity="0.9" />
    </svg>
  );
}

function BellIllustIcon() {
  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="bellGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5F7FA" />
          <stop offset="55%" stopColor="#C3CBD4" />
          <stop offset="100%" stopColor="#7C8794" />
        </linearGradient>
      </defs>
      {/* Top Knob */}
      <circle cx="18" cy="10.5" r="2.2" fill="#9AA5B1" />
      <rect x="16.8" y="12" width="2.4" height="2" fill="#7C8794" />
      {/* Dome */}
      <path d="M7.5 24.5C7.5 18.2 12.2 13.5 18 13.5C23.8 13.5 28.5 18.2 28.5 24.5H7.5Z" fill="url(#bellGrad)" stroke="#7C8794" strokeWidth="1" />
      {/* Highlight */}
      <path d="M11.5 21.5C12.2 18.5 14.2 16.5 16.8 15.8" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      {/* Base */}
      <rect x="5.5" y="24.5" width="25" height="4" rx="1.5" fill="#3E4C59" />
    </svg>
  );
}

export default function Navbar({
  location = "",
  dateRange = DEFAULT_DATE_RANGE,
  guests = DEFAULT_GUESTS,
  onSearchSubmit,
  onResetHome,
  compact = false,
}: NavbarProps) {
  const router = useRouter();
  const {
    isHostMode,
    toggleHostMode,
    setGuestMode,
    wishlistedIds,
    bookings,
    openComingSoon,
  } = useAirbnb();

  const [activeExploreTab, setActiveExploreTab] = useState<ExploreTab>("all");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeSearchTab, setActiveSearchTab] = useState<SearchTab>("location");
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [draftLocation, setDraftLocation] = useState(location);
  const [draftDates, setDraftDates] = useState<DateRange | undefined>(
    dateRange.from ? { from: dateRange.from, to: dateRange.to } : undefined
  );
  const [draftGuests, setDraftGuests] = useState<GuestCount>(guests);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const dateFromTime = dateRange.from?.getTime();
  const dateToTime = dateRange.to?.getTime();
  const guestsAdults = guests.adults;
  const guestsChildren = guests.children;

  useEffect(() => {
    setDraftLocation(location);
    setDraftDates(
      dateFromTime
        ? {
            from: new Date(dateFromTime),
            to: dateToTime ? new Date(dateToTime) : undefined,
          }
        : undefined
    );
    setDraftGuests({ adults: guestsAdults, children: guestsChildren });
  }, [location, dateFromTime, dateToTime, guestsAdults, guestsChildren]);

  useEffect(() => {
    let rafId: number | null = null;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    function applyScrollState() {
      const y = window.scrollY;
      setIsScrolled((prev) => {
        if (!prev && y > 48) return true;
        if (prev && y < 24) return false;
        return prev;
      });
      rafId = null;
    }

    function handleScroll() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyScrollState);
      }
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        const y = window.scrollY;
        setIsScrolled(y >= 36);
      }, 100);
    }

    applyScrollState();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (idleTimer) clearTimeout(idleTimer);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const totalGuests = guests.adults + guests.children;
  const draftTotalGuests = draftGuests.adults + draftGuests.children;

  const dateLabel =
    dateRange.from && dateRange.to
      ? `${format(dateRange.from, "d MMM")} – ${format(dateRange.to, "d MMM")}`
      : dateRange.from
      ? format(dateRange.from, "d MMM")
      : "Add dates";

  const guestLabel =
    totalGuests > 0
      ? `${totalGuests} ${totalGuests === 1 ? "guest" : "guests"}`
      : "Add guests";

  const handleApplySearch = () => {
    if (onSearchSubmit) {
      onSearchSubmit({
        location: draftLocation,
        dateRange: {
          from: draftDates?.from,
          to: draftDates?.to,
        },
        guests: draftGuests,
      });
    } else {
      const q = draftLocation.trim()
        ? `?location=${encodeURIComponent(draftLocation.trim())}`
        : "";
      router.push(`/${q}`);
    }
    setIsSearchOpen(false);
  };

  const handleClearSearch = () => {
    setDraftLocation("");
    setDraftDates(undefined);
    setDraftGuests({ adults: 0, children: 0 });
    if (onSearchSubmit) {
      onSearchSubmit({
        location: "",
        dateRange: {},
        guests: { adults: 0, children: 0 },
      });
    }
    setIsSearchOpen(false);
  };

  const updateGuest = (type: "adults" | "children", delta: number) => {
    setDraftGuests((prev) => {
      const nextValue = Math.max(0, prev[type] + delta);
      if (type === "children" && delta > 0 && prev.adults === 0) {
        return { adults: 1, children: nextValue };
      }
      return { ...prev, [type]: nextValue };
    });
  };

  const handleExploreTabClick = (tab: ExploreTab) => {
    if (tab === "experiences") {
      openComingSoon(
        "Airbnb Experiences",
        "Curated local activities, culinary walks, and cultural adventures led by passionate hosts are launching soon."
      );
      return;
    }
    if (tab === "services") {
      openComingSoon(
        "Airbnb Services",
        "Private chefs, airport transfers, spa treatments, and personalized stay services are coming soon."
      );
      return;
    }
    setActiveExploreTab(tab);
  };

  const handleHostSwitchClick = () => {
    if (!isHostMode) {
      toggleHostMode();
      router.push("/hosting");
    } else {
      toggleHostMode();
      router.push("/");
    }
  };

  const showCompactPill = !compact && isScrolled;

  const handleCompactPillClick = (tab: SearchTab) => {
    setActiveSearchTab(tab);
    setIsSearchOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {!compact && <div className="h-[142px] sm:h-[148px] w-full shrink-0" aria-hidden="true" />}
      <header
        className={`${
          compact ? "sticky top-0" : "fixed top-0 inset-x-0"
        } z-40 w-full bg-white border-b border-[#EBEBEB] transition-all duration-200`}
      >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        {/* Top Row: Logo | (Illustrated Tabs OR Compact Scrolled Pill) | Become a host + 2 Circular Buttons */}
        <div className="flex items-center justify-between h-16 sm:h-[74px] gap-4">
          {/* Left: Exact Airbnb Bélo Icon + Geometric Wordmark */}
          <Link
            href="/"
            onClick={() => {
              setGuestMode();
              setActiveExploreTab("all");
              setIsSearchOpen(false);
              setIsProfileOpen(false);
              onResetHome?.();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-1.5 shrink-0 focus:outline-none group"
            aria-label="Airbnb Home"
          >
            <svg
              viewBox="0 0 32 32"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="w-8 h-8 fill-[#FF385C] transition-transform duration-200 group-hover:scale-105 shrink-0"
            >
              <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.54 7.1 14.836l.145.353c.667 1.591.91 2.472.96 3.396l.01.415.001.228c0 4.062-2.877 6.478-6.357 6.478-2.224 0-4.556-1.258-6.709-3.386l-.257-.26-.172-.179h-.011l-.176.185c-2.044 2.1-4.267 3.42-6.414 3.615l-.28.019-.267.006C5.377 31 2.5 28.584 2.5 24.522l.005-.469c.026-.928.23-1.768.83-3.244l.216-.524c.966-2.298 6.083-12.989 7.707-16.034C12.537 1.963 13.992 1 16 1zm0 2c-1.239 0-2.053.539-2.987 2.21l-.523 1.008c-1.926 3.776-6.06 12.43-7.031 14.692l-.345.836c-.427 1.071-.573 1.655-.605 2.24l-.009.33v.206c0 2.938 1.984 4.478 4.357 4.478 1.662 0 3.635-1.157 5.654-3.337l.298-.327c.29-.322.58-.65.87-.978l.31-.355.31.355c.29.328.58.656.87.978l.298.327c2.019 2.18 3.992 3.337 5.654 3.337 2.373 0 4.357-1.54 4.357-4.478v-.206c-.013-.692-.155-1.335-.614-2.57l-.345-.836c-.971-2.262-5.105-10.916-7.031-14.692l-.523-1.008C18.053 3.539 17.239 3 16 3zm0 11.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
            </svg>
            <svg
              viewBox="0 0 70 24"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="hidden md:block h-[22px] w-auto fill-[#FF385C]"
            >
              {/* a */}
              <path d="M10.4 7.3v1.4C9.5 7.6 8.2 7 6.6 7 3.1 7 .6 9.8.6 13.5S3.1 20 6.6 20c1.6 0 2.9-.6 3.8-1.7v1.4h2.5V7.3h-2.5zm-3.6 10.3c-2.2 0-3.7-1.7-3.7-4.1s1.5-4.1 3.7-4.1 3.7 1.7 3.7 4.1-1.5 4.1-3.7 4.1z" />
              {/* i */}
              <circle cx="17.1" cy="3.6" r="1.6" />
              <rect x="15.8" y="7.3" width="2.6" height="12.4" rx="0.4" />
              {/* r */}
              <path d="M26.9 7c-1.5 0-2.7.7-3.3 1.9V7.3h-2.5v12.4h2.6v-6.4c0-2.3 1.2-3.7 3.1-3.7.4 0 .8.1 1.1.2V7.2c-.3-.1-.7-.2-1-.2z" />
              {/* b */}
              <path d="M35.8 7c-1.6 0-2.9.6-3.8 1.7V1.8h-2.6v17.9H32v-1.4c.9 1.1 2.2 1.7 3.8 1.7 3.5 0 6-2.8 6-6.5S39.3 7 35.8 7zm-.5 10.6c-2.2 0-3.7-1.7-3.7-4.1s1.5-4.1 3.7-4.1 3.7 1.7 3.7 4.1-1.5 4.1-3.7 4.1z" />
              {/* n */}
              <path d="M49.9 7c-1.6 0-2.9.7-3.6 1.8V7.3h-2.5v12.4h2.6v-6.6c0-2.2 1.2-3.6 3-3.6 1.7 0 2.7 1.1 2.7 3.1v7.1h2.6v-7.6c0-3.2-1.8-5.1-4.8-5.1z" />
              {/* b */}
              <path d="M63.4 7c-1.6 0-2.9.6-3.8 1.7V1.8H57v17.9h2.6v-1.4c.9 1.1 2.2 1.7 3.8 1.7 3.5 0 6-2.8 6-6.5S66.9 7 63.4 7zm-.5 10.6c-2.2 0-3.7-1.7-3.7-4.1s1.5-4.1 3.7-4.1 3.7 1.7 3.7 4.1-1.5 4.1-3.7 4.1z" />
            </svg>
          </Link>

          {/* Center: Smoothly Morphing Illustrated Tabs <-> Compact Scrolled Pill */}
          <div className="flex relative flex-1 items-center justify-center h-full">
            {/* Compact Scrolled Pill (glides up into center on scroll) */}
            <div
              className={`absolute flex items-center rounded-full border border-[#DDDDDD] bg-white py-1.5 pl-3 pr-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                showCompactPill
                  ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
                  : "opacity-0 translate-y-4 scale-105 pointer-events-none"
              }`}
            >
              <button
                type="button"
                onClick={() => handleCompactPillClick("location")}
                className="flex items-center gap-2 pr-3 text-sm font-semibold text-[#222222] cursor-pointer"
              >
                <span className="w-6 h-6 flex items-center justify-center scale-75">
                  <HouseIllustIcon />
                </span>
                <span className="truncate max-w-[110px]">
                  {location ? location.split(",")[0] : "Anywhere"}
                </span>
              </button>

              <span className="h-5 w-px bg-[#DDDDDD]" />

              <button
                type="button"
                onClick={() => handleCompactPillClick("dates")}
                className="px-3 text-sm font-semibold text-[#222222] cursor-pointer whitespace-nowrap"
              >
                {dateRange.from ? dateLabel : "Anytime"}
              </button>

              <span className="h-5 w-px bg-[#DDDDDD]" />

              <button
                type="button"
                onClick={() => handleCompactPillClick("guests")}
                className="px-3 text-sm text-[#717171] cursor-pointer whitespace-nowrap"
              >
                {guestLabel}
              </button>

              <button
                type="button"
                onClick={() => handleCompactPillClick("location")}
                className="w-8 h-8 rounded-full bg-[#FF385C] hover:bg-[#E31C5F] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                aria-label="Open search"
              >
                <Search className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>

            {/* Illustrated Tabs (glides slightly up & fades out on scroll) */}
            <nav
              aria-label="Explore categories"
              className={`hidden lg:flex items-center gap-6 xl:gap-8 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                showCompactPill
                  ? "opacity-0 -translate-y-3 scale-95 pointer-events-none"
                  : "opacity-100 translate-y-0 scale-100 pointer-events-auto"
              }`}
            >
              {[
                { id: "all" as const, label: "All", Icon: GlobeIllustIcon },
                { id: "homes" as const, label: "Homes", Icon: HouseIllustIcon },
                {
                  id: "experiences" as const,
                  label: "Experiences",
                  Icon: BalloonIllustIcon,
                },
                {
                  id: "services" as const,
                  label: "Services",
                  Icon: BellIllustIcon,
                },
              ].map((tab) => {
                const Icon = tab.Icon;
                const isActive = activeExploreTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleExploreTabClick(tab.id)}
                    className={`flex items-center gap-2 py-2 border-b-[2.5px] text-sm transition-all cursor-pointer group ${
                      isActive
                        ? "border-[#222222] font-semibold text-[#222222]"
                        : "border-transparent font-medium text-[#717171] hover:text-[#222222]"
                    }`}
                  >
                    <span className="transition-transform duration-200 group-hover:scale-110">
                      <Icon />
                    </span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Become a host / Switch to travelling + 2 Circular Buttons (User + Menu) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleHostSwitchClick}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                isHostMode
                  ? "bg-[#222222] text-white hover:bg-[#333333]"
                  : "text-[#222222] hover:bg-gray-100"
              }`}
            >
              {isHostMode ? "Switch to travelling" : "Become a host"}
            </button>

            {/* User Profile Circular Button + Hamburger Menu Circular Button */}
            <div ref={profileRef} className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-[#222222] transition-colors cursor-pointer"
                aria-label="User profile"
              >
                <User className="w-4 h-4 stroke-[2]" />
              </button>

              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-[#222222] transition-colors cursor-pointer"
                aria-label="User menu"
              >
                <Menu className="w-4 h-4 stroke-[2]" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-[calc(100%+10px)] w-60 bg-white rounded-2xl border border-[#DDDDDD] shadow-xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-[#EEEEEE]">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#717171]">
                      {isHostMode ? "Host Mode Active" : "Guest Account"}
                    </p>
                  </div>

                  <Link
                    href="/trips"
                    onClick={() => setIsProfileOpen(false)}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-[#222222] hover:bg-[#F7F7F7] transition-colors text-left"
                  >
                    <span className="flex items-center gap-3">
                      <Luggage className="w-4 h-4 text-[#717171]" />
                      My Trips
                    </span>
                    {bookings.length > 0 && (
                      <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#222222] text-white">
                        {bookings.length}
                      </span>
                    )}
                  </Link>

                  <Link
                    href="/wishlists"
                    onClick={() => setIsProfileOpen(false)}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-[#222222] hover:bg-[#F7F7F7] transition-colors text-left"
                  >
                    <span className="flex items-center gap-3">
                      <Heart className="w-4 h-4 text-[#FF385C]" />
                      Wishlists
                    </span>
                    {wishlistedIds.length > 0 && (
                      <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#FF385C]/10 text-[#FF385C]">
                        {wishlistedIds.length}
                      </span>
                    )}
                  </Link>

                  <Link
                    href="/hosting"
                    onClick={() => {
                      setIsProfileOpen(false);
                      if (!isHostMode) toggleHostMode();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[#222222] hover:bg-[#F7F7F7] transition-colors text-left"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#717171]" />
                    Host Dashboard
                  </Link>

                  <div className="sm:hidden border-t border-[#EEEEEE] mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        handleHostSwitchClick();
                      }}
                      className="w-full px-4 py-2.5 text-sm font-semibold text-[#FF385C] hover:bg-[#F7F7F7] text-left cursor-pointer"
                    >
                      {isHostMode ? "Switch to travelling" : "Become a host"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Second Row: Elevated 2-Line Airbnb Pill Search Bar (smoothly morphs & collapses on scroll) */}
        {!compact && (
          <div
            ref={searchContainerRef}
            className="relative flex justify-center"
          >
            <div
              className={`w-full flex justify-center overflow-hidden transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top will-change-transform ${
                showCompactPill
                  ? "max-h-0 opacity-0 -translate-y-4 scale-95 pb-0 pointer-events-none"
                  : "max-h-[88px] opacity-100 translate-y-0 scale-100 pb-4 pointer-events-auto"
              }`}
            >
              <div className="flex items-center w-full max-w-[850px] rounded-full border border-[#DDDDDD] bg-white shadow-[0_3px_12px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] transition-shadow duration-200">
              {/* Segment 1: Where */}
              <button
                type="button"
                onClick={() => {
                  setActiveSearchTab("location");
                  setIsSearchOpen(true);
                }}
                className={`flex-1 min-w-0 text-left px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-full transition-colors cursor-pointer ${
                  isSearchOpen && activeSearchTab === "location"
                    ? "bg-[#EBEBEB]"
                    : "hover:bg-[#F7F7F7]"
                }`}
              >
                <span className="block text-[11px] sm:text-xs font-bold text-[#222222]">
                  Where
                </span>
                <span
                  className={`block text-xs sm:text-sm truncate ${
                    location ? "font-medium text-[#222222]" : "text-[#717171]"
                  }`}
                >
                  {location || "Search destinations"}
                </span>
              </button>

              <span className="h-7 sm:h-8 w-px bg-[#DDDDDD] shrink-0" />

              {/* Segment 2: When */}
              <button
                type="button"
                onClick={() => {
                  setActiveSearchTab("dates");
                  setIsSearchOpen(true);
                }}
                className={`flex-1 min-w-0 text-left px-3 sm:px-6 py-2 sm:py-2.5 rounded-full transition-colors cursor-pointer ${
                  isSearchOpen && activeSearchTab === "dates"
                    ? "bg-[#EBEBEB]"
                    : "hover:bg-[#F7F7F7]"
                }`}
              >
                <span className="block text-[11px] sm:text-xs font-bold text-[#222222]">
                  When
                </span>
                <span
                  className={`block text-xs sm:text-sm truncate ${
                    dateRange.from
                      ? "font-medium text-[#222222]"
                      : "text-[#717171]"
                  }`}
                >
                  {dateLabel}
                </span>
              </button>

              <span className="h-7 sm:h-8 w-px bg-[#DDDDDD] shrink-0" />

              {/* Segment 3: Who + Coral Search Button */}
              <div
                className={`flex items-center justify-between flex-1 min-w-0 pl-3 sm:pl-6 pr-1.5 sm:pr-2 py-1.5 rounded-full transition-colors ${
                  isSearchOpen && activeSearchTab === "guests"
                    ? "bg-[#EBEBEB]"
                    : "hover:bg-[#F7F7F7]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveSearchTab("guests");
                    setIsSearchOpen(true);
                  }}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <span className="block text-[11px] sm:text-xs font-bold text-[#222222]">
                    Who
                  </span>
                  <span
                    className={`block text-xs sm:text-sm truncate ${
                      totalGuests > 0
                        ? "font-medium text-[#222222]"
                        : "text-[#717171]"
                    }`}
                  >
                    {guestLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSearchOpen((prev) => !prev)}
                  className="flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#FF385C] hover:bg-[#E31C5F] text-white shrink-0 transition-colors cursor-pointer shadow-sm"
                  aria-label="Search stays"
                >
                  <Search className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
              </div>
            </div>

            {/* Interactive Search Popover */}
            {isSearchOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+4px)] w-[calc(100vw-2rem)] sm:w-[580px] md:w-[680px] bg-white rounded-3xl border border-[#DDDDDD] shadow-2xl p-5 z-50">
                <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveSearchTab("location")}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                        activeSearchTab === "location"
                          ? "bg-[#222222] text-white"
                          : "bg-[#F7F7F7] text-[#222222] hover:bg-[#EBEBEB]"
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      Where
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSearchTab("dates")}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                        activeSearchTab === "dates"
                          ? "bg-[#222222] text-white"
                          : "bg-[#F7F7F7] text-[#222222] hover:bg-[#EBEBEB]"
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      When
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSearchTab("guests")}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                        activeSearchTab === "guests"
                          ? "bg-[#222222] text-white"
                          : "bg-[#F7F7F7] text-[#222222] hover:bg-[#EBEBEB]"
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      Who
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(false)}
                    className="p-1.5 rounded-full hover:bg-[#F7F7F7] text-[#717171] cursor-pointer"
                    aria-label="Close search popover"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {activeSearchTab === "location" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#717171] mb-1.5">
                        Search destinations
                      </label>
                      <div className="relative">
                        <Search className="w-4 h-4 text-[#717171] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={draftLocation}
                          onChange={(e) => setDraftLocation(e.target.value)}
                          placeholder="Search Manali, Goa, Udaipur, Santorini..."
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DDDDDD] text-sm text-[#222222] placeholder:text-[#717171] focus:outline-none focus:border-[#222222]"
                          autoFocus
                        />
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#717171] mb-2">
                        Popular destinations
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {POPULAR_DESTINATIONS.map((dest) => (
                          <button
                            key={dest}
                            type="button"
                            onClick={() => {
                              setDraftLocation(dest);
                              setActiveSearchTab("dates");
                            }}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                              draftLocation === dest
                                ? "border-[#222222] bg-[#F7F7F7] text-[#222222]"
                                : "border-[#DDDDDD] hover:border-[#222222] text-[#222222]"
                            }`}
                          >
                            <MapPin className="w-3.5 h-3.5 text-[#FF385C] shrink-0" />
                            <span className="truncate">{dest}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeSearchTab === "dates" && (
                  <div className="airbnb-day-picker flex flex-col items-center">
                    <DayPicker
                      mode="range"
                      selected={draftDates}
                      onSelect={setDraftDates}
                      numberOfMonths={1}
                      disabled={{ before: new Date() }}
                    />
                    {draftDates?.from && (
                      <p className="text-xs text-[#717171] mt-1">
                        Selected:{" "}
                        <span className="font-semibold text-[#222222]">
                          {format(draftDates.from, "d MMM yyyy")}
                          {draftDates.to
                            ? ` – ${format(draftDates.to, "d MMM yyyy")}`
                            : ""}
                        </span>
                      </p>
                    )}
                  </div>
                )}

                {activeSearchTab === "guests" && (
                  <div className="divide-y divide-[#EEEEEE]">
                    <div className="flex items-center justify-between py-3.5">
                      <div>
                        <p className="text-sm font-semibold text-[#222222]">
                          Adults
                        </p>
                        <p className="text-xs text-[#717171]">
                          Ages 13 or above
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => updateGuest("adults", -1)}
                          disabled={draftGuests.adults === 0}
                          className="w-8 h-8 rounded-full border border-[#DDDDDD] flex items-center justify-center text-[#222222] disabled:opacity-30 hover:border-[#222222] cursor-pointer disabled:cursor-not-allowed"
                          aria-label="Decrease adults"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-medium">
                          {draftGuests.adults}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateGuest("adults", 1)}
                          className="w-8 h-8 rounded-full border border-[#DDDDDD] flex items-center justify-center text-[#222222] hover:border-[#222222] cursor-pointer"
                          aria-label="Increase adults"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between py-3.5">
                      <div>
                        <p className="text-sm font-semibold text-[#222222]">
                          Children
                        </p>
                        <p className="text-xs text-[#717171]">Ages 2–12</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => updateGuest("children", -1)}
                          disabled={draftGuests.children === 0}
                          className="w-8 h-8 rounded-full border border-[#DDDDDD] flex items-center justify-center text-[#222222] disabled:opacity-30 hover:border-[#222222] cursor-pointer disabled:cursor-not-allowed"
                          aria-label="Decrease children"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-medium">
                          {draftGuests.children}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateGuest("children", 1)}
                          className="w-8 h-8 rounded-full border border-[#DDDDDD] flex items-center justify-center text-[#222222] hover:border-[#222222] cursor-pointer"
                          aria-label="Increase children"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#EEEEEE]">
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="text-sm font-semibold text-[#222222] underline hover:text-[#717171] cursor-pointer"
                  >
                    Clear all
                  </button>
                  <button
                    type="button"
                    onClick={handleApplySearch}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF385C] hover:bg-[#E31C5F] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    Search
                    {draftTotalGuests > 0 ? ` (${draftTotalGuests})` : ""}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
    </>
  );
}
