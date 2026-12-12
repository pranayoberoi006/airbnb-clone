export type CategoryId =
  | "trending"
  | "beachfront"
  | "cabins"
  | "amazing-views"
  | "luxe"
  | "treehouses"
  | "countryside"
  | "amazing-pools"
  | "mansions"
  | "tiny-homes";

export type PropertyType = "Entire place" | "Private room" | "Shared room";

export type Amenity =
  | "WiFi"
  | "Pool"
  | "Kitchen"
  | "AC"
  | "Free parking"
  | "Workspace";

export type ExploreTab = "all" | "homes" | "experiences" | "services";

export interface CategoryItem {
  id: CategoryId;
  label: string;
  iconName: string;
}

export interface Review {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
}

export interface BookedDateRange {
  from: string; // ISO date string YYYY-MM-DD
  to: string;   // ISO date string YYYY-MM-DD
}

export interface Booking {
  id: string;
  listingId: string;
  listingTitle: string;
  listingLocation: string;
  listingImage: string;
  hostName: string;
  guestName?: string;
  checkIn: string;  // ISO YYYY-MM-DD
  checkOut: string; // ISO YYYY-MM-DD
  nights: number;
  guests: GuestCount;
  guestsCount?: number;
  pricePerNight: number;
  cleaningFee: number;
  serviceFee: number;
  totalPaid: number;
  paymentMethod: "Card" | "UPI";
  status: "Confirmed";
  createdAt: string;
}

export interface Listing {
  id: string;
  title: string;
  location: string;
  country: string;
  distanceOrDates: string;
  availableDates: string;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  images: string[];
  category: CategoryId;
  propertyType: PropertyType;
  amenities: Amenity[];
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  isGuestFavorite?: boolean;
  isSuperhost?: boolean;
  hostName: string;
  description: string;
  bookedRanges?: BookedDateRange[];
  reviews?: Review[];
}

export interface GuestCount {
  adults: number;
  children: number;
}

export interface DateRangeFilter {
  from?: Date;
  to?: Date;
}

export interface FilterState {
  minPrice: number;
  maxPrice: number;
  propertyTypes: PropertyType[];
  amenities: Amenity[];
}

export interface ListingQueryParams {
  category?: CategoryId | null;
  location?: string;
  dateRange?: DateRangeFilter;
  guests?: number;
  filters?: FilterState;
  page?: number;
  pageSize?: number;
}

export interface PaginatedListingsResponse {
  listings: Listing[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
