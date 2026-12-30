import { type User } from "@prisma/client";

import { getSubtestDisplayName } from "~/app/(main)/(soal)/tryout/[packageId]/_components/subtest-utils";
import { type RouterOutputs } from "~/trpc/react";

type Activities = RouterOutputs["user"]["exportActivities"];

const STATUS = {
  done: "Selesai",
  started: "Belum selesai",
  none: "Belum dikerjakan",
};

const yesNo = (value: boolean) => (value ? "Ya" : "Tidak");
const date = (value: Date | string) =>
  new Date(value).toLocaleDateString("id-ID");

/**
 * Tiga sheet, semuanya tabel datar supaya gampang disaring dan di-pivot:
 * satu baris per user, per user-paket, dan per user-paket-subtes.
 */
export async function downloadUsers(
  users: User[],
  activities: Activities,
  classes: { id: number; name: string }[],
) {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const addSheet = (name: string, header: string[]) => {
    const sheet = workbook.addWorksheet(name, {
      views: [{ state: "frozen", ySplit: 1 }],
    });
    sheet.addRow(header);
    sheet.getRow(1).font = { bold: true };
    sheet.columns.forEach((column) => (column.width = 22));
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: header.length },
    };
    return sheet;
  };

  const userSheet = addSheet("User", [
    "Nama",
    "Email",
    "Role",
    "Kelas",
    "Enrolled UTBK",
    "Enrolled TKA",
    "Tanggal daftar",
    "Jumlah TO",
  ]);
  const packageSheet = addSheet("Rata-rata per Paket", [
    "Nama",
    "Email",
    "Paket",
    "Jenis",
    "Terakhir dikerjakan",
    "Subtes selesai",
    "Jumlah subtes",
    "Rata-rata",
  ]);
  const subtestSheet = addSheet("Detail Subtes", [
    "Nama",
    "Email",
    "Paket",
    "Jenis",
    "Subtes",
    "Status",
    "Benar",
    "Salah",
    "Kosong",
    "Skor",
  ]);

  for (const user of users) {
    const packages = activities[user.id] ?? [];
    userSheet.addRow([
      user.name,
      user.email,
      user.role,
      classes.find((c) => c.id === user.classid)?.name ?? "",
      yesNo(user.enrolledUtbk),
      yesNo(user.enrolledTka),
      date(user.createdAt),
      packages.length,
    ]);
    for (const pkg of packages) {
      packageSheet.addRow([
        user.name,
        user.email,
        pkg.name,
        pkg.mode,
        date(pkg.lastActivity),
        pkg.subtests.filter((t) => t.status === "done").length,
        pkg.subtests.length,
        pkg.averageScore,
      ]);
      for (const t of pkg.subtests) {
        const done = t.status === "done";
        subtestSheet.addRow([
          user.name,
          user.email,
          pkg.name,
          pkg.mode,
          getSubtestDisplayName(t.type).full,
          STATUS[t.status],
          done ? t.correct : null,
          done ? t.wrong : null,
          done ? t.empty : null,
          t.score,
        ]);
      }
    }
  }

  const url = URL.createObjectURL(
    new Blob([await workbook.xlsx.writeBuffer()], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `user-nerolusi-${new Date().toISOString().slice(0, 10)}.xlsx`;
  link.click();
  URL.revokeObjectURL(url);
}
