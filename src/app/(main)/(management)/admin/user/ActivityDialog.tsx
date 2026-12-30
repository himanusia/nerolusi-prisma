"use client";

import { User } from "@prisma/client";
import { useState } from "react";

import { getSubtestDisplayName } from "~/app/(main)/(soal)/tryout/[packageId]/_components/subtest-utils";
import { Button } from "~/app/_components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/app/_components/ui/dialog";
import { api, type RouterOutputs } from "~/trpc/react";

const FILTERS = ["Semua", "UTBK", "TKA"] as const;

type Activity = RouterOutputs["user"]["getActivity"][number];

export default function ActivityDialog({
  user,
  onClose,
}: {
  user: User | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!user} onOpenChange={(open) => !open && onClose()}>
      {/* Judul tetap di atas; daftar paketnya yang di-scroll. */}
      <DialogContent className="flex max-h-[85vh] w-[95vw] max-w-3xl flex-col gap-3 p-4 sm:p-6">
        {user && <Content key={user.id} user={user} />}
      </DialogContent>
    </Dialog>
  );
}

function Content({ user }: { user: User }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Semua");
  const activity = api.user.getActivity.useQuery({ userId: user.id });
  const all = activity.data ?? [];
  const shown = all.filter((p) => filter === "Semua" || p.mode === filter);
  const count = (mode: Activity["mode"]) =>
    all.filter((p) => p.mode === mode).length;

  return (
    <>
      <div className="pr-8">
        <DialogTitle className="text-lg font-bold">
          Aktivitas {user.name ?? "tanpa nama"}
        </DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">
          {user.email}
          {activity.data &&
            ` · ${all.length} paket dikerjakan (${count("UTBK")} UTBK, ${count("TKA")} TKA)`}
        </DialogDescription>
      </div>
      <div className="flex gap-2">
        {FILTERS.map((item) => (
          <Button
            key={item}
            size="sm"
            variant={filter === item ? "default" : "outline"}
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
          >
            {item}
          </Button>
        ))}
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {activity.isError ? (
          <p className="text-sm text-red-600">Gagal memuat aktivitas.</p>
        ) : activity.isLoading ? (
          <p className="text-sm text-muted-foreground">Memuat...</p>
        ) : shown.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada tryout{filter !== "Semua" && ` ${filter}`} yang
            dikerjakan.
          </p>
        ) : (
          shown.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)
        )}
      </div>
    </>
  );
}

function PackageCard({ pkg }: { pkg: Activity }) {
  const done = pkg.subtests.filter((t) => t.status === "done").length;
  return (
    <section className="rounded-xl border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
        <h3>
          {pkg.name}{" "}
          <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium">
            {pkg.mode}
          </span>
        </h3>
        <span>Rata-rata {pkg.averageScore}</span>
      </div>
      <p className="mb-2 text-xs text-muted-foreground">
        Terakhir dikerjakan{" "}
        {new Date(pkg.lastActivity).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}{" "}
        · {done} dari {pkg.subtests.length} subtes selesai
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="py-1 text-left font-medium">Subtes</th>
              {["Benar", "Salah", "Kosong", "Skor"].map((label) => (
                <th key={label} className="w-16 py-1 text-right font-medium">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pkg.subtests.map((t) => (
              <tr key={t.id} className="border-b">
                <td className="py-1">
                  {getSubtestDisplayName(t.type).full}
                  {t.status !== "done" && (
                    <span className="text-muted-foreground">
                      {t.status === "started"
                        ? " (belum selesai)"
                        : " (belum dikerjakan)"}
                    </span>
                  )}
                </td>
                {[t.correct, t.wrong, t.empty, t.score].map((value, i) => (
                  <td key={i} className="py-1 text-right tabular-nums">
                    {t.status === "done" ? value : i === 3 ? 0 : "-"}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="font-bold text-green-700">
              <td className="py-1" colSpan={4}>
                Rata-rata paket
              </td>
              <td className="py-1 text-right tabular-nums">
                {pkg.averageScore}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
