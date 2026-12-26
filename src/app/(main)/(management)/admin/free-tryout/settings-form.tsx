"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "~/app/_components/ui/button";
import { Card, CardContent } from "~/app/_components/ui/card";
import { Input } from "~/app/_components/ui/input";
import { Textarea } from "~/app/_components/ui/textarea";
import {
  DEFAULT_FIELDS,
  FIELD_TYPES,
  PROOF_FIELDS,
  hasOptions,
  MAX_IMAGES,
  type FormField,
} from "~/lib/freeTryout";
import { api, type RouterOutputs } from "~/trpc/react";

type Event = RouterOutputs["freeTryout"]["adminList"][number];
/** Pilihan diedit sebagai teks, satu baris satu pilihan. */
type Draft = Omit<FormField, "options"> & { options: string };

const toDraft = (field: FormField): Draft => ({
  ...field,
  options: field.options.join("\n"),
});

/** Pesan validasi zod dikirim sebagai JSON, ambil pesannya saja. */
const readError = (message: string) => {
  try {
    return (JSON.parse(message) as { message: string }[])[0]?.message ?? message;
  } catch {
    return message;
  }
};

export default function SettingsForm({
  event,
  previous,
  onSaved,
}: {
  event?: Event;
  /** Saat membuat baru, form disalin dari free tryout sebelumnya. */
  previous?: Event;
  onSaved: (id: number) => void;
}) {
  const utils = api.useUtils();
  const [title, setTitle] = useState(
    event?.title ?? (previous ? "" : "Free Tryout #1"),
  );
  const [groupLink, setGroupLink] = useState(event?.groupLink ?? "");
  const [isOpen, setIsOpen] = useState(event?.isOpen ?? true);
  const [fields, setFields] = useState<Draft[]>(() =>
    (event?.fields ?? previous?.fields ?? DEFAULT_FIELDS).map(toDraft),
  );

  const missingProofs = PROOF_FIELDS.filter(
    (proof) => !fields.some((f) => f.id === proof.id),
  );

  const save = api.freeTryout.save.useMutation({
    onSuccess: async ({ id }) => {
      toast.success("Pengaturan disimpan");
      await utils.freeTryout.invalidate();
      onSaved(id);
    },
    onError: (error) => toast.error(readError(error.message)),
  });

  const change = (index: number, patch: Partial<Draft>) =>
    setFields((list) =>
      list.map((f, i) => (i === index ? { ...f, ...patch } : f)),
    );

  const move = (index: number, step: number) =>
    setFields((list) => {
      const next = [...list];
      [next[index], next[index + step]] = [next[index + step]!, next[index]!];
      return next;
    });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate({
      id: event?.id,
      title,
      groupLink,
      isOpen,
      fields: fields.map((f) => ({
        ...f,
        options: hasOptions(f.type)
          ? [...new Set(f.options.split("\n").map((o) => o.trim()))].filter(Boolean)
          : [],
        link: f.type === "image" ? f.link : undefined,
        minImages: f.type === "image" ? (f.minImages ?? 1) : undefined,
      })),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card>
        <CardContent className="space-y-4 pt-6">
          <label className="block space-y-1.5 text-sm font-semibold">
            Judul (tampil di tombol beranda setelah kata &quot;Daftar&quot;)
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Free Tryout #2"
              maxLength={100}
              required
            />
          </label>
          <label className="block space-y-1.5 text-sm font-semibold">
            Link grup tryout
            <Input
              type="url"
              value={groupLink}
              onChange={(e) => setGroupLink(e.target.value)}
              placeholder="https://chat.whatsapp.com/..."
              required
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              className="size-4 accent-[#2b7f57]"
              checked={isOpen}
              onChange={(e) => setIsOpen(e.target.checked)}
            />
            Pendaftaran dibuka
          </label>
        </CardContent>
      </Card>

      <h2 className="text-lg font-bold">Pertanyaan di form</h2>
      {fields.map((field, index) => (
        <Card key={field.id}>
          <CardContent className="space-y-3 pt-6">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                aria-label={`Pertanyaan ${index + 1}`}
                placeholder="Tulis pertanyaan"
                value={field.label}
                onChange={(e) => change(index, { label: e.target.value })}
                maxLength={200}
                required
              />
              <select
                aria-label="Jenis jawaban"
                className="h-10 rounded-md border bg-white px-3 text-sm"
                value={field.type}
                onChange={(e) =>
                  change(index, { type: e.target.value as FormField["type"] })
                }
              >
                {Object.entries(FIELD_TYPES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            {hasOptions(field.type) && (
              <Textarea
                aria-label="Pilihan jawaban"
                placeholder="Satu pilihan per baris"
                rows={5}
                value={field.options}
                onChange={(e) => change(index, { options: e.target.value })}
                required
              />
            )}
            {field.type === "image" && (
              <>
                <Textarea
                  aria-label="Link tombol"
                  placeholder="Link akun atau grup yang dibuka siswa (https://...). Kalau lebih dari satu, tulis satu link per baris."
                  rows={3}
                  value={field.link ?? ""}
                  onChange={(e) => change(index, { link: e.target.value })}
                />
                <label className="flex items-center gap-2 text-sm">
                  Minimal foto yang di-upload
                  <Input
                    type="number"
                    className="w-20"
                    min={1}
                    max={MAX_IMAGES}
                    required
                    value={field.minImages ?? 1}
                    onChange={(e) =>
                      change(index, { minImages: e.target.valueAsNumber })
                    }
                  />
                </label>
              </>
            )}
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-[#2b7f57]"
                  checked={field.required}
                  onChange={(e) =>
                    change(index, { required: e.target.checked })
                  }
                />
                Wajib diisi
              </label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Naikkan"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Turunkan"
                  disabled={index === fields.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Hapus pertanyaan"
                  className="border-red-200 text-red-600 hover:bg-red-50"
                  disabled={fields.length === 1}
                  onClick={() =>
                    setFields((list) => list.filter((_, i) => i !== index))
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setFields((list) => [
              ...list,
              {
                id: crypto.randomUUID(),
                label: "",
                type: "text",
                required: false,
                options: "",
              },
            ])
          }
        >
          <Plus className="mr-1 h-4 w-4" />
          Tambah pertanyaan
        </Button>
        {missingProofs.length > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setFields((list) => [
                ...list,
                ...missingProofs.map((f) =>
                  toDraft(f.id === "bukti-join" ? { ...f, link: groupLink } : f),
                ),
              ])
            }
          >
            <Plus className="mr-1 h-4 w-4" />
            Tambah bukti follow & join grup
          </Button>
        )}
        <Button type="submit" className="ml-auto" disabled={save.isPending}>
          {save.isPending ? "Menyimpan..." : "Simpan"}
        </Button>
      </div>
    </form>
  );
}
