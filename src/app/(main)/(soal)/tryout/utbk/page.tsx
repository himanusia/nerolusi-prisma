"use client";

import { useSession } from "next-auth/react";
import { TbTargetArrow } from "react-icons/tb";
import TokenCard from "~/app/_components/token-card";
import TryoutList from "../tryout-list";

export default function TryoutListPage() {
  const { data: session } = useSession();

  // const classId = session?.user?.classid;

  const userTokens = session?.user?.token ?? 0;

  // if (!classId) {
  //   return (
  //     <div className="flex h-[70vh] flex-col items-center justify-center">
  //       <h1 className="text-2xl font-bold">
  //         You are not enrolled in any class
  //       </h1>
  //       <p className="mt-2">
  //         Please contact your administrator to assign you to a class.
  //       </p>
  //     </div>
  //   );
  // }

  return (
    <div className="nero-in flex w-full flex-col gap-10">
      <section className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="grid size-[52px] shrink-0 place-items-center rounded-[14px] bg-nero-deep text-white">
            <TbTargetArrow className="size-[26px]" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold leading-tight sm:text-[28px]">Try Out</h1>
            <p className="text-nero-soft">
              Kerjakan Try Out mu untuk melihat hasil belajarmu!
            </p>
          </div>
        </div>
        <TokenCard tokenAmount={userTokens} isMini />
      </section>

      <TryoutList isTka={false} />
    </div>
  );
}
