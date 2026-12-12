"use client";

import React, { useEffect, useMemo, useRef } from "react";
import type * as LeafletType from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatINR } from "@/lib/api";
import { Listing } from "@/types";

interface ListingsMapProps {
  listings: Listing[];
}

const CITY_COORDS: Record<string, [number, number]> = {
  manali: [32.2432, 77.1892],
  goa: [15.5937, 73.7429],
  udaipur: [24.5854, 73.7125],
  coorg: [12.3375, 75.8069],
  jaipur: [26.9124, 75.7873],
  alleppey: [9.4981, 76.3388],
  munnar: [10.0889, 77.0595],
  lonavala: [18.7557, 73.4091],
  varkala: [8.7379, 76.7163],
  shimla: [31.1048, 77.1734],
  mumbai: [19.076, 72.8777],
  rishikesh: [30.0869, 78.2676],
  santorini: [36.3932, 25.4615],
  bali: [-8.5069, 115.2625],
  zermatt: [46.0207, 7.7491],
  kyoto: [35.0116, 135.7681],
  florence: [43.7696, 11.2558],
};

function getListingCoords(listing: Listing, index: number): [number, number] {
  const loc = listing.location.toLowerCase();
  let base: [number, number] = [21.1458, 79.0882];

  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (loc.includes(city)) {
      base = coords;
      break;
    }
  }

  const angle = ((index * 137.5) % 360) * (Math.PI / 180);
  const radius = 0.035 + (index % 3) * 0.025;
  return [
    base[0] + Math.sin(angle) * radius,
    base[1] + Math.cos(angle) * radius,
  ];
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export default function ListingsMap({ listings }: ListingsMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletType.Map | null>(null);

  const mapped = useMemo(
    () =>
      listings.map((item, idx) => ({
        listing: item,
        coords: getListingCoords(item, idx),
      })),
    [listings]
  );

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      const container = containerRef.current;
      if (!container) return;

      const leafletModule = await import("leaflet");
      const L = (leafletModule.default ?? leafletModule) as typeof LeafletType;

      if (cancelled || !containerRef.current) return;

      // Clear any leftover Leaflet instance ID (React 19 Strict Mode double-mount guard)
      const el = containerRef.current as HTMLDivElement & {
        _leaflet_id?: number | null;
      };
      if (el._leaflet_id) {
        el._leaflet_id = null;
      }

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const map = L.map(containerRef.current, {
        center: [22.5, 78.9],
        zoom: 5,
        scrollWheelZoom: true,
        zoomAnimation: false,
      });
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(map);

      const bounds: LeafletType.LatLngExpression[] = [];

      mapped.forEach(({ listing, coords }) => {
        const priceLabel = formatINR(listing.pricePerNight);

        const icon = L.divIcon({
          className: "airbnb-price-marker-wrapper",
          html: `<div class="airbnb-price-pill">${escapeHtml(priceLabel)}</div>`,
          iconSize: [72, 30],
          iconAnchor: [36, 15],
        });

        const marker = L.marker(coords, { icon }).addTo(map);

        const popupHtml = `
          <a href="/listings/${escapeHtml(listing.id)}" class="block w-[240px] group text-left no-underline text-[#222222]">
            <div class="relative w-full h-[145px] overflow-hidden rounded-t-xl bg-[#F2F2F2]">
              <img
                src="${escapeHtml(listing.images[0] || "")}"
                alt="${escapeHtml(listing.title)}"
                class="w-full h-full object-cover"
              />
            </div>
            <div class="p-3 bg-white rounded-b-xl">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold text-[#717171] truncate">${escapeHtml(listing.location)}</span>
                <span class="text-xs font-semibold text-[#222222] shrink-0">★ ${listing.rating.toFixed(2)}</span>
              </div>
              <p class="text-sm font-semibold text-[#222222] truncate mt-0.5">${escapeHtml(listing.title)}</p>
              <p class="text-xs text-[#222222] mt-1">
                <span class="font-bold">${escapeHtml(priceLabel)}</span>
                <span class="text-[#717171]"> for 1 night</span>
              </p>
            </div>
          </a>
        `;

        marker.bindPopup(popupHtml, {
          maxWidth: 250,
          className: "airbnb-map-popup",
        });

        if (listing.country === "India" || mapped.length <= 4) {
          bounds.push(coords);
        }
      });

      if (bounds.length > 0) {
        map.fitBounds(L.latLngBounds(bounds), {
          padding: [45, 45],
          maxZoom: 7,
          animate: false,
        });
      }
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      if (containerRef.current) {
        const el = containerRef.current as HTMLDivElement & {
          _leaflet_id?: number | null;
        };
        el._leaflet_id = null;
      }
    };
  }, [mapped]);

  return (
    <div className="relative w-full h-[calc(100vh-200px)] min-h-[500px] rounded-2xl overflow-hidden border border-[#DDDDDD] shadow-sm bg-[#EAEAEA]">
      <div ref={containerRef} className="w-full h-full z-10" />
    </div>
  );
}
