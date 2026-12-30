import { BadgeCheck, ShieldCheck, Sparkle, Presentation } from "lucide-react";
import { cn } from "~/lib/utils";

type User = {
  role?: string;
  enrolledUtbk?: boolean;
  enrolledTka?: boolean;
};

const statusOf = (user: User) => {
  if (user.role === "admin") {
    return { label: "Admin", Icon: ShieldCheck, tone: "bg-nero-deep text-white" };
  }
  if (user.role === "teacher") {
    return { label: "Pengajar", Icon: Presentation, tone: "bg-nero-tint2 text-nero-deep" };
  }
  if (user.enrolledUtbk || user.enrolledTka) {
    return { label: "Murid Nerolusi", Icon: BadgeCheck, tone: "bg-nero-green text-white" };
  }
  return { label: "Belum jadi murid", Icon: Sparkle, tone: "bg-[#fdf1dc] text-nero-amber-ink" };
};

/** Status akun di bawah nama dan email pada menu profil. */
export default function AccountStatus({
  user,
  className,
}: {
  user: User;
  className?: string;
}) {
  const { label, Icon, tone } = statusOf(user);
  return (
    <div className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5", tone, className)}>
      <Icon className="size-6 shrink-0" />
      <span className="min-w-0 leading-tight">
        <span className="block text-[11px] font-semibold opacity-80">Status</span>
        <b className="block text-base font-extrabold">{label}</b>
      </span>
    </div>
  );
}
