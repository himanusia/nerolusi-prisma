import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "~/lib/utils";

export default function Mode() {
  const router = useRouter();
  const pathname = usePathname();

  const [isUTBK, setIsUTBK] = useState(() => {
    return pathname === "/utbk" || pathname.startsWith("/utbk/");
  });

  useEffect(() => {
    setIsUTBK(pathname === "/utbk" || pathname.startsWith("/utbk/"));
  }, [pathname]);

  const handleModeChange = (checked: boolean) => {
    setIsUTBK(checked);
    if (checked) {
      router.push("/utbk");
    } else {
      router.push("/tka");
    }
  };

  const item = (active: boolean) =>
    cn(
      "flex h-[34px] items-center rounded-[9px] px-4 text-sm font-semibold transition-colors",
      active
        ? "bg-white text-nero-deep shadow-[0_1px_3px_rgba(18,64,44,.15)]"
        : "text-nero-soft",
    );

  return (
    <div
      data-guest-allow
      role="group"
      aria-label="Mode"
      className="inline-flex rounded-xl border border-nero-line bg-nero-tint p-1"
    >
      <span className="self-center pl-2 pr-2 text-xs font-semibold text-nero-faint max-sm:hidden">
        Mode
      </span>
      <button
        type="button"
        aria-pressed={!isUTBK}
        onClick={() => handleModeChange(false)}
        className={item(!isUTBK)}
      >
        TKA
      </button>
      <button
        type="button"
        aria-pressed={isUTBK}
        onClick={() => handleModeChange(true)}
        className={item(isUTBK)}
      >
        UTBK
      </button>
    </div>
  );
}
