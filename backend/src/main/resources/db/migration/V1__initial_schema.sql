-- RentalPro Initial Schema
-- Flyway migration V1

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── USERS ────────────────────────────────────────────────────
CREATE TABLE users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone             VARCHAR(20) UNIQUE NOT NULL,
  name              VARCHAR(200) NOT NULL DEFAULT '',
  email             VARCHAR(255),
  profile_image     TEXT,
  role              VARCHAR(20) NOT NULL DEFAULT 'SEEKER'
                      CHECK (role IN ('SEEKER','LISTER','ADMIN')),
  status            VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
                      CHECK (status IN ('ACTIVE','SUSPENDED','DELETED')),
  free_unlocks_used INT NOT NULL DEFAULT 0,
  total_unlocks     INT NOT NULL DEFAULT 0,
  total_spent       NUMERIC(12,2) NOT NULL DEFAULT 0,
  otp_code          VARCHAR(6),
  otp_expires_at    TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_phone  ON users(phone);
CREATE INDEX idx_users_role   ON users(role);
CREATE INDEX idx_users_status ON users(status);

-- ── LISTINGS ─────────────────────────────────────────────────
CREATE TABLE listings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_type  VARCHAR(10) NOT NULL DEFAULT 'RENT'
                  CHECK (listing_type IN ('RENT','SALE')),
  property_type VARCHAR(20) NOT NULL DEFAULT 'RESIDENTIAL'
                  CHECK (property_type IN ('RESIDENTIAL','COMMERCIAL')),
  title         VARCHAR(300) NOT NULL,
  description   TEXT,
  price         NUMERIC(12,2) NOT NULL,
  location      VARCHAR(300) NOT NULL,
  address       TEXT,                    -- revealed after unlock
  phone         VARCHAR(20),             -- revealed after unlock
  video_url     TEXT,
  cover_image   TEXT,
  lat           DOUBLE PRECISION,
  lng           DOUBLE PRECISION,
  available     BOOLEAN NOT NULL DEFAULT TRUE,
  verified      BOOLEAN NOT NULL DEFAULT FALSE,
  featured      BOOLEAN NOT NULL DEFAULT FALSE,
  status        VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
                  CHECK (status IN ('ACTIVE','INACTIVE','SUSPENDED','ARCHIVED')),
  views         INT NOT NULL DEFAULT 0,
  unlocks_count INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_listings_owner_id   ON listings(owner_id);
CREATE INDEX idx_listings_status     ON listings(status);
CREATE INDEX idx_listings_available  ON listings(available);
CREATE INDEX idx_listings_location   ON listings(location);
CREATE INDEX idx_listings_price      ON listings(price);
CREATE INDEX idx_listings_featured   ON listings(featured DESC);
CREATE INDEX idx_listings_created_at ON listings(created_at DESC);

-- ── PAYMENTS ─────────────────────────────────────────────────
CREATE TABLE payments (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            UUID NOT NULL REFERENCES users(id),
  listing_id         UUID NOT NULL REFERENCES listings(id),
  amount             NUMERIC(10,2) NOT NULL,
  currency           VARCHAR(5) NOT NULL DEFAULT 'INR',
  cf_order_id        VARCHAR(100) UNIQUE,
  cf_payment_id      VARCHAR(100),
  payment_session_id TEXT,
  status             VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                       CHECK (status IN ('PENDING','COMPLETED','FAILED','CANCELLED','REFUNDED')),
  webhook_verified   BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at       TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_payments_user_id    ON payments(user_id);
CREATE INDEX idx_payments_listing_id ON payments(listing_id);
CREATE INDEX idx_payments_status     ON payments(status);

-- ── UNLOCKS ──────────────────────────────────────────────────
CREATE TABLE unlocks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id),
  listing_id      UUID NOT NULL REFERENCES listings(id),
  payment_id      UUID REFERENCES payments(id),
  is_free         BOOLEAN NOT NULL DEFAULT FALSE,
  contact_phone   VARCHAR(20),
  contact_address TEXT,
  unlocked_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at      TIMESTAMPTZ DEFAULT NOW() + INTERVAL '1 year',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, listing_id)
);
CREATE INDEX idx_unlocks_user_id    ON unlocks(user_id);
CREATE INDEX idx_unlocks_listing_id ON unlocks(listing_id);

-- ── SAVES (wishlist) ─────────────────────────────────────────
CREATE TABLE saves (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id),
  listing_id  UUID NOT NULL REFERENCES listings(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, listing_id)
);
CREATE INDEX idx_saves_user_id ON saves(user_id);

-- ── AUTO-UPDATE updated_at ───────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_listings_updated_at
  BEFORE UPDATE ON listings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
