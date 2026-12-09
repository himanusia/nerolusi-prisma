"use client";

import { Button } from "./_components/ui/button";
import Link from "next/link";

export default function NoPackagePage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-1.5 px-4 text-center">
      <h1 className="text-2xl font-extrabold">Tidak Ada Paket yang Tersedia</h1>
      <p className="text-nero-soft">Silakan beli paket yang tersedia.</p>
      <Link href="/beli-paket" className="mt-4">
        <Button variant="default" className="h-[46px] px-6">
          Beli Paket
        </Button>
      </Link>
    </div>
  );
}
