"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "~/app/_components/ui/button";

import TokenCard from "~/app/_components/token-card";
import { TbTargetArrow, TbBook, TbCoins } from "react-icons/tb";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "~/trpc/react";
import { PackageCard } from "./package-card";
import { toast } from "sonner";
import LoadingPage from "~/app/loading";
import ErrorPage from "~/app/error";

export default function BeliPaketPage() {
  const { data: session, status } = useSession();
  // const router = useRouter();
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<{
    title: "Paket TKA" | "Paket UTBK";
    price: number;
  } | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const {
    data: pricingData,
    isLoading: isPricingLoading,
    isError: isPricingError,
  } = api.payment.getPrice.useQuery();

  const createPayment = api.payment.createCheckout.useMutation({
    onSuccess: (dokuUrl) => {
      // Direct redirect to DOKU's hosted checkout page
      window.location.href = dokuUrl;
    },
    onError: (error) => {
      setIsRedirecting(false);
      toast.error(`Gagal melakukan checkout: ${error.message}`);
    },
  });

  const handleBuyPackage = (
    packageTitle: "Paket TKA" | "Paket UTBK",
    price: number,
  ) => {
    setSelectedPackage({ title: packageTitle, price });
    setShowPurchaseDialog(true);
  };

  const handlePurchaseConfirm = () => {
    setShowPurchaseDialog(false);
    setSelectedPackage(null);

    setIsRedirecting(true);

    const idempotencyKey = crypto.randomUUID();
    const type = selectedPackage?.title === "Paket TKA" ? "tka" : "utbk";

    createPayment.mutate({
      idempotencyKey,
      type,
      userId: session?.user.id,
      amount: selectedPackage.price,
    });
  };

  if (status === "loading" || isPricingLoading) {
    return <LoadingPage />;
  }

  if (isPricingError) {
    return <ErrorPage />;
  }
  return (
    <div className="nero-in flex flex-col gap-10">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="grid size-[52px] shrink-0 place-items-center rounded-[14px] bg-nero-deep text-white">
            <TbCoins className="size-[26px]" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold leading-tight sm:text-[28px]">
              Beli Paket
            </h1>
            <p className="text-nero-soft">
              Pilih paket yang sesuai dengan kebutuhan belajar Anda
            </p>
          </div>
        </div>
        <TokenCard tokenAmount={session.user.token ?? 0} isMini />
      </section>

      {/* Token Card */}
      {/* <TokenCard tokenAmount={userTokens} /> */}

      {/* Package Cards */}
      <div className="grid items-stretch gap-5 md:grid-cols-3">
        {/* UTBK Package */}
        <PackageCard
          title="Paket UTBK"
          description="Persiapan lengkap untuk UTBK SNBT 2026"
          price={`Rp${pricingData.utbkPrice.toLocaleString("id-ID")},00`}
          features={[
            "10+ Try Out UTBK terlengkap",
            "Pembahasan detail setiap soal",
            "Analisis skor dan ranking",
            "Latihan soal unlimited",
            "Video pembahasan materi",
          ]}
          icon={<TbTargetArrow className="size-[26px]" />}
          // href={"/"}
          onClick={() => handleBuyPackage("Paket UTBK", pricingData.utbkPrice)}
          disabled={isRedirecting}
        />

        {/* TKA Package */}
        <PackageCard
          title="Paket TKA"
          description="Tes Kemampuan Akademik untuk berbagai jurusan"
          price={`Rp${pricingData.tkaPrice.toLocaleString("id-ID")},00`}
          features={[
            "Try Out TKA Saintek & Soshum",
            "Materi lengkap per mata pelajaran",
            "Bank soal dengan berbagai pertanyaan",
            "Progress tracking detail",
            "Video pembelajaran",
          ]}
          icon={<TbBook className="size-[26px]" />}
          // href={"https://bit.ly/Nerolusi-INTI-TKA2025"}
          disabled={isRedirecting}
          onClick={() => handleBuyPackage("Paket TKA", pricingData.tkaPrice)}
        />

        <TokenCard tokenAmount={session.user.token ?? 0} isMini={false} />
      </div>

      {/* Purchase Confirmation Dialog */}
      {showPurchaseDialog && selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1b14]/40">
          <div className="nero-pop mx-4 w-full max-w-[440px] rounded-[18px] bg-white p-7 shadow-[0_30px_60px_-20px_rgba(13,27,20,.4)]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-extrabold">Konfirmasi Pembelian</h3>
              <button
                onClick={() => setShowPurchaseDialog(false)}
                aria-label="Tutup"
                className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-green"
              >
                ✕
              </button>
            </div>

            <div className="mb-6">
              <h4 className="mb-1 text-lg font-bold text-nero-green">
                {selectedPackage.title}
              </h4>
              <p className="mb-4 text-nero-soft">
                Apakah Anda yakin ingin membeli paket ini?
              </p>
              <div className="rounded-xl border border-nero-line bg-nero-bg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-nero-soft">Harga:</span>
                  <div className="flex items-center gap-2">
                    <span className="tabular font-extrabold">
                      {selectedPackage.price}
                    </span>
                  </div>
                </div>
                              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="default"
                onClick={handlePurchaseConfirm}
                className="h-[46px] flex-1"
              >
                Konfirmasi
              </Button>
              <Button
                onClick={() => setShowPurchaseDialog(false)}
                variant="outline"
                className="h-[46px] flex-1"
              >
                Batal
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
