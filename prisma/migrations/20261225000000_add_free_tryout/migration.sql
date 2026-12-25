-- CreateEnum
CREATE TYPE "public"."RegistrationStatus" AS ENUM ('pending', 'verified', 'rejected');

-- CreateTable
CREATE TABLE "public"."FreeTryout" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "groupLink" TEXT NOT NULL,
    "isOpen" BOOLEAN NOT NULL DEFAULT false,
    "fields" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FreeTryout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."FreeTryoutRegistration" (
    "id" TEXT NOT NULL,
    "freeTryoutId" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "status" "public"."RegistrationStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verifiedAt" TIMESTAMP(3),

    CONSTRAINT "FreeTryoutRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FreeTryoutRegistration_freeTryoutId_userId_key" ON "public"."FreeTryoutRegistration"("freeTryoutId", "userId");

-- AddForeignKey
ALTER TABLE "public"."FreeTryoutRegistration" ADD CONSTRAINT "FreeTryoutRegistration_freeTryoutId_fkey" FOREIGN KEY ("freeTryoutId") REFERENCES "public"."FreeTryout"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FreeTryoutRegistration" ADD CONSTRAINT "FreeTryoutRegistration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

