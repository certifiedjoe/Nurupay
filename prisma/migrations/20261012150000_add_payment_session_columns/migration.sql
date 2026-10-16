
-- Add the required payment session columns if they do not exist.
ALTER TABLE "PaymentSession"
ADD COLUMN IF NOT EXISTS "sessionId" TEXT,
ADD COLUMN IF NOT EXISTS "nurupayCollectionId" TEXT;

-- Populate session IDs only for existing rows that lack one.
UPDATE "PaymentSession"
SET "sessionId" = gen_random_uuid()::TEXT
WHERE "sessionId" IS NULL;

-- Require session IDs.
ALTER TABLE "PaymentSession"
ALTER COLUMN "sessionId" SET NOT NULL;

-- Ensure both fields have unique indexes.
CREATE UNIQUE INDEX IF NOT EXISTS "PaymentSession_sessionId_key"
ON "PaymentSession"("sessionId");

CREATE UNIQUE INDEX IF NOT EXISTS "PaymentSession_nurupayCollectionId_key"
ON "PaymentSession"("nurupayCollectionId");
