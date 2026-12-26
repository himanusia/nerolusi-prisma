"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import LoadingPage from "~/app/loading";
import { Button } from "~/app/_components/ui/button";
import { Input } from "~/app/_components/ui/input";
import { Textarea } from "~/app/_components/ui/textarea";
import { getLinks, type FormField, type FormValues } from "~/lib/freeTryout";
import ImageField from "./image-field";
import { api } from "~/trpc/react";

const STATUS = {
  pending: "Menunggu verifikasi admin. Koin masuk setelah diverifikasi.",
  verified: "Sudah diverifikasi. 1 koin sudah masuk ke akunmu.",
};

export default function DaftarTryoutPage() {
  const { data: session, status } = useSession();
  const { data: form, isLoading, error } = api.freeTryout.getForm.useQuery();

  if (status === "loading" || isLoading) return <LoadingPage />;

  const shell = (children: React.ReactNode) => (
    <div className="nero-in mx-auto flex w-full max-w-[560px] flex-col gap-5">
      {children}
    </div>
  );
  const back = (
    <Button asChild variant="outline">
      <Link href="/utbk">Kembali ke beranda</Link>
    </Button>
  );

  if (error) {
    return shell(
      <>
        <p>Gagal memuat form. Coba muat ulang halaman.</p>
        {back}
      </>,
    );
  }
  if (!form) {
    return shell(
      <>
        <h1 className="text-2xl font-extrabold">Pendaftaran belum dibuka</h1>
        <p className="text-nero-soft">Nantikan free tryout berikutnya, ya.</p>
        {back}
      </>,
    );
  }
  // Yang ditolak melihat form lagi supaya bisa memperbaiki isiannya.
  if (form.status === "pending" || form.status === "verified") {
    return shell(
      <>
        <h1 className="text-2xl font-extrabold">Kamu sudah terdaftar 🎉</h1>
        <p className="text-nero-soft">{STATUS[form.status]}</p>
        <Button asChild className="h-12">
          <a href={form.groupLink!} target="_blank" rel="noopener noreferrer">
            Gabung grup tryout
          </a>
        </Button>
        {back}
      </>,
    );
  }

  return shell(
    <>
      <div>
        <h1 className="text-2xl font-extrabold sm:text-[28px]">{form.title}</h1>
        <p className="text-nero-soft">
          Isi data di bawah untuk ikut tryout. Koin masuk setelah admin
          memverifikasi.
        </p>
      </div>
      {form.status === "rejected" && (
        <p className="rounded-2xl bg-[#fdf3df] px-[18px] py-4 text-sm text-[#6f4304]">
          <b className="block text-[15px]">Pendaftaranmu belum lolos</b>
          Cek lagi isian dan screenshot-nya, lalu kirim ulang. Kalau masih
          bingung, hubungi admin lewat Bantuan.
        </p>
      )}
      <RegistrationForm
        key={form.id}
        id={form.id}
        fields={form.fields}
        defaults={{
          nama: session?.user.name ?? "",
          email: session?.user.email ?? "",
        }}
      />
    </>,
  );
}

function RegistrationForm({
  id,
  fields,
  defaults,
}: {
  id: number;
  fields: FormField[];
  defaults: FormValues;
}) {
  const utils = api.useUtils();
  const [values, setValues] = useState<FormValues>(defaults);
  const [uploading, setUploading] = useState(0);
  const register = api.freeTryout.register.useMutation({
    onSuccess: ({ groupLink }) => {
      void utils.freeTryout.getForm.invalidate();
      // Kalau grupnya sudah dibuka dari form, tidak perlu diarahkan lagi.
      if (!fields.some((f) => f.type === "image" && getLinks(f).includes(groupLink))) {
        window.location.href = groupLink;
      }
    },
    onError: (error) =>
      toast.error(
        error.data?.code === "UNAUTHORIZED"
          ? "Login kamu belum terbaca. Klik Daftar sekali lagi, atau login ulang."
          : error.message,
      ),
  });

  const set = (field: string, value: string | string[]) =>
    setValues((current) => ({ ...current, [field]: value }));

  const imagesOf = (current: FormValues, id: string) => {
    const value = current[id];
    return Array.isArray(value) ? value : [];
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const missing = fields.find(
      (f) =>
        f.required &&
        (f.type === "image"
          ? imagesOf(values, f.id).length < (f.minImages ?? 1)
          : f.type === "checkbox" && !values[f.id]?.length),
    );
    if (missing) {
      toast.error(
        `${missing.label}: ${missing.type === "image" ? `upload minimal ${missing.minImages ?? 1} foto` : "pilih minimal satu"}.`,
      );
      return;
    }
    // Hanya kirim isian untuk pertanyaan yang ada di form.
    register.mutate({
      freeTryoutId: id,
      values: Object.fromEntries(fields.map((f) => [f.id, values[f.id] ?? ""])),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-nero-line bg-white p-6"
    >
      {fields.map((field) => {
        const value = values[field.id] ?? "";
        const label = (
          <>
            {field.label}
            {field.required && <span className="text-red-600"> *</span>}
          </>
        );

        if (field.type === "image") {
          return (
            <ImageField
              key={field.id}
              label={label}
              links={getLinks(field)}
              min={field.minImages ?? 1}
              value={imagesOf(values, field.id)}
              onAdd={(url) =>
                setValues((current) => ({
                  ...current,
                  [field.id]: [...imagesOf(current, field.id), url],
                }))
              }
              onRemove={(url) =>
                setValues((current) => ({
                  ...current,
                  [field.id]: imagesOf(current, field.id).filter(
                    (item) => item !== url,
                  ),
                }))
              }
              onUploading={(active) =>
                setUploading((count) => count + (active ? 1 : -1))
              }
            />
          );
        }

        if (field.type === "radio" || field.type === "checkbox") {
          const chosen = Array.isArray(value) ? value : value ? [value] : [];
          return (
            <fieldset key={field.id} className="space-y-2">
              <legend className="mb-2 text-sm font-semibold">{label}</legend>
              {field.options.map((option) => (
                <label key={option} className="flex items-center gap-2.5 text-sm">
                  <input
                    type={field.type}
                    name={field.id}
                    className="size-4 accent-[#2b7f57]"
                    required={field.type === "radio" && field.required}
                    checked={chosen.includes(option)}
                    onChange={(e) =>
                      set(
                        field.id,
                        field.type === "radio"
                          ? option
                          : e.target.checked
                            ? [...chosen, option]
                            : chosen.filter((v) => v !== option),
                      )
                    }
                  />
                  {option}
                </label>
              ))}
            </fieldset>
          );
        }

        const props = {
          id: field.id,
          required: field.required,
          maxLength: 1000,
          value: value as string,
          onChange: (e: { target: { value: string } }) =>
            set(field.id, e.target.value),
        };
        return (
          <div key={field.id} className="space-y-1.5">
            <label htmlFor={field.id} className="text-sm font-semibold">
              {label}
            </label>
            {field.type === "textarea" ? (
              <Textarea {...props} />
            ) : (
              <Input {...props} type={field.type} />
            )}
          </div>
        );
      })}

      <Button
        type="submit"
        className="h-12 w-full"
        disabled={uploading > 0 || register.isPending || register.isSuccess}
      >
        {uploading > 0
          ? "Menunggu upload selesai..."
          : register.isPending || register.isSuccess
            ? "Mengirim..."
            : "Daftar"}
      </Button>
    </form>
  );
}
