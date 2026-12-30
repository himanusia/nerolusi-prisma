"use client";

import { ChevronDown, Plus } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "~/app/_components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/app/_components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/app/_components/ui/popover";
import ErrorPage from "~/app/error";
import PromoBanner from "~/app/_components/landing/promo-banner";
import LoadingPage from "~/app/loading";
import type { Jalur, MajorDetail } from "~/lib/jurusanDetail";
import { cn } from "~/lib/utils";
import { api } from "~/trpc/react";
import CompareTable from "./compare-table";
import LockedAnalysis from "./locked-analysis";
import PathView, { type AnalysisMajor } from "./path-view";
import SaveChoice from "./save-choice";

const COMPARE_KEY = "nerolusi-compare";
const MAX_COMPARE = 4;

const PATHS: { key: Jalur; title: string; subtitle: string }[] = [
  { key: "snbp", title: "SNBP", subtitle: "Pakai nilai rapor" },
  { key: "snbt", title: "SNBT", subtitle: "Pakai skor UTBK" },
];

function Picker({
  label,
  placeholder,
  word,
  items,
  value,
  onPick,
  disabled,
}: {
  label: string;
  placeholder: string;
  word: string;
  items: { id: number; name: string }[];
  value?: string;
  onPick: (id: number) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  // Daftarnya selalu ke bawah, jadi geser halaman dulu kalau ruangnya kurang.
  const toggle = (next: boolean) => {
    setOpen(next);
    const box = trigger.current?.getBoundingClientRect();
    if (!next || !box) return;
    const missing = 380 - (window.innerHeight - box.bottom);
    if (missing > 0) {
      // Jangan sampai tombolnya tertutup menu atas.
      window.scrollBy({ top: Math.min(missing, box.top - 100), behavior: "smooth" });
    }
  };

  return (
    <div className="min-w-0 text-left">
      <span className="mb-1.5 block text-[13px] font-bold">{label}</span>
      <Popover open={open} onOpenChange={toggle}>
        <PopoverTrigger asChild>
          <button
            ref={trigger}
            type="button"
            disabled={disabled}
            aria-label={placeholder}
            className="flex h-[52px] w-full items-center justify-between gap-2 rounded-xl border-[1.5px] border-nero-line bg-white px-3.5 text-left font-medium transition-colors hover:border-nero-green disabled:cursor-not-allowed disabled:bg-[#f0f3f1] disabled:hover:border-nero-line"
          >
            <span className={cn("truncate", !value && "text-nero-faint")}>
              {value ?? placeholder}
            </span>
            <ChevronDown className="size-4 shrink-0 text-nero-soft" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          side="bottom"
          align="start"
          // Selalu ke bawah. Tinggi daftarnya mengikuti sisa layar.
          avoidCollisions={false}
          className="w-[var(--radix-popover-trigger-width)] rounded-xl border-nero-line p-0"
        >
          <Command>
            <CommandInput placeholder={`Cari ${word}...`} />
            <CommandList className="max-h-[clamp(160px,calc(var(--radix-popover-content-available-height)_-_60px),300px)]">
              <CommandEmpty>Tidak ada {word} ditemukan</CommandEmpty>
              <CommandGroup>
                {items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={`${item.name} ${item.id}`}
                    onSelect={() => {
                      onPick(item.id);
                      setOpen(false);
                    }}
                  >
                    {item.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function MajorHeader({
  major,
  onCompare,
}: {
  major: {
    id: number;
    name: string;
    university: string;
    detail: Pick<
      MajorDetail,
      "jenjang" | "rumpun" | "deskripsi" | "matkul" | "prospek"
    >;
  };
  /** Tidak diisi untuk yang belum login: tombol simpan dan banding disembunyikan. */
  onCompare?: () => void;
}) {
  const { detail } = major;
  const facts = [
    ["Yang dipelajari", detail.matkul],
    ["Prospek kerja", detail.prospek],
  ] as const;
  return (
    <section
      className={cn(
        "grid gap-6 rounded-2xl border border-nero-line bg-white p-5 sm:p-6 lg:gap-8",
        onCompare && "lg:grid-cols-[minmax(0,1fr)_280px]",
      )}
    >
      <div>
        <h2 className="text-2xl font-extrabold leading-tight sm:text-[26px]">
          {major.name}
        </h2>
        <p className="mb-3 mt-0.5 text-sm font-bold text-nero-green">
          {[
            major.university,
            detail.jenjang,
            detail.rumpun && `Rumpun ${detail.rumpun}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <p className="max-w-[65ch] text-nero-soft">{detail.deskripsi}</p>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {facts.map(([title, items]) => (
            <div key={title}>
              <dt className="text-[13px] font-bold">{title}</dt>
              <dd className="text-sm text-nero-soft">
                {items.join(", ") || "–"}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {onCompare && (
        <div className="flex flex-col gap-2 self-start">
          <SaveChoice majorId={major.id} />
          <Button variant="outline" className="h-11" onClick={onCompare}>
            <Plus className="mr-2 size-4" />
            Bandingkan
          </Button>
        </div>
      )}
    </section>
  );
}

function CekPeluang() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const isGuest = status === "unauthenticated";
  const idParam = Number(useSearchParams().get("id"));
  const majorId = Number.isInteger(idParam) && idParam > 0 ? idParam : null;

  const [pickedUniversity, setPickedUniversity] = useState<number | null>(null);
  const [jalur, setJalur] = useState<Jalur>("snbp");
  const [compared, setCompared] = useState<number[]>([]);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(COMPARE_KEY) ?? "[]",
      );
      if (Array.isArray(saved)) {
        setCompared(saved.filter(Number.isInteger).slice(0, MAX_COMPARE));
      }
    } catch {
      // Simpanan lama yang rusak diabaikan.
    }
  }, []);

  const saveCompared = (ids: number[]) => {
    setCompared(ids);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(ids));
  };

  const options = api.analysis.options.useQuery();
  const info = api.analysis.info.useQuery(
    { id: majorId ?? 0 },
    { enabled: isGuest && !!majorId },
  );
  const result = api.analysis.get.useQuery(
    { ids: [majorId ?? 0] },
    { enabled: !!session && !!majorId },
  );
  const major = result.data?.[0] as AnalysisMajor | undefined;

  if (options.isError || result.isError || info.isError) return <ErrorPage />;
  if (!options.data) return <LoadingPage />;

  const universities = options.data;
  const university =
    universities.find((u) => u.id === pickedUniversity) ??
    universities.find((u) => u.Major.some((m) => m.id === majorId));
  const selected = university?.Major.find((m) => m.id === majorId);
  const open = (id: number) => {
    setPickedUniversity(null);
    router.push(`/cek-peluang-ptn?id=${id}`, { scroll: false });
  };

  const addToCompare = () => {
    if (!majorId) return;
    if (compared.includes(majorId)) {
      toast.info("Jurusan ini sudah ada di perbandingan");
    } else if (compared.length === MAX_COMPARE) {
      toast.info(`Maksimal ${MAX_COMPARE} jurusan. Hapus satu dulu`);
    } else {
      saveCompared([...compared, majorId]);
      toast.success("Ditambahkan ke perbandingan");
    }
  };

  return (
    <div className="nero-in flex flex-col gap-6">
      {/* Jarak bawahnya sudah diatur gap halaman. */}
      <div className="mx-auto w-full max-w-[860px] empty:hidden [&>section]:mb-0">
        <PromoBanner tryoutOnly />
      </div>
      <section
        className={cn(
          "mx-auto w-full max-w-[820px] text-center",
          !selected && "sm:py-6",
        )}
      >
        <h1 className="text-[28px] font-extrabold leading-tight">
          Cek Peluang PTN
        </h1>
        <p className="mt-1 text-nero-soft">
          Pilih universitas dan jurusan, lalu lihat peluangmu lewat SNBP atau
          SNBT.
        </p>
        {universities.length ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Picker
              label="Universitas"
              placeholder="Pilih universitas"
              word="universitas"
              items={universities}
              value={university?.name}
              onPick={setPickedUniversity}
            />
            <Picker
              label="Jurusan"
              placeholder={
                university ? "Pilih jurusan" : "Pilih universitas dulu"
              }
              word="jurusan"
              items={university?.Major ?? []}
              value={selected?.name}
              onPick={open}
              disabled={!university}
            />
          </div>
        ) : (
          <p className="mt-6 rounded-2xl border border-nero-line bg-white p-6 text-nero-soft">
            Data jurusan sedang disiapkan. Coba lagi nanti, ya.
          </p>
        )}
      </section>

      {/* Ruang supaya halaman bisa digeser dan daftar pilihan tidak terpotong. */}
      {!selected && <div aria-hidden="true" className="h-72" />}

      {selected && (result.isLoading || info.isLoading) && <LoadingPage />}
      {selected && isGuest && info.data && (
        <>
          <MajorHeader major={info.data} />
          <LockedAnalysis majorId={info.data.id} />
        </>
      )}
      {selected && major && (
        <>
          <MajorHeader major={major} onCompare={addToCompare} />

          <div
            role="group"
            aria-label="Pilih jalur seleksi"
            className="mx-auto mt-2 grid w-full max-w-[460px] grid-cols-2 gap-1.5 rounded-2xl bg-nero-tint2 p-1.5"
          >
            {PATHS.map((path) => (
              <button
                key={path.key}
                type="button"
                aria-pressed={jalur === path.key}
                onClick={() => setJalur(path.key)}
                className={cn(
                  "rounded-xl px-3 py-2.5 transition-colors",
                  jalur === path.key
                    ? "bg-nero-green text-white"
                    : "text-nero-soft hover:text-nero-ink",
                )}
              >
                <b className="block text-[17px] font-extrabold leading-snug">
                  {path.title}
                </b>
                <small className="block text-[13px]">{path.subtitle}</small>
              </button>
            ))}
          </div>

          <PathView key={major.id} major={major} jalur={jalur} onOpen={open} />

          <CompareTable
            ids={compared}
            onOpen={open}
            onRemove={(id) => saveCompared(compared.filter((x) => x !== id))}
          />
        </>
      )}
    </div>
  );
}

export default function CekPeluangPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <CekPeluang />
    </Suspense>
  );
}
