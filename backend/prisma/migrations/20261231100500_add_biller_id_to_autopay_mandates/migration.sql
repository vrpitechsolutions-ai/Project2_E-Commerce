-- Add missing biller_id column to autopay_mandates (aligned with database/schema.sql)
ALTER TABLE "autopay_mandates"
  ADD COLUMN IF NOT EXISTS "biller_id" INTEGER REFERENCES "billers"("id") ON DELETE SET NULL;
