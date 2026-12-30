"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useEffect, useState } from "react";

const SUBJECTS: [string, string][] = [
  ["PPU", "Pengetahuan dan Pemahaman Umum"],
  ["KPU", "Kemampuan Penalaran Umum"],
  ["PK", "Pengetahuan Kuantitatif"],
  ["PM", "Penalaran Matematika"],
  ["PBM", "Pemahaman Bacaan dan Menulis"],
  ["LBE", "Literasi Bahasa Inggris"],
  ["LIP", "Literasi Ilmu Pengetahuan"],
];
// Lembar jawaban: satu bulatan terisi per baris.
const ANSWERS = [1, 3, 0, 2, 4, 1, 3];

/** Selesai login, kembali ke jurusan yang tadi dicek. */
const afterLogin = () => {
  const back = new URLSearchParams(window.location.search).get("kembali");
  // Hanya halaman tertentu, supaya tidak bisa diarahkan ke situs lain.
  return back && /^\/(cek-peluang-ptn(\?id=\d+)?|daftar-tryout)$/.test(back)
    ? back
    : "/?dari=login";
};

export default function AuthPage() {
  const session = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session?.status === "authenticated") {
      router.push(afterLogin());
    }
  }, [session, router]);

  // Kembali dari halaman Google lewat tombol back: aktifkan lagi tombolnya.
  useEffect(() => {
    const reset = () => setLoading(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleSignIn = () => {
    setLoading(true);
    void signIn("google", { callbackUrl: afterLogin() });
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-[1.15fr_1fr]">
      <section
        aria-labelledby="tagline"
        className="flex flex-col justify-center bg-nero-deep px-6 py-12 text-white sm:px-12 lg:px-[clamp(32px,6vw,104px)] lg:py-14"
      >
        <h1
          id="tagline"
          lang="en"
          className="max-w-[13ch] text-balance text-[clamp(34px,3.8vw,58px)] font-extrabold leading-[1.08] tracking-[-0.025em]"
        >
          Your way to a bright future
        </h1>
        <p className="mt-4 max-w-[44ch] text-[17px] leading-relaxed text-[#c4e2d3]">
          Tryout, modul, catatan tutor, dan video materi untuk persiapan UTBK
          kamu.
        </p>
        <ul className="mt-11 max-w-[560px]">
          {SUBJECTS.map(([code, name], row) => (
            <li
              key={code}
              className="grid grid-cols-[44px_1fr] items-center gap-3 border-t border-white/15 py-3 text-sm sm:grid-cols-[52px_1fr_auto]"
            >
              <b className="text-[15px]">{code}</b>
              <span className="text-[#c4e2d3]">{name}</span>
              <div className="hidden gap-[7px] sm:flex" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <i
                    key={i}
                    className={
                      i === ANSWERS[row]
                        ? "h-[15px] w-[15px] rounded-full border-[1.5px] border-nero-amber bg-nero-amber"
                        : "h-[15px] w-[15px] rounded-full border-[1.5px] border-white/45"
                    }
                  />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <main className="relative order-first flex flex-col items-center justify-center px-6 pb-12 pt-10 lg:order-none lg:py-12">
        <div className="w-full max-w-[360px]">
          <div className="relative mb-8 -ml-1 h-[60px] w-[193px] overflow-hidden lg:mb-12">
            <Image
              src="/logo2.png"
              alt="Nerolusi"
              fill
              sizes="193px"
              priority
              className="object-cover"
            />
          </div>
          <h2 className="text-[28px] font-extrabold tracking-[-0.02em]">
            Masuk ke akunmu
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-nero-soft">
            Pakai akun Google untuk lanjut belajar dan melihat skor tryout kamu.
          </p>
          <button
            type="button"
            onClick={handleSignIn}
            disabled={loading}
            className="mt-7 flex h-[54px] w-full items-center justify-center gap-3 rounded-xl border-[1.5px] border-[#bccac2] bg-white text-base font-semibold text-nero-ink transition-colors hover:border-nero-green hover:bg-[#f3faf6] hover:shadow-[0_6px_18px_-10px_rgba(18,64,44,.4)] active:bg-[#e7f4ed] disabled:cursor-progress disabled:text-nero-soft focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-nero-lit"
          >
            <svg viewBox="0 0 48 48" aria-hidden="true" className="h-5 w-5">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.77 24c0-1.59.27-3.14.76-4.59l-7.98-6.19A23.99 23.99 0 0 0 0 24c0 3.88.92 7.54 2.56 10.78z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            <span>{loading ? "Menghubungkan…" : "Masuk dengan Google"}</span>
          </button>
        </div>
        <p className="mt-7 text-center text-sm text-nero-soft lg:absolute lg:bottom-7 lg:mt-0">
          Tidak bisa masuk?{" "}
          <a
            href="https://wa.me/6285591402079"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-nero-green underline underline-offset-[3px]"
          >
            Hubungi Bantuan
          </a>
        </p>
      </main>
    </div>
  );
}
