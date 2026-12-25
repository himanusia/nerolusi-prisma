-- Dijalankan setiap deploy di Vercel (lihat "vercel-build" di package.json).
-- Hanya membuat tabel Free Tryout kalau belum ada, tidak mengubah data lama.
DO $$ BEGIN
  CREATE TYPE "public"."RegistrationStatus" AS ENUM ('pending', 'verified', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "public"."FreeTryout" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "groupLink" TEXT NOT NULL,
    "isOpen" BOOLEAN NOT NULL DEFAULT false,
    "fields" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FreeTryout_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."FreeTryoutRegistration" (
    "id" TEXT NOT NULL,
    "freeTryoutId" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "status" "public"."RegistrationStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verifiedAt" TIMESTAMP(3),
    CONSTRAINT "FreeTryoutRegistration_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "FreeTryoutRegistration_freeTryoutId_fkey" FOREIGN KEY ("freeTryoutId") REFERENCES "public"."FreeTryout"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FreeTryoutRegistration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "FreeTryoutRegistration_freeTryoutId_userId_key" ON "public"."FreeTryoutRegistration"("freeTryoutId", "userId");
