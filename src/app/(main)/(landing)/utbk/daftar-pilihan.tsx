"use client";

import { useSession } from "next-auth/react";
import { Button } from "~/app/_components/ui/button";
import { api } from "~/trpc/react";
import Link from "next/link";
import { Skeleton } from "~/app/_components/ui/skeleton";

export default function DaftarPilihan() {
  const { data: session } = useSession();
  const { data: profileData, isLoading } = api.user.getProfile.useQuery(
    undefined,
    { enabled: !!session },
  );

  const majorChoices = profileData?.majorChoices || [];

  return (
    <div className="nero-in flex flex-col rounded-2xl border border-nero-line bg-white p-6">
      <h2 className="text-[22px] font-extrabold">Keep TRACK of your Score!</h2>
      <p className="mt-1 text-sm text-nero-soft">Passing Grade:</p>

      <div className="my-3.5 flex-1">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div
              key={i}
              className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-3 border-t border-nero-line py-2 first:border-t-0"
            >
              <Skeleton className="h-[34px] w-[52px] rounded-[9px]" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-56" />
              </div>
            </div>
          ))
        ) : majorChoices.length === 0 ? (
          <div className="flex min-h-[160px] flex-col items-center justify-center gap-1.5 text-center text-nero-soft">
            <b className="font-semibold text-nero-ink">Belum ada pilihan jurusan</b>
            <small className="text-[13px] text-nero-faint">
              Silakan atur pilihan jurusan Anda di halaman profil
            </small>
          </div>
        ) : (
          <ol>
            {majorChoices.map((choice, i) => (
              <li
                key={choice.id}
                className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-3 border-t border-nero-line py-2 first:border-t-0"
              >
                <span
                  className={`tabular grid h-[34px] place-items-center rounded-[9px] border-[1.5px] text-[15px] font-extrabold ${
                    i === 0
                      ? "border-nero-amber bg-[#fdf6e6]"
                      : "border-nero-line"
                  }`}
                >
                  {choice.major.passingGrade || "-"}
                </span>
                <span className="min-w-0">
                  <b className="block truncate text-[13px] font-semibold">
                    {choice.major.name}
                  </b>
                  <small className="block truncate text-xs text-nero-soft">
                    Pilihan {choice.choiceNumber} · {choice.major.university.name}
                  </small>
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="flex justify-end border-t border-nero-line pt-3.5">
        <Link href="/profil">
          <Button variant="outline">Ganti Pilihan</Button>
        </Link>
      </div>
    </div>
  );
}
