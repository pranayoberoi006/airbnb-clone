import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Booking, Listing, User
from schemas import BookingCreate, BookingOut

router = APIRouter(prefix="/bookings", tags=["Bookings"])


def serialize_booking(booking: Booking) -> BookingOut:
    listing = booking.listing
    guest = booking.guest
    host_name = listing.host.name if listing and listing.host else "Host"
    return BookingOut(
        id=booking.id,
        listing_id=booking.listing_id,
        guest_id=booking.guest_id,
        guest_name=guest.name if guest else "Guest",
        listing_title=listing.title if listing else "Stay",
        listing_location=listing.location if listing else "",
        listing_image=(
            listing.images[0]
            if listing and listing.images and len(listing.images) > 0
            else ""
        ),
        host_name=host_name,
        price_per_night=listing.price_per_night if listing else 0,
        check_in=booking.check_in,
        check_out=booking.check_out,
        guests_count=booking.guests_count,
        total_price=booking.total_price,
        payment_method=booking.payment_method,
        status=booking.status,
        created_at=booking.created_at,
    )


@router.post("", response_model=BookingOut, status_code=201)
def create_booking(payload: BookingCreate, db: Session = Depends(get_db)):
    if payload.check_in >= payload.check_out:
        raise HTTPException(
            status_code=400,
            detail="Check-out date must be after check-in date.",
        )

    listing = db.query(Listing).filter(Listing.id == payload.listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    guest = db.query(User).filter(User.id == payload.guest_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest user not found")

    if payload.guests_count > listing.max_guests:
        raise HTTPException(
            status_code=400,
            detail=f"Maximum {listing.max_guests} guests allowed for this stay.",
        )

    # Strict backend date-overlap check: (existing.check_in < new.check_out) and (existing.check_out > new.check_in)
    overlapping = (
        db.query(Booking)
        .filter(
            Booking.listing_id == payload.listing_id,
            Booking.status == "Confirmed",
            Booking.check_in < payload.check_out,
            Booking.check_out > payload.check_in,
        )
        .first()
    )
    if overlapping:
        raise HTTPException(
            status_code=409,
            detail="Selected dates overlap with an existing confirmed reservation.",
        )

    new_booking = Booking(
        id=f"trip-{uuid.uuid4().hex[:8]}",
        listing_id=payload.listing_id,
        guest_id=payload.guest_id,
        check_in=payload.check_in,
        check_out=payload.check_out,
        guests_count=payload.guests_count,
        total_price=payload.total_price,
        payment_method=payload.payment_method,
        status="Confirmed",
    )
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)
    return serialize_booking(new_booking)


@router.get("/guest/{guest_id}", response_model=List[BookingOut])
def get_guest_trips(guest_id: str, db: Session = Depends(get_db)):
    bookings = (
        db.query(Booking)
        .filter(Booking.guest_id == guest_id, Booking.status == "Confirmed")
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [serialize_booking(b) for b in bookings]


@router.get("/host/{host_id}", response_model=List[BookingOut])
def get_host_bookings(host_id: str, db: Session = Depends(get_db)):
    bookings = (
        db.query(Booking)
        .join(Listing, Booking.listing_id == Listing.id)
        .filter(Listing.host_id == host_id, Booking.status == "Confirmed")
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [serialize_booking(b) for b in bookings]


@router.delete("/{booking_id}")
def cancel_booking(booking_id: str, db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    db.delete(booking)
    db.commit()
    return {"cancelled": True, "id": booking_id}
