"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "~/lib/utils";

export type NavItem = {
  title: string;
  href: string;
  icon: ReactNode;
  isActive: (pathname: string) => boolean;
  /** Disorot selagi belum dibuka. */
  highlight?: boolean;
};

/** Di landing page: bagian mana yang sedang dilihat. */
function useSection(enabled: boolean) {
  const [section, setSection] = useState("");
  useEffect(() => {
    if (!enabled) return;
    const spy = () => {
      const box = (id: string) =>
        document.getElementById(id)?.getBoundingClientRect();
      const layanan = box("layanan");
      const testimoni = box("testimoni");
      setSection(
        testimoni && testimoni.top < 200
          ? "testimoni"
          : layanan && layanan.top < 200 && layanan.bottom > 200
            ? "layanan"
            : "",
      );
    };
    spy();
    window.addEventListener("scroll", spy, { passive: true });
    return () => window.removeEventListener("scroll", spy);
  }, [enabled]);
  return enabled ? section : "";
}

function NavLink({
  item,
  active,
  children,
}: {
  item: NavItem;
  active: boolean;
  children?: ReactNode;
}) {
  const external = item.href.startsWith("http");
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      aria-label={item.title}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className={cn(
        "flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-[10px] px-1.5 text-[13px] font-semibold transition-colors xl:gap-1.5 xl:px-2.5 xl:text-sm 2xl:px-3",
        active
          ? "bg-nero-tint2 text-nero-deep"
          : item.highlight
            ? "bg-[#fdf1dc] text-nero-amber-ink ring-1 ring-inset ring-nero-amber/60 hover:bg-[#fbe7c2]"
            : "text-nero-soft hover:bg-nero-tint hover:text-nero-ink",
      )}
    >
      {children ?? (
        <>
          <span className="[&>svg]:size-4 xl:[&>svg]:size-[18px]">{item.icon}</span>
          {item.title}
        </>
      )}
    </Link>
  );
}

/**
 * Menu melipat seperti di desain: kelompok yang aktif melebar menampilkan
 * submenunya, kelompok lain menciut. Gayanya di globals.css (.nav-grp).
 */
export default function NavDesktop({
  home,
  landing,
  elearning,
  learn,
  rest,
  isLanding,
}: {
  /** Kosong untuk siswa yang sudah enroll UTBK. */
  home?: NavItem;
  landing: NavItem[];
  elearning: NavItem;
  learn: NavItem[];
  rest: NavItem[];
  isLanding: boolean;
}) {
  const pathname = usePathname();
  const section = useSection(isLanding);

  const fold = (items: NavItem[], isOn: (item: NavItem) => boolean) => (
    <div className="nav-fold">
      <div>
        {items.map((item) => (
          <NavLink key={item.title} item={item} active={isOn(item)} />
        ))}
      </div>
    </div>
  );

  return (
    <nav aria-label="Menu utama" className="hidden items-center gap-1 lg:flex">
      {home && (
        <div className="nav-grp" data-open={isLanding}>
          <NavLink item={home} active={!section && home.isActive(pathname)}>
            {home.icon}
            <span className="nav-lbl">
              <span>{home.title}</span>
            </span>
          </NavLink>
          {fold(landing, (item) => item.href === `/#${section}`)}
        </div>
      )}
      <div className="nav-grp" data-open={!isLanding}>
        <NavLink item={elearning} active={elearning.isActive(pathname)} />
        {fold(learn, (item) => item.isActive(pathname))}
      </div>
      {rest.map((item) => (
        <NavLink key={item.title} item={item} active={item.isActive(pathname)} />
      ))}
    </nav>
  );
}
