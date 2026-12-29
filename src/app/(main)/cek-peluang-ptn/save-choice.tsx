"use client";

import { toast } from "sonner";
import { api } from "~/trpc/react";

const SLOTS = [1, 2, 3, 4];

/** Menyimpan jurusan ke Jurusan Impian yang ada di halaman Profil. */
export default function SaveChoice({ majorId }: { majorId: number }) {
  const utils = api.useUtils();
  const { data: profile } = api.user.getProfile.useQuery();
  const save = api.user.updateMajorChoices.useMutation({
    onError: (error) => toast.error(error.message),
  });

  const choices = profile?.majorChoices ?? [];
  const current = choices.find((c) => c.majorId === majorId);

  const handleChange = (slot: number) => {
    const others = choices
      .filter((c) => c.majorId !== majorId && c.choiceNumber !== slot)
      .map((c) => ({ choiceNumber: c.choiceNumber, majorId: c.majorId }));
    save.mutate(
      { choices: [...others, { choiceNumber: slot, majorId }] },
      {
        onSuccess: () => {
          toast.success(`Disimpan sebagai pilihan ${slot}`);
          void utils.user.getProfile.invalidate();
        },
      },
    );
  };

  return (
    <label className="flex flex-col gap-2 text-[13px] font-bold">
      Simpan sebagai pilihan kampus
      <select
        value=""
        disabled={!profile || save.isPending}
        onChange={(e) => handleChange(Number(e.target.value))}
        className="h-11 w-full rounded-[10px] border-[1.5px] border-nero-line bg-white px-3 text-[15px] font-medium outline-none focus-visible:border-nero-green"
      >
        <option value="" disabled>
          {current
            ? `Tersimpan di pilihan ${current.choiceNumber}`
            : "Pilih urutan…"}
        </option>
        {SLOTS.map((slot) => {
          const used = choices.find((c) => c.choiceNumber === slot);
          return (
            <option key={slot} value={slot}>
              Pilihan {slot}
              {used && used.majorId !== majorId
                ? ` (ganti ${used.major.name})`
                : ""}
            </option>
          );
        })}
      </select>
    </label>
  );
}
