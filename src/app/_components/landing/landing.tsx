import { Check, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "~/lib/utils";
import HeroCarousel from "./hero-carousel";
import { WA_LINK } from "./promo";
import Reveal from "./reveal";

const PROBLEMS = [
  "Bingung Mulai Belajar UTBK Dari Mana?",
  "Butuh Mentor Tapi Harga Bimbel Mahal?",
  "Khawatir Dengan Kemampuan Diri?",
];

const FEATURES: [string, string, string][] = [
  [
    "Simulasi UTBK Asli",
    "Dengan Akurat!",
    "Menyediakan platform Try-Out dan simulasi soal yang mirip dengan UTBK asli!",
  ],
  [
    "Komunitas Pejuang UTBK",
    "dan Konsultasi Privat!",
    "Membangun komunitas belajar yang SOLID antar murid! Menyediakan layanan konsultasi segala hal terkait UTBK!",
  ],
  [
    "Video Materi RUTIN Dengan",
    "Pengajar Expert",
    "Menyediakan pembelajaran online dengan menyediakan rekaman materi! Rekaman TERBARU keluar secara bertahap!",
  ],
  [
    "Drill Soal",
    "Pengasah Otak!",
    "Paket pengerjaan DRILL SOAL yang sistematis setiap menyelesaikan video pembelajaran.",
  ],
];

const TUTORS = ["7", "2", "4", "3", "", "6", "5", "8", "10", "11", "12"];

const PLANS = [
  {
    name: "SMA Reguler",
    before: "Rp 290.000",
    price: "Rp 49.000",
    included: [
      "Akses website Nerolusi",
      "Video Materi Lengkap",
      "Modul Pembelajaran",
      "Latihan Soal Per Materi",
      "7x Try-Outs",
    ],
    excluded: ["Pertemuan online", "Rekaman kelas", "Konsul UTBK"],
  },
  {
    name: "SMA Plus",
    before: "Rp 650.000",
    price: "Rp 329.000",
    top: true,
    included: [
      "65x Pertemuan Online dengan Tutor",
      "Bimbingan 24 Jam",
      "7x Try-Outs",
      "Konsul UTBK",
      "Video Materi Lengkap",
      "Rekaman Kelas",
      "Modul Pembelajaran",
      "Latihan Soal Per Materi",
      "50 murid per kelas",
      "Akun Nerolusi pribadi",
      "Komunitas Belajar",
    ],
    excluded: [] as string[],
  },
];

const TESTIMONIALS = [
  ["yasmin", "Yasmin", "Kedokteran UNPAD", "SEMUA materi yang diajarin ke aku mudah banget ditangkap!"],
  ["Djordan", "Djordan", "Teknik Mesin UNS", "Materinya terstruktur dan banyak trik cepat yang diajarin sama kakak-kakak mentor"],
  ["Firyal2", "Firyal", "Ilmu Kelautan UNBRAW", "Fleksibel, cocok untuk aku yang jadwalnya padet. Mentornya juga sabar dan ramah BANGET"],
  ["Zulfa2", "Zulfa", "Kelautan dan Perikanan UPI", "Suasana belajar di Nerolusi kondusif banget dan seru!"],
] as const;

const wa = { href: WA_LINK, target: "_blank", rel: "noopener noreferrer" };

/** Kartu sebaris muncul bergantian. */
const delay = (i: number) => ({ "--delay": `${i * 0.12}s` }) as CSSProperties;

function Section({
  id,
  className,
  title,
  sub,
  children,
}: {
  id?: string;
  className?: string;
  title: ReactNode;
  sub?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-[68px] py-14 text-center md:py-20", className)}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <h2 data-reveal="" className="text-[25px] font-extrabold leading-tight md:text-[34px]">
          {title}
        </h2>
        {sub && <p data-reveal="" className="mt-2 text-lg font-bold md:text-[21px]">{sub}</p>}
        {children}
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <main className="bg-nero-bg text-nero-ink">
      <HeroCarousel />
      <Reveal />

      <Section
        className="bg-nero-deep text-white"
        title={
          <>
            Kamu Juga Lagi Ngerasain
            <br />
            <span className="text-nero-amber">Feeling</span> Ini Ga?...
          </>
        }
      >
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PROBLEMS.map((text, i) => (
            <div key={text} data-reveal="" style={delay(i)} className="flex flex-col items-center gap-4 rounded-2xl bg-white p-6">
              <Image
                src={`/landing/Problems-${i + 1}.png`}
                alt=""
                width={112}
                height={112}
                className="h-auto w-28 rounded-2xl bg-nero-green px-1 pt-1"
              />
              <p className="text-[17px] font-bold text-nero-deep">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="layanan"
        title="Kami Hadir Sebagai Solusi Teman Belajar Kamu"
        sub={<span className="text-nero-green">Dengan Fasilitas...</span>}
      >
        <div className="mt-10 grid gap-5 text-left md:grid-cols-2">
          {FEATURES.map(([title, accent, text], i) => (
            <article key={title} data-reveal="" style={delay(i % 2)} className="flex flex-col rounded-2xl border border-nero-line bg-white p-6">
              <h3 className="text-xl font-extrabold text-nero-deep">
                {title} <span className="text-nero-green">{accent}</span>
              </h3>
              <p className="mt-2 text-nero-soft">{text}</p>
              <div className="mt-5 flex min-h-56 flex-1 items-end justify-center rounded-xl bg-nero-bg p-4">
                <Image
                  src={`/landing/Feature-${i + 1}.png`}
                  alt=""
                  width={480}
                  height={300}
                  sizes="(max-width: 768px) 80vw, 480px"
                  className="max-h-48 w-auto object-contain"
                />
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section
        className="bg-nero-tint"
        title="Dengan Pengajar Friendly & Profesional"
        sub={<span className="text-nero-green">Dari Berbagai TOP PTN di Indonesia...</span>}
      >
        <div data-reveal="" className="mt-10 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto pb-3">
          {TUTORS.map((number, i) => (
            <Image
              key={number}
              src={`/landing/tutor/TUTOR${number}.png`}
              alt={`Tutor ${i + 1}`}
              width={416}
              height={520}
              sizes="208px"
              className="h-auto w-52 flex-none snap-start rounded-2xl border border-nero-line bg-white"
            />
          ))}
        </div>
      </Section>

      <Section
        title={<><span className="text-nero-green">Pendaftaran</span> Hanya Dengan 5 Menit,</>}
        sub={<span className="text-nero-green">Kamu Bisa Langsung Mulai Belajar...</span>}
      >
        <div className="mt-10 grid justify-center gap-6 md:grid-cols-[repeat(2,minmax(0,352px))]">
          {["Kontak", "Daftar"].map((label, i) => (
            <div key={label} data-reveal="" style={delay(i)} className="relative mx-auto w-full max-w-[352px]">
              <Image
                src={`/landing/Registration-${i + 1}.png`}
                alt={label}
                width={704}
                height={704}
                sizes="352px"
                className="h-auto w-full rounded-2xl"
              />
              <a {...wa} className="absolute bottom-[12%] left-1/2 -translate-x-1/2 rounded-xl bg-nero-ink px-6 py-2.5 text-sm font-semibold text-white">
                {label}
              </a>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="paket"
        className="bg-nero-deep text-white"
        title="Bimbel Online UTBK Dengan Harga Paling Terjangkau"
        sub={
          <>
            Paket Dimulai Dari{" "}
            <mark className="rounded-lg bg-nero-amber px-2 text-nero-ink">49k-an</mark>{" "}
            aja...
          </>
        }
      >
        <div className="mx-auto mt-9 grid max-w-[940px] gap-5 text-left text-nero-ink md:grid-cols-2">
          {PLANS.map((plan, i) => (
            <article
              key={plan.name}
              data-reveal=""
              style={delay(i)}
              className={cn(
                "relative flex flex-col rounded-2xl bg-white p-5 md:p-6",
                plan.top && "ring-4 ring-nero-amber",
              )}
            >
              {plan.top && (
                <span className="absolute -top-3.5 right-6 rounded-full bg-nero-amber px-3 py-1 text-xs font-bold">
                  Paling Populer
                </span>
              )}
              <h3 className="flex items-center gap-3 text-lg font-extrabold leading-tight">
                <Image src="/landing/Nerolusi-Icon.png" alt="" width={40} height={40} className="h-auto w-10" />
                <span>
                  Inti-UTBK <span className="text-[#d9941a]">{plan.name}</span>
                  <small className="mt-0.5 block text-xs font-medium text-nero-soft">
                    Akses hingga pelaksanaan UTBK
                  </small>
                </span>
              </h3>
              <div className="my-4 border-y border-nero-line py-3">
                <div className="flex flex-wrap items-baseline gap-x-2.5">
                  <b className="text-[32px] font-extrabold leading-tight text-nero-green">{plan.price}</b>
                  <s className="text-sm font-semibold text-nero-soft">{plan.before}</s>
                </div>
                <small className="block text-xs font-semibold text-nero-red">
                  Promo Sangat Terbatas!
                </small>
              </div>
              {/* Dua daftar terpisah supaya baris panjang tidak membuat celah di kolom sebelah. */}
              <div className="mb-5 grid flex-1 grid-cols-2 content-start gap-x-3 text-[13px] leading-snug">
                {[0, 1].map((column) => (
                  <ul key={column} className="flex flex-col gap-2">
                    {[...plan.included, ...plan.excluded].map((item, n) => {
                      if (n % 2 !== column) return null;
                      const off = plan.excluded.includes(item);
                      return (
                        <li key={item} className={cn("flex gap-1.5", off && "text-nero-faint")}>
                          {off ? (
                            <X className="mt-0.5 size-3.5 shrink-0" aria-label="Tidak termasuk" />
                          ) : (
                            <Check className="mt-0.5 size-3.5 shrink-0 text-nero-green" />
                          )}
                          {item}
                        </li>
                      );
                    })}
                  </ul>
                ))}
              </div>
              <a
                {...wa}
                className={cn(
                  "flex h-11 items-center justify-center rounded-xl text-sm font-semibold",
                  plan.top ? "bg-nero-green text-white" : "border border-nero-line",
                )}
              >
                Pilih Paket Ini!
              </a>
            </article>
          ))}
        </div>
      </Section>

      <Section
        id="testimoni"
        title="Para Alumni Merasakan Dampaknya"
        sub={<span className="text-nero-green">Setelah Belajar Dengan Nerolusi...</span>}
      >
        <div className="mt-10 grid gap-5 text-left md:grid-cols-2">
          {TESTIMONIALS.map(([file, name, major, quote], i) => (
            <figure key={name} data-reveal="" style={delay(i % 2)} className="flex flex-col overflow-hidden rounded-2xl border border-nero-line bg-white md:flex-row">
              <div className="relative h-60 w-full md:h-auto md:min-h-[220px] md:w-2/5">
                <Image
                  src={`/landing/testimoni/${file}.jpg`}
                  alt={name}
                  fill
                  sizes="(max-width: 768px) 100vw, 240px"
                  className="object-cover object-top"
                />
              </div>
              <div className="flex flex-1 flex-col justify-center gap-4 p-5">
                <blockquote className="font-semibold">“{quote}”</blockquote>
                <figcaption className="text-sm text-nero-soft">
                  <b className="block text-base text-nero-green">{name}</b>
                  {major}
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
        <p className="mt-8 font-semibold text-nero-soft">dan masih banyak lagi...</p>
      </Section>

      <Section
        className="bg-nero-green text-white md:py-14"
        title={<span className="text-[#ffd87a]">UTBK dan SNBP Semakin Dekat,</span>}
        sub="Jangan Tunggu Sampai Nyesel. Mulai Sekarang!"
      >
        <Link href="#paket" className="mt-6 inline-flex h-11 items-center rounded-xl bg-white px-6 font-semibold text-nero-deep">
          Lihat Paket!
        </Link>
      </Section>

      <footer className="bg-nero-deep py-14 text-sm text-white/70">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 sm:px-8 md:grid-cols-2">
          <div>
            <span className="relative block h-[46px] w-[150px] overflow-hidden rounded-xl bg-white">
              <Image src="/logo2.png" alt="Nerolusi" fill sizes="150px" className="object-cover" />
            </span>
            <p className="mt-3">© 2023 Nerolusi. All rights reserved.</p>
            <p className="mt-3">
              <a href="https://www.instagram.com/bimbelnerolusi/" target="_blank" rel="noopener noreferrer">Instagram</a>
              {" · "}
              <a href="https://www.tiktok.com/@nerolusi" target="_blank" rel="noopener noreferrer">TikTok</a>
            </p>
          </div>
          <div>
            <h3 className="mb-3 text-[15px] font-bold text-white">Get in Touch</h3>
            <p>
              Cluster Ambassador II Blok D16,<br />
              Perumahan Bukit Dago, Kec. Gunung Sindur,<br />
              Kabupaten Bogor, Jawa Barat 16340.
            </p>
            <p className="mt-3">
              cpnerolusi@gmail.com<br />+62 855 9140 2079
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
