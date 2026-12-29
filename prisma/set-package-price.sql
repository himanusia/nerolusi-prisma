-- Dijalankan setiap deploy di Vercel, aman diulang.
-- Harga Paket UTBK diatur di sini. Mau ganti harga? Ubah kedua angkanya, lalu deploy.
UPDATE "public"."Price"
SET "paketUtbkPrice" = 329000
WHERE "paketUtbkPrice" <> 329000;
