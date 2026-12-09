"use client";

import { Button } from "~/app/_components/ui/button";
import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import TryOutCard, { type TryOutData } from "~/app/_components/tryout-card";
import Link from "next/link";

interface TryOutTersediaProps {
  tryOuts: TryOutData[];
  onTryOutClick?: (tryOut: TryOutData) => void;
  onPurchase?: (tryOutId: string) => Promise<void>;
}

export default function TryOutTersedia({
  tryOuts,
  onTryOutClick,
  onPurchase,
}: TryOutTersediaProps) {
  const router = useRouter();

  return (
    <section>
      <div className="mb-[18px] flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold leading-snug">Try Out Tersedia</h2>
          <p className="mt-1 text-nero-soft">
            Kerjakan Try Out mu untuk melihat hasil belajarmu!
          </p>
        </div>
        <Link href={"/tryout"}>
          <Button variant="outline">
            Lihat semua <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tryOuts.map((tryOut) => (
          <TryOutCard
            key={tryOut.id}
            tryOut={tryOut}
            onTryOutClick={onTryOutClick}
            onPurchase={onPurchase}
          />
        ))}
      </div>

      {tryOuts.length === 0 && (
        <div className="rounded-2xl border border-dashed border-nero-line bg-white py-10 text-center text-nero-soft">
          Tidak ada try out yang tersedia saat ini
        </div>
      )}
    </section>
  );
}
