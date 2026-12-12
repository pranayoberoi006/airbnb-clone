import math
import time
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import get_db
from models import Booking, Listing, User
from schemas import (
    BookedRangeOut,
    ListingCreate,
    ListingOut,
    ListingUpdate,
    PaginatedListingsOut,
)

router = APIRouter(prefix="/listings", tags=["Listings"])


def serialize_listing(listing: Listing) -> ListingOut:
    booked = [
        BookedRangeOut(from_date=b.check_in, to_date=b.check_out)
        for b in listing.bookings
        if b.status == "Confirmed"
    ]
    return ListingOut(
        id=listing.id,
        host_id=listing.host_id,
        host_name=listing.host.name if listing.host else "Host",
        is_superhost=listing.host.is_superhost if listing.host else False,
        title=listing.title,
        description=listing.description,
        location=listing.location,
        country=listing.country,
        distance_or_dates=listing.distance_or_dates,
        category=listing.category,
        property_type=listing.property_type,
        price_per_night=listing.price_per_night,
        max_guests=listing.max_guests,
        bedrooms=listing.bedrooms,
        beds=listing.beds,
        baths=listing.baths,
        amenities=listing.amenities or [],
        images=listing.images or [],
        rating=listing.rating,
        review_count=listing.review_count,
        is_guest_favorite=listing.is_guest_favorite,
        booked_ranges=booked,
    )


@router.get("", response_model=PaginatedListingsOut)
def get_listings(
    category: Optional[str] = Query(default=None),
    location: Optional[str] = Query(default=None),
    check_in: Optional[str] = Query(default=None),
    check_out: Optional[str] = Query(default=None),
    guests: int = Query(default=0, ge=0),
    min_price: Optional[int] = Query(default=None, ge=0),
    max_price: Optional[int] = Query(default=None, ge=0),
    property_types: Optional[str] = Query(default=None, description="Comma-separated"),
    amenities: Optional[str] = Query(default=None, description="Comma-separated"),
    host_id: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=8, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = db.query(Listing)

    if host_id:
        query = query.filter(Listing.host_id == host_id)

    if category:
        query = query.filter(Listing.category == category)

    if guests > 0:
        query = query.filter(Listing.max_guests >= guests)

    if min_price is not None:
        query = query.filter(Listing.price_per_night >= min_price)

    if max_price is not None:
        query = query.filter(Listing.price_per_night <= max_price)

    all_items = query.order_by(text("rowid DESC")).all()

    if location and location.strip():
        loc_q = location.strip().lower()
        all_items = [
            item
            for item in all_items
            if loc_q in item.location.lower()
            or loc_q in item.country.lower()
            or loc_q in item.title.lower()
        ]

    if property_types and property_types.strip():
        pt_set = {p.strip() for p in property_types.split(",") if p.strip()}
        all_items = [item for item in all_items if item.property_type in pt_set]

    if amenities and amenities.strip():
        req_am = {a.strip() for a in amenities.split(",") if a.strip()}
        all_items = [
            item
            for item in all_items
            if req_am.issubset(set(item.amenities or []))
        ]

    if check_in and check_out:
        available_items = []
        for item in all_items:
            conflict = any(
                b.status == "Confirmed"
                and b.check_in < check_out
                and b.check_out > check_in
                for b in item.bookings
            )
            if not conflict:
                available_items.append(item)
        all_items = available_items

    total = len(all_items)
    total_pages = max(1, math.ceil(total / page_size))
    safe_page = min(page, total_pages)
    start = (safe_page - 1) * page_size
    page_items = all_items[start : start + page_size]

    return PaginatedListingsOut(
        listings=[serialize_listing(item) for item in page_items],
        total=total,
        page=safe_page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/{listing_id}", response_model=ListingOut)
def get_listing(listing_id: str, db: Session = Depends(get_db)):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return serialize_listing(listing)


@router.post("", response_model=ListingOut, status_code=201)
def create_listing(payload: ListingCreate, db: Session = Depends(get_db)):
    host = db.query(User).filter(User.id == payload.host_id).first()
    if not host:
        raise HTTPException(status_code=404, detail="Host user not found")

    new_listing = Listing(
        id=f"listing-{int(time.time() * 1000)}-{uuid.uuid4().hex[:4]}",
        host_id=payload.host_id,
        title=payload.title,
        description=payload.description,
        location=payload.location,
        country=payload.country,
        distance_or_dates=payload.distance_or_dates,
        category=payload.category,
        property_type=payload.property_type,
        price_per_night=payload.price_per_night,
        max_guests=payload.max_guests,
        bedrooms=payload.bedrooms,
        beds=payload.beds,
        baths=payload.baths,
        amenities=payload.amenities,
        images=payload.images,
        rating=5.0,
        review_count=0,
        is_guest_favorite=payload.is_guest_favorite,
    )
    db.add(new_listing)
    db.commit()
    db.refresh(new_listing)
    return serialize_listing(new_listing)


@router.put("/{listing_id}", response_model=ListingOut)
def update_listing(
    listing_id: str, payload: ListingUpdate, db: Session = Depends(get_db)
):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(listing, field, value)

    db.commit()
    db.refresh(listing)
    return serialize_listing(listing)


@router.delete("/{listing_id}")
def delete_listing(listing_id: str, db: Session = Depends(get_db)):
    listing = db.query(Listing).filter(Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    db.delete(listing)
    db.commit()
    return {"deleted": True, "id": listing_id}
