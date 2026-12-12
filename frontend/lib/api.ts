import { differenceInCalendarDays, format, parseISO } from "date-fns";
import {
  Amenity,
  BookedDateRange,
  Booking,
  CategoryId,
  Listing,
  ListingQueryParams,
  PaginatedListingsResponse,
  PropertyType,
  Review,
} from "@/types";
import { CATEGORIES } from "./mockData";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const DEFAULT_GUEST_ID = "user-guest-1";
export const DEFAULT_HOST_ID = "user-host-1";

interface BackendListing {
  id: string;
  host_id: string;
  host_name: string;
  is_superhost: boolean;
  title: string;
  description: string;
  location: string;
  country: string;
  distance_or_dates: string;
  category: string;
  property_type: string;
  price_per_night: number;
  max_guests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  amenities: string[];
  images: string[];
  rating: number;
  review_count: number;
  is_guest_favorite: boolean;
  booked_ranges?: { from_date: string; to_date: string }[];
}

interface BackendBooking {
  id: string;
  listing_id: string;
  guest_id: string;
  guest_name: string;
  listing_title: string;
  listing_location: string;
  listing_image: string;
  host_name: string;
  price_per_night: number;
  check_in: string;
  check_out: string;
  guests_count: number;
  total_price: number;
  payment_method: string;
  status: string;
  created_at: string;
}

interface BackendReview {
  id: string;
  listing_id: string;
  user_id: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

function mapListing(item: BackendListing): Listing {
  const bookedRanges: BookedDateRange[] = (item.booked_ranges || []).map(
    (r) => ({
      from: r.from_date,
      to: r.to_date,
    })
  );

  return {
    id: item.id,
    title: item.title,
    location: item.location,
    country: item.country,
    distanceOrDates: item.distance_or_dates,
    availableDates: item.distance_or_dates,
    pricePerNight: item.price_per_night,
    rating: item.rating,
    reviewCount: item.review_count,
    images: item.images,
    category: item.category as CategoryId,
    propertyType: item.property_type as PropertyType,
    amenities: item.amenities as Amenity[],
    maxGuests: item.max_guests,
    bedrooms: item.bedrooms,
    beds: item.beds,
    bathrooms: item.baths,
    isGuestFavorite: item.is_guest_favorite,
    isSuperhost: item.is_superhost,
    hostName: item.host_name,
    description: item.description,
    bookedRanges,
  };
}

function mapBooking(b: BackendBooking): Booking {
  let nights = 1;
  try {
    nights = Math.max(
      1,
      differenceInCalendarDays(parseISO(b.check_out), parseISO(b.check_in))
    );
  } catch {
    nights = 1;
  }
  const subtotal = b.price_per_night * nights;
  const cleaningFee = 1200;
  const serviceFee = Math.max(0, b.total_price - subtotal - cleaningFee);

  return {
    id: b.id,
    listingId: b.listing_id,
    listingTitle: b.listing_title,
    listingLocation: b.listing_location,
    listingImage: b.listing_image,
    hostName: b.host_name,
    guestName: b.guest_name,
    checkIn: b.check_in,
    checkOut: b.check_out,
    nights,
    guests: { adults: b.guests_count, children: 0 },
    guestsCount: b.guests_count,
    pricePerNight: b.price_per_night,
    cleaningFee,
    serviceFee,
    totalPaid: b.total_price,
    paymentMethod: (b.payment_method === "UPI" ? "UPI" : "Card") as
      | "Card"
      | "UPI",
    status: "Confirmed",
    createdAt: b.created_at,
  };
}

function mapReview(r: BackendReview): Review {
  let formattedDate = "Recent";
  try {
    formattedDate = format(parseISO(r.created_at), "MMMM yyyy");
  } catch {
    formattedDate = "Recent";
  }
  return {
    id: r.id,
    author: r.author_name,
    date: formattedDate,
    rating: r.rating,
    comment: r.comment,
  };
}

export async function fetchCategories() {
  return CATEGORIES;
}

export async function fetchListings(
  params: ListingQueryParams & { hostId?: string } = {}
): Promise<PaginatedListingsResponse> {
  const qs = new URLSearchParams();
  if (params.category) qs.set("category", params.category);
  if (params.location?.trim()) qs.set("location", params.location.trim());
  if (params.dateRange?.from && params.dateRange?.to) {
    qs.set("check_in", format(params.dateRange.from, "yyyy-MM-dd"));
    qs.set("check_out", format(params.dateRange.to, "yyyy-MM-dd"));
  }
  if (params.guests && params.guests > 0) {
    qs.set("guests", String(params.guests));
  }
  if (params.filters) {
    qs.set("min_price", String(params.filters.minPrice));
    qs.set("max_price", String(params.filters.maxPrice));
    if (params.filters.propertyTypes.length > 0) {
      qs.set("property_types", params.filters.propertyTypes.join(","));
    }
    if (params.filters.amenities.length > 0) {
      qs.set("amenities", params.filters.amenities.join(","));
    }
  }
  if (params.hostId) qs.set("host_id", params.hostId);
  qs.set("page", String(params.page ?? 1));
  qs.set("page_size", String(params.pageSize ?? 8));

  const res = await fetch(`${API_BASE_URL}/listings?${qs.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Failed to fetch listings");
  }
  const json = await res.json();
  return {
    listings: (json.listings as BackendListing[]).map(mapListing),
    total: json.total,
    page: json.page,
    pageSize: json.page_size,
    totalPages: json.total_pages,
  };
}

export async function fetchListingById(id: string): Promise<Listing | null> {
  const res = await fetch(`${API_BASE_URL}/listings/${id}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch listing");
  const json: BackendListing = await res.json();
  return mapListing(json);
}

export interface CreateListingPayload {
  hostId?: string;
  title: string;
  description: string;
  location: string;
  country?: string;
  distanceOrDates?: string;
  category: CategoryId;
  propertyType: PropertyType;
  pricePerNight: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  amenities: Amenity[];
  images: string[];
}

export async function createListingApi(
  payload: CreateListingPayload
): Promise<Listing> {
  const res = await fetch(`${API_BASE_URL}/listings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      host_id: payload.hostId ?? DEFAULT_HOST_ID,
      title: payload.title,
      description: payload.description,
      location: payload.location,
      country: payload.country ?? "India",
      distance_or_dates: payload.distanceOrDates ?? "Available this weekend",
      category: payload.category,
      property_type: payload.propertyType,
      price_per_night: payload.pricePerNight,
      max_guests: payload.maxGuests,
      bedrooms: payload.bedrooms,
      beds: payload.beds,
      baths: payload.baths,
      amenities: payload.amenities,
      images: payload.images,
      is_guest_favorite: false,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to create listing");
  }
  return mapListing(await res.json());
}

export async function updateListingApi(
  id: string,
  payload: Partial<CreateListingPayload>
): Promise<Listing> {
  const res = await fetch(`${API_BASE_URL}/listings/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: payload.title,
      description: payload.description,
      location: payload.location,
      country: payload.country,
      distance_or_dates: payload.distanceOrDates,
      category: payload.category,
      property_type: payload.propertyType,
      price_per_night: payload.pricePerNight,
      max_guests: payload.maxGuests,
      bedrooms: payload.bedrooms,
      beds: payload.beds,
      baths: payload.baths,
      amenities: payload.amenities,
      images: payload.images,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update listing");
  }
  return mapListing(await res.json());
}

export async function deleteListingApi(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/listings/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error("Failed to delete listing");
  }
}

export async function fetchGuestTripsApi(
  guestId = DEFAULT_GUEST_ID
): Promise<Booking[]> {
  const res = await fetch(`${API_BASE_URL}/bookings/guest/${guestId}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  const json: BackendBooking[] = await res.json();
  return json.map(mapBooking);
}

export async function fetchHostBookingsApi(
  hostId = DEFAULT_HOST_ID
): Promise<Booking[]> {
  const res = await fetch(`${API_BASE_URL}/bookings/host/${hostId}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  const json: BackendBooking[] = await res.json();
  return json.map(mapBooking);
}

export async function createBookingApi(payload: {
  listingId: string;
  guestId?: string;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  totalPrice: number;
  paymentMethod: "Card" | "UPI";
}): Promise<Booking> {
  const res = await fetch(`${API_BASE_URL}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      listing_id: payload.listingId,
      guest_id: payload.guestId ?? DEFAULT_GUEST_ID,
      check_in: payload.checkIn,
      check_out: payload.checkOut,
      guests_count: payload.guestsCount,
      total_price: payload.totalPrice,
      payment_method: payload.paymentMethod,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Could not complete reservation");
  }
  return mapBooking(await res.json());
}

export async function cancelBookingApi(bookingId: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error("Failed to cancel reservation");
  }
}

export async function fetchReviewsApi(listingId: string): Promise<Review[]> {
  const res = await fetch(`${API_BASE_URL}/reviews/${listingId}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  const json: BackendReview[] = await res.json();
  return json.map(mapReview);
}

export async function createReviewApi(payload: {
  listingId: string;
  authorName: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  const res = await fetch(`${API_BASE_URL}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      listing_id: payload.listingId,
      user_id: DEFAULT_GUEST_ID,
      author_name: payload.authorName,
      rating: payload.rating,
      comment: payload.comment,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to publish review");
  }
  return mapReview(await res.json());
}

export async function fetchWishlistsApi(
  userId = DEFAULT_GUEST_ID
): Promise<string[]> {
  const res = await fetch(`${API_BASE_URL}/wishlists/${userId}`, {
    cache: "no-store",
  });
  if (!res.ok) return [];
  return res.json();
}

export async function toggleWishlistApi(
  listingId: string,
  userId = DEFAULT_GUEST_ID
): Promise<{ wishlisted: boolean; listingIds: string[] }> {
  const res = await fetch(`${API_BASE_URL}/wishlists/toggle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, listing_id: listingId }),
  });
  if (!res.ok) {
    throw new Error("Failed to update wishlist");
  }
  const json = await res.json();
  return { wishlisted: json.wishlisted, listingIds: json.listing_ids };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
