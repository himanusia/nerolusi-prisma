"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import LoadingPage from "~/app/loading";
import { Button } from "~/app/_components/ui/button";
import { Input } from "~/app/_components/ui/input";
import { Textarea } from "~/app/_components/ui/textarea";
import type { FormField, FormValues } from "~/lib/freeTryout";
import { api } from "~/trpc/react";

const STATUS = {
  pending: "Menunggu verifikasi admin. Koin masuk setelah diverifikasi.",
  verified: "Sudah diverifikasi. 1 koin sudah masuk ke akunmu.",
  rejected: "Pendaftaranmu belum bisa diverifikasi. Hubungi admin lewat Bantuan.",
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
  if (form.status) {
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
          Isi data di bawah, lalu kamu akan diarahkan ke grup tryout.
        </p>
      </div>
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
  const register = api.freeTryout.register.useMutation({
    onSuccess: ({ groupLink }) => {
      void utils.freeTryout.getForm.invalidate();
      window.location.href = groupLink;
    },
    onError: (error) => toast.error(error.message),
  });

  const set = (field: string, value: string | string[]) =>
    setValues((current) => ({ ...current, [field]: value }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const missing = fields.find(
      (f) => f.required && f.type === "checkbox" && !values[f.id]?.length,
    );
    if (missing) {
      toast.error(`${missing.label}: pilih minimal satu.`);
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
        disabled={register.isPending || register.isSuccess}
      >
        {register.isPending || register.isSuccess
          ? "Mengirim..."
          : "Daftar dan gabung grup"}
      </Button>
    </form>
  );
}
