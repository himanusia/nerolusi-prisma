"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { cn } from "~/lib/utils";
import { api } from "~/trpc/react";
import { promoOpen, WA_LINK } from "./promo";
import { useCarousel } from "./use-carousel";

/** Banner promosi di E-Learning. Tidak tampil untuk siswa yang sudah enroll UTBK. */
export default function PromoBanner() {
  const { data: session, status } = useSession();
  const { data: tryout } = api.freeTryout.getButton.useQuery();

  const hidden = status === "loading" || !!session?.user.enrolledUtbk;
  const promo = promoOpen();
  const slides = [
    ...(promo
      ? [
          {
            id: "gotbk",
            href: WA_LINK,
            external: true,
            bg: "bg-[#5c1a22]",
            title: "Re-opening GO-TBK 2027",
            price: true,
            text: "65x pertemuan online · 7x try out · Hingga 1 Januari",
            cta: "Tanya-tanya via WhatsApp",
            image: "/banner/poster-gotbk.jpg",
          },
        ]
      : []),
    ...(promo && !(tryout?.configured && !tryout.title)
      ? [
          {
            id: "tryout",
            href: tryout?.title ? "/daftar-tryout" : "/utbk",
            external: false,
            bg: "bg-[linear-gradient(115deg,#7c1010,#c92424)]",
            title: "Free Tryout #1 UTBK SNBT 2027",
            price: false,
            text: "Pengerjaan 28 Des – 1 Jan · Gratis",
            cta: "Daftar Gratis",
            image: "/banner/poster-tryout.jpg",
          },
        ]
      : []),
    {
      id: "dasar",
      href: "/#paket",
      external: false,
      bg: "bg-[linear-gradient(115deg,#0f3725,#2b7f57)]",
      title: "Belajar Dasar UTBK terarah, masuk kampus impian",
      price: false,
      text: "Bahkan kalo kamu mulai dari 0.",
      cta: "Lihat Paket!",
      image: "/landing/anak-SMA.png",
    },
  ];
  const { track, index, go, onScroll, holdProps } = useCarousel(
    hidden ? 0 : slides.length,
  );

  if (hidden) return null;

  return (
    <section
      {...holdProps}
      data-guest-allow
      aria-roledescription="carousel"
      aria-label="Informasi dan promo"
      className="mb-8"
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
            {...(slide.external && { target: "_blank", rel: "noopener noreferrer" })}
            className={cn(
              "flex min-h-[200px] flex-[0_0_100%] snap-start items-center justify-between gap-4 overflow-hidden px-5 py-5 text-white sm:px-10",
              slide.bg,
            )}
          >
            <span className="flex min-w-0 flex-col items-start gap-1.5">
              <b className="text-lg font-extrabold leading-tight sm:text-3xl">
                {slide.title}
              </b>
              {slide.price && (
                <span className="flex flex-wrap items-baseline gap-x-3">
                  <b className="text-2xl font-extrabold sm:text-4xl">Rp329.000</b>
                  <s className="text-sm text-white/65">Rp650.000</s>
                </span>
              )}
              <span className="text-xs font-semibold text-white/85 sm:text-sm">
                {slide.text}
              </span>
              <span className="mt-1.5 rounded-xl bg-[#ffd83d] px-4 py-2 text-xs font-bold text-[#2a1a02] sm:text-sm">
                {slide.cta} →
              </span>
            </span>
            <Image
              src={slide.image}
              alt=""
              width={300}
              height={375}
              sizes="160px"
              className={cn(
                "h-auto w-[90px] shrink-0 sm:w-[140px]",
                slide.id !== "dasar" && "rotate-[4deg] rounded-xl border-4 border-white",
              )}
            />
          </Link>
        ))}
      </div>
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
    </section>
  );
}
