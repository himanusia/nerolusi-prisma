const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Menampilkan bukti free tryout lewat website sendiri, karena sebagian
 * jaringan memutus sambungan langsung ke utfs.io.
 *
 * Tidak memeriksa login: alamatnya acak dan sama rahasianya dengan link
 * UploadThing. Dengan begitu gambar bisa disimpan di CDN tanpa membebani
 * database, dan link di Excel bisa langsung dibuka.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  if (!/^[\w-]{20,100}$/.test(key)) {
    return new Response("Alamat gambar salah", { status: 400 });
  }

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const file = await fetch(`https://utfs.io/f/${key}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (file.status === 404) break;
      if (!file.ok) continue;

      const type = file.headers.get("content-type") ?? "";
      const size = Number(file.headers.get("content-length") ?? 0);
      if (!/^image\/(jpeg|png)$/.test(type) || size > MAX_BYTES) break;

      return new Response(await file.arrayBuffer(), {
        headers: {
          "Content-Type": type,
          "X-Content-Type-Options": "nosniff",
          "X-Robots-Tag": "noindex",
          "Cache-Control": "public, max-age=604800, s-maxage=2592000, immutable",
        },
      });
    } catch (error) {
      console.error(`Gagal mengambil bukti (percobaan ${attempt}/3):`, error);
    }
  }
  return new Response("Gambar tidak bisa dimuat", {
    status: 404,
    headers: { "Cache-Control": "no-store" },
  });
}
