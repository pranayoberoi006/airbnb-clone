"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Globe } from "lucide-react";

type GetawayTab =
  | "Popular"
  | "Arts & culture"
  | "Beach"
  | "Mountains"
  | "Outdoors"
  | "Things to do";

interface DestinationItem {
  city: string;
  subtitle: string;
}

const GETAWAY_TABS: GetawayTab[] = [
  "Popular",
  "Arts & culture",
  "Beach",
  "Mountains",
  "Outdoors",
  "Things to do",
];

const GETAWAYS_BY_TAB: Record<GetawayTab, DestinationItem[]> = {
  Popular: [
    { city: "Cleveland", subtitle: "House rentals" },
    { city: "Amsterdam", subtitle: "House rentals" },
    { city: "Gulf Shores", subtitle: "Holiday rentals" },
    { city: "Kauai", subtitle: "Monthly Rentals" },
    { city: "Whistler", subtitle: "Monthly Rentals" },
    { city: "Philadelphia", subtitle: "Monthly Rentals" },
    { city: "Barcelona", subtitle: "Holiday rentals" },
    { city: "St. Petersburg", subtitle: "Villa rentals" },
    { city: "Tokyo", subtitle: "Villa rentals" },
    { city: "Galveston", subtitle: "Monthly Rentals" },
    { city: "Charlotte", subtitle: "Holiday rentals" },
    { city: "San Juan", subtitle: "Apartment rentals" },
    { city: "Raleigh", subtitle: "Apartment rentals" },
    { city: "Oahu", subtitle: "Flat rentals" },
    { city: "Kyoto", subtitle: "Monthly Rentals" },
    { city: "Charleston", subtitle: "Flat rentals" },
    { city: "Brooklyn", subtitle: "Flat rentals" },
    { city: "Manali", subtitle: "Chalet rentals" },
    { city: "Goa", subtitle: "Beachfront villas" },
    { city: "Udaipur", subtitle: "Haveli stays" },
    { city: "Jaipur", subtitle: "Heritage mansions" },
    { city: "London", subtitle: "Flat rentals" },
    { city: "Paris", subtitle: "Apartment rentals" },
  ],
  "Arts & culture": [
    { city: "Kyoto", subtitle: "Machiya townhouses" },
    { city: "Florence", subtitle: "Villa rentals" },
    { city: "Udaipur", subtitle: "Palace stays" },
    { city: "Jaipur", subtitle: "Sandstone havelis" },
    { city: "Vienna", subtitle: "Apartment rentals" },
    { city: "Prague", subtitle: "Historic flats" },
    { city: "Edinburgh", subtitle: "Stone cottages" },
    { city: "Kochi", subtitle: "Heritage homes" },
    { city: "Rome", subtitle: "Loft rentals" },
    { city: "Varanasi", subtitle: "Riverfront stays" },
    { city: "Athens", subtitle: "Terrace flats" },
    { city: "Lisbon", subtitle: "Tile-front homes" },
    { city: "Seville", subtitle: "Courtyard villas" },
    { city: "Pondicherry", subtitle: "French quarter stays" },
    { city: "Berlin", subtitle: "Designer lofts" },
    { city: "Madrid", subtitle: "Studio rentals" },
    { city: "Hampi", subtitle: "Boutique cottages" },
    { city: "Budapest", subtitle: "Danube apartments" },
  ],
  Beach: [
    { city: "Goa", subtitle: "Cliffside villas" },
    { city: "Varkala", subtitle: "Beach houses" },
    { city: "Santorini", subtitle: "Cave residences" },
    { city: "Bali", subtitle: "Oceanfront pavilions" },
    { city: "Maui", subtitle: "Condo rentals" },
    { city: "Alibaug", subtitle: "Pool villas" },
    { city: "Phuket", subtitle: "Seaside retreats" },
    { city: "Malibu", subtitle: "Beachfront homes" },
    { city: "Andaman", subtitle: "Island cottages" },
    { city: "Amalfi", subtitle: "Coastal villas" },
    { city: "Gokarna", subtitle: "Eco cabins" },
    { city: "Tulum", subtitle: "Jungle beach stays" },
    { city: "Pondicherry", subtitle: "Seaside lofts" },
    { city: "Nice", subtitle: "Riviera flats" },
    { city: "Kovalam", subtitle: "Palm cottages" },
    { city: "Cancun", subtitle: "Resort villas" },
    { city: "Diù", subtitle: "Coastal homes" },
    { city: "Ibiza", subtitle: "Finca rentals" },
  ],
  Mountains: [
    { city: "Manali", subtitle: "Cedar chalets" },
    { city: "Zermatt", subtitle: "Alpine lodges" },
    { city: "Munnar", subtitle: "Tea-garden A-frames" },
    { city: "Shimla", subtitle: "Pinewood cottages" },
    { city: "Mussoorie", subtitle: "Hilltop villas" },
    { city: "Aspen", subtitle: "Ski-in chalets" },
    { city: "Leh", subtitle: "Mountain homestays" },
    { city: "Darjeeling", subtitle: "Heritage bungalows" },
    { city: "Banff", subtitle: "Timber cabins" },
    { city: "Nainital", subtitle: "Lake-view cottages" },
    { city: "Kasol", subtitle: "Riverside cabins" },
    { city: "Chamonix", subtitle: "Chalet rentals" },
    { city: "Ooty", subtitle: "Nilgiri estates" },
    { city: "Gulmarg", subtitle: "Snow cottages" },
    { city: "Queenstown", subtitle: "Alpine homes" },
    { city: "Tirthan Valley", subtitle: "Stone cottages" },
    { city: "McLeod Ganj", subtitle: "Cedar lofts" },
    { city: "Kodaikanal", subtitle: "Forest cabins" },
  ],
  Outdoors: [
    { city: "Coorg", subtitle: "Coffee estate treehouses" },
    { city: "Rishikesh", subtitle: "Riverfront lofts" },
    { city: "Alleppey", subtitle: "Backwater houseboats" },
    { city: "Lonavala", subtitle: "Lagoon pool villas" },
    { city: "Wayanad", subtitle: "Rainforest cabins" },
    { city: "Jim Corbett", subtitle: "Safari lodges" },
    { city: "Chikmagalur", subtitle: "Plantation stays" },
    { city: "Ranthambore", subtitle: "Luxury tents" },
    { city: "Spiti Valley", subtitle: "Earthen homestays" },
    { city: "kabini", subtitle: "Riverside cottages" },
    { city: "Panchgani", subtitle: "Valley farmhouses" },
    { city: "Kaziranga", subtitle: "Eco lodges" },
    { city: "Jaisalmer", subtitle: "Desert camps" },
    { city: "Kumaon", subtitle: "Orchard cottages" },
    { city: "Mahabaleshwar", subtitle: "Strawberry farms" },
    { city: "Meghalaya", subtitle: "Bamboo treehouses" },
    { city: "Bandhavgarh", subtitle: "Forest villas" },
    { city: "Yercaud", subtitle: "Hilltop cabins" },
  ],
  "Things to do": [
    { city: "Ubud", subtitle: "Yoga & wellness retreats" },
    { city: "Kyoto", subtitle: "Tea ceremony stays" },
    { city: "Goa", subtitle: "Sunset sailing & villas" },
    { city: "Jaipur", subtitle: "Heritage food walks" },
    { city: "Manali", subtitle: "Paragliding & treks" },
    { city: "Rishikesh", subtitle: "Rafting & meditation" },
    { city: "Udaipur", subtitle: "Lake Pichola cruises" },
    { city: "Florence", subtitle: "Vineyard cooking" },
    { city: "Mumbai", subtitle: "Bandra studio stays" },
    { city: "Coorg", subtitle: "Coffee roasting tours" },
    { city: "Santorini", subtitle: "Caldera catamaran" },
    { city: "Alleppey", subtitle: "Canoe backwaters" },
    { city: "Zermatt", subtitle: "Glacier skiing" },
    { city: "Kochi", subtitle: "Spice market walks" },
    { city: "Varkala", subtitle: "Surfing & cliff stays" },
    { city: "Munnar", subtitle: "Tea estate trails" },
    { city: "London", subtitle: "West End & flats" },
    { city: "Tokyo", subtitle: "Izakaya & Shibuya" },
  ],
};

export default function Footer() {
  const [activeTab, setActiveTab] = useState<GetawayTab>("Popular");
  const [expanded, setExpanded] = useState(false);

  const items = GETAWAYS_BY_TAB[activeTab];
  const visibleItems = expanded ? items : items.slice(0, 17);

  return (
    <footer className="bg-[#F7F7F7] border-t border-[#DDDDDD] mt-auto pb-20 md:pb-0">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 pt-10 pb-8">
        {/* Inspiration for future getaways */}
        <section className="pb-10 border-b border-[#DDDDDD]">
          <h2 className="text-[22px] font-semibold text-[#222222] mb-4">
            Inspiration for future getaways
          </h2>

          {/* 6 Tabs */}
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-[#DDDDDD] mb-7">
            {GETAWAY_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setExpanded(false);
                  }}
                  className={`pb-3 text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#222222] font-semibold text-[#222222]"
                      : "border-transparent font-medium text-[#717171] hover:text-[#222222]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* 6-Column Destination Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-5">
            {visibleItems.map((item, idx) => (
              <Link
                key={`${item.city}-${idx}`}
                href={`/?location=${encodeURIComponent(item.city)}`}
                className="group block text-left"
              >
                <p className="text-sm font-semibold text-[#222222] group-hover:underline truncate">
                  {item.city}
                </p>
                <p className="text-sm text-[#717171] truncate">
                  {item.subtitle}
                </p>
              </Link>
            ))}

            {items.length > 17 && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="flex items-center gap-1 text-sm font-semibold text-[#222222] hover:underline self-start cursor-pointer"
              >
                <span>{expanded ? "Show less" : "Show more"}</span>
                {expanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </section>

        {/* 3 Columns: Support, Hosting, Airbnb */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-8 py-10 border-b border-[#DDDDDD] text-sm">
          <div>
            <h3 className="font-semibold text-[#222222] mb-3.5">Support</h3>
            <ul className="space-y-3 text-[#222222]">
              {[
                "Help Centre",
                "Get help with a safety issue",
                "AirCover",
                "Anti-discrimination",
                "Disability support",
                "Cancellation options",
                "Report neighbourhood concern",
              ].map((label) => (
                <li key={label}>
                  <span className="hover:underline cursor-pointer">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#222222] mb-3.5">Hosting</h3>
            <ul className="space-y-3 text-[#222222]">
              <li>
                <Link href="/hosting" className="hover:underline">
                  Airbnb your home
                </Link>
              </li>
              {[
                "Airbnb your hotel",
                "Airbnb your experience",
                "Airbnb your service",
                "AirCover for Hosts",
                "Hosting resources",
                "Community forum",
              ].map((label) => (
                <li key={label}>
                  <span className="hover:underline cursor-pointer">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-[#222222] mb-3.5">Airbnb</h3>
            <ul className="space-y-3 text-[#222222]">
              {[
                "2026 Summer Release",
                "Newsroom",
                "Careers",
                "Investors",
                "Refer a friend to try experiences",
                "Refer a friend to try services",
              ].map((label) => (
                <li key={label}>
                  <span className="hover:underline cursor-pointer">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Bottom Copyright & Locale Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#222222]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[#222222]">
            <span>© 2026 Airbnb, Inc.</span>
            <span>·</span>
            <span className="hover:underline cursor-pointer">Privacy</span>
            <span>·</span>
            <span className="hover:underline cursor-pointer">Terms</span>
            <span>·</span>
            <span className="hover:underline cursor-pointer">Sitemap</span>
            <span>·</span>
            <span className="hover:underline cursor-pointer">
              Company details
            </span>
          </div>

          <div className="flex items-center gap-5 font-semibold text-[#222222]">
            <span className="flex items-center gap-1.5 cursor-pointer hover:underline">
              <Globe className="w-4 h-4" />
              English (IN)
            </span>
            <span className="cursor-pointer hover:underline">₹ INR</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
