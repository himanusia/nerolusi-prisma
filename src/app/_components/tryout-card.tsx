"use client";

import { Button } from "~/app/_components/ui/button";
import { CalendarIcon, ChevronRight } from "lucide-react";
import { ImArrowRight } from "react-icons/im";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

export interface TryOutData {
  id: string;
  title: string;
  subtitle: string;
  dateRange: string;
  status: "available" | "upcoming" | "unpurchased" | "completed";
  isEnded: boolean;
  number: string;
  participants: number;
  difficulty: "easy" | "medium" | "hard";
  token?: number;
  tokenPrice?: number; // Add tokenPrice for purchase dialog
  mode: "tka" | "utbk";
}

interface TryOutCardProps {
  tryOut: TryOutData;
  onTryOutClick?: (tryOut: TryOutData) => void;
  onPurchase?: (tryOutId: string) => Promise<void>; // Add purchase callback
}

export default function TryOutCard({
  tryOut,
  onTryOutClick,
  onPurchase,
}: TryOutCardProps) {
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleCardClick = () => {
    if (tryOut.status === "unpurchased" && tryOut.tokenPrice && onPurchase) {
      // Show purchase dialog for unpurchased packages
      setShowPurchaseDialog(true);
    } else {
      // For all other statuses, use the regular click handler
      onTryOutClick?.(tryOut);
    }
  };

  const handlePurchase = async () => {
    if (!onPurchase) return;

    setIsLoading(true);
    try {
      await onPurchase(tryOut.id);
      setShowPurchaseDialog(false);
      toast.success("Purchase successful!");
    } catch (error) {
      toast.error(
        "Purchase failed: " +
          (error instanceof Error ? error.message : "Unknown error"),
      );
    } finally {
      setIsLoading(false);
    }
  };
  const statusInfo = {
    available: { tag: tryOut.isEnded ? "Sudah berakhir" : "Sedang berlangsung", tagClass: "bg-nero-tint2 text-nero-green", action: "Buka" },
    upcoming: { tag: "Segera dibuka", tagClass: "bg-[#e6eefc] text-[#1d4fa8]", action: "" },
    unpurchased: { tag: "Belum dibeli", tagClass: "bg-[#f6efe2] text-[#7a5a1c]", action: "" },
    completed: { tag: "Hasil tersedia", tagClass: "bg-[#eef1ef] text-nero-deep", action: "Lihat hasil" },
  }[tryOut.status];

  const showCoin =
    tryOut.status === "unpurchased" &&
    tryOut.tokenPrice !== undefined &&
    tryOut.tokenPrice !== null;

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleCardClick();
          }
        }}
        className={`group flex cursor-pointer overflow-hidden rounded-2xl border border-nero-line bg-white text-left transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-nero-green hover:shadow-nero ${
          tryOut.status === "upcoming" ? "opacity-80" : ""
        }`}
      >
        <span className="flex w-[72px] shrink-0 flex-col items-center justify-center gap-0.5 bg-nero-green text-white">
          <small className="text-[11px] font-bold tracking-[0.02em] opacity-85">
            {tryOut.mode?.toUpperCase()}
          </small>
          <b className="tabular text-3xl leading-none">{tryOut.number}</b>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5 px-[18px] py-4">
          <h4 className="text-[17px] font-bold">{tryOut.title}</h4>
          <p className="text-sm text-nero-soft">{tryOut.subtitle}</p>
          {!tryOut.isEnded && (
            <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-nero-faint">
              <CalendarIcon className="size-3.5 shrink-0" />
              <span>{tryOut.dateRange}</span>
            </p>
          )}
          <span className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {showCoin ? (
              <span className="flex items-center gap-2 text-sm font-semibold">
                <i className="size-3.5 rounded-full bg-nero-amber shadow-[inset_0_-2px_0_#d38b10]" />
                {tryOut.tokenPrice} token
              </span>
            ) : statusInfo.action ? (
              <span className="flex items-center gap-2 text-sm font-semibold text-nero-green">
                {statusInfo.action}
                <ImArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
              </span>
            ) : (
              <span />
            )}
            <small
              className={`tabular rounded-full px-2.5 py-[3px] text-xs font-bold ${statusInfo.tagClass}`}
            >
              {statusInfo.tag}
            </small>
          </span>
        </span>
      </div>

      {/* Purchase Dialog */}
      {showPurchaseDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1b14]/40">
          <div className="nero-pop mx-4 w-full max-w-[440px] rounded-[18px] bg-white p-7 shadow-[0_30px_60px_-20px_rgba(13,27,20,.4)]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-extrabold">Pembelian TO</h3>
              <button
                onClick={() => setShowPurchaseDialog(false)}
                aria-label="Tutup"
                className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-green"
                disabled={isLoading}
              >
                ✕
              </button>
            </div>

            <div className="mb-6">
              <h4 className="mb-2 text-lg font-bold text-nero-ink">
                Apakah anda yakin untuk membeli TO ini?
              </h4>
              <p className="rounded-xl bg-[#fdf3df] p-3.5 text-sm text-[#6f4304]">
                Apabila pembelian TO sudah dilakukan, anda tidak akan bisa
                mengembalikan koin anda kembali! apakah yakin untuk melanjutkan
                pembelian?
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handlePurchase}
                className="h-[46px] flex-1"
                disabled={isLoading}
              >
                <Image
                  src="/coin.webp"
                  alt="Coin"
                  className="mr-2 h-5 w-5"
                  width={20}
                  height={20}
                />
                {isLoading
                  ? "Membeli..."
                  : `Ya ${tryOut.tokenPrice ?? tryOut.tokenPrice ?? 1}`}
              </Button>
              <Button
                onClick={() => setShowPurchaseDialog(false)}
                variant="outline"
                className="h-[46px] flex-1"
                disabled={isLoading}
              >
                Tidak
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
