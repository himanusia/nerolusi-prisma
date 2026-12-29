"use client";

import { Lock } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "~/app/_components/ui/button";
import { Input } from "~/app/_components/ui/input";
import { formatNumber } from "~/lib/jurusanDetail";
import { cn } from "~/lib/utils";
import { api } from "~/trpc/react";

const VERDICT = {
  Aman: "bg-nero-tint2 text-nero-deep",
  Bersaing: "bg-[#fdf1dc] text-nero-amber-ink",
  Berisiko: "bg-nero-red-tint text-[#8f2a1c]",
};

const card = "block rounded-2xl border border-nero-line bg-white p-5 sm:p-6";

/** Terkunci sampai siswa enroll UTBK atau TKA. Server juga memeriksanya. */
export default function RaporCheck({
  majorId,
  subjects,
}: {
  majorId: number;
  subjects: string[];
}) {
  const { data: session } = useSession();
  const check = api.analysis.checkRapor.useMutation({
    onError: (error) => toast.error(error.message),
  });
  const user = session?.user;
  const isPremium =
    !!user?.enrolledUtbk ||
    !!user?.enrolledTka ||
    user?.role === "admin" ||
    user?.role === "teacher";

  const labels = [
    "Rata-rata rapor",
    subjects[0] ?? "Mapel utama 1",
    subjects[1] ?? "Mapel utama 2",
  ];
  const heading = (
    <>
      <h2 className="flex flex-wrap items-center gap-2.5 text-lg font-extrabold">
        Cek peluang rapormu
        <span className="rounded-full bg-[#fdf1dc] px-2.5 py-0.5 text-xs font-bold text-nero-amber-ink">
          Premium
        </span>
      </h2>
      <p className="mb-4 text-sm text-nero-soft">
        Masukkan nilai rapor, lalu lihat peluangmu di jurusan ini.
      </p>
    </>
  );
  const grid = "mb-3 grid grid-cols-3 gap-2.5";
  const label =
    "flex flex-col justify-end gap-1 text-[13px] font-semibold text-nero-soft";

  if (!isPremium) {
    return (
      <Link
        href="/beli-paket"
        className={cn(card, "transition-colors hover:border-nero-green")}
      >
        {heading}
        <div className={grid} aria-hidden="true">
          {labels.map((name, i) => (
            <span key={i} className={label}>
              {name}
              <span className="grid h-[42px] place-items-center rounded-[10px] bg-[#f0f3f1] text-nero-faint">
                <Lock className="size-4" />
              </span>
            </span>
          ))}
        </div>
        <span className="flex h-[42px] items-center justify-center rounded-xl bg-nero-green text-sm font-semibold text-white">
          Buka dengan paket premium
        </span>
      </Link>
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const [average, first, second] = [0, 1, 2].map((i) =>
      Number(values.get(`nilai-${i}`)),
    );
    check.mutate({ id: majorId, average, subjects: [first!, second!] });
  };
  const result = check.data;

  return (
    <form className={card} onSubmit={handleSubmit}>
      {heading}
      <div className={grid}>
        {labels.map((name, i) => (
          <label key={i} className={label}>
            {name}
            <Input
              name={`nilai-${i}`}
              type="number"
              min={0}
              max={100}
              step="0.1"
              required
              className="h-[42px] rounded-[10px] border-[1.5px] border-nero-line text-nero-ink"
            />
          </label>
        ))}
      </div>
      <Button
        type="submit"
        className="h-[42px] w-full"
        disabled={check.isPending}
      >
        {check.isPending ? "Menghitung..." : "Cek peluang"}
      </Button>
      {result && (
        <p
          role="status"
          className={cn("mt-3 rounded-xl px-3.5 py-3 text-sm", VERDICT[result.level])}
        >
          <b>{result.level}.</b> Nilai gabunganmu {formatNumber(result.score)},{" "}
          {result.diff === 0
            ? "sama dengan"
            : `${formatNumber(Math.abs(result.diff))} poin di ${result.diff > 0 ? "atas" : "bawah"}`}{" "}
          passing grade {formatNumber(result.passingGrade)}.
        </p>
      )}
    </form>
  );
}
