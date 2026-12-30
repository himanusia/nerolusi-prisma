"use client";

import { usePathname } from "next/navigation";
import GuestGate from "./guest-gate";

/** Landing page ("/") selebar layar; halaman lain memakai bingkai aplikasi. */
export default function MainShell({
  isGuest,
  children,
}: Readonly<{ isGuest: boolean; children: React.ReactNode }>) {
  if (usePathname() === "/") return <>{children}</>;

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
      <GuestGate isGuest={isGuest}>{children}</GuestGate>
    </div>
  );
}
