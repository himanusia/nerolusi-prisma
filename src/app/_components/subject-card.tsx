import Link from "next/link";
import {
  Atom,
  BookOpen,
  BookText,
  Calculator,
  Dna,
  FlaskConical,
  Globe,
  Landmark,
  Languages,
  Lightbulb,
  MessageSquare,
  PenLine,
  Puzzle,
  Sigma,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";

interface SubjectStyle {
  icon: LucideIcon;
  gradient: string;
  badge?: string;
}

const DEFAULT_STYLE: SubjectStyle = {
  icon: BookOpen,
  gradient: "from-[#1f8f5f] to-[#34b27b]",
};

const SUBJECT_STYLES: Record<string, SubjectStyle> = {
  // UTBK
  "nerolusi-2026": DEFAULT_STYLE,
  ppu: { icon: Lightbulb, gradient: "from-[#d97706] to-[#f0a63a]" },
  kpu: { icon: Puzzle, gradient: "from-[#7c3aed] to-[#a47bf5]" },
  pk: { icon: Calculator, gradient: "from-[#2552d6] to-[#4f86f7]" },
  pm: { icon: Sigma, gradient: "from-[#d6336c] to-[#f06a9a]" },
  pbm: { icon: PenLine, gradient: "from-[#dc3a3a] to-[#f2685f]" },
  lbe: {
    icon: MessageSquare,
    gradient: "from-[#0f8a9d] to-[#22bfd4]",
    badge: "EN",
  },
  lbi: {
    icon: MessageSquare,
    gradient: "from-[#d9580f] to-[#f08a3c]",
    badge: "ID",
  },
  // TKA
  "matematika-wajib": { icon: Calculator, gradient: "from-[#2552d6] to-[#4f86f7]" },
  "bahasa-indonesia": { icon: BookText, gradient: "from-[#d9580f] to-[#f08a3c]" },
  "bahasa-inggris": { icon: Languages, gradient: "from-[#0f8a9d] to-[#22bfd4]" },
  "matematika-lanjut": { icon: Sigma, gradient: "from-[#4338ca] to-[#7a74f0]" },
  fisika: { icon: Atom, gradient: "from-[#0369a1] to-[#38a8e8]" },
  kimia: { icon: FlaskConical, gradient: "from-[#0f9d6b] to-[#34d399]" },
  biologi: { icon: Dna, gradient: "from-[#4d9a1f] to-[#84cc4a]" },
  ekonomi: { icon: TrendingUp, gradient: "from-[#d97706] to-[#f0a63a]" },
  sosiologi: { icon: Users, gradient: "from-[#d6336c] to-[#f06a9a]" },
  geografi: { icon: Globe, gradient: "from-[#0f8a9d] to-[#22bfd4]" },
  sejarah: { icon: Landmark, gradient: "from-[#92560e] to-[#c98a3f]" },
};

interface SubjectCardProps {
  href: string;
  /** Subject slug, used to pick the icon and color. */
  slug: string;
  title: string;
  subtitle?: string;
  /** "row" = icon beside text, "stack" = icon above centered label. */
  variant?: "row" | "stack";
}

const SubjectCard = ({
  href,
  slug,
  title,
  subtitle,
  variant = "row",
}: SubjectCardProps) => {
  const style = SUBJECT_STYLES[slug] ?? DEFAULT_STYLE;
  const Icon = style.icon;
  const stacked = variant === "stack";

  return (
    <Link
      href={href}
      className={`group flex w-full rounded-[14px] border border-nero-line bg-white transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-nero-green hover:shadow-[0_8px_20px_-14px_rgba(18,64,44,.5)] ${
        stacked
          ? "flex-col items-center gap-2.5 px-3 py-4 text-center"
          : "items-center gap-3.5 p-3.5"
      }`}
    >
      <span
        className={`relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white transition-transform duration-300 group-hover:scale-105 ${
          style.gradient
        } ${stacked ? "size-10" : "size-11"}`}
      >
        <Icon className="size-5" strokeWidth={1.8} />
        {style.badge && (
          <span className="absolute inset-0 flex items-center justify-center pb-[3px] text-[7px] font-extrabold leading-none">
            {style.badge}
          </span>
        )}
      </span>
      <span className="min-w-0">
        <b className="block text-[15px] font-bold leading-snug">{title}</b>
        {subtitle && !stacked && (
          <span className="mt-0.5 block text-[12.5px] leading-snug text-nero-soft">
            {subtitle}
          </span>
        )}
      </span>
    </Link>
  );
};

export default SubjectCard;
