-- Existing members keep their access. Older application versions cannot
-- silently create activated accounts for the new site.
ALTER TABLE "User" ADD COLUMN "activationRequired" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ALTER COLUMN "activationRequired" SET DEFAULT true;
ALTER TABLE "User" ADD COLUMN "googleSubject" TEXT;
CREATE UNIQUE INDEX "User_googleSubject_key" ON "User"("googleSubject");

CREATE TABLE "PendingRegistration" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL,
  "tokenHash" TEXT UNIQUE NOT NULL,
  "codeHash" TEXT NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "googleSubject" TEXT,
  "name" TEXT,
  "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "PendingRegistration_expiresAt_idx" ON "PendingRegistration"("expiresAt");
CREATE INDEX "PendingRegistration_email_idx" ON "PendingRegistration"("email");

CREATE TABLE "DonationNotice" (
  "donationId" TEXT PRIMARY KEY REFERENCES "ConfirmedDonation"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "nextAttempt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "sentAt" TIMESTAMP(3),
  "claimedAt" TIMESTAMP(3)
);
CREATE INDEX "DonationNotice_sentAt_nextAttempt_idx" ON "DonationNotice"("sentAt","nextAttempt");
-- Enqueue only new confirmations, never historic or simulated donations.
CREATE FUNCTION queue_donation_notice() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."amountAmd" > 0 THEN
    INSERT INTO "DonationNotice" ("donationId") VALUES (NEW.id)
      ON CONFLICT ("donationId") DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER confirmed_donation_notice AFTER INSERT ON "ConfirmedDonation"
  FOR EACH ROW EXECUTE FUNCTION queue_donation_notice();
