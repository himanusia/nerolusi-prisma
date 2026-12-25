"use client";

import Link from "next/link";
import { Button } from "~/app/_components/ui/button";
import { api } from "~/trpc/react";

/** Dipakai selama admin belum mengatur free tryout di website. */
const OLD_FORM =
  "https://docs.google.com/forms/d/e/1FAIpQLSegQoAdEqQnzWtFeWvYDyF0ukS1Rt-84Tex_qNwFWEux2eEAw/viewform";

export default function FreeTryoutButton() {
  const { data } = api.freeTryout.getButton.useQuery();

  // Disembunyikan saat memuat, atau kalau pendaftaran ditutup.
  if (!data || (data.configured && !data.title)) return null;

  return (
    <Button
      asChild
      className="h-[42px] w-full rounded-xl bg-nero-green px-[18px] text-sm font-semibold text-white hover:bg-[#246c4a] hover:text-white md:w-auto"
    >
      {data.title ? (
        <Link href="/daftar-tryout">Daftar {data.title}</Link>
      ) : (
        <a href={OLD_FORM} target="_blank" rel="noopener noreferrer">
          Daftar Free Tryout #1
        </a>
      )}
    </Button>
  );
}
