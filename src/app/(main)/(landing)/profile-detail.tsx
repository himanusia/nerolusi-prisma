'use client';
import ProfilCard from "./profil-card";
import TokenCard from "~/app/_components/token-card";
import DaysLeft from "./days-left";
import { useSession } from "next-auth/react";
import Mode from "./mode";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "~/app/_components/ui/button";

export default function ProfileDetail() {
    const { data: session, status } = useSession();
    const user = session?.user;
    const pathname = usePathname();
    const userTokens = session?.user?.token ?? 0;
    const isUtbk = pathname === "/utbk" || pathname.startsWith("/utbk/");

  return (
    <section className="nero-in mb-10 flex flex-wrap items-center justify-between gap-6">
      <ProfilCard user={{ image: user?.image ?? "", name: user?.name ?? (status === "unauthenticated" ? "Guest" : "") }}>
        <DaysLeft />
      </ProfilCard>
      <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
        <Mode />
        <TokenCard tokenAmount={userTokens} isMini />
        {isUtbk && (
          <Link
            href="https://docs.google.com/forms/d/e/1FAIpQLSegQoAdEqQnzWtFeWvYDyF0ukS1Rt-84Tex_qNwFWEux2eEAw/viewform"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto"
          >
            <Button className="h-[42px] w-full rounded-xl bg-nero-green px-[18px] text-sm font-semibold text-white hover:bg-[#246c4a] hover:text-white md:w-auto">
              Daftar Free Tryout #1
            </Button>
          </Link>
        )}
      </div>
    </section>
  );
}
