"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "~/app/_components/ui/button";
import { Card, CardContent } from "~/app/_components/ui/card";
import { Input } from "~/app/_components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/app/_components/ui/table";
import {
  formatNumber,
  latestGrade,
  withPrediction,
  type MajorDetail,
} from "~/lib/jurusanDetail";
import { api } from "~/trpc/react";
import ExcelActions from "../jurusan/excel-actions";

/** Data yang masih kosong, supaya admin tahu apa yang perlu dilengkapi. */
function missing(detail: MajorDetail) {
  const snbp = withPrediction(detail.snbp, "snbp")[2]!;
  const snbt = withPrediction(detail.snbt, "snbt")[2]!;
  const checks: [string, unknown][] = [
    ["Kuota SNBP", snbp.quota],
    ["Pendaftar SNBP", snbp.applicants],
    ["Nilai rapor", snbp.grade],
    ["Kuota SNBT", snbt.quota],
    ["Pendaftar SNBT", snbt.applicants],
    ["Passing grade UTBK", snbt.grade],
    ["Mapel utama", detail.mapel.length],
    ["Subtes", detail.subtes.length],
  ];
  return checks.filter(([, value]) => !value).map(([name]) => name);
}

export default function CekPeluangManagementPage() {
  const list = api.major.list.useQuery();
  const details = api.major.details.useQuery();
  const [query, setQuery] = useState("");

  const error = list.error ?? details.error;
  if (error) {
    return (
      <p className="py-10 text-center text-red-600">
        Gagal memuat data: {error.message}. Halaman ini khusus admin.
      </p>
    );
  }

  const isLoading = !list.data || !details.data;
  const byMajor = new Map(
    details.data?.map((d) => [d.majorId, d.data as MajorDetail]),
  );
  const rows = (list.data ?? []).flatMap((university) =>
    university.Major.flatMap((major) => {
      const detail = byMajor.get(major.id);
      return detail
        ? [
            {
              id: major.id,
              name: major.name,
              university: university.name,
              rapor: latestGrade(detail, "snbp"),
              utbk: latestGrade(detail, "snbt"),
              missing: missing(detail),
            },
          ]
        : [];
    }),
  );
  const word = query.trim().toLowerCase();
  const shown = rows.filter((row) =>
    `${row.university} ${row.name}`.toLowerCase().includes(word),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <div className="min-w-[240px] flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Cek Peluang PTN</h1>
          <p className="text-gray-600">
            Download Excel, isi datanya, lalu import lagi
          </p>
        </div>
        <ExcelActions universities={list.data} />
      </div>

      <p className="text-sm text-gray-600">
        Cek rapor terbuka untuk siswa yang Enrolled UTBK atau TKA. Atur di{" "}
        <Link
          href="/admin/user"
          className="font-semibold text-nero-green underline"
        >
          User Management
        </Link>
        .
      </p>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <Input
            aria-label="Cari universitas atau jurusan"
            placeholder="Cari universitas atau jurusan..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {shown.length ? (
            <>
              <p className="text-sm text-gray-500">{shown.length} jurusan</p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Jurusan</TableHead>
                    <TableHead>Rapor 2027</TableHead>
                    <TableHead>UTBK 2027</TableHead>
                    <TableHead>Belum diisi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <b className="block font-semibold">{row.name}</b>
                        <small className="text-gray-500">
                          {row.university}
                        </small>
                      </TableCell>
                      <TableCell>{formatNumber(row.rapor)}</TableCell>
                      <TableCell>{formatNumber(row.utbk)}</TableCell>
                      <TableCell className="text-amber-700">
                        {row.missing.join(", ") || (
                          <span className="text-gray-500">Lengkap</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          ) : (
            <p className="py-6 text-center text-sm text-gray-500">
              {isLoading
                ? "Memuat..."
                : query
                  ? "Jurusan tidak ditemukan."
                  : "Belum ada data. Import Excel untuk mulai mengisi."}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
