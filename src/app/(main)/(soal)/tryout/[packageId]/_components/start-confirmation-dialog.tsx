"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "~/app/_components/ui/dialog";
import { Button } from "~/app/_components/ui/button";

interface StartConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subtestName: string;
  duration: number;
  questionCount: number;
  onConfirm: () => void;
}

export function StartConfirmationDialog({
  open,
  onOpenChange,
  subtestName,
  duration,
  questionCount,
  onConfirm,
}: StartConfirmationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[400px] sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-left text-xl font-extrabold">
            Perhatian!
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-xl border border-nero-line bg-nero-bg p-4">
            <h3 className="mb-1 text-[13px] font-semibold text-nero-soft">
              Anda akan memulai:
            </h3>
            <p className="text-[17px] font-bold">{subtestName}</p>
            <div className="mt-2 space-y-1 text-sm text-nero-soft">
              <p>• {questionCount} soal</p>
              <p>• Durasi: {duration} menit</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#fdf3df] p-4 text-[#6f4304]">
            <div className="flex items-start gap-2">
              <div className="flex-1">
                <p className="mb-2 font-bold">
                  Penting untuk Diperhatikan:
                </p>
                <ul className="list-inside list-disc space-y-1 text-sm">
                  <li>Timer akan langsung dimulai setelah Anda klik "Mulai"</li>
                  <li>Timer tidak dapat dihentikan atau direset</li>
                  <li>Pastikan koneksi internet Anda stabil</li>
                  <li>Pastikan Anda memiliki waktu yang cukup</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2 sm:gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-[46px] flex-1"
          >
            Batal
          </Button>
          <Button
            variant="default"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
            className="h-[46px] flex-1"
          >
            Saya Siap, Mulai!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
