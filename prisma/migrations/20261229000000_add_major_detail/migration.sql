CREATE TABLE "public"."MajorDetail" (
    "majorId" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    CONSTRAINT "MajorDetail_pkey" PRIMARY KEY ("majorId"),
    CONSTRAINT "MajorDetail_majorId_fkey" FOREIGN KEY ("majorId") REFERENCES "public"."Major"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
