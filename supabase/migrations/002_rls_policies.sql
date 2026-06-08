-- ============================================================
-- MotoVault — Migration 002: Row Level Security
-- ============================================================

-- Enable RLS on all user-data tables
ALTER TABLE motorcycles                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_interval_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_logs               ENABLE ROW LEVEL SECURITY;
ALTER TABLE fuel_logs                      ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses                       ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_types              ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- Helper function: get motorcycle owner
-- ============================================================
CREATE OR REPLACE FUNCTION get_motorcycle_owner(p_motorcycle_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT user_id FROM motorcycles WHERE id = p_motorcycle_id;
$$;

-- ============================================================
-- motorcycles policies
-- ============================================================
CREATE POLICY "motorcycles: select own"
  ON motorcycles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "motorcycles: insert own"
  ON motorcycles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "motorcycles: update own"
  ON motorcycles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "motorcycles: delete own"
  ON motorcycles FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- maintenance_types policies  (public read, no user write)
-- ============================================================
CREATE POLICY "maintenance_types: anyone can read"
  ON maintenance_types FOR SELECT
  USING (true);

-- ============================================================
-- maintenance_interval_overrides policies
-- ============================================================
CREATE POLICY "overrides: select own"
  ON maintenance_interval_overrides FOR SELECT
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "overrides: insert own"
  ON maintenance_interval_overrides FOR INSERT
  WITH CHECK (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "overrides: update own"
  ON maintenance_interval_overrides FOR UPDATE
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid())
  WITH CHECK (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "overrides: delete own"
  ON maintenance_interval_overrides FOR DELETE
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid());

-- ============================================================
-- maintenance_logs policies
-- ============================================================
CREATE POLICY "maintenance_logs: select own"
  ON maintenance_logs FOR SELECT
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "maintenance_logs: insert own"
  ON maintenance_logs FOR INSERT
  WITH CHECK (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "maintenance_logs: update own"
  ON maintenance_logs FOR UPDATE
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid())
  WITH CHECK (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "maintenance_logs: delete own"
  ON maintenance_logs FOR DELETE
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid());

-- ============================================================
-- fuel_logs policies
-- ============================================================
CREATE POLICY "fuel_logs: select own"
  ON fuel_logs FOR SELECT
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "fuel_logs: insert own"
  ON fuel_logs FOR INSERT
  WITH CHECK (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "fuel_logs: update own"
  ON fuel_logs FOR UPDATE
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid())
  WITH CHECK (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "fuel_logs: delete own"
  ON fuel_logs FOR DELETE
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid());

-- ============================================================
-- expenses policies
-- ============================================================
CREATE POLICY "expenses: select own"
  ON expenses FOR SELECT
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "expenses: insert own"
  ON expenses FOR INSERT
  WITH CHECK (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "expenses: update own"
  ON expenses FOR UPDATE
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid())
  WITH CHECK (get_motorcycle_owner(motorcycle_id) = auth.uid());

CREATE POLICY "expenses: delete own"
  ON expenses FOR DELETE
  USING (get_motorcycle_owner(motorcycle_id) = auth.uid());
