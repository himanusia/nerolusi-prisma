"use client";

import { Button } from "./ui/button";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { api } from "~/trpc/react";
import { toast } from "sonner";
import { PackageCard } from "../(main)/beli-paket/package-card";
import { RiCoinsLine } from "react-icons/ri";

interface TokenCardProps {
  tokenAmount: number;
  isMini: boolean;
}

export default function TokenCard({ tokenAmount, isMini }: TokenCardProps) {
  const { data: session } = useSession();
  const [showTokenDialog, setShowTokenDialog] = useState(false);
  const [selectedTokens, setSelectedTokens] = useState(10);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [tokenPackages, setTokenPackages] = useState([
    { amount: 5, price: 10000 },
    { amount: 10, price: 17000 },
    { amount: 15, price: 20000 },
  ]);

  const {
    data: pricingData,
    isLoading: isPricingLoading,
    isError: isPricingError,
  } = api.payment.getPrice.useQuery(undefined, { enabled: !!session });

  // useEffect(() => {
  //   if (pricingData) {
  //     setTokenPackages([
  //       { amount: 1, price: pricingData.tokenPrice * 1 },
  //       { amount: 2, price: pricingData.tokenPrice * 2 },
  //       { amount: 5, price: pricingData.tokenPrice * 5 },
  //       { amount: 10, price: pricingData.tokenPrice * 10 },
  //     ]);
  //   }
  // }, [pricingData]);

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

  const handleTokenSelect = (amount: number) => {
    setSelectedTokens(amount);
  };

  const handleBuyTokens = () => {
    setShowTokenDialog(false);
    setIsRedirecting(true);

    const selectedPkg = tokenPackages.find(
      (pkg) => pkg.amount === selectedTokens,
    );
    if (!selectedPkg) {
      toast.error("Paket token tidak ditemukan");
      setIsRedirecting(false);
      return;
    }

    const idempotencyKey = crypto.randomUUID();

    createPayment.mutate({
      idempotencyKey,
      type: "token",
      userId: session?.user.id,
      amount: selectedPkg.price,
      tokens: selectedPkg.amount,
    });
  };

  return (
    <>
      {isMini ? (
        <div className="inline-flex h-11 items-center rounded-xl border border-nero-line bg-white pl-3">
          <img src="/coinstack.png" alt="" className="size-[22px] rounded-full object-cover" />
          <span className="ml-2 text-[13px] text-nero-soft max-sm:hidden">Token</span>
          <strong className="tabular ml-1.5 mr-3 text-[17px]">{tokenAmount}</strong>
          <button
            type="button"
            aria-label="Beli token"
            className="grid h-full w-[42px] place-items-center rounded-r-xl border-l border-nero-line text-nero-green transition-colors hover:bg-nero-tint disabled:opacity-50"
            onClick={() => setShowTokenDialog(true)}
            disabled={isRedirecting || isPricingLoading || isPricingError}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <PackageCard
          title="Beli Token"
          description="Beli token untuk mengakses try out!"
          price={`Rp${pricingData.tokenPrice.toLocaleString("id-ID")},00`}
          features={[
            "Beli token untuk akses try out",
            "Token berlaku selamanya",
            "Beli sesuai kebutuhanmu",
            "Pembayaran cepat dan aman",
            "Dukungan pelanggan responsif",
          ]}
          icon={<RiCoinsLine className="size-[26px]" />}
          ctaLabel="Beli Token"
          onClick={() => setShowTokenDialog(true)}
          disabled={isRedirecting || isPricingLoading || isPricingError}
        />
      )}

      {/* Token Purchase Dialog */}
      {showTokenDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1b14]/40">
          <div className="nero-pop mx-4 max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-[18px] bg-white p-7 shadow-[0_30px_60px_-20px_rgba(13,27,20,.4)]">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-extrabold">Beli Token</h3>
              <button
                onClick={() => setShowTokenDialog(false)}
                aria-label="Tutup"
                className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] text-nero-soft transition-colors hover:bg-nero-tint hover:text-nero-green"
              >
                ✕
              </button>
            </div>

            <div className="mb-6">
              <p className="mb-4 text-gray-600">
                Pilih paket token yang sesuai dengan kebutuhan Anda
              </p>

              {/* Token Packages */}
              <div className="space-y-3">
                {tokenPackages.map((pkg) => (
                  <div
                    key={pkg.amount}
                    className={`cursor-pointer rounded-xl border-[1.5px] p-4 transition-all ${
                      selectedTokens === pkg.amount
                        ? "border-nero-green bg-nero-tint"
                        : "border-nero-line hover:border-[#a6c8b4]"
                    }`}
                    onClick={() => handleTokenSelect(pkg.amount)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                            selectedTokens === pkg.amount
                              ? "border-nero-green bg-nero-green"
                              : "border-gray-300"
                          }`}
                        >
                          {selectedTokens === pkg.amount && (
                            <div className="h-2 w-2 rounded-full bg-white"></div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <img
                              src="/coinstack.png"
                              alt="Token"
                              className="h-5 w-5"
                            />
                            <span className="text-lg font-semibold">
                              {pkg.amount} Token
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="tabular font-bold text-nero-green">
                          Rp {pkg.price.toLocaleString("id-ID")}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Package Summary */}
            <div className="mb-6 rounded-xl border border-nero-line bg-nero-bg p-4">
              <h4 className="mb-2 font-semibold">Ringkasan Pembelian</h4>
              {(() => {
                const selectedPkg = tokenPackages.find(
                  (pkg) => pkg.amount === selectedTokens,
                );
                return selectedPkg ? (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Paket Token:</span>
                      <span className="font-medium">
                        {selectedPkg.amount} Token
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Harga:</span>
                      <span className="font-medium">
                        Rp {selectedPkg.price.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <hr className="my-2" />
                    <div className="flex justify-between font-semibold">
                      <span>Total Token Anda:</span>
                      <div className="flex items-center gap-2">
                        <img
                          src="/coinstack.png"
                          alt="Token"
                          className="h-4 w-4"
                        />
                        <span>
                          {tokenAmount} + {selectedPkg.amount} ={" "}
                          {tokenAmount + selectedPkg.amount}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : null;
              })()}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="default"
                onClick={handleBuyTokens}
                className="flex-1"
                disabled={isRedirecting}
              >
                {isRedirecting ? "Memproses..." : "Beli Sekarang"}
              </Button>
              <Button
                onClick={() => setShowTokenDialog(false)}
                variant="outline"
                className="flex-1"
                disabled={isRedirecting}
              >
                Batal
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
