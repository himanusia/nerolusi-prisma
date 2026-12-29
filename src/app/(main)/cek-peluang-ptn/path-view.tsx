"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { getSubjectBySlug } from "~/app/_components/constants";
import { Button } from "~/app/_components/ui/button";
import {
  acceptance,
  formatNumber,
  formatPercent,
  withPrediction,
  type Jalur,
  type MajorDetail,
} from "~/lib/jurusanDetail";
import { api } from "~/trpc/react";
import RaporCheck from "./rapor-check";
import YearChart, { LevelBadge } from "./year-chart";

export interface AnalysisMajor {
  id: number;
  name: string;
  university: string;
  detail: MajorDetail;
}

const TASKS: Record<string, string> = {
  pm: "Tonton 2 video dan kerjakan 1 drill",
  pk: "Baca 1 modul dan kerjakan 1 drill",
  kpu: "Kerjakan 2 drill penalaran",
  ppu: "Baca 1 modul dan 1 catatan tutor",
  pbm: "Baca 1 modul dan kerjakan 1 drill",
  lbi: "Latihan 3 teks bacaan",
  lbe: "Latihan 3 teks bacaan",
};

const card = "rounded-2xl border border-nero-line bg-white p-5 sm:p-6";
const heading = "text-lg font-extrabold";
const hint = "mb-4 text-sm text-nero-soft";

function Subjects({ mapel }: { mapel: string[] }) {
  return (
    <section className={card}>
      <h2 className={heading}>Mapel utama di rapor</h2>
      <p className={hint}>Nilai dua mapel ini paling diperhatikan.</p>
      <div className="grid grid-cols-2 gap-3">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-xl bg-nero-tint p-3.5">
            <small className="block text-[13px] text-nero-soft">
              Mapel utama {i + 1}
            </small>
            <b className="text-[17px]">{mapel[i] ?? "–"}</b>
          </div>
        ))}
      </div>
    </section>
  );
}

function Weights({ subtes, saran }: Pick<MajorDetail, "subtes" | "saran">) {
  const top = Math.max(...subtes.map((s) => s.bobot), 1);
  return (
    <section className={card}>
      <h2 className={heading}>Subtes dengan bobot terbesar</h2>
      <p className={hint}>
        Rekomendasi Nerolusi, bobot per prodi tidak diumumkan resmi.
      </p>
      {subtes.length ? (
        <ul className="space-y-2.5 text-sm">
          {subtes.map(({ slug, bobot }) => (
            <li
              key={slug}
              className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_40px] items-center gap-3"
            >
              <span>{getSubjectBySlug(slug)?.title ?? slug}</span>
              <span className="h-2 rounded-full bg-nero-tint">
                <span
                  className="block h-full rounded-full bg-nero-green"
                  style={{ width: `${(bobot / top) * 100}%` }}
                />
              </span>
              <b className="tabular text-right">{formatPercent(bobot)}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-nero-soft">Bobot subtes belum diisi.</p>
      )}
      {saran.length > 0 && (
        <>
          <h3 className="mb-1.5 mt-5 text-[15px] font-extrabold">
            Materi yang perlu ditingkatkan
          </h3>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">
            {saran.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

function WeeklyTarget({ subtes }: Pick<MajorDetail, "subtes">) {
  return (
    <section className={card}>
      <h2 className={heading}>Target belajar minggu ini</h2>
      <p className={hint}>Mulai dari subtes yang bobotnya paling besar.</p>
      {subtes.length ? (
        <ul>
          {subtes.map(({ slug }) => {
            const subject = getSubjectBySlug(slug);
            if (!subject) return null;
            return (
              <li
                key={slug}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-nero-line py-2.5 first:border-t-0 first:pt-0"
              >
                <span className="min-w-[180px] flex-1">
                  <b className="block text-sm">{subject.title}</b>
                  <small className="block text-xs text-nero-soft">
                    {TASKS[slug]}
                  </small>
                </span>
                <span className="flex gap-1.5">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/modul/materi/${subject.id}`}>Modul</Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/video/materi/${slug}`}>Video</Link>
                  </Button>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-nero-soft">
          Subtes prioritas jurusan ini belum diisi.
        </p>
      )}
    </section>
  );
}

function Alternatives({
  majorId,
  jalur,
  onOpen,
}: {
  majorId: number;
  jalur: Jalur;
  onOpen: (id: number) => void;
}) {
  const { data, isLoading } = api.analysis.alternatives.useQuery({
    id: majorId,
    jalur,
  });
  const word = `passing grade ${jalur === "snbp" ? "rapor" : "UTBK"}`;
  return (
    <section className={card}>
      <h2 className={heading}>Jurusan serumpun yang lebih terjangkau</h2>
      <p className="mb-2 text-sm text-nero-soft">
        {isLoading
          ? "Memuat..."
          : data?.length
            ? `Diurutkan dari ${word} yang paling dekat.`
            : `Belum ada jurusan serumpun dengan ${word} di bawah ini.`}
      </p>
      <ul>
        {data?.map((major) => (
          <li key={major.id} className="border-t border-nero-line first:border-t-0">
            <button
              type="button"
              onClick={() => {
                onOpen(major.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="grid w-full grid-cols-[minmax(0,1fr)_auto_18px] items-center gap-3.5 px-1 py-3 text-left hover:text-nero-green"
            >
              <span>
                <b className="block text-sm">{major.name}</b>
                <small className="block text-xs text-nero-soft">
                  {major.university}
                </small>
              </span>
              <span className="text-right">
                <b className="tabular block text-sm">
                  {formatNumber(major.grade)}
                </b>
                <small className="block text-xs text-nero-soft">
                  {formatNumber(major.diff)} poin lebih rendah
                </small>
              </span>
              <ChevronRight className="size-4 text-nero-faint" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Isi satu jalur, sesuai switch SNBP atau SNBT. */
export default function PathView({
  major,
  jalur,
  onOpen,
}: {
  major: AnalysisMajor;
  jalur: Jalur;
  onOpen: (id: number) => void;
}) {
  const { detail } = major;
  const isSnbp = jalur === "snbp";
  const rows = withPrediction(detail[jalur], jalur);
  const now = rows[2]!;
  const rate = acceptance(now);
  const title = isSnbp ? "Passing grade rapor" : "Passing grade UTBK";

  const stats = [
    {
      label: "Peluang masuk",
      value: rate ? `1 dari ${formatNumber(Math.max(1, Math.round(100 / rate)))}` : "–",
      note: (
        <>
          <LevelBadge row={now} />{" "}
          {rate !== null && `${formatPercent(rate)} pendaftar diterima`}
        </>
      ),
    },
    {
      label: title,
      value: formatNumber(now.grade),
      note: !isSnbp
        ? "Perkiraan, rata-rata skor IRT"
        : detail.raporResmi
          ? "Angka resmi"
          : "Prediksi Nerolusi, belum ada angka resmi",
    },
    {
      label: "Kuota",
      value: now.quota ? `${formatNumber(now.quota)} kursi` : "–",
      note: now.applicants
        ? `Diperebutkan ${formatNumber(now.applicants)} pendaftar (prediksi ${now.year})`
        : "Jumlah pendaftar belum diisi",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="grid divide-y divide-nero-line rounded-2xl border border-nero-line bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:py-6">
        {stats.map((stat) => (
          <div key={stat.label} className="px-5 py-4 sm:px-6 sm:py-0">
            <span className="block text-sm font-semibold text-nero-soft">
              {stat.label}
            </span>
            <strong className="my-1 block text-[28px] font-extrabold leading-tight tracking-tight lg:text-[34px]">
              {stat.value}
            </strong>
            <small className="block text-[13px] text-nero-soft">
              {stat.note}
            </small>
          </div>
        ))}
      </section>

      <YearChart rows={rows} title={title} minSpan={isSnbp ? 4 : 40} />

      <div className="grid gap-6 lg:grid-cols-2">
        {isSnbp ? (
          <>
            <Subjects mapel={detail.mapel} />
            <RaporCheck majorId={major.id} subjects={detail.mapel} />
          </>
        ) : (
          <>
            <Weights subtes={detail.subtes} saran={detail.saran} />
            <WeeklyTarget subtes={detail.subtes} />
          </>
        )}
      </div>

      <Alternatives majorId={major.id} jalur={jalur} onOpen={onOpen} />
    </div>
  );
}
