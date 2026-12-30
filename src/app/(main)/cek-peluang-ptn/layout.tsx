import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cek Peluang Masuk PTN 2027",
  description:
    "Cek peluang masuk PTN lewat SNBP dan SNBT: daya tampung, peminat, dan passing grade tiap jurusan.",
  alternates: { canonical: "/cek-peluang-ptn" },
};

export default function CekPeluangLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
