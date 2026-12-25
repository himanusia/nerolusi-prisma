"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import HeadJenisSubtest from "~/app/_components/head-jenis-subtest";
import { useMode } from "~/contexts/mode-context";

export default function VideoHeader() {
  const router = useRouter();
  const pathname = usePathname();

  const { mode } = useMode();

  const [isMateri, setIsMateri] = useState(() => {
    return (
      pathname === `/video/${mode}/materi` ||
      pathname.startsWith(`/video/${mode}/materi/`)
    );
  });

  const [showToggle, setShowToggle] = useState(() => {
    return (
      pathname === `/video/${mode}/materi` ||
      pathname.startsWith(`/video/${mode}/materi/`) ||
      pathname === `/video/${mode}/umum` ||
      pathname.startsWith(`/video/${mode}/umum/`)
    );
  });

  useEffect(() => {
    setIsMateri(
      pathname === `/video/${mode}/materi` ||
        pathname.startsWith(`/video/${mode}/materi/`),
    );
    setShowToggle(
      pathname === `/video/${mode}/materi` ||
        pathname.startsWith(`/video/${mode}/materi/`) ||
        pathname === `/video/${mode}/umum` ||
        pathname.startsWith(`/video/${mode}/umum/`),
    );
  }, [pathname]);

  const handleModeChange = (checked: boolean) => {
    setIsMateri(checked);
    if (checked) {
      router.push(`/video/${mode}/materi`);
    } else {
      router.push(`/video/${mode}/umum`);
    }
  };

  const item = (active: boolean) =>
    `flex h-[34px] items-center rounded-[9px] px-4 text-sm font-semibold transition-colors ${
      active
        ? "bg-white text-nero-deep shadow-[0_1px_3px_rgba(18,64,44,.15)]"
        : "text-nero-soft"
    }`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <HeadJenisSubtest
        title="Video Materi Lengkap"
        type="rekaman"
        subtitle="Materi, quiz, dan rekaman kelas dalam satu tempat."
      />
      {showToggle && (
        <div
          data-guest-allow
          role="group"
          aria-label="Mode video"
          className="inline-flex rounded-xl border border-nero-line bg-nero-tint p-1"
        >
          <span className="self-center pl-2 pr-2 text-xs font-semibold text-nero-faint max-sm:hidden">
            Mode
          </span>
          <button
            type="button"
            aria-pressed={!isMateri}
            onClick={() => handleModeChange(false)}
            className={item(!isMateri)}
          >
            Rekaman
          </button>
          <button
            type="button"
            aria-pressed={isMateri}
            onClick={() => handleModeChange(true)}
            className={item(isMateri)}
          >
            Materi
          </button>
        </div>
      )}
    </div>
  );
}
