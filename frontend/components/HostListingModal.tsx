"use client";

import React, { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { CreateListingPayload } from "@/lib/api";
import {
  AMENITIES_LIST,
  CATEGORIES,
  PROPERTY_TYPES,
} from "@/lib/mockData";
import { Amenity, CategoryId, Listing, PropertyType } from "@/types";

interface HostListingModalProps {
  isOpen: boolean;
  editingListing: Listing | null;
  onClose: () => void;
  onSave: (payload: CreateListingPayload, editingId?: string) => Promise<void>;
}

const DEFAULT_IMAGES = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
];

export default function HostListingModal({
  isOpen,
  editingListing,
  onClose,
  onSave,
}: HostListingModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState<CategoryId>("cabins");
  const [propertyType, setPropertyType] =
    useState<PropertyType>("Entire place");
  const [pricePerNight, setPricePerNight] = useState(7500);
  const [maxGuests, setMaxGuests] = useState(4);
  const [bedrooms, setBedrooms] = useState(2);
  const [beds, setBeds] = useState(2);
  const [baths, setBaths] = useState(2);
  const [amenities, setAmenities] = useState<Amenity[]>(["WiFi", "Kitchen"]);
  const [images, setImages] = useState<string[]>(DEFAULT_IMAGES);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingListing) {
      setTitle(editingListing.title);
      setDescription(editingListing.description);
      setLocation(editingListing.location);
      setCategory(editingListing.category);
      setPropertyType(editingListing.propertyType);
      setPricePerNight(editingListing.pricePerNight);
      setMaxGuests(editingListing.maxGuests);
      setBedrooms(editingListing.bedrooms);
      setBeds(editingListing.beds);
      setBaths(editingListing.bathrooms);
      setAmenities(editingListing.amenities);
      const padded = [...editingListing.images];
      while (padded.length < 5) {
        padded.push(DEFAULT_IMAGES[padded.length] || DEFAULT_IMAGES[0]);
      }
      setImages(padded.slice(0, 5));
    } else {
      setTitle("");
      setDescription("");
      setLocation("");
      setCategory("cabins");
      setPropertyType("Entire place");
      setPricePerNight(7500);
      setMaxGuests(4);
      setBedrooms(2);
      setBeds(2);
      setBaths(2);
      setAmenities(["WiFi", "Kitchen"]);
      setImages(DEFAULT_IMAGES);
    }
  }, [isOpen, editingListing]);

  if (!isOpen) return null;

  const toggleAmenity = (amenity: Amenity) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  const handleImageChange = (index: number, value: string) => {
    setImages((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || description.trim().length < 10) {
      toast.error("Please enter a valid title and description (min 10 chars).");
      return;
    }
    if (!location.trim()) {
      toast.error("Please enter a location.");
      return;
    }
    const cleanImages = images.map((u) => u.trim()).filter(Boolean);
    if (cleanImages.length === 0) {
      toast.error("Please provide at least 1 image URL.");
      return;
    }

    setIsSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim(),
          location: location.trim(),
          category,
          propertyType,
          pricePerNight,
          maxGuests,
          bedrooms,
          beds,
          baths,
          amenities,
          images: cleanImages,
        },
        editingListing?.id
      );
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save listing"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="host-listing-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[700px] bg-white rounded-2xl border border-[#DDDDDD] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EBEBEB]">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-[#F7F7F7] text-[#222222] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
          <h2
            id="host-listing-modal-title"
            className="text-base font-bold text-[#222222]"
          >
            {editingListing ? "Edit Listing" : "Create New Listing"}
          </h2>
          <span className="w-8" />
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Basic Details */}
          <section className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#717171]">
              1. Property Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#222222] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Sunlit Pinewood Villa with Mountain View"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm focus:outline-none focus:border-[#222222]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] mb-1">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Shimla, India"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm focus:outline-none focus:border-[#222222]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] mb-1">
                  Price per night (₹)
                </label>
                <input
                  type="number"
                  required
                  min={500}
                  step={100}
                  value={pricePerNight}
                  onChange={(e) => setPricePerNight(Number(e.target.value) || 500)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm focus:outline-none focus:border-[#222222]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryId)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm bg-white focus:outline-none focus:border-[#222222]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] mb-1">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) =>
                    setPropertyType(e.target.value as PropertyType)
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm bg-white focus:outline-none focus:border-[#222222]"
                >
                  {PROPERTY_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#222222] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the space, neighbourhood, and what guests will love..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm focus:outline-none focus:border-[#222222]"
                />
              </div>
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Capacity */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#717171]">
              2. Capacity & Rooms
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Max Guests", val: maxGuests, set: setMaxGuests },
                { label: "Bedrooms", val: bedrooms, set: setBedrooms },
                { label: "Beds", val: beds, set: setBeds },
                { label: "Bathrooms", val: baths, set: setBaths },
              ].map((field) => (
                <div
                  key={field.label}
                  className="rounded-xl border border-[#DDDDDD] px-3 py-2"
                >
                  <label className="block text-[11px] font-semibold text-[#717171]">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={field.val}
                    onChange={(e) =>
                      field.set(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full text-sm font-semibold text-[#222222] focus:outline-none mt-0.5"
                  />
                </div>
              ))}
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* Amenities */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#717171]">
              3. Amenities
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AMENITIES_LIST.map((amenity) => {
                const checked = amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className="flex items-center gap-2.5 py-1.5 text-left cursor-pointer"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        checked
                          ? "bg-[#222222] border-[#222222] text-white"
                          : "border-[#B0B0B0] bg-white"
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                    <span className="text-sm text-[#222222]">{amenity}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-[#EBEBEB]" />

          {/* 5 Image URLs with Live Preview */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#717171]">
              4. Photos (5 Image URLs with Live Preview)
            </h3>
            <div className="space-y-2.5">
              {images.map((url, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#F2F2F2] border border-[#DDDDDD] shrink-0">
                    {url.trim() ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={url}
                        alt={`Preview ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => handleImageChange(idx, e.target.value)}
                    placeholder={`Photo ${idx + 1} URL (https://...)`}
                    className="flex-1 px-3 py-2 rounded-xl border border-[#DDDDDD] text-xs sm:text-sm focus:outline-none focus:border-[#222222]"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#EBEBEB] bg-white">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm font-semibold text-[#222222] hover:border-[#222222] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] text-white text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
          >
            {isSaving
              ? "Saving..."
              : editingListing
              ? "Save Changes"
              : "Publish Listing"}
          </button>
        </div>
      </form>
    </div>
  );
}
