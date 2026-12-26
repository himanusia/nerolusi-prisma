"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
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

/** Foto kecil di tabel. Diklik untuk melihat ukuran besar di popup. */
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
      <div className="flex gap-1.5">
        {images.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Lihat foto ${i + 1}`}
            className="shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getProofSrc(url)}
              alt={`Foto ${i + 1}`}
              loading="lazy"
              className="h-24 w-16 rounded-md border object-cover object-top hover:opacity-80"
            />
          </button>
        ))}
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              Foto {index + 1} dari {images.length}
            </DialogDescription>
          </DialogHeader>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={images[index]}
            src={getProofSrc(images[index]!)}
            alt={`Foto ${index + 1}`}
            className="mx-auto max-h-[65vh] w-auto max-w-full rounded-md border object-contain"
          />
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
