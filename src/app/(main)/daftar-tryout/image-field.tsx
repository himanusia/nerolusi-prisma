"use client";

import { ExternalLink, ImageUp, Loader2 } from "lucide-react";
import { useId, useState, type ChangeEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { uploadFiles } from "~/utils/uploadthing";

const ACCEPT = ["image/jpeg", "image/png"];
const MAX_SIDE = 1600;

/** Screenshot HP bisa beberapa MB, jadi dikecilkan dulu sebelum di-upload. */
async function shrink(file: File): Promise<File> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.82),
  );
  return blob && blob.size < file.size
    ? new File([blob], "bukti.jpg", { type: "image/jpeg" })
    : file;
}

export default function ImageField({
  label,
  link,
  value,
  onChange,
  onUploading,
}: {
  label: ReactNode;
  link?: string;
  value: string;
  onChange: (url: string) => void;
  onUploading: (active: boolean) => void;
}) {
  const id = useId();
  const [loading, setLoading] = useState(false);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    if (!ACCEPT.includes(file.type)) {
      toast.error("File harus JPG atau PNG.");
      input.value = "";
      return;
    }

    setLoading(true);
    onUploading(true);
    try {
      let ready: File;
      try {
        ready = await shrink(file);
      } catch {
        toast.error("Gambar tidak bisa dibaca. Coba file lain.");
        return;
      }
      const [uploaded] = await uploadFiles("buktiUploader", { files: [ready] });
      if (!uploaded?.url) throw new Error("Upload kosong");
      onChange(uploaded.url);
    } catch (error) {
      console.error(error);
      toast.error("Upload gagal. Cek koneksi internet, lalu coba lagi.");
    } finally {
      input.value = "";
      setLoading(false);
      onUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{label}</p>
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-nero-green underline underline-offset-2"
        >
          Buka link
          <ExternalLink className="size-3.5" />
        </a>
      )}
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3.5 rounded-xl border-[1.5px] border-dashed border-nero-line p-3.5 text-sm transition-colors focus-within:border-nero-green hover:border-nero-green hover:bg-nero-bg"
      >
        {value && !loading ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt="Gambar yang sudah di-upload"
            className="h-20 w-14 shrink-0 rounded-md border border-nero-line object-cover object-top"
          />
        ) : (
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-nero-tint2 text-nero-green">
            {loading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <ImageUp className="size-5" />
            )}
          </span>
        )}
        <span>
          <b className="block">
            {loading
              ? "Mengupload..."
              : value
                ? "Sudah di-upload"
                : "Pilih gambar"}
          </b>
          <span className="text-nero-soft">
            {value && !loading ? "Klik untuk mengganti" : "JPG atau PNG"}
          </span>
        </span>
        <input
          id={id}
          type="file"
          accept={ACCEPT.join(",")}
          className="sr-only"
          disabled={loading}
          onChange={(event) => void handleFile(event)}
        />
      </label>
    </div>
  );
}
