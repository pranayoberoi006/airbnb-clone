# Airbnb Clone — Full-Stack Marketplace Web App

A production-grade, full-stack **Airbnb Web Application Clone** built with **Next.js (App Router, TypeScript, Tailwind CSS)** on the frontend and **Python FastAPI + SQLite + SQLAlchemy** on the backend. Designed to match the latest **Airbnb.co.in** look, feel, and end-to-end Guest & Host workflows.

---

## Live Demo & Deployment Links

- **Live Frontend (Vercel):** [https://airclone-five.vercel.app/](https://airclone-five.vercel.app/)
- **Live Backend API (Render):** [https://air-clone-snjo.onrender.com](https://air-clone-snjo.onrender.com)
- **Interactive API Docs (Swagger):** [https://air-clone-snjo.onrender.com/docs](https://air-clone-snjo.onrender.com/docs)

---

## 1. Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, `react-day-picker`, `date-fns`, `sonner` |
| **Backend** | Python 3.12+, FastAPI, Uvicorn, SQLAlchemy 2.x, Pydantic v2 |
| **Database** | SQLite (`airbnb.db`) with automatic startup schema creation & seeding |

---

## 2. System Architecture

```text
+-------------------------------------------------------------------+
|                        Next.js Frontend                           |
|  - Home / Explore (/)           - Listing Detail (/listings/[id]) |
|  - My Trips (/trips)            - Host Dashboard (/hosting)       |
|  - Mobile Bottom Nav & Modals   - AirbnbContext + lib/api.ts      |
+---------------------------------+---------------------------------+
                                  |
                     REST API (JSON over HTTP)
                   NEXT_PUBLIC_API_URL=localhost:8000
                                  |
+---------------------------------v---------------------------------+
|                      Python FastAPI Backend                       |
|  - routers/listings.py   (Search, Filters, Pagination, Host CRUD) |
|  - routers/bookings.py   (Overlap Validation, Guest & Host Trips) |
|  - routers/reviews.py    (Reviews & Dynamic Rating Aggregation)   |
|  - routers/wishlists.py  (Toggle & Fetch Saved Stays)             |
+---------------------------------+---------------------------------+
                                  |
                       SQLAlchemy ORM (SessionLocal)
                                  |
+---------------------------------v---------------------------------+
|                       SQLite Database (airbnb.db)                 |
|  users  |  listings  |  bookings  |  reviews  |  wishlists        |
+-------------------------------------------------------------------+
```

---

## 3. Database Schema & Relationships

### ASCII ER Diagram

```text
+------------------+           1:N          +------------------+
|      users       |<-----------------------|     listings     |
+------------------+   host_id (FK)         +------------------+
| PK id            |                        | PK id            |
|    name          |                        | FK host_id       |
|    email         |                        |    title         |
|    avatar_url    |                        |    location      |
|    is_superhost  |                        |    category      |
+--------+---------+                        |    property_type |
         |                                  |    price_per_night
         | 1:N                              |    max_guests    |
         |                                  |    amenities JSON|
         +--------------------+             |    images JSON   |
         |                    |             |    rating        |
         v                    v             +---+----+----+----+
+------------------+  +------------------+      |    |    |
|    wishlists     |  |     bookings     |<-----+    |    |
+------------------+  +------------------+ listing_id|    |
| PK id            |  | PK id            |           |    |
| FK user_id       |  | FK listing_id    |           |    |
| FK listing_id    |  | FK guest_id      |           |    |
+------------------+  |    check_in      |           |    |
                      |    check_out     |           |    |
                      |    guests_count  |           |    |
                      |    total_price   |           |    |
                      |    status        |           |    |
                      +------------------+           |    |
                                                     v    |
                                            +------------------+
                                            |     reviews      |
                                            +------------------+
                                            | PK id            |
                                            | FK listing_id    |
                                            | FK user_id       |
                                            |    author_name   |
                                            |    rating (1-5)  |
                                            |    comment       |
                                            +------------------+
```

### Tables Breakdown
- **`users`**: Stores hosts and guests (`id`, `name`, `email`, `avatar_url`, `is_superhost`).
- **`listings`**: Stores property details, capacity (`max_guests`, `bedrooms`, `beds`, `baths`), `amenities` (JSON), `images` (JSON array of 5 photos), `rating`, and `review_count`.
- **`bookings`**: Tracks confirmed reservations (`check_in` / `check_out` ISO dates, `guests_count`, `total_price`, `payment_method`, `status`).
- **`reviews`**: Stores guest reviews linked to `listing_id` and `user_id`, updating the listing's aggregate `rating` and `review_count`.
- **`wishlists`**: Maps `user_id` to saved `listing_id`s.

### Strict Date-Overlap Validation Logic
Both the Availability Calendar UI and the FastAPI `POST /bookings` endpoint enforce non-overlapping bookings using interval intersection:

```python
(existing.check_in < new.check_out) and (existing.check_out > new.check_in)
```

If any `"Confirmed"` booking for the same `listing_id` satisfies this condition, the backend rejects the request with **`409 Conflict`**. The `GET /listings` search endpoint also uses the same condition when `check_in` and `check_out` query parameters are supplied.

---

## 4. API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check endpoint |
| `GET` | `/listings` | List stays with filters (`category`, `location`, `check_in`, `check_out`, `guests`, `min_price`, `max_price`, `property_types`, `amenities`, `host_id`, `page`, `page_size`) |
| `GET` | `/listings/{listing_id}` | Fetch full listing details + confirmed `booked_ranges` |
| `POST` | `/listings` | Create a new host listing |
| `PUT` | `/listings/{listing_id}` | Update an existing listing |
| `DELETE` | `/listings/{listing_id}` | Delete a listing |
| `POST` | `/bookings` | Create a reservation (enforces date-overlap & max-guest checks) |
| `GET` | `/bookings/guest/{guest_id}` | Fetch confirmed trips for a guest |
| `GET` | `/bookings/host/{host_id}` | Fetch incoming reservations for a host's listings |
| `DELETE` | `/bookings/{booking_id}` | Cancel a reservation and release its dates |
| `GET` | `/reviews/{listing_id}` | Fetch all reviews for a listing |
| `POST` | `/reviews` | Submit a review and update listing rating |
| `GET` | `/wishlists/{user_id}` | Fetch saved listing IDs for a user |
| `POST` | `/wishlists/toggle` | Save or remove a listing from wishlists |

---

## 5. Local Setup & Running Instructions

### Prerequisites
- **Node.js** `>= 18` & **npm**
- **Python** `>= 3.10`

### Step 1: Start the FastAPI Backend (`http://localhost:8000`)

**Windows (PowerShell):**
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\uvicorn.exe main:app --host 0.0.0.0 --port 8000 --reload
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

> On startup, `main.py` creates `airbnb.db` and runs `seed.py` automatically if the database is empty. Interactive API docs are available at `http://localhost:8000/docs`.

### Step 2: Start the Next.js Frontend (`http://localhost:3000`)

```bash
cd frontend
npm install
npm run dev
```

*(Optional)* Set `NEXT_PUBLIC_API_URL=http://localhost:8000` in `frontend/.env.local` if deploying the backend to a different origin.

---

## 6. Key Design Decisions & Mocked Features

- **Guest / Host Role Toggle:** Users can switch seamlessly between Guest mode (`"Become a host"`) and Host mode (`"Switch to travelling"`) without authentication friction. Default seeded identities (`user-guest-1` and `user-host-1`) power Trips, Wishlists, and the `/hosting` dashboard.
- **Mocked Checkout Flow:** The `CheckoutModal` supports **Card** and **UPI** payment selection with realistic itemized pricing (`nightly rate × nights + ₹1,200 cleaning fee + 12% service fee`) and persists confirmed bookings directly to SQLite via `POST /bookings`.
- **Auto-Seeding on Startup:** `seed.py` checks `db.query(User).count() == 0` during FastAPI `lifespan` startup and populates 3 users, 16 diverse Indian & global listings (5 Unsplash photos each), initial reviews, and 2 active bookings—making zero-config local and cloud deployments effortless.
- **Placeholder Modals:** Secondary features (`Experiences`, `Services`, `Message Host`, `Verify Identity`) surface clean **"Coming Soon"** modals rather than dead links.
