CREATE TABLE "ProfileAvatar" (
    "userId" TEXT NOT NULL,
    "image" BYTEA NOT NULL,

    CONSTRAINT "ProfileAvatar_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "ProfileAvatar_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
