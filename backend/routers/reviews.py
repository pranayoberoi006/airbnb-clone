import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Listing, Review, User
from schemas import ReviewCreate, ReviewOut

router = APIRouter(prefix="/reviews", tags=["Reviews"])


@router.get("/{listing_id}", response_model=List[ReviewOut])
def get_listing_reviews(listing_id: str, db: Session = Depends(get_db)):
    reviews = (
        db.query(Review)
        .filter(Review.listing_id == listing_id)
        .order_by(Review.created_at.desc())
        .all()
    )
    return [
        ReviewOut(
            id=r.id,
            listing_id=r.listing_id,
            user_id=r.user_id,
            author_name=r.author_name,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at,
        )
        for r in reviews
    ]


@router.post("", response_model=ReviewOut, status_code=201)
def create_review(payload: ReviewCreate, db: Session = Depends(get_db)):
    listing = db.query(Listing).filter(Listing.id == payload.listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    new_review = Review(
        id=f"rev-{uuid.uuid4().hex[:8]}",
        listing_id=payload.listing_id,
        user_id=payload.user_id,
        author_name=payload.author_name.strip() or user.name,
        rating=payload.rating,
        comment=payload.comment.strip(),
    )
    db.add(new_review)

    # Update listing aggregate rating & review count
    prev_total = listing.rating * max(listing.review_count, 1)
    listing.review_count += 1
    listing.rating = round((prev_total + payload.rating) / listing.review_count, 2)

    db.commit()
    db.refresh(new_review)

    return ReviewOut(
        id=new_review.id,
        listing_id=new_review.listing_id,
        user_id=new_review.user_id,
        author_name=new_review.author_name,
        rating=new_review.rating,
        comment=new_review.comment,
        created_at=new_review.created_at,
    )
