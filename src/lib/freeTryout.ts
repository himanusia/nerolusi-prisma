import { z } from "zod";

export const FIELD_TYPES = {
  text: "Teks pendek",
  email: "Email",
  tel: "Nomor telepon",
  textarea: "Teks panjang",
  radio: "Pilih satu",
  checkbox: "Pilih beberapa",
} as const;

export const hasOptions = (type: string) =>
  type === "radio" || type === "checkbox";

export const fieldSchema = z.object({
  id: z.string().min(1).max(40),
  label: z.string().trim().min(1, "Pertanyaan tidak boleh kosong").max(200),
  type: z.enum(["text", "email", "tel", "textarea", "radio", "checkbox"]),
  required: z.boolean(),
  options: z.array(z.string().trim().min(1).max(100)).max(30),
});

export type FormField = z.infer<typeof fieldSchema>;
export type FormValues = Record<string, string | string[]>;
/** Jawaban disimpan bersama pertanyaannya, jadi tetap utuh walau form diubah. */
export type Answer = { id: string; label: string; value: string };

export const DEFAULT_FIELDS: FormField[] = [
  { id: "nama", label: "Nama lengkap", type: "text", required: true, options: [] },
  { id: "email", label: "Email", type: "email", required: true, options: [] },
  { id: "telepon", label: "Nomor telepon (WhatsApp)", type: "tel", required: true, options: [] },
  { id: "sumber", label: "Tahu Nerolusi dari mana?", type: "text", required: true, options: [] },
  {
    id: "belajar",
    label: "Selama ini kamu sudah belajar UTBK dari mana?",
    type: "checkbox",
    required: true,
    options: [
      "AI (Artificial Intelligence)",
      "Internet / YouTube",
      "Bimbel offline",
      "Bimbel online",
      "Belum belajar",
    ],
  },
];

/** Memeriksa isian siswa terhadap susunan form. Dipakai di server. */
export function readAnswers(fields: FormField[], values: FormValues) {
  const answers: Answer[] = [];
  for (const field of fields) {
    const raw = values[field.id] ?? [];
    const list = (Array.isArray(raw) ? raw : [raw])
      .map((v) => v.trim())
      .filter(Boolean);
    const error = (message: string) => ({
      answers: null,
      error: `${field.label}: ${message}`,
    });

    if (field.required && !list.length) return error("wajib diisi.");
    if (field.type !== "checkbox" && list.length > 1) {
      return error("hanya boleh satu jawaban.");
    }
    if (hasOptions(field.type) && list.some((v) => !field.options.includes(v))) {
      return error("pilihan tidak tersedia, muat ulang halaman.");
    }
    if (list.some((v) => v.length > 1000)) return error("terlalu panjang.");

    const value = list.join(", ");
    if (value && field.type === "email" && !z.string().email().safeParse(value).success) {
      return error("format email tidak valid.");
    }
    if (value && field.type === "tel" && !/^\+?[\d\s-]{8,20}$/.test(value)) {
      return error("isi dengan nomor telepon yang benar.");
    }
    answers.push({ id: field.id, label: field.label, value });
  }
  return { answers, error: null };
}
