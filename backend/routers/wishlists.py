import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Listing, User, Wishlist
from schemas import WishlistToggleIn, WishlistToggleOut

router = APIRouter(prefix="/wishlists", tags=["Wishlists"])


@router.get("/{user_id}", response_model=List[str])
def get_user_wishlists(user_id: str, db: Session = Depends(get_db)):
    items = db.query(Wishlist).filter(Wishlist.user_id == user_id).all()
    return [w.listing_id for w in items]


@router.post("/toggle", response_model=WishlistToggleOut)
def toggle_wishlist(payload: WishlistToggleIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    listing = db.query(Listing).filter(Listing.id == payload.listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    existing = (
        db.query(Wishlist)
        .filter(
            Wishlist.user_id == payload.user_id,
            Wishlist.listing_id == payload.listing_id,
        )
        .first()
    )

    if existing:
        db.delete(existing)
        wishlisted = False
    else:
        db.add(
            Wishlist(
                id=f"wish-{uuid.uuid4().hex[:8]}",
                user_id=payload.user_id,
                listing_id=payload.listing_id,
            )
        )
        wishlisted = True

    db.commit()
    all_ids = [
        w.listing_id
        for w in db.query(Wishlist).filter(Wishlist.user_id == payload.user_id).all()
    ]
    return WishlistToggleOut(wishlisted=wishlisted, listing_ids=all_ids)
