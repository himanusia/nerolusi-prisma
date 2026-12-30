'use client';
import ProfilCard from "./profil-card";
import TokenCard from "~/app/_components/token-card";
import DaysLeft from "./days-left";
import { useSession } from "next-auth/react";
import Mode from "./mode";
import FreeTryoutButton from "./free-tryout-button";
import { usePathname } from "next/navigation";
import PromoBanner from "~/app/_components/landing/promo-banner";

export default function ProfileDetail() {
    const { data: session, status } = useSession();
    const user = session?.user;
    const pathname = usePathname();
    const userTokens = session?.user?.token ?? 0;
    const isUtbk = pathname === "/utbk" || pathname.startsWith("/utbk/");

  return (
    <>
    <PromoBanner />
    <section className="nero-in mb-10 flex flex-wrap items-center justify-between gap-6">
      <ProfilCard user={{ image: user?.image ?? "", name: user?.name ?? (status === "unauthenticated" ? "Guest" : "") }}>
        <DaysLeft />
      </ProfilCard>
      <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
        <Mode />
        <TokenCard tokenAmount={userTokens} isMini />
        {isUtbk && <FreeTryoutButton />}
      </div>
    </section>
    </>
  );
}
