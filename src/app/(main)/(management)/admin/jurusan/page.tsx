"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Check, Pencil, Plus, Trash2, X } from "lucide-react";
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
import { api, type RouterOutputs } from "~/trpc/react";
import ExcelActions from "./excel-actions";

type University = RouterOutputs["major"]["list"][number];
type Major = University["Major"][number];

const toGrade = (value: string) => (value.trim() ? Number(value) : null);
const matches = (name: string, query: string) =>
  name.toLowerCase().includes(query.trim().toLowerCase());
const chosenBy = (university: University) =>
  university.Major.reduce((n, m) => n + m._count.UserMajorChoice, 0);

const dangerClass = "border-red-200 text-red-600 hover:bg-red-50";

/** Notifikasi dan penyegaran data setelah tiap perubahan. */
function useMutationOptions() {
  const utils = api.useUtils();
  return (message: string, done?: () => void) => ({
    onSuccess: () => {
      toast.success(message);
      done?.();
      void utils.major.list.invalidate();
      // Halaman profil memakai daftar yang sama.
      void utils.user.invalidate();
    },
    onError: (err: { message: string }) => {
      toast.error(err.message);
    },
  });
}

export default function JurusanManagementPage() {
  const options = useMutationOptions();
  const { data: universities, isLoading, error } = api.major.list.useQuery();

  const [query, setQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<University | null>(null);

  const editing = universities?.find((u) => u.id === editingId);
  const shown = universities?.filter((u) => matches(u.name, query));

  const createUniversity = api.major.createUniversity.useMutation(
    options("Universitas ditambahkan", () => {
      setNewName("");
      setQuery("");
    }),
  );
  const deleteUniversity = api.major.deleteUniversity.useMutation(
    options("Universitas dihapus", () => setDeleting(null)),
  );

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    createUniversity.mutate(
      { name: newName },
      // Langsung buka pop-up supaya admin bisa mengisi jurusannya.
      {
        onSuccess: (university) => {
          setEditingId(university.id);
        },
      },
    );
  };

  if (error) {
    return (
      <p className="py-10 text-center text-red-600">
        Gagal memuat data: {error.message}. Halaman ini khusus admin.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Jurusan Impian</h1>
          <p className="text-gray-600">
            Tambah universitas, lalu klik Edit untuk mengisi jurusannya
          </p>
        </div>
        <ExcelActions universities={universities} />
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <form className="flex gap-2" onSubmit={handleAdd}>
            <Input
              aria-label="Nama universitas baru"
              placeholder="Nama universitas baru"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              maxLength={200}
              required
            />
            <Button type="submit" disabled={createUniversity.isPending}>
              <Plus className="mr-1 h-4 w-4" />
              Tambah
            </Button>
          </form>

          {!!universities?.length && (
            <Input
              aria-label="Cari universitas"
              placeholder="Cari universitas..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          )}

          {!!shown?.length && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Universitas</TableHead>
                  <TableHead>Jurusan</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((university) => (
                  <TableRow key={university.id}>
                    <TableCell className="font-semibold">
                      {university.name}
                    </TableCell>
                    <TableCell>
                      {university.Major.length || (
                        <span className="text-amber-700">Belum diisi</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          aria-label={`Edit ${university.name}`}
                          onClick={() => setEditingId(university.id)}
                        >
                          <Pencil className="mr-1 h-4 w-4" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          aria-label={`Hapus ${university.name}`}
                          className={dangerClass}
                          onClick={() => setDeleting(university)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {!shown?.length && (
            <p className="py-6 text-center text-sm text-gray-500">
              {isLoading
                ? "Memuat..."
                : query
                  ? "Universitas tidak ditemukan."
                  : "Belum ada universitas. Tambahkan yang pertama di atas."}
            </p>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditingId(null)}
      >
        <DialogContent className="flex max-h-[90vh] max-w-2xl flex-col">
          {editing && (
            <UniversityEditor key={editing.id} university={editing} />
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus {deleting?.name}?</DialogTitle>
            <DialogDescription>
              {!!deleting?.Major.length &&
                `${deleting.Major.length} jurusan di dalamnya ikut terhapus. `}
              {!!deleting &&
                chosenBy(deleting) > 0 &&
                `${chosenBy(deleting)} pilihan jurusan milik siswa ikut terhapus. `}
              Tindakan ini tidak bisa dibatalkan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Batal
            </Button>
            <Button
              variant="destructive"
              disabled={deleteUniversity.isPending}
              onClick={() =>
                deleting && deleteUniversity.mutate({ id: deleting.id })
              }
            >
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Isi pop-up: nama universitas beserta daftar jurusannya. */
function UniversityEditor({ university }: { university: University }) {
  const options = useMutationOptions();
  const nameInput = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(university.name);
  const [majorName, setMajorName] = useState("");
  const [majorGrade, setMajorGrade] = useState("");
  const [query, setQuery] = useState("");

  const rename = api.major.updateUniversity.useMutation(
    options("Nama universitas disimpan"),
  );
  const createMajor = api.major.createMajor.useMutation(
    options("Jurusan ditambahkan", () => {
      setMajorName("");
      setMajorGrade("");
      setQuery("");
      // Siap mengetik jurusan berikutnya.
      nameInput.current?.focus();
    }),
  );

  const shown = university.Major.filter((m) => matches(m.name, query));
  const renamed = name.trim() !== "" && name.trim() !== university.name;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{university.name}</DialogTitle>
        <DialogDescription>
          Perubahan langsung tersimpan, tutup pop-up kalau sudah selesai.
        </DialogDescription>
      </DialogHeader>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (renamed) rename.mutate({ id: university.id, name });
        }}
      >
        <Input
          aria-label="Nama universitas"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={200}
          required
        />
        {renamed && (
          <Button type="submit" variant="outline" disabled={rename.isPending}>
            Simpan nama
          </Button>
        )}
      </form>

      <div className="space-y-2 border-t pt-4">
        <h3 className="font-bold">Jurusan ({university.Major.length})</h3>
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            createMajor.mutate({
              universityId: university.id,
              name: majorName,
              passingGrade: toGrade(majorGrade),
            });
          }}
        >
          <Input
            ref={nameInput}
            autoFocus
            aria-label="Nama jurusan baru"
            placeholder="Nama jurusan baru"
            value={majorName}
            onChange={(e) => setMajorName(e.target.value)}
            maxLength={200}
            required
          />
          <GradeInput value={majorGrade} onChange={setMajorGrade} />
          <Button type="submit" disabled={createMajor.isPending}>
            <Plus className="mr-1 h-4 w-4" />
            Tambah
          </Button>
        </form>
        {university.Major.length > 8 && (
          <Input
            aria-label="Cari jurusan"
            placeholder="Cari jurusan..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}
      </div>

      <ul className="min-h-[120px] flex-1 divide-y overflow-y-auto">
        {shown.map((major) => (
          <MajorRow key={major.id} major={major} />
        ))}
        {!shown.length && (
          <li className="py-6 text-center text-sm text-gray-500">
            {query ? "Jurusan tidak ditemukan." : "Belum ada jurusan."}
          </li>
        )}
      </ul>
    </>
  );
}

/** Satu jurusan. Edit dan konfirmasi hapus terjadi di baris yang sama. */
function MajorRow({ major }: { major: Major }) {
  const options = useMutationOptions();
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const [name, setName] = useState(major.name);
  const [grade, setGrade] = useState("");

  const update = api.major.updateMajor.useMutation(
    options("Jurusan disimpan", () => setMode("view")),
  );
  const remove = api.major.deleteMajor.useMutation(options("Jurusan dihapus"));

  const chosen = major._count.UserMajorChoice;

  if (mode === "edit") {
    return (
      <li className="py-2">
        <form
          className="flex flex-col gap-2 p-1 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            update.mutate({
              id: major.id,
              name,
              passingGrade: toGrade(grade),
            });
          }}
        >
          <Input
            autoFocus
            aria-label="Nama jurusan"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={200}
            required
          />
          <GradeInput value={grade} onChange={setGrade} />
          <div className="flex justify-end gap-2">
            <Button
              type="submit"
              aria-label="Simpan"
              disabled={update.isPending}
            >
              <Check className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              aria-label="Batal"
              onClick={() => setMode("view")}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <p className="truncate font-semibold">{major.name}</p>
        <p className="text-sm text-gray-500">
          Passing grade {major.passingGrade ?? "-"}
          {chosen > 0 && ` · dipilih ${chosen} kali`}
        </p>
      </div>
      {mode === "delete" ? (
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-sm text-red-600">
            {chosen > 0 ? `Hapus beserta ${chosen} pilihan siswa?` : "Hapus?"}
          </span>
          <Button
            size="sm"
            variant="destructive"
            disabled={remove.isPending}
            onClick={() => remove.mutate({ id: major.id })}
          >
            Ya
          </Button>
          <Button size="sm" variant="outline" onClick={() => setMode("view")}>
            Batal
          </Button>
        </div>
      ) : (
        <div className="flex shrink-0 gap-2">
          <Button
            size="sm"
            variant="outline"
            aria-label={`Edit ${major.name}`}
            onClick={() => {
              setName(major.name);
              setGrade(String(major.passingGrade ?? ""));
              setMode("edit");
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            aria-label={`Hapus ${major.name}`}
            className={dangerClass}
            onClick={() => setMode("delete")}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}
    </li>
  );
}

function GradeInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      aria-label="Passing grade"
      placeholder="Passing grade"
      type="number"
      min={0}
      max={1000}
      step={1}
      className="sm:max-w-[150px]"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
