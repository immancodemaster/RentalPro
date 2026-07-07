# RentalPro — Implementation Plan

> Enterprise-level rental + buy/sell marketplace  
> Stack: **Next.js 14** (frontend) · **Spring Boot 3.2 / Java 17** (backend) · **PostgreSQL via Supabase** (database)

---

## Architecture Overview

```
Client (Next.js)  →  Spring Boot REST API  →  PostgreSQL (Supabase)
                          ↕
                    Cashfree PG (payments)
                    SMS Provider (OTP)
                    Supabase Storage (images/videos)
```

### 3-Layer Concept
| Layer | Tech | Location |
|-------|------|----------|
| UI | Next.js 14, Tailwind CSS, Zustand | `C:\RentalPro\frontend` |
| Backend | Spring Boot 3.2, Spring Security, JPA | `C:\RentalPro\backend` |
| Database | PostgreSQL (Supabase), Flyway migrations | `C:\RentalPro\supabase` |

---

## Business Model

- **Listers** → list properties for **free** (no friction)
- **Seekers** → first **5 contact unlocks free**, then **₹50 per unlock**
- Featured listings (premium bump) — Phase 3
- In-app advertising — Phase 4

---

## Database Schema

### Tables
| Table | Purpose |
|-------|---------|
| `users` | All users (SEEKER / LISTER / ADMIN) |
| `listings` | Properties for rent or sale |
| `payments` | Cashfree payment records |
| `unlocks` | Tracks which seeker unlocked which listing |
| `saves` | Saved/bookmarked listings |

### Key Fields
- `users.free_unlocks_used` — tracks free tier usage per user
- `listings.address` + `listings.phone` — hidden until unlocked
- `payments.webhook_verified` — boolean, only mark complete after webhook
- `unlocks.is_free` — true if within free tier, false if paid

---

## Backend — Spring Boot

### Project Structure
```
backend/
├── config/          SecurityConfig, AppConfig
├── controller/      AuthController, ListingController, UnlockController, PaymentController
├── dto/             Request/Response DTOs
├── entity/          User, Listing, Payment, Unlock, Save
├── exception/       GlobalExceptionHandler, custom exceptions
├── repository/      JPA repositories
├── security/        JwtUtil, JwtAuthFilter
├── service/         AuthService, ListingService, UnlockService, PaymentService
└── util/            PhoneNormalizer, etc.
```

### Auth Flow (OTP-based, no password)
```
POST /api/auth/send-otp   → generate 6-digit OTP, store with 5-min expiry
POST /api/auth/verify-otp → validate OTP → issue JWT + refresh token
```

### JWT
- Algorithm: HMAC-SHA256
- Claims: `userId`, `phone`, `role`
- Roles: `SEEKER` · `LISTER` · `ADMIN`
- Stateless sessions

### Security Rules
| Endpoint | Access |
|----------|--------|
| `POST /auth/**` | Public |
| `GET /listings/**` | Public |
| `POST /listings/**` | LISTER only |
| `POST /unlocks/**` | SEEKER only |
| `GET /admin/**` | ADMIN only |
| Everything else | Authenticated |

### Free Tier Logic (UnlockService)
```
if (user.freeUnlocksUsed < 5) {
    → create Unlock (isFree=true)
    → return phone + address immediately
} else {
    → return success:false
    → frontend initiates Cashfree payment
}
```

### Cashfree Payment Flow
```
1. POST /payments/create-order   → Cashfree createOrder → paymentSessionId
2. Frontend opens Cashfree checkout
3. POST /payments/webhook        → verify HMAC signature → mark paid → unlock contact
4. GET  /payments/verify/{orderId} → fallback if webhook delayed
```

### Webhook Signature Verification
```
signature = Base64(HMAC-SHA256(timestamp + rawBody, secretKey))
```

---

## Frontend — Next.js 14

### Pages
| Route | Role | Purpose |
|-------|------|---------|
| `/` | Public | Landing / property browse |
| `/login` | Public | OTP login (role select → phone → OTP → name) |
| `/seeker` | SEEKER | Browse listings, unlock contacts |
| `/lister` | LISTER | My listings dashboard |
| `/lister/add` | LISTER | Add new listing |
| `/lister/edit/[id]` | LISTER | Edit listing |
| `/admin` | ADMIN | Admin dashboard |

### State Management
- **Zustand** + persist middleware (key: `rentalpro-auth`)
- Stores: `token`, `user` (id, phone, role, freeUnlocksUsed)

### API Layer (Axios)
- Base URL: `NEXT_PUBLIC_API_URL`
- Auto-attach `Authorization: Bearer <token>` on every request
- Auto-logout + redirect `/login` on 401

### Free Tier Banner (Seeker page)
```
"First 5 contacts are free — then ₹50 per unlock"
Shows remaining free unlocks: X/5 used
```

---

## Implementation Phases

### ✅ Phase 1 — Project Setup
- [x] Spring Boot 3.2 project scaffold
- [x] Next.js 14 app router setup
- [x] Docker Compose (Postgres + backend + frontend)
- [x] pom.xml with all dependencies

### ✅ Phase 2 — Database
- [x] Flyway migration V1 — all 5 tables
- [x] JPA entities with auditing
- [x] Repositories

### ✅ Phase 3 — Auth
- [x] OTP send/verify service
- [x] JWT generation + validation
- [x] JwtAuthFilter (OncePerRequestFilter)
- [x] SecurityConfig (STATELESS, role-based rules)
- [x] AuthController
- [x] Frontend login page (role → phone → OTP → name)
- [x] Zustand auth store

### ✅ Phase 4 — Listings
- [x] Listing entity + repository
- [x] ListingService (hide phone/address unless unlocked)
- [x] ListingController (CRUD)
- [x] Frontend seeker browse page
- [x] Frontend lister dashboard

### ✅ Phase 5 — Payments + Unlocks
- [x] UnlockService (free tier + paid)
- [x] PaymentService (Cashfree order + webhook)
- [x] PaymentController
- [x] Cashfree webhook signature verification
- [x] Frontend unlock flow + Cashfree checkout modal

### 🔲 Phase 6 — Admin Panel
- [ ] Admin dashboard (stats: users, listings, revenue)
- [ ] Listing moderation (approve / suspend)
- [ ] User management (suspend / delete)
- [ ] Payment history view
- [ ] Frontend `/admin` pages

### 🔲 Phase 7 — Media (Images/Videos)
- [ ] Supabase Storage bucket setup
- [ ] Image upload on listing creation
- [ ] Video upload (video-first discovery)
- [ ] CDN URLs stored in `listings.media_urls`

### 🔲 Phase 8 — SMS Integration
- [ ] Connect SMS provider (MSG91 / Fast2SMS / Twilio)
- [ ] Replace TODO in AuthService.sendOtp()
- [ ] OTP delivery testing

### 🔲 Phase 9 — Featured Listings
- [ ] `listings.featured` boolean + `featured_until` timestamp
- [ ] Payment flow for featured boost (lister pays)
- [ ] Sort: `featured DESC, created_at DESC`

### 🔲 Phase 10 — Go Live
- [ ] Switch Cashfree sandbox → production
- [ ] Domain whitelisting in Cashfree dashboard
- [ ] Webhook URL registered
- [ ] Environment variable swap (CASHFREE_ENV=production)
- [ ] Backend re-verify all payment flows
- [ ] Rate limiting on OTP endpoint
- [ ] HTTPS enforced
- [ ] Docker deploy (VPS / Railway / Render)

---

## Environment Variables

### Backend (`application.yml` / `.env`)
```
DATABASE_URL
DATABASE_USERNAME
DATABASE_PASSWORD
JWT_SECRET                  # min 32 chars, random
CASHFREE_APP_ID
CASHFREE_SECRET_KEY
CASHFREE_ENV                # sandbox | production
BACKEND_URL
FRONTEND_URL
```

### Frontend (`.env.local`)
```
NEXT_PUBLIC_API_URL         # http://localhost:8080/api
NEXT_PUBLIC_CASHFREE_ENV    # sandbox | production
```

---

## Dev Setup

```bash
# 1. Start PostgreSQL
docker-compose up -d postgres

# 2. Backend (IntelliJ or terminal)
cd C:\RentalPro\backend
mvn clean compile -DskipTests
mvn spring-boot:run

# 3. Frontend
cd C:\RentalPro\frontend
npm install
npm run dev
```

API runs at: `http://localhost:8080/api`  
Frontend runs at: `http://localhost:3000`  
Health check: `http://localhost:8080/api/actuator/health`

---

## Current Status

| Component | Status |
|-----------|--------|
| Backend scaffold | ✅ Done |
| DB schema (Flyway) | ✅ Done |
| Auth (OTP + JWT) | ✅ Done |
| Listings API | ✅ Done |
| Payments + Unlocks | ✅ Done |
| Frontend (login, seeker, lister) | ✅ Done |
| Maven install | ✅ Done |
| Admin panel | 🔲 Next |
| SMS provider | 🔲 Pending |
| Media upload | 🔲 Pending |
| Production deploy | 🔲 Pending |
