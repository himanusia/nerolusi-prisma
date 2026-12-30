"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "~/lib/utils";
import "./banner.css";
import { ALUMNI, WA_LINK } from "./promo";
import { useCarousel } from "./use-carousel";
import { useTryoutLink } from "./use-tryout-link";

const FX = "1 + 7 ÷ 2 × 5 9 = 3 + 4 8".split(" ");

// Gambar hiasan berukuran tetap, jadi cukup <img> biasa.
/* eslint-disable @next/next/no-img-element */
const img = (className: string, src: string) => (
  <img className={className} src={src} alt="" />
);

/**
 * Banner promosi di E-Learning. Tidak tampil untuk siswa yang sudah enroll (UTBK/TKA) dan admin.
 * `tryoutOnly`: hanya banner Free Tryout (dipakai di Cek Peluang PTN).
 */
export default function PromoBanner({ tryoutOnly = false }: { tryoutOnly?: boolean }) {
  const { data: session, status } = useSession();
  const tryout = useTryoutLink();

  const user = session?.user;
  const hidden =
    status === "loading" ||
    !!user?.enrolledUtbk ||
    !!user?.enrolledTka ||
    user?.role === "admin" ||
    (tryoutOnly && tryout.closed);

  const all: {
    id: string;
    href: string;
    external: boolean;
    label: string;
    art: ReactNode;
  }[] = [
    {
      id: "gotbk",
      href: WA_LINK,
      external: true,
      label: "Re-opening GO-TBK 2027, Rp329.000. Tanya-tanya via WhatsApp",
      art: (
        <>
          <span className="bn-rays" />
          <span className="bn-shade" />
          <span className="bn-copy">
            <span className="bn-h">
              RE-OPENING <em>GO-TBK 2027</em>
            </span>
            <span className="bn-price">
              <b>Rp329.000</b>
              <s>Rp650.000</s>
            </span>
            <span className="bn-p">65x pertemuan online · 7x try out · Hingga 1 Januari</span>
            <span className="bn-btn">Tanya-tanya via WhatsApp →</span>
          </span>
          <span className="bn-alumni">
            <span className="bn-say one">
              “alhamdulillah keterima pilihan pertama” <i>Khaylila</i>
            </span>
            <span className="bn-cards">
              {ALUMNI.map(([file, name, campus]) => (
                <span key={file} className="bn-card">
                  <img src={`/banner/${file}.jpg`} alt="" />
                  <b>{campus}</b>
                  {name}
                </span>
              ))}
            </span>
            <span className="bn-say two">
              “Alhamdulillah Kak Lulus” <i>Rizky</i>
            </span>
          </span>
          {img("bn-poster", "/banner/poster-gotbk.jpg")}
        </>
      ),
    },
    ...(!tryout.closed
      ? [
          {
            id: "tryout",
            href: tryout.href,
            external: tryout.external,
            label: "Free Tryout #1 UTBK SNBT 2027. Daftar gratis",
            art: (
              <>
                <span className="bn-green" />
                <span className="bn-arc" />
                <span className="bn-copy">
                  <span className="bn-h">
                    FREE TRYOUT <em>#1</em>
                    <br />
                    UTBK SNBT 2027
                  </span>
                  <span className="bn-p">Pengerjaan 28 Des – 1 Jan · Gratis</span>
                  <span className="bn-btn">Daftar Gratis →</span>
                </span>
                {img("bn-poster", "/banner/poster-tryout.jpg")}
              </>
            ),
          },
        ]
      : []),
    {
      id: "dasar",
      href: "/#paket",
      external: false,
      label: "Belajar Dasar UTBK terarah. Lihat paket",
      art: (
        <>
          <span className="bn-ring" />
          <span className="bn-fx">
            {FX.map((sign, i) => (
              <i key={i} className={`fx${i + 1}`}>
                {sign}
              </i>
            ))}
          </span>
          <span className="bn-copy">
            <span className="bn-h">
              Belajar Dasar UTBK terarah, Masuk kampus <br />
              impian &amp; bikin orang tua bangga...
            </span>
            <span className="bn-p">Bahkan kalo kamu mulai dari 0.</span>
            <span className="bn-btn">Lihat Paket! →</span>
          </span>
          {img("bn-kids", "/landing/anak-SMA.png")}
        </>
      ),
    },
  ];

  const slides = tryoutOnly ? all.filter((slide) => slide.id === "tryout") : all;
  const single = slides.length < 2;

  const { track, index, go, onScroll, holdProps } = useCarousel(
    hidden ? 0 : slides.length,
  );

  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [hidden, track]);

  if (hidden) return null;

  // Di HP desainnya disusun ke bawah, bukan sekadar diperkecil.
  const narrow = width > 0 && width < 640;
  const base = narrow ? 335 : 1136;
  const height = narrow ? 440 : 240;
  const scale = !width ? 1 : narrow ? Math.min(width / base, 1.25) : width / base;
  const size = {
    "--k": scale,
    "--x": width ? `${(width - base * scale) / 2}px` : "0px",
    "--h": `${Math.round(height * scale)}px`,
  } as CSSProperties;

  return (
    <section
      {...holdProps}
      data-guest-allow
      aria-roledescription="carousel"
      aria-label="Informasi dan promo"
      className={cn("promo mb-8", narrow && "narrow")}
      style={size}
    >
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide) => (
          <Link
            key={slide.id}
            href={slide.href}
            aria-label={slide.label}
            {...(slide.external && { target: "_blank", rel: "noopener noreferrer" })}
            className={`slide ad ad-${slide.id}`}
          >
            <span className="bn" aria-hidden="true">
              {slide.art}
            </span>
          </Link>
        ))}
      </div>
      {!single && (
        <>
          <button type="button" aria-label="Banner sebelumnya" className="promo-nav prev" onClick={() => go(index - 1)}>
            <ChevronLeft className="size-[18px]" />
          </button>
          <button type="button" aria-label="Banner berikutnya" className="promo-nav next" onClick={() => go(index + 1)}>
            <ChevronRight className="size-[18px]" />
          </button>
          <div className="mt-2 flex justify-center">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Banner ${i + 1}`}
                aria-current={i === index}
                onClick={() => go(i)}
                className="grid h-6 w-6 place-items-center"
              >
                <span
                  className={cn(
                    "h-2 rounded-full transition-all",
                    i === index ? "w-5 bg-nero-green" : "w-2 bg-nero-line",
                  )}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
