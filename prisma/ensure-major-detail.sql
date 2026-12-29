-- Dijalankan setiap deploy di Vercel (lihat "vercel-build" di package.json).
-- Hanya membuat tabel detail jurusan kalau belum ada, tidak mengubah data lama.
CREATE TABLE IF NOT EXISTS "public"."MajorDetail" (
    "majorId" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    CONSTRAINT "MajorDetail_pkey" PRIMARY KEY ("majorId"),
    CONSTRAINT "MajorDetail_majorId_fkey" FOREIGN KEY ("majorId") REFERENCES "public"."Major"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
