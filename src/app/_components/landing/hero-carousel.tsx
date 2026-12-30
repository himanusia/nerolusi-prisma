"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "~/lib/utils";
import "./banner.css";
import { ALUMNI, WA_LINK } from "./promo";
import { useCarousel } from "./use-carousel";
import { useTryoutLink } from "./use-tryout-link";

const button =
  "inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-[14px] px-5 text-sm font-bold transition-transform hover:-translate-y-0.5 md:min-h-[50px] md:px-6 md:text-base";
const yellow = cn(button, "bg-[#ffd83d] text-[#2a1a02]");
const ghost = cn(button, "border-[1.5px] border-white/40 bg-white/10 text-white");
const chip =
  "rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm font-bold";
const SIGNS = ["1", "+", "2", "×", "5", "9", "3", "÷", "7", "4"];

const heading =
  "text-[34px] font-extrabold leading-[1.14] tracking-[-0.025em] md:text-[clamp(36px,4.6vw,58px)]";

function Poster({ src, alt, children }: { src: string; alt: string; children?: ReactNode }) {
  return (
    <div className="hc-art relative mx-auto w-full max-w-[470px]">
    <Image
      src={src}
      alt={alt}
      width={540}
      height={675}
      sizes="(max-width: 768px) 220px, 330px"
      className="mx-auto w-full max-w-[220px] rotate-[4deg] rounded-[18px] border-[6px] border-white shadow-[0_30px_60px_rgba(0,0,0,.38)] md:max-w-[330px]"
    />
    {children}
    </div>
  );
}

export default function HeroCarousel() {
  // Slide tryout disembunyikan kalau admin menutup pendaftaran.
  const tryout = useTryoutLink();

  const actions = (children: ReactNode) => (
    <div
      {...holdProps}
      className="mt-1 flex flex-wrap justify-center gap-3 md:justify-start"
    >
      {children}
    </div>
  );

  const slides: {
    id: string;
    bg: string;
    deco?: ReactNode;
    copy: () => ReactNode;
    art: ReactNode;
  }[] =
    [
      {
        id: "dasar",
        bg: "bg-[linear-gradient(115deg,#0f3725,#2b7f57)]",
        copy: () => (
          <>
            <p className={chip}>Bareng Nerolusi</p>
            <h1 className="text-[28px] font-extrabold leading-[1.14] tracking-[-0.025em] md:text-[clamp(32px,3.9vw,48px)]">
              Belajar Dasar UTBK terarah, Masuk kampus impian &amp; bikin orang
              tua bangga...
            </h1>
            <p className="text-[15px] font-bold text-[#f4c65f] md:text-[21px]">
              Bahkan kalo kamu mulai dari 0.
            </p>
            {actions(
              <>
                <Link href="#paket" className={cn(button, "bg-white text-nero-deep")}>
                  Lihat Paket!
                  <ArrowRight className="size-[18px]" />
                </Link>
                <Link href="/utbk" className={ghost}>
                  E-Learning
                </Link>
              </>,
            )}
          </>
        ),
        art: (
          <div className="hc-art relative -mb-20 w-full max-w-[300px] justify-self-center self-end md:max-w-[470px]">
            <span className="hc-ring" aria-hidden="true" />
            <span className="hc-fx" aria-hidden="true">
              {SIGNS.map((sign, i) => (
                <i key={i}>{sign}</i>
              ))}
            </span>
            <Image
              src="/landing/anak-SMA.png"
              alt="Dua siswa SMA membawa buku"
              width={940}
              height={940}
              priority
              sizes="(max-width: 768px) 300px, 470px"
              className="relative h-auto w-full"
            />
          </div>
        ),
      },
    ];

  slides.push({
    id: "gotbk",
    bg: "bg-[#5c1a22]",
    deco: <span className="hc-rays" />,
    copy: () => (
      <>
        <p className={chip}>Special price hingga 1 Januari</p>
        <h2 className={heading}>
          Re-opening <span className="block text-[#ffd83d]">GO-TBK 2027</span>
        </h2>
        <p className="flex flex-wrap items-baseline justify-center gap-x-4 md:justify-start">
          <b className="text-[38px] font-extrabold md:text-[56px]">Rp329.000</b>
          <s className="text-xl font-semibold text-white/65">Rp650.000</s>
        </p>
        <p className="text-[15px] font-semibold text-white/90 md:text-lg">
          65x pertemuan online · 7x try out · bimbingan 24 jam
        </p>
        {actions(
          <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className={yellow}>
            Tanya-tanya via WhatsApp
            <ArrowRight className="size-[18px]" />
          </a>,
        )}
        <div className="mt-2 flex flex-wrap items-center justify-center text-[13px] text-white/80">
          {ALUMNI.map(([file, name]) => (
            <Image
              key={file}
              src={`/banner/${file}.jpg`}
              alt={name}
              width={44}
              height={44}
              className="-mr-3 size-11 rounded-full border-2 border-white object-cover object-top"
            />
          ))}
          <span className="ml-6 text-left">
            Alumni kami di
            <b className="block text-sm text-white">UNPAD, UNS, UPI, UNBRAW</b>
          </span>
        </div>
      </>
    ),
    art: (
      <Poster src="/banner/poster-gotbk.jpg" alt="Poster Re-opening GO-TBK 2027">
        <span className="hc-say one">
          “alhamdulillah keterima pilihan pertama” <i>Khaylila</i>
        </span>
        <span className="hc-say two">
          “Alhamdulillah Kak Lulus” <i>Rizky</i>
        </span>
      </Poster>
    ),
  });

  if (!tryout.closed) {
    slides.push({
      id: "tryout",
      bg: "bg-[linear-gradient(115deg,#7c1010,#c92424)]",
      deco: (
        <>
          <span className="hc-arc" />
          <span className="hc-dot" />
        </>
      ),
      copy: () => (
        <>
          <p className={chip}>Pengerjaan 28 Des – 1 Jan</p>
          <h2 className={heading}>
            Free Tryout <span className="text-[#ffd83d]">#1</span> UTBK SNBT 2027
          </h2>
          <p className="text-[15px] font-semibold text-white/90 md:text-lg">
            Penilaian IRT, pembahasan video, sertifikat, dan doorprize. Gratis.
          </p>
          {actions(
            <>
              <Link
                href={tryout.href}
                {...(tryout.external && { target: "_blank", rel: "noopener noreferrer" })}
                className={yellow}
              >
                Daftar Gratis
                <ArrowRight className="size-[18px]" />
              </Link>
              <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className={ghost}>
                Tanya-tanya via WhatsApp
              </a>
            </>,
          )}
        </>
      ),
      art: (
        <Poster src="/banner/poster-tryout.jpg" alt="Poster Free Tryout #1 UTBK SNBT 2027" />
      ),
    });
  }

  const { track, index, go, onScroll, holdProps } = useCarousel(slides.length);
  const arrow = "grid size-9 place-items-center rounded-full hover:bg-white/15";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Sorotan Nerolusi"
      className="relative bg-nero-deep text-white"
    >
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className={cn("relative flex min-w-0 flex-[0_0_100%] snap-start overflow-hidden", slide.bg)}
            {...(i !== index && { inert: true })}
          >
            <div className="hc-deco" aria-hidden="true">
              {slide.deco}
            </div>
            <div className="relative z-[1] mx-auto grid w-full max-w-[1080px] content-start items-center gap-6 px-5 pb-20 pt-8 text-center sm:px-8 lg:px-16 md:min-h-[560px] md:grid-cols-[1.1fr_.9fr] md:content-center md:gap-10 md:pt-12 md:text-left">
              <div className="flex flex-col items-center gap-3 md:items-start md:gap-4">
                {slide.copy()}
              </div>
              {slide.art}
            </div>
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div
          {...holdProps}
          className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/30 p-1.5"
        >
          <button type="button" aria-label="Slide sebelumnya" className={arrow} onClick={() => go(index - 1)}>
            <ChevronLeft className="size-[18px]" />
          </button>
          <div className="flex">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                aria-current={i === index}
                onClick={() => go(i)}
                className="grid h-9 w-[26px] place-items-center"
              >
                <span
                  className={cn(
                    "h-2 rounded-full transition-all",
                    i === index ? "w-[22px] bg-white" : "w-2 bg-white/45",
                  )}
                />
              </button>
            ))}
          </div>
          <button type="button" aria-label="Slide berikutnya" className={arrow} onClick={() => go(index + 1)}>
            <ChevronRight className="size-[18px]" />
          </button>
        </div>
      )}
    </section>
  );
}
