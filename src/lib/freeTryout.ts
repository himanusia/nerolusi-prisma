import { z } from "zod";

export const FIELD_TYPES = {
  text: "Teks pendek",
  email: "Email",
  tel: "Nomor telepon",
  textarea: "Teks panjang",
  radio: "Pilih satu",
  checkbox: "Pilih beberapa",
  image: "Upload gambar (JPG/PNG)",
} as const;

export const hasOptions = (type: string) =>
  type === "radio" || type === "checkbox";

/** Batas foto untuk satu pertanyaan upload. */
export const MAX_IMAGES = 10;

/** Link disimpan sebagai teks, satu baris satu link. */
export const getLinks = (field: { link?: string }) =>
  (field.link ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

export const fieldSchema = z.object({
  id: z.string().min(1).max(40),
  label: z.string().trim().min(1, "Pertanyaan tidak boleh kosong").max(200),
  type: z.enum(["text", "email", "tel", "textarea", "radio", "checkbox", "image"]),
  required: z.boolean(),
  options: z.array(z.string().trim().min(1).max(100)).max(30),
  /** Tombol di pertanyaan upload, misalnya ke akun yang harus di-follow. Lihat getLinks. */
  link: z
    .string()
    .trim()
    .max(3000)
    .refine(
      (v) =>
        getLinks({ link: v }).every(
          (url) => url.startsWith("https://") && URL.canParse(url),
        ),
      "Link di pertanyaan harus diawali https://, satu link per baris",
    )
    .optional(),
  /** Jumlah foto paling sedikit untuk pertanyaan upload. Kosong berarti 1. */
  minImages: z.number().int().min(1).max(MAX_IMAGES).optional(),
});

export type FormField = z.infer<typeof fieldSchema>;
export type FormValues = Record<string, string | string[]>;
/** Jawaban disimpan bersama pertanyaannya, jadi tetap utuh walau form diubah. */
export type Answer = { id: string; label: string; value: string };

/** Gambar hasil upload UploadThing. Alamat lain ditolak. */
export const isUploadedImage = (value: string) =>
  /^https:\/\/(utfs\.io|[a-z0-9-]+\.ufs\.sh)\/f\/[\w-]{20,100}$/i.test(value);

/** Semua gambar dalam satu jawaban. Kosong kalau jawabannya bukan gambar. */
export const getImages = (value: string): string[] => {
  const urls = value.split(", ");
  return urls.every(isUploadedImage) ? urls : [];
};

/** Alamat gambar lewat website sendiri. */
export const getProofSrc = (url: string) =>
  `/api/bukti/${url.slice(url.indexOf("/f/") + 3)}`;

export const PROOF_FIELDS: FormField[] = [
  {
    id: "bukti-follow",
    label: "Bukti sudah follow akun Nerolusi (screenshot)",
    type: "image",
    required: true,
    options: [],
    link: "",
  },
  {
    id: "bukti-join",
    label: "Bukti sudah join grup Nerolusi (screenshot)",
    type: "image",
    required: true,
    options: [],
    link: "",
  },
];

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
  ...PROOF_FIELDS,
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
    if (field.type === "image") {
      const min = field.minImages ?? 1;
      if (!list.every(isUploadedImage)) return error("upload ulang gambarnya.");
      if (list.length && list.length < min) {
        return error(`upload minimal ${min} foto.`);
      }
      if (list.length > MAX_IMAGES) {
        return error(`paling banyak ${MAX_IMAGES} foto.`);
      }
    } else if (field.type !== "checkbox" && list.length > 1) {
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
