-- Dijalankan setiap deploy di Vercel, aman diulang.
-- Subtes "Literasi Bahasa Indonesia" berganti nama di UTBK 2027.
-- Hanya namanya yang berubah, materi dan modulnya tetap terhubung lewat id.
UPDATE "public"."Subject"
SET "name" = 'Literasi Ilmu Pengetahuan'
WHERE "name" = 'Literasi Bahasa Indonesia' AND "mode" = 'utbk';
