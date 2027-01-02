"use client";

import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "~/app/_components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/app/_components/ui/dialog";
import { getProofSrc } from "~/lib/freeTryout";

/** Tempat foto dengan keterangan selama diunduh atau kalau gagal. */
function Photo({ src, alt }: { src: string; alt: string }) {
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");

  return (
    <div className="relative flex h-[60vh] items-center justify-center rounded-md border bg-gray-50">
      {status !== "done" && (
        <p className="absolute text-sm text-gray-500">
          {status === "loading"
            ? "Memuat foto..."
            : "Foto tidak bisa dimuat. Tutup, lalu coba lagi."}
        </p>
      )}
      {status !== "error" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          onLoad={() => setStatus("done")}
          onError={() => setStatus("error")}
          className="relative max-h-full max-w-full object-contain"
        />
      )}
    </div>
  );
}

/**
 * Foto tidak dimuat di tabel: ratusan screenshot sekaligus membuat halaman berat.
 * Baru diambil saat tombolnya diklik, satu per satu di popup.
 */
export default function ProofImages({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const index = open ?? 0;

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="whitespace-nowrap"
        onClick={() => setOpen(0)}
      >
        <ImageIcon className="mr-2 h-4 w-4" />
        Lihat {images.length} foto
      </Button>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              Foto {index + 1} dari {images.length}
            </DialogDescription>
          </DialogHeader>
          {open !== null && (
            <Photo
              key={images[index]}
              src={getProofSrc(images[index]!)}
              alt={`Foto ${index + 1}`}
            />
          )}
          {images.length > 1 && (
            <div className="flex justify-between">
              <Button
                variant="outline"
                disabled={index === 0}
                onClick={() => setOpen(index - 1)}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Sebelumnya
              </Button>
              <Button
                variant="outline"
                disabled={index === images.length - 1}
                onClick={() => setOpen(index + 1)}
              >
                Berikutnya
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
