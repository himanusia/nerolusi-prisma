import { HiMiniVideoCamera } from "react-icons/hi2";
import { GiOpenBook } from "react-icons/gi";

interface HeadJenisSubtestProps {
  title: string;
  type: "modul" | "rekaman";
  subtitle?: string;
}

export default function HeadJenisSubtest({
  title,
  type,
  subtitle,
}: HeadJenisSubtestProps) {
  return (
    <div className="flex items-center gap-4">
      <span className="grid size-[52px] shrink-0 place-items-center rounded-[14px] bg-nero-deep text-white">
        {type === "rekaman" ? (
          <HiMiniVideoCamera className="size-[26px]" />
        ) : (
          <GiOpenBook className="size-[26px]" />
        )}
      </span>
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold leading-tight sm:text-[28px]">
          {title}
        </h1>
        {subtitle && <p className="text-nero-soft">{subtitle}</p>}
      </div>
    </div>
  );
}
