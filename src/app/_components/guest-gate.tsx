"use client";

import { useState, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

/** Halaman yang boleh dilihat tanpa login. Halaman lain wajib login. */
const GUEST_PAGES = new Set([
  "/",
  "/utbk",
  "/tka",
  "/tryout",
  "/tryout/utbk",
  "/tryout/tka",
  "/video",
  "/video/utbk",
  "/video/utbk/materi",
  "/video/utbk/umum",
  "/video/tka",
  "/video/tka/materi",
  "/video/tka/umum",
]);

/** Halaman yang bebas dipakai guest; isinya mengunci sendiri yang perlu login. */
const OPEN_PAGES = new Set(["/cek-peluang-ptn"]);

const CLICKABLE =
  'a, button, input, select, textarea, label, [role="button"], .cursor-pointer';

/**
 * Untuk guest, semua klik di isi halaman diganti dengan pop-up login.
 * Elemen yang hanya berpindah tampilan diberi atribut `data-guest-allow`.
 *
 * Ini hanya pengaturan tampilan; data tetap dijaga di server oleh
 * prosedur tRPC.
 */
export default function GuestGate({
  isGuest,
  children,
}: Readonly<{ isGuest: boolean; children: React.ReactNode }>) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (!isGuest || OPEN_PAGES.has(pathname)) return <>{children}</>;

  const block = (event: MouseEvent | KeyboardEvent) => {
    const target = event.target as Element;
    if (target.closest("[data-guest-allow]") || !target.closest(CLICKABLE)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    setOpen(true);
  };

  return (
    <>
      {GUEST_PAGES.has(pathname) ? (
        <div
          onClickCapture={block}
          onKeyDownCapture={(event) => {
            if (event.key === "Enter" || event.key === " ") block(event);
          }}
        >
          {children}
        </div>
      ) : (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
          <h1 className="text-2xl font-extrabold">Login dulu, yuk</h1>
          <p className="text-nero-soft">
            Halaman ini hanya bisa dibuka setelah kamu login.
          </p>
          <Button asChild>
            <Link href="/signin">Login</Link>
          </Button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Login dulu, yuk</DialogTitle>
            <DialogDescription>
              Kamu masih sebagai guest. Login untuk mengerjakan tryout, membuka
              materi, dan membeli paket.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3">
            <Button asChild className="flex-1">
              <Link href="/signin">Login</Link>
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setOpen(false)}
            >
              Nanti saja
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
