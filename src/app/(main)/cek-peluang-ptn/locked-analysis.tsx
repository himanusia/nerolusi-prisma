import { Lock } from "lucide-react";
import Link from "next/link";
import { Button } from "~/app/_components/ui/button";

const bar = "rounded-md bg-[#cfd8d3]";
const box = "rounded-2xl border border-nero-line bg-white p-6";

/**
 * Pengganti analisis untuk yang belum login. Yang di-blur hanya bentuk contoh,
 * bukan data asli, jadi tidak bisa diintip.
 */
export default function LockedAnalysis({ majorId }: { majorId: number }) {
  const back = encodeURIComponent(`/cek-peluang-ptn?id=${majorId}`);
  return (
    <section className="relative">
      <div aria-hidden="true" className="flex select-none flex-col gap-5 opacity-70 blur-[6px] grayscale">
        <div className="mx-auto grid w-full max-w-[460px] grid-cols-2 gap-1.5 rounded-2xl bg-[#e3e8e5] p-1.5">
          <div className="h-14 rounded-xl bg-[#9aa8a0]" />
          <div className="h-14" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={box}>
              <div className={`${bar} h-3 w-24`} />
              <div className={`${bar} mt-4 h-8 w-32`} />
            </div>
          ))}
        </div>
        <div className={`${box} flex h-56 items-end justify-around gap-4`}>
          {[45, 70, 55, 85, 65, 95].map((height) => (
            <div key={height} className={`${bar} w-10`} style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>

      <div className="absolute inset-0 flex items-start justify-center px-4 pt-6">
        <div className="flex w-full max-w-[360px] flex-col items-center gap-3 rounded-2xl border border-nero-line bg-white p-6 text-center shadow-[0_20px_44px_-20px_rgba(18,64,44,.4)]">
          <span className="grid size-14 place-items-center rounded-full bg-nero-tint2 text-nero-deep">
            <Lock className="size-6" />
          </span>
          <h3 className="text-lg font-extrabold">Yuk, login dulu buat lihat analisisnya</h3>
          <p className="text-sm text-nero-soft">
            Passing grade, kuota, dan peluang SNBP maupun SNBT jurusan ini.
          </p>
          <Button asChild className="h-11 w-full">
            <Link href={`/signin?kembali=${back}`}>Lihat Analisis</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
