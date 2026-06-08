-- ============================================================
-- MotoVault — Migration 001: Initial Schema
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- motorcycles
-- ============================================================
CREATE TABLE motorcycles (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name          text NOT NULL,
  manufacturer  text NOT NULL,
  model         text NOT NULL,
  year          int  NOT NULL CHECK (year >= 1900 AND year <= 2100),
  plate_number  text,
  current_odo   int  NOT NULL DEFAULT 0 CHECK (current_odo >= 0),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_motorcycles_user_id ON motorcycles(user_id);

-- ============================================================
-- maintenance_types  (global reference table)
-- ============================================================
CREATE TABLE maintenance_types (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  category        text NOT NULL,
  interval_km     int,
  interval_months int,
  description     text,
  sort_order      int  NOT NULL DEFAULT 0
);

CREATE INDEX idx_maintenance_types_category ON maintenance_types(category);

-- ============================================================
-- maintenance_interval_overrides  (per-user, per-motorcycle)
-- ============================================================
CREATE TABLE maintenance_interval_overrides (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  motorcycle_id        uuid NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
  maintenance_type_id  uuid NOT NULL REFERENCES maintenance_types(id) ON DELETE CASCADE,
  interval_km          int,
  interval_months      int,
  UNIQUE (motorcycle_id, maintenance_type_id)
);

CREATE INDEX idx_overrides_motorcycle ON maintenance_interval_overrides(motorcycle_id);

-- ============================================================
-- maintenance_logs
-- ============================================================
CREATE TABLE maintenance_logs (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  motorcycle_id        uuid NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
  maintenance_type_id  uuid NOT NULL REFERENCES maintenance_types(id) ON DELETE RESTRICT,
  odo                  int  NOT NULL CHECK (odo >= 0),
  cost                 numeric(12, 2),
  notes                text,
  performed_at         date NOT NULL DEFAULT CURRENT_DATE
);

CREATE INDEX idx_maintenance_logs_motorcycle       ON maintenance_logs(motorcycle_id);
CREATE INDEX idx_maintenance_logs_motorcycle_type  ON maintenance_logs(motorcycle_id, maintenance_type_id);
CREATE INDEX idx_maintenance_logs_performed_at     ON maintenance_logs(performed_at DESC);

-- ============================================================
-- fuel_logs
-- ============================================================
CREATE TABLE fuel_logs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  motorcycle_id  uuid    NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
  odo            int     NOT NULL CHECK (odo >= 0),
  liters         numeric(8, 3) NOT NULL CHECK (liters > 0),
  cost           numeric(12, 2),
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_fuel_logs_motorcycle ON fuel_logs(motorcycle_id);
CREATE INDEX idx_fuel_logs_odo        ON fuel_logs(motorcycle_id, odo);

-- ============================================================
-- expenses
-- ============================================================
CREATE TABLE expenses (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  motorcycle_id  uuid    NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
  title          text    NOT NULL,
  amount         numeric(12, 2) NOT NULL CHECK (amount >= 0),
  notes          text,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_expenses_motorcycle  ON expenses(motorcycle_id);
CREATE INDEX idx_expenses_created_at  ON expenses(motorcycle_id, created_at DESC);
