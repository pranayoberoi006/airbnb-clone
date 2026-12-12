from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    avatar_url: Optional[str] = None
    is_superhost: bool = False

    model_config = {"from_attributes": True}


class ListingBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=160)
    description: str = Field(..., min_length=10)
    location: str = Field(..., min_length=2)
    country: str = "India"
    distance_or_dates: str = "Available this weekend"
    category: str
    property_type: str
    price_per_night: int = Field(..., ge=500)
    max_guests: int = Field(..., ge=1, le=20)
    bedrooms: int = Field(..., ge=1, le=20)
    beds: int = Field(..., ge=1, le=30)
    baths: int = Field(..., ge=1, le=20)
    amenities: List[str] = []
    images: List[str] = Field(..., min_length=1)
    is_guest_favorite: bool = False


class ListingCreate(ListingBase):
    host_id: str = "user-host-1"


class ListingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    country: Optional[str] = None
    distance_or_dates: Optional[str] = None
    category: Optional[str] = None
    property_type: Optional[str] = None
    price_per_night: Optional[int] = Field(default=None, ge=500)
    max_guests: Optional[int] = Field(default=None, ge=1)
    bedrooms: Optional[int] = Field(default=None, ge=1)
    beds: Optional[int] = Field(default=None, ge=1)
    baths: Optional[int] = Field(default=None, ge=1)
    amenities: Optional[List[str]] = None
    images: Optional[List[str]] = None
    is_guest_favorite: Optional[bool] = None


class BookedRangeOut(BaseModel):
    from_date: str
    to_date: str


class ListingOut(BaseModel):
    id: str
    host_id: str
    host_name: str
    is_superhost: bool
    title: str
    description: str
    location: str
    country: str
    distance_or_dates: str
    category: str
    property_type: str
    price_per_night: int
    max_guests: int
    bedrooms: int
    beds: int
    baths: int
    amenities: List[str]
    images: List[str]
    rating: float
    review_count: int
    is_guest_favorite: bool
    booked_ranges: List[BookedRangeOut] = []


class PaginatedListingsOut(BaseModel):
    listings: List[ListingOut]
    total: int
    page: int
    page_size: int
    total_pages: int


class BookingCreate(BaseModel):
    listing_id: str
    guest_id: str = "user-guest-1"
    check_in: str  # YYYY-MM-DD
    check_out: str  # YYYY-MM-DD
    guests_count: int = Field(..., ge=1)
    total_price: int = Field(..., ge=0)
    payment_method: str = "Card"


class BookingOut(BaseModel):
    id: str
    listing_id: str
    guest_id: str
    guest_name: str
    listing_title: str
    listing_location: str
    listing_image: str
    host_name: str
    price_per_night: int
    check_in: str
    check_out: str
    guests_count: int
    total_price: int
    payment_method: str
    status: str
    created_at: datetime


class ReviewCreate(BaseModel):
    listing_id: str
    user_id: str = "user-guest-1"
    author_name: str = "Guest Traveller"
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=3)


class ReviewOut(BaseModel):
    id: str
    listing_id: str
    user_id: str
    author_name: str
    rating: int
    comment: str
    created_at: datetime


class WishlistToggleIn(BaseModel):
    user_id: str = "user-guest-1"
    listing_id: str


class WishlistToggleOut(BaseModel):
    wishlisted: bool
    listing_ids: List[str]
