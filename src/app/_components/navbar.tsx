"use client";

import Link from "next/link";
import Image from "next/image";
import {
  NavigationMenuLink,
} from "./ui/navigation-menu";
import NavDesktop from "./nav-desktop";
import AccountStatus from "./account-status";
import ScrollHint from "./scroll-hint";
import { Button } from "./ui/button";
import { cn } from "~/lib/utils";
import { useSession, signOut } from "next-auth/react";
// import { GoFile, GoVideo } from "react-icons/go";
// import { GrScorecard } from "react-icons/gr";
import React, { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { usePathname } from "next/navigation";
import { HiMenu, HiX } from "react-icons/hi";
import {
  HiAcademicCap,
  HiBookOpen,
  HiHome,
  HiMiniVideoCamera,
  HiSparkles,
} from "react-icons/hi2";
import { RiPencilFill, RiToolsFill, RiBook2Fill } from "react-icons/ri";
import { HiUser, HiShoppingCart, HiLogout, HiChevronDown } from "react-icons/hi";
import { FaWhatsapp } from "react-icons/fa";
import { useMode } from "~/contexts/mode-context";

// const soal: { title: string; href: string }[] = [
//   {
//     title: "Kemampuan Penalaran Umum",
//     href: "/drill/pu",
//   },
//   {
//     title: "Pengetahuan dan Pemahaman Umum",
//     href: "/drill/ppu",
//   },
//   {
//     title: "Kemampuan Memahami Bacaan dan Menulis",
//     href: "/drill/pbm",
//   },
//   {
//     title: "Pengetahuan Kuantitatif",
//     href: "/drill/pk",
//   },
//   {
//     title: "Penalaran Matematika",
//     href: "/drill/pm",
//   },
//   {
//     title: "Literasi Bahasa Inggris",
//     href: "/drill/lbe",
//   },
//   {
//     title: "Literasi Ilmu Pengetahuan",
//     href: "/drill/lbi",
//   },
// ];

// const menu: { title: string; href: string; logo: JSX.Element }[] = [
//   {
//     title: "File",
//     href: "/file",
//     logo: <GoFile />,
//   },
//   {
//     title: "Video",
//     href: "/video",
//     logo: <GoVideo />,
//   },
//   {
//     title: "My Scores",
//     href: "/my-scores",
//     logo: <GrScorecard />,
//   },
// ];

// interface NavbarProps {
//   isTka: boolean;
// }

export default function Navbar() {
  const session = useSession();
  const user = session.data?.user;
  const pathname = usePathname();
  const { mode, isTka, isUtbk } = useMode();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLDivElement>(null);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const closeProfileDropdown = () => {
    setIsProfileDropdownOpen(false);
  };

  const handleLogout = () => {
    signOut({
      callbackUrl: "/",
    });
    closeProfileDropdown();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node) &&
        // Tombol hamburger/X menutup sendiri; kalau ikut di sini, menu terbuka lagi.
        !menuButtonRef.current?.contains(event.target as Node) &&
        isMobileMenuOpen
      ) {
        closeMobileMenu();
      }
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node) &&
        isProfileDropdownOpen
      ) {
        closeProfileDropdown();
      }
    };

    if (isMobileMenuOpen || isProfileDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobileMenuOpen, isProfileDropdownOpen]);

  const isLanding = pathname === "/" && user?.role !== "admin";
  // Murid (enroll UTBK atau TKA) tidak lagi ditawari paket.
  const isStudent = !!user?.enrolledUtbk || !!user?.enrolledTka;
  // Ajakan bergabung hanya untuk yang belum enroll.
  const showJoin =
    session.status !== "loading" &&
    !isStudent &&
    user?.role !== "admin" &&
    user?.role !== "teacher";

  const home = {
    title: "Home",
    href: "/",
    icon: <HiHome className="h-5 w-5" />,
    isActive: (pathname: string) => pathname === "/",
  };
  const elearning = {
    title: "E-Learning",
    highlight: true,
    href: `/${mode}`,
    icon: <HiBookOpen className="h-5 w-5" />,
    isActive: (pathname: string) =>
      pathname.startsWith("/tka") || pathname.startsWith("/utbk"),
  };
  const section = (title: string, id: string, icon: React.ReactNode) => ({
    title,
    href: `/#${id}`,
    icon,
    isActive: () => false,
  });

  const appItems = [
    {
      title: "Tryout",
      href: `/tryout/${mode}`,
      icon: <RiPencilFill className="h-5 w-5" />,
      isActive: (pathname: string) => pathname.startsWith("/tryout"),
    },
    // {
    //   title: "Drill",
    //   href: "/drill",
    //   icon: <RiToolsFill className="h-5 w-5"/>,
    //   isActive: (pathname: string) => pathname.startsWith("/drill"),
    // },
    {
      title: "Video",
      href: `/video/${isTka ? "tka/materi" : "utbk"}`,
      icon: <HiMiniVideoCamera className="h-5 w-5" />,
      isActive: (pathname: string) => pathname.startsWith("/video"),
    },
    // {
    //   title: "Modul",
    //   href: `/modul/${mode}`,
    //   icon: <RiBook2Fill className="h-5 w-5" />,
    //   isActive: (pathname: string) => pathname.startsWith("/modul"),
    // },
  ];

  const common = [
    {
      title: "Cek Peluang PTN",
      href: "/cek-peluang-ptn",
      icon: <HiAcademicCap className="h-5 w-5" />,
      isActive: (pathname: string) => pathname.startsWith("/cek-peluang-ptn"),
    },
    {
      title: "Bantuan",
      href: "https://wa.me/6285591402079",
      icon: <FaWhatsapp className="h-5 w-5" />,
      isActive: (pathname: string) => pathname.startsWith("/whatsapp"),
    },
  ];

  const sections = [
    section("Layanan", "layanan", <HiSparkles className="h-5 w-5" />),
    section("Testimoni", "testimoni", <HiUser className="h-5 w-5" />),
  ];

  // Daftar datar untuk menu HP.
  const navigationItems = [
    ...(isLanding
      ? [
          home,
          ...sections,
          elearning,
        ]
      : [home, elearning, ...appItems]),
    ...common,
  ];

  return (
    <div className="sticky left-0 top-0 z-50 flex h-[68px] w-full items-center justify-between border-b border-nero-line bg-white px-4 sm:px-8 lg:px-5 xl:px-8 2xl:px-[max(2rem,calc((100vw-1360px)/2+2rem))]">
      <div className="flex items-center gap-10 lg:gap-2 2xl:gap-5">
        <Link
          href={"/"}
          aria-label="Nerolusi, ke beranda"
          className="relative block h-10 w-[100px] shrink-0 overflow-hidden min-[360px]:w-[112px] sm:w-[130px] xl:h-[46px] xl:w-[150px]"
        >
          <Image
            src={"/logo2.png"}
            alt={"logo nerolusi"}
            fill
            sizes="150px"
            className="object-cover"
            priority
          />
        </Link>

        <NavDesktop
          home={home}
          landing={sections}
          elearning={elearning}
          learn={appItems}
          rest={common}
          isLanding={isLanding}
        />
      </div>

      <div className="flex items-center gap-1 sm:gap-2 xl:gap-4">
        {/* Di HP tempat tombol ini dipakai E-Learning. */}
        <Link
          href={elearning.href}
          className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] bg-nero-green px-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#246c4a] lg:hidden"
        >
          <HiBookOpen className="hidden h-4 w-4 min-[360px]:block" />
          E-Learning
        </Link>
        {showJoin && (
          <Link
            href="/#paket"
            className="hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] bg-nero-green px-3 text-[13px] font-semibold text-white transition-colors hover:bg-[#246c4a] lg:flex"
          >
            <HiShoppingCart className="h-4 w-4" />
            Lihat Paket
          </Link>
        )}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="relative" ref={profileDropdownRef}>
              {/* <span className="text-sm text-black">{user.name}</span> */}

              <button
                onClick={toggleProfileDropdown}
                aria-haspopup="menu"
                aria-expanded={isProfileDropdownOpen}
                aria-label="Menu akun"
                className={cn(
                  "flex items-center gap-2.5 rounded-xl py-1 text-sm font-semibold transition-colors hover:bg-nero-tint lg:pl-3 lg:pr-1.5",
                  isProfileDropdownOpen && "bg-nero-tint",
                )}
              >
                <span className="hidden max-w-[120px] truncate 2xl:inline">
                  {user.name}
                </span>
                <Avatar className="h-[38px] w-[38px] border-2 border-nero-tint2">
                  <AvatarImage src={user.image || ""} />
                  <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <HiChevronDown
                  className={cn(
                    "hidden h-4 w-4 text-nero-soft transition-transform lg:block",
                    isProfileDropdownOpen && "rotate-180",
                  )}
                />
              </button>

              {isProfileDropdownOpen && (
                <div
                  role="menu"
                  className="nero-pop absolute right-0 top-[calc(100%+10px)] z-50 w-64 rounded-2xl border border-nero-line bg-white p-2 shadow-[0_20px_44px_-20px_rgba(18,64,44,.4)]"
                >
                  <div>
                    <div className="mb-1.5 border-b border-nero-line px-3 pb-3 pt-2.5">
                      <b className="block truncate text-[15px]">{user.name}</b>
                      <small className="block truncate text-[13px] text-nero-soft">
                        {user.email}
                      </small>
                      <AccountStatus user={user} className="mt-3" />
                    </div>
                    {!isTka && (
                      <Link
                        href="/profil"
                        onClick={closeProfileDropdown}
                        role="menuitem"
                        className="flex h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-semibold text-nero-ink transition-colors hover:bg-nero-tint"
                      >
                        <HiUser className="h-[18px] w-[18px] text-nero-soft" />
                        Profil
                      </Link>
                    )}

                    {!isStudent && (
                      <Link
                        href="/beli-paket"
                        onClick={closeProfileDropdown}
                        role="menuitem"
                          className="flex h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-semibold text-nero-ink transition-colors hover:bg-nero-tint"
                      >
                        <HiShoppingCart className="h-[18px] w-[18px] text-nero-soft" />
                        Beli Paket
                      </Link>
                    )}
                    <div className="my-1.5 border-t border-nero-line"></div>
                    <button
                      onClick={handleLogout}
                      role="menuitem"
                      className="flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left text-sm font-semibold text-[#b8382a] transition-colors hover:bg-[#fdf0ee]"
                    >
                      <HiLogout className="h-[18px] w-[18px]" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : session.status === "loading" ? null : (
            <div className="relative" ref={profileDropdownRef}>
              <button
                onClick={toggleProfileDropdown}
                aria-haspopup="menu"
                aria-expanded={isProfileDropdownOpen}
                aria-label="Menu akun"
                className={cn(
                  "flex items-center gap-2.5 rounded-xl py-1 text-sm font-semibold transition-colors hover:bg-nero-tint lg:pl-3 lg:pr-1.5",
                  isProfileDropdownOpen && "bg-nero-tint",
                )}
              >
                <span className="hidden xl:inline">Guest</span>
                <Avatar className="h-[38px] w-[38px] border-2 border-nero-tint2">
                  <AvatarFallback>G</AvatarFallback>
                </Avatar>
                <HiChevronDown
                  className={cn(
                    "hidden h-4 w-4 text-nero-soft transition-transform lg:block",
                    isProfileDropdownOpen && "rotate-180",
                  )}
                />
              </button>

              {isProfileDropdownOpen && (
                <div
                  role="menu"
                  className="nero-pop absolute right-0 top-[calc(100%+10px)] z-50 w-64 rounded-2xl border border-nero-line bg-white p-2 shadow-[0_20px_44px_-20px_rgba(18,64,44,.4)]"
                >
                  <p className="px-3 pb-3 pt-2 text-[13px] text-nero-soft">
                    Kamu masih sebagai guest.
                  </p>
                  <Button asChild className="w-full">
                    <Link
                      href="/signin"
                      role="menuitem"
                      onClick={closeProfileDropdown}
                    >
                      Login
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="lg:hidden" ref={menuButtonRef}>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isMobileMenuOpen}
            className="p-2"
          >
            {isMobileMenuOpen ? <HiX size={24} /> : <HiMenu size={24} />}
          </Button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <>
          <div
            onClick={closeMobileMenu}
            className="fixed inset-x-0 top-[68px] z-40 h-[100dvh] bg-black/40 lg:hidden"
          />
          <div
            className="nero-pop absolute left-0 right-0 top-[68px] z-50 overflow-hidden rounded-b-2xl border-b border-nero-line bg-white shadow-lg lg:hidden"
            ref={mobileMenuRef}
          >
            <ScrollHint>
            <div className="p-4 pr-5">
              {user ? (
                <div className="mb-4 border-b border-gray-200 pb-4">
                  <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={user.image || ""} />
                    <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <span className="text-sm font-medium text-black">
                      {user.name}
                    </span>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  </div>
                  <AccountStatus user={user} className="mt-3" />
                </div>
              ) : session.status === "loading" ? null : (
                <div className="mb-4 border-b border-gray-200 pb-4">
                  <div className="mb-3 flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>G</AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-black">Guest</span>
                  </div>
                  <Button asChild className="w-full">
                    <Link href="/signin" onClick={closeMobileMenu}>
                      Login
                    </Link>
                  </Button>
                </div>
              )}

              <div className="space-y-2">
                {navigationItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl p-3 font-semibold transition-colors",
                      item.isActive(pathname)
                        ? "bg-nero-tint2 text-nero-deep"
                        : "highlight" in item
                          ? "bg-[#fdf1dc] text-nero-amber-ink"
                          : "text-nero-soft hover:bg-nero-tint",
                    )}
                  >
                    {item.icon}
                    <span className="font-medium">{item.title}</span>
                  </Link>
                ))}
                {showJoin && (
                  <Link
                    href="/#paket"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 rounded-xl p-3 font-semibold text-nero-soft transition-colors hover:bg-nero-tint"
                  >
                    <HiShoppingCart className="h-5 w-5" />
                    <span className="font-medium">Lihat Paket</span>
                  </Link>
                )}
              </div>

              {user && (
                <>
                  <div className="mb-4 border-t border-gray-200 pt-4">
                    <div className="space-y-2">
                      {!isTka && (
                        <Link
                          href="/profil"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center gap-3 rounded-lg p-3 text-gray-700 transition-colors hover:bg-gray-50"
                        >
                          <HiUser className="h-5 w-5" />
                          <span className="font-medium">Profil</span>
                        </Link>
                      )}

                      {!isStudent && (
                        <Link
                          href="/beli-paket"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center gap-3 rounded-lg p-3 text-gray-700 transition-colors hover:bg-gray-50"
                        >
                          <HiShoppingCart className="h-5 w-5" />
                          <span className="font-medium">Beli Paket</span>
                        </Link>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg p-3 text-left text-red-600 transition-colors hover:bg-red-50"
                  >
                    <HiLogout className="h-5 w-5" />
                    <span className="font-medium">Logout</span>
                  </button>
                </>
              )}
            </div>
            </ScrollHint>
          </div>
        </>
      )}
    </div>
  );
}

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a">
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            "flex size-full select-none items-center justify-center gap-1 rounded-md border p-3 text-center leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className,
          )}
          {...props}
        >
          {children}
          <div className="text-sm font-medium leading-none">{title}</div>
        </a>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";
