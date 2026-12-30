"use client";

import { useSession } from "next-auth/react";
import { api } from "~/trpc/react";

/** Dipakai selama admin belum mengatur free tryout di website. */
const OLD_FORM =
  "https://docs.google.com/forms/d/e/1FAIpQLSegQoAdEqQnzWtFeWvYDyF0ukS1Rt-84Tex_qNwFWEux2eEAw/viewform";

/**
 * Tujuan tombol "Daftar Gratis": langsung ke formulirnya. Yang belum login
 * login dulu, lalu otomatis dibawa ke formulir. `closed`: pendaftaran ditutup.
 */
export function useTryoutLink() {
  const { status } = useSession();
  const { data } = api.freeTryout.getButton.useQuery();
  const external = !!data && !data.configured;
  const href = external
    ? OLD_FORM
    : status === "unauthenticated"
      ? "/signin?kembali=%2Fdaftar-tryout"
      : "/daftar-tryout";
  return { href, external, closed: !!data?.configured && !data.title };
}
