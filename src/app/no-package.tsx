"use client";

import { Button } from "./_components/ui/button";
import Link from "next/link";
import { useSession } from "next-auth/react";

/**
 * Akses ditolak karena belum enroll. Murid yang sudah enroll program lain tidak
 * disuruh beli paket lagi, tapi diarahkan ke admin.
 */
export default function NoPackagePage() {
  const user = useSession().data?.user;
  const program = user?.enrolledUtbk ? "UTBK" : user?.enrolledTka ? "TKA" : null;

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-1.5 px-4 text-center">
      <h1 className="text-2xl font-extrabold">
        {program ? "Program Ini Belum Aktif di Akunmu" : "Tidak Ada Paket yang Tersedia"}
      </h1>
      <p className="text-nero-soft">
        {program
          ? `Akunmu terdaftar sebagai murid ${program}. Kalau seharusnya bisa membuka halaman ini, hubungi admin.`
          : "Silakan beli paket yang tersedia."}
      </p>
      <Link href={program ? "https://wa.me/6285591402079" : "/beli-paket"} className="mt-4">
        <Button variant="default" className="h-[46px] px-6">
          {program ? "Kontak Admin" : "Beli Paket"}
        </Button>
      </Link>
    </div>
  );
}
