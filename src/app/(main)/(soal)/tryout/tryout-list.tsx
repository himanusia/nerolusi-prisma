"use client";

import ErrorPage from "~/app/error";
import LoadingPage from "~/app/loading";
import { api, RouterOutputs } from "~/trpc/react";
import { useRouter } from "next/navigation";
import TryOutCard, { type TryOutData } from "~/app/_components/tryout-card";
import { toast } from "sonner";
import { useState } from "react";
import { FileText } from "lucide-react";

interface TryoutListProps {
  classId?: number;
  isTka: boolean;
}

type TryoutPackage = RouterOutputs["package"]["getTryoutPackages"][number];

const TryoutList = ({ classId, isTka }: TryoutListProps) => {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | TryOutData["status"]>("all");

  const {
    data: packages,
    isLoading,
    isError,
    refetch,
  } = api.package.getTryoutPackages.useQuery({ classId, isTka });

  const purchaseTryOutMutation = api.package.purchasePackage.useMutation();

  const handlePurchase = async (tryOutId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      purchaseTryOutMutation.mutate(
        { packageId: tryOutId },
        {
          onSuccess: () => {
            refetch(); // Refetch the data to update the UI
            resolve();
          },
          onError: (error) => {
            reject(error);
          },
        },
      );
    });
  };

  const convertPackageToTryOutData = (
    pkg: TryoutPackage,
    index: number,
  ): TryOutData => {
    const status = getPackageStatus(pkg);
    const packageNumber = index + 1;

    return {
      id: pkg.id,
      title: pkg.name,
      subtitle: `Try Out #${packageNumber}`,
      dateRange:
        pkg.TOstart && pkg.TOend
          ? `${new Date(pkg.TOstart).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
            })} - ${new Date(pkg.TOend).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}`
          : "Tanggal belum ditentukan",
      isEnded: new Date(pkg.TOend) < new Date(),
      status: status.type,
      number: packageNumber.toString(),
      participants: 0,
      difficulty: "medium",
      tokenPrice: pkg.tokenPrice, // Include tokenPrice for purchase dialog
      mode: pkg.mode ?? "tka",
    };
  };

  const getPackageStatus = (pkg: TryoutPackage) => {
    const isPackageEndDatePassed = new Date(pkg.TOend) < new Date();
    const isPackageStarted = new Date(pkg.TOstart) <= new Date();

    const isPurchased = pkg.userPackage?.length > 0;
    const isCompleted =
      isPurchased &&
      pkg.quizSession?.length > 0 &&
      pkg.quizSession?.length === pkg.subtests.length;
    if (isCompleted) {
      return {
        type: "completed" as const,
      };
    } else if (isPurchased && isPackageStarted) {
      return {
        type: "available" as const,
      };
    } else if (isPurchased && !isPackageStarted) {
      return {
        type: "upcoming" as const,
      };
    } else {
      return {
        type: "unpurchased" as const,
      };
    }
  };

  const handleCardClick = (pkg: TryoutPackage) => {
    const status = getPackageStatus(pkg);

    if (status.type === "completed") {
      router.push(`/tryout/${pkg.id}/scores`);
    } else if (status.type === "upcoming") {
      toast.info(
        "Tryout akan dimulai pada " + new Date(pkg.TOstart).toLocaleString(),
      );
    } else if (status.type === "available" || !pkg.tokenPrice) {
      router.push(`/tryout/${pkg.id}`);
    }
    // Note: Purchase case is now handled directly by TryOutCard component
  };

  const handleTryOutClick = (tryOut: TryOutData) => {
    const pkg = packages?.find((p) => p.id === tryOut.id);
    if (pkg) {
      handleCardClick(pkg);
    }
  };

  return isError ? (
    <ErrorPage />
  ) : isLoading ? (
    <LoadingPage />
  ) : (
    <section>
      <div className="mb-[18px]">
        <h2 className="text-xl font-extrabold leading-snug">Try Out Tersedia</h2>
        <p className="mt-1 text-nero-soft">
          {packages?.length ?? 0} tryout siap dikerjakan.
        </p>
      </div>

      {(() => {
        const items = (packages ?? []).map((pkg, index) =>
          convertPackageToTryOutData(pkg, index),
        );
        const filters: ["all" | TryOutData["status"], string][] = [
          ["all", "Semua"],
          ["available", "Tersedia"],
          ["unpurchased", "Belum dibeli"],
          ["upcoming", "Segera dibuka"],
          ["completed", "Selesai"],
        ];
        const count = (k: "all" | TryOutData["status"]) =>
          k === "all" ? items.length : items.filter((t) => t.status === k).length;
        const active = count(filter) ? filter : "all";
        const shown = active === "all" ? items : items.filter((t) => t.status === active);

        return (
          <>
            <div
              role="group"
              aria-label="Filter status tryout"
              className="mb-[18px] flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
            >
              {filters.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={active === k}
                  disabled={!count(k)}
                  onClick={() => setFilter(k)}
                  className={`flex h-[38px] shrink-0 items-center gap-2 rounded-full border-[1.5px] pl-3.5 pr-2 text-sm font-semibold transition-colors disabled:opacity-45 ${
                    active === k
                      ? "border-nero-deep bg-nero-deep text-white"
                      : "border-nero-line bg-white text-nero-soft hover:border-nero-green hover:text-nero-ink disabled:hover:border-nero-line"
                  }`}
                >
                  {label}
                  <i
                    className={`tabular grid h-6 min-w-6 place-items-center rounded-full px-[7px] text-xs font-bold not-italic ${
                      active === k ? "bg-white/15 text-white" : "bg-nero-bg"
                    }`}
                  >
                    {count(k)}
                  </i>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((tryOutData) => (
                <TryOutCard
                  key={tryOutData.id}
                  tryOut={tryOutData}
                  onTryOutClick={handleTryOutClick}
                  onPurchase={handlePurchase}
                />
              ))}
            </div>
          </>
        );
      })()}

      {packages?.length === 0 && (
        <div className="flex min-h-[180px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-nero-line bg-white p-8 text-center text-nero-soft">
          <FileText className="mb-1.5 size-10 text-[#a9bfb2]" />
          <b className="font-semibold text-nero-ink">
            Tidak ada try out yang tersedia
          </b>
          <small className="text-[13px] text-nero-faint">
            Try out akan muncul di sini ketika tersedia
          </small>
        </div>
      )}
    </section>
  );
};

export default TryoutList;
