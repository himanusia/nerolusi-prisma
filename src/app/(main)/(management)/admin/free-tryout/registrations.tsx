"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "~/app/_components/ui/button";
import { Card, CardContent } from "~/app/_components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/app/_components/ui/dialog";
import { Input } from "~/app/_components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/app/_components/ui/table";
import { getImages, getProofSrc } from "~/lib/freeTryout";
import { api, type RouterOutputs } from "~/trpc/react";
import ProofImages from "./proof-images";

type Row = RouterOutputs["freeTryout"]["registrations"][number];

/** Baris yang ditampilkan sekali muat, supaya halaman tetap ringan. */
const PAGE_SIZE = 50;

const STATUS = {
  pending: { label: "Menunggu", className: "bg-[#fdf3df] text-[#6f4304]" },
  verified: { label: "Terverifikasi", className: "bg-nero-tint2 text-nero-green" },
  rejected: { label: "Ditolak", className: "bg-[#fdf0ee] text-[#b8382a]" },
};

/** Kolom pertanyaan diambil dari jawaban, termasuk pertanyaan yang sudah dihapus. */
const columnsOf = (rows: Row[]) => {
  const columns = new Map<string, string>();
  for (const row of rows) {
    for (const a of row.answers) {
      if (!columns.has(a.id)) columns.set(a.id, a.label);
    }
  }
  return [...columns];
};
const answerOf = (row: Row, id: string) =>
  row.answers.find((a) => a.id === id)?.value ?? "";
const date = (value: Date | string) =>
  new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

export default function Registrations({
  id,
  title,
}: {
  id: number;
  title: string;
}) {
  const utils = api.useUtils();
  const { data: rows } = api.freeTryout.registrations.useQuery({
    freeTryoutId: id,
  });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | Row["status"]>("all");
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [exporting, setExporting] = useState(false);

  const refresh = () => void utils.freeTryout.invalidate();
  const verify = api.freeTryout.verify.useMutation({
    onSuccess: ({ verified }) => {
      toast.success(`${verified} siswa diverifikasi dan mendapat koin`);
      setConfirm(null);
      refresh();
    },
    onError: (error) => toast.error(error.message),
  });
  const reject = api.freeTryout.reject.useMutation({
    onSuccess: () => {
      toast.success("Pendaftaran ditolak");
      refresh();
    },
    onError: (error) => toast.error(error.message),
  });

  const columns = columnsOf(rows ?? []);
  const shown = (rows ?? []).filter(
    (r) =>
      (filter === "all" || r.status === filter) &&
      [r.user.name, r.user.email, ...r.answers.map((a) => a.value)]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const pending = shown.filter((r) => r.status === "pending").map((r) => r.id);

  const buildExcel = async () => {
    const { default: ExcelJS } = await import("exceljs");
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Pendaftar", {
      views: [{ state: "frozen", ySplit: 1 }],
    });
    // Satu sel Excel hanya bisa berisi satu link, jadi tiap foto punya kolom.
    const excelColumns = columns.flatMap(([key, label]) => {
      const count = Math.max(
        1,
        ...(rows ?? []).map((row) => getImages(answerOf(row, key)).length),
      );
      return Array.from({ length: count }, (_, index) => ({
        key,
        index,
        label: count > 1 ? `${label} (${index + 1})` : label,
      }));
    });
    sheet.addRow([
      "Tanggal daftar",
      "Status",
      "Akun (nama)",
      "Akun (email)",
      ...excelColumns.map(({ label }) => label),
    ]);
    for (const row of rows ?? []) {
      sheet.addRow([
        date(row.createdAt),
        STATUS[row.status].label,
        row.user.name,
        row.user.email,
        ...excelColumns.map(({ key, index }) => {
          const value = answerOf(row, key);
          const images = getImages(value);
          if (!images.length) return index === 0 ? value : "";
          return images[index]
            ? {
                text: "Lihat gambar",
                hyperlink: window.location.origin + getProofSrc(images[index]),
              }
            : "";
        }),
      ]);
    }
    sheet.getRow(1).font = { bold: true };
    sheet.columns.forEach((column) => (column.width = 28));

    const url = URL.createObjectURL(
      new Blob([await workbook.xlsx.writeBuffer()], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `pendaftar-${title.replace(/[^\w]+/g, "-").toLowerCase()}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Jangan langsung dicabut: sebagian browser belum selesai mengunduh.
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await buildExcel();
    } catch (error) {
      console.error(error);
      toast.error(
        `Export gagal: ${error instanceof Error ? error.message : "kesalahan tidak dikenal"}. Muat ulang halaman, lalu coba lagi.`,
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <div className="flex flex-wrap gap-2">
          <Input
            aria-label="Cari pendaftar"
            placeholder="Cari nama, email, atau jawaban..."
            className="max-w-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Filter status"
            className="h-10 rounded-md border bg-white px-3 text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
          >
            <option value="all">Semua status</option>
            {Object.entries(STATUS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <div className="ml-auto flex gap-2">
            <Button
              variant="outline"
              onClick={() => void handleExport()}
              disabled={!rows?.length || exporting}
            >
              <Download className="mr-2 h-4 w-4" />
              {exporting ? "Menyiapkan..." : "Export Excel"}
            </Button>
            <Button
              onClick={() => setConfirm(pending)}
              disabled={!pending.length}
            >
              Verifikasi semua ({pending.length})
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Akun</TableHead>
                {columns.map(([key, label]) => (
                  <TableHead key={key} className="min-w-[160px]">
                    {label}
                  </TableHead>
                ))}
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.slice(0, limit).map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <b className="block">{row.user.name}</b>
                    <span className="text-xs text-gray-500">
                      {row.user.email} · {date(row.createdAt)}
                    </span>
                  </TableCell>
                  {columns.map(([key]) => (
                    <TableCell key={key}>
                      {getImages(answerOf(row, key)).length ? (
                        <ProofImages
                          images={getImages(answerOf(row, key))}
                          title={row.user.name ?? "Bukti"}
                        />
                      ) : (
                        answerOf(row, key) || "-"
                      )}
                    </TableCell>
                  ))}
                  <TableCell>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS[row.status].className}`}
                    >
                      {STATUS[row.status].label}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      {row.status !== "verified" && (
                        <Button size="sm" onClick={() => setConfirm([row.id])}>
                          Verifikasi
                        </Button>
                      )}
                      {row.status === "pending" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={reject.isPending}
                          onClick={() => reject.mutate({ id: row.id })}
                        >
                          Tolak
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {shown.length > limit && (
          <div className="flex flex-col items-center gap-1">
            <Button variant="outline" onClick={() => setLimit(limit + PAGE_SIZE)}>
              Tampilkan lebih banyak
            </Button>
            <p className="text-xs text-gray-500">
              {limit} dari {shown.length} pendaftar
            </p>
          </div>
        )}
        {!shown.length && (
          <p className="py-4 text-center text-sm text-gray-500">
            {!rows ? "Memuat..." : "Tidak ada pendaftar."}
          </p>
        )}
      </CardContent>

      <Dialog open={!!confirm} onOpenChange={(open) => !open && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verifikasi {confirm?.length} siswa?</DialogTitle>
            <DialogDescription>
              Masing-masing akan mendapat 1 koin. Verifikasi tidak bisa
              dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              Batal
            </Button>
            <Button
              disabled={verify.isPending}
              onClick={() => confirm && verify.mutate({ ids: confirm })}
            >
              {verify.isPending ? "Memproses..." : "Verifikasi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
