"use client";

import Image from "next/image";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <Image src="/logo.png" alt="Nerolusi" width={160} height={160} />
      <h1 className="text-2xl font-extrabold">Halaman tidak ditemukan</h1>
    </div>
  );
}
