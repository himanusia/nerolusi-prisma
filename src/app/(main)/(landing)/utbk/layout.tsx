import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "E-Learning UTBK SNBT",
  description:
    "Belajar UTBK SNBT online di Nerolusi: modul, catatan tutor, video materi, dan try out dalam satu tempat.",
  alternates: { canonical: "/utbk" },
};

export default function UtbkLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
