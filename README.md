# RentalPro — Enterprise Rental Marketplace

## Stack
- **Backend**: Java 17 + Spring Boot 3.2 + Spring Security + JWT
- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **Database**: PostgreSQL (via Flyway migrations)
- **Payments**: Cashfree Payment Gateway
- **Storage**: Supabase Storage (images/videos)

## Project Structure
```
RentalPro/
├── backend/                  ← Spring Boot REST API
│   ├── src/main/java/com/rentalpro/
│   │   ├── entity/           ← JPA entities (User, Listing, Payment, Unlock, Save)
│   │   ├── repository/       ← Spring Data JPA repositories
│   │   ├── service/          ← Business logic (Auth, Listing, Unlock, Payment)
│   │   ├── controller/       ← REST controllers
│   │   ├── security/         ← JWT filter + utility
│   │   ├── config/           ← SecurityConfig, AppConfig
│   │   ├── dto/              ← Request/Response DTOs
│   │   └── exception/        ← Custom exceptions + global handler
│   └── src/main/resources/
│       ├── application.yml
│       └── db/migration/     ← Flyway SQL migrations
├── frontend/                 ← Next.js app
│   └── src/
│       ├── app/              ← Pages (login, seeker, lister, admin)
│       ├── lib/api.ts        ← Axios API client
│       ├── store/authStore   ← Zustand auth state
│       └── types/            ← TypeScript interfaces
├── docker-compose.yml
└── README.md
```

## API Endpoints
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/send-otp | Public | Send OTP to phone |
| POST | /api/auth/verify-otp | Public | Verify OTP → JWT |
| GET | /api/listings | Public | Browse listings (paginated) |
| GET | /api/listings/{id} | Public | Get single listing |
| POST | /api/listings | LISTER | Create listing |
| PUT | /api/listings/{id} | LISTER | Update listing |
| DELETE | /api/listings/{id} | LISTER | Archive listing |
| GET | /api/listings/mine | LISTER | My listings |
| POST | /api/unlocks/{listingId} | SEEKER | Unlock contact (free or paid) |
| POST | /api/payments/create-order | SEEKER | Create Cashfree order |
| POST | /api/payments/webhook/cashfree | Public | Cashfree webhook |
| GET | /api/payments/verify | SEEKER | Verify payment status |
| GET | /api/admin/stats | ADMIN | Dashboard stats |
| PATCH | /api/admin/listings/{id}/verify | ADMIN | Verify listing |
| PATCH | /api/admin/users/{id}/suspend | ADMIN | Suspend user |

## Free Tier Logic
- First **5 contact unlocks** per user are **FREE**
- After that: **₹50 per unlock** (Cashfree)
- Map (lat/lng) always visible; exact address revealed only after unlock

## Quick Start
```bash
# 1. Start PostgreSQL
docker-compose up postgres -d

# 2. Run backend
cd backend
cp .env.example .env   # fill in your values
./mvnw spring-boot:run

# 3. Run frontend
cd frontend
cp .env.local.example .env.local
npm install && npm run dev
```

## Full Docker run
```bash
docker-compose up --build
```
