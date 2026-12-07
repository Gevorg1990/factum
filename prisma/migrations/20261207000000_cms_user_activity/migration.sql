CREATE TABLE "UserPresence" (
    "userId" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "seenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserPresence_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "UserPresence_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "UserPresence_seenAt_idx" ON "UserPresence"("seenAt");

CREATE TABLE "ConfirmedDonation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amountAmd" INTEGER NOT NULL CHECK ("amountAmd" > 0),
    "receivedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ConfirmedDonation_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ConfirmedDonation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "ConfirmedDonation_userId_receivedAt_id_idx" ON "ConfirmedDonation"("userId", "receivedAt", "id");
