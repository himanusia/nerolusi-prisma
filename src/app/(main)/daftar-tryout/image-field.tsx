"use client";

import { ExternalLink, ImageUp, Loader2, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { MAX_IMAGES } from "~/lib/freeTryout";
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
  links,
  min,
  value,
  onAdd,
  onRemove,
  onUploading,
}: {
  label: ReactNode;
  links: string[];
  min: number;
  value: string[];
  onAdd: (url: string) => void;
  onRemove: (url: string) => void;
  onUploading: (active: boolean) => void;
}) {
  const id = useId();
  const [pending, setPending] = useState(0);
  // Pratinjau memakai file di HP siswa, jadi tidak perlu diunduh lagi.
  const previews = useRef(new Map<string, string>());

  useEffect(() => {
    const map = previews.current;
    return () => map.forEach((preview) => URL.revokeObjectURL(preview));
  }, []);

  const upload = async (file: File) => {
    setPending((count) => count + 1);
    try {
      let ready: File;
      try {
        ready = await shrink(file);
      } catch {
        toast.error(`${file.name} tidak bisa dibaca. Coba file lain.`);
        return;
      }
      const [uploaded] = await uploadFiles("buktiUploader", { files: [ready] });
      if (!uploaded?.url) throw new Error("Upload kosong");
      previews.current.set(uploaded.url, URL.createObjectURL(ready));
      onAdd(uploaded.url);
    } catch (error) {
      console.error(error);
      toast.error(
        `${file.name} gagal di-upload. Cek koneksi internet, lalu coba lagi.`,
      );
    } finally {
      setPending((count) => count - 1);
    }
  };

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = [...(input.files ?? [])];
    input.value = "";

    const images = chosen.filter((file) => ACCEPT.includes(file.type));
    if (images.length < chosen.length) toast.error("File harus JPG atau PNG.");
    const room = MAX_IMAGES - value.length;
    if (images.length > room) toast.error(`Paling banyak ${MAX_IMAGES} foto.`);
    if (!images.length || room <= 0) return;

    onUploading(true);
    // Satu per satu, supaya HP dan koneksi lambat tidak kewalahan.
    for (const file of images.slice(0, room)) await upload(file);
    onUploading(false);
  };

  const loading = pending > 0;

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{label}</p>
      {links.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {links.map((link, index) => (
            <a
              key={link}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-nero-green underline underline-offset-2"
            >
              Buka link{links.length > 1 && ` ${index + 1}`}
              <ExternalLink className="size-3.5" />
            </a>
          ))}
        </div>
      )}

      {value.length > 0 && (
        <div className="flex flex-wrap gap-3.5 pt-2">
          {value.map((url, index) => (
            <div key={url} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previews.current.get(url) ?? url}
                alt={`Foto ${index + 1}`}
                className="h-28 w-20 rounded-lg border border-nero-line object-cover object-top"
              />
              <button
                type="button"
                aria-label={`Hapus foto ${index + 1}`}
                onClick={() => onRemove(url)}
                className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full border border-nero-line bg-white text-nero-red shadow-sm"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {value.length < MAX_IMAGES && (
        <label
          htmlFor={id}
          className="flex cursor-pointer items-center gap-3.5 rounded-xl border-[1.5px] border-dashed border-nero-line p-3.5 text-sm transition-colors focus-within:border-nero-green hover:border-nero-green hover:bg-nero-bg"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-nero-tint2 text-nero-green">
            {loading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <ImageUp className="size-5" />
            )}
          </span>
          <span>
            <b className="block">
              {loading
                ? "Mengupload..."
                : value.length
                  ? "Tambah foto"
                  : "Pilih foto"}
            </b>
            <span className="text-nero-soft">
              {min > 1
                ? `${value.length} dari minimal ${min} foto. JPG atau PNG, bisa pilih beberapa.`
                : "JPG atau PNG, bisa pilih beberapa."}
            </span>
          </span>
          <input
            id={id}
            type="file"
            accept={ACCEPT.join(",")}
            multiple
            className="sr-only"
            disabled={loading}
            onChange={(event) => void handleFiles(event)}
          />
        </label>
      )}
    </div>
  );
}
