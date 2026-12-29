"use client";

import { X } from "lucide-react";
import {
  acceptance,
  formatNumber,
  formatPercent,
  withPrediction,
} from "~/lib/jurusanDetail";
import { api } from "~/trpc/react";
import type { AnalysisMajor } from "./path-view";

const LINES: [string, (major: AnalysisMajor) => string][] = [
  ["SNBP: diterima", ({ detail }) => formatPercent(acceptance(withPrediction(detail.snbp, "snbp")[2]!))],
  ["SNBP: passing grade rapor", ({ detail }) => formatNumber(withPrediction(detail.snbp, "snbp")[2]!.grade)],
  ["SNBT: diterima", ({ detail }) => formatPercent(acceptance(withPrediction(detail.snbt, "snbt")[2]!))],
  ["SNBT: passing grade UTBK", ({ detail }) => formatNumber(withPrediction(detail.snbt, "snbt")[2]!.grade)],
];

export default function CompareTable({
  ids,
  onOpen,
  onRemove,
}: {
  ids: number[];
  onOpen: (id: number) => void;
  onRemove: (id: number) => void;
}) {
  const { data } = api.analysis.get.useQuery(
    { ids },
    { enabled: ids.length > 0, placeholderData: (previous) => previous },
  );
  // Urutan mengikuti saat ditambahkan. Jurusan yang sudah dihapus admin dilewati.
  const majors = ids.flatMap(
    (id) => (data?.filter((m) => m.id === id) ?? []) as AnalysisMajor[],
  );

  return (
    <section className="rounded-2xl border border-nero-line bg-white p-5 sm:p-6">
      <h2 className="text-lg font-extrabold">Bandingkan jurusan</h2>
      <p className="text-sm text-nero-soft">
        {majors.length === 0
          ? "Klik Bandingkan di 2 sampai 4 jurusan untuk melihatnya berdampingan."
          : majors.length === 1
            ? "Tambahkan satu jurusan lagi untuk mulai membandingkan."
            : "Angka prediksi 2027."}
      </p>
      {majors.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="tabular w-full border-collapse text-center">
            <thead>
              <tr className="border-b border-nero-line align-top">
                <td className="min-w-[130px]" />
                {majors.map((major) => (
                  <th key={major.id} scope="col" className="min-w-[150px] px-2 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        onOpen(major.id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="text-sm font-extrabold text-nero-green hover:underline"
                    >
                      {major.name}
                    </button>
                    <small className="block text-xs font-medium text-nero-soft">
                      {major.university}
                    </small>
                    <button
                      type="button"
                      onClick={() => onRemove(major.id)}
                      aria-label={`Hapus ${major.name} dari perbandingan`}
                      className="mt-1 inline-grid size-7 place-items-center rounded-lg text-nero-faint hover:bg-nero-tint hover:text-nero-red"
                    >
                      <X className="size-4" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LINES.map(([name, render]) => (
                <tr key={name} className="border-b border-nero-line last:border-b-0">
                  <th scope="row" className="py-3 text-left text-[13px] font-semibold text-nero-soft">
                    {name}
                  </th>
                  {majors.map((major) => (
                    <td key={major.id} className="px-2 py-3 font-bold">
                      {render(major)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
