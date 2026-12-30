"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "~/app/_components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/app/_components/ui/dialog";
import {
  fillJurusanWorkbook,
  parseJurusanWorkbook,
  type ParsedJurusan,
} from "~/lib/jurusanExcel";
import type { MajorDetail } from "~/lib/jurusanDetail";
import { api, type RouterOutputs } from "~/trpc/react";

type Preview = ParsedJurusan & {
  fileName: string;
  summary: RouterOutputs["major"]["importRows"];
};

// Dimuat saat dipakai saja karena ukurannya besar.
const newWorkbook = async () => {
  const { default: ExcelJS } = await import("exceljs");
  return new ExcelJS.Workbook();
};

/**
 * Server menolak kiriman di atas 4,5 MB, jadi baris dikirim bertahap.
 * Satu universitas tidak dipecah, supaya hitungannya tidak dobel.
 */
function toBatches(rows: ParsedJurusan["rows"], size = 500) {
  const groups = new Map<string, ParsedJurusan["rows"]>();
  for (const row of rows) {
    const campus = row.university.replace(/\s+/g, " ").trim().toLowerCase();
    const group = groups.get(campus);
    if (group) group.push(row);
    else groups.set(campus, [row]);
  }
  const batches: ParsedJurusan["rows"][] = [[]];
  for (const group of groups.values()) {
    const last = batches[batches.length - 1]!;
    if (last.length && last.length + group.length > size) batches.push(group);
    else last.push(...group);
  }
  return batches;
}

export default function ExcelActions({
  universities,
}: {
  universities: RouterOutputs["major"]["list"] | undefined;
}) {
  const utils = api.useUtils();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [reading, setReading] = useState(false);
  const importRows = api.major.importRows.useMutation();

  const sendRows = async (rows: ParsedJurusan["rows"], dryRun: boolean) => {
    const total = { universities: 0, majors: 0, updated: 0, details: 0 };
    for (const batch of toBatches(rows)) {
      const result = await importRows.mutateAsync({ rows: batch, dryRun });
      total.universities += result.universities;
      total.majors += result.majors;
      total.updated += result.updated;
      total.details += result.details;
    }
    return total;
  };

  const handleDownload = async () => {
    const [workbook, details] = await Promise.all([
      newWorkbook(),
      utils.major.details.fetch(),
    ]);
    fillJurusanWorkbook(
      workbook,
      universities ?? [],
      new Map(details.map((d) => [d.majorId, d.data as MajorDetail])),
    );
    const url = URL.createObjectURL(
      new Blob([await workbook.xlsx.writeBuffer()], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "data-jurusan.xlsx";
    link.click();
    URL.revokeObjectURL(url);
  };

  // Baca file lalu hitung dampaknya, belum menyimpan apa pun.
  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setReading(true);
    try {
      const workbook = await newWorkbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const parsed = parseJurusanWorkbook(workbook);
      if (!parsed.rows.length) {
        toast.error(
          parsed.errors[0] ??
            "Tidak ada data yang bisa dibaca. Pakai format dari Download Excel.",
        );
        return;
      }
      const summary = await sendRows(parsed.rows, true);
      setPreview({ ...parsed, fileName: file.name, summary });
    } catch (error) {
      toast.error(
        `Gagal membaca file: ${error instanceof Error ? error.message : "format tidak dikenal"}`,
      );
    } finally {
      setReading(false);
    }
  };

  const handleSave = async () => {
    if (!preview) return;
    try {
      await sendRows(preview.rows, false);
      toast.success("Import berhasil");
      setPreview(null);
      void utils.major.list.invalidate();
      void utils.user.invalidate();
      void utils.analysis.invalidate();
    } catch (error) {
      toast.error(
        `Import gagal: ${error instanceof Error ? error.message : "coba lagi"}`,
      );
    }
  };

  const summary = preview?.summary;
  const nothing =
    !!summary && !summary.universities && !summary.majors && !summary.updated && !summary.details;

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() => void handleDownload()}
        disabled={!universities}
      >
        <Download className="mr-2 h-4 w-4" />
        Download Excel
      </Button>
      <Button
        variant="outline"
        onClick={() => input.current?.click()}
        disabled={reading}
      >
        <Upload className="mr-2 h-4 w-4" />
        {reading ? "Membaca..." : "Import Excel"}
      </Button>
      <input
        ref={input}
        type="file"
        accept=".xlsx"
        className="hidden"
        onChange={(e) => void handleFile(e)}
      />

      <Dialog
        open={!!preview}
        onOpenChange={(open) => !open && setPreview(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Periksa sebelum disimpan</DialogTitle>
            <DialogDescription className="break-all">
              {preview?.fileName}
            </DialogDescription>
          </DialogHeader>
          {nothing ? (
            <p className="text-sm">
              Tidak ada yang baru. Semua data di file sudah ada di website.
            </p>
          ) : (
            <ul className="list-disc space-y-1 pl-5 text-sm">
              <li>{summary?.universities} universitas baru</li>
              <li>{summary?.majors} jurusan baru</li>
              <li>{summary?.updated} passing grade diubah</li>
              <li>{summary?.details} data Cek Peluang PTN ditambah atau diubah</li>
              <li>Tidak ada data yang dihapus</li>
            </ul>
          )}
          {!!preview?.errors.length && (
            <div className="rounded-xl bg-[#fdf3df] p-3 text-sm text-[#6f4304]">
              <b>{preview.errors.length} hal perlu dicek:</b>
              <ul className="mt-1 max-h-32 overflow-y-auto">
                {preview.errors.slice(0, 50).map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreview(null)}>
              {nothing ? "Tutup" : "Batal"}
            </Button>
            {!nothing && (
              <Button
                onClick={() => void handleSave()}
                disabled={importRows.isPending}
              >
                {importRows.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
