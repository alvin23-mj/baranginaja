"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { DistrictItem, CampusItem } from "./auth-drawer";

interface CategoryItem {
  id: string;
  nama_kategori: string;
}

interface NavbarClientProps {
  user: { id: string; email?: string; name?: string | null } | null;
  isAdmin: boolean;
  isSeller: boolean;
  districtName?: string | null;
  campusName?: string | null;
  categories?: CategoryItem[];
  districts?: DistrictItem[];
  campuses?: CampusItem[];
}

export function NavbarClient({
  user,
  isAdmin,
  isSeller,
  districtName,
  campusName,
}: NavbarClientProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Dropdown & modal states (activeDropdown is mutually exclusive: "user" | "help" | "more" | null)
  const [activeDropdown, setActiveDropdown] = useState<"user" | "help" | "more" | null>(null);
  const [lockedDropdown, setLockedDropdown] = useState<"user" | "help" | "more" | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<"help" | "more" | null>(null);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [shippingModalOpen, setShippingModalOpen] = useState(false);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [ratingScore, setRatingScore] = useState(5);
  const [ratingHover, setRatingHover] = useState(0);
  const [ratingFeedback, setRatingFeedback] = useState("");
  const [ratingTags, setRatingTags] = useState<string[]>([]);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const userDropdownRef = useRef<HTMLDivElement>(null);
  const moreDropdownRef = useRef<HTMLDivElement>(null);
  const userBarRef = useRef<HTMLDivElement>(null);
  const userToggleRef = useRef<HTMLButtonElement>(null);
  const helpToggleRef = useRef<HTMLButtonElement>(null);
  const moreToggleRef = useRef<HTMLButtonElement>(null);

  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const clearDropdownTimeout = () => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
  };

  const closeDropdowns = () => {
    clearDropdownTimeout();
    setActiveDropdown(null);
    setLockedDropdown(null);
  };

  // User menu handlers
  const handleUserMouseEnter = () => {
    clearDropdownTimeout();
    setActiveDropdown("user");
  };

  const handleUserMouseLeave = () => {
    if (lockedDropdown !== "user") {
      dropdownTimeoutRef.current = setTimeout(() => {
        setActiveDropdown((prev) => (prev === "user" ? null : prev));
      }, 180);
    }
  };

  const handleUserClick = () => {
    clearDropdownTimeout();
    if (activeDropdown === "user" && lockedDropdown === "user") {
      closeDropdowns();
    } else {
      setActiveDropdown("user");
      setLockedDropdown("user");
    }
  };

  // Help menu handlers
  const handleHelpMouseEnter = () => {
    clearDropdownTimeout();
    setActiveDropdown("help");
  };

  const handleHelpMouseLeave = () => {
    if (lockedDropdown !== "help") {
      dropdownTimeoutRef.current = setTimeout(() => {
        setActiveDropdown((prev) => (prev === "help" ? null : prev));
      }, 180);
    }
  };

  const handleHelpClick = () => {
    clearDropdownTimeout();
    if (activeDropdown === "help" && lockedDropdown === "help") {
      closeDropdowns();
    } else {
      setActiveDropdown("help");
      setLockedDropdown("help");
    }
  };

  // More ("Lainnya") menu handlers
  const handleMoreMouseEnter = () => {
    clearDropdownTimeout();
    setActiveDropdown("more");
  };

  const handleMoreMouseLeave = () => {
    if (lockedDropdown !== "more") {
      dropdownTimeoutRef.current = setTimeout(() => {
        setActiveDropdown((prev) => (prev === "more" ? null : prev));
      }, 180);
    }
  };

  const handleMoreClick = () => {
    clearDropdownTimeout();
    if (activeDropdown === "more" && lockedDropdown === "more") {
      closeDropdowns();
    } else {
      setActiveDropdown("more");
      setLockedDropdown("more");
    }
  };

  // Dropdown bar mouse handlers
  const handleDropdownBarMouseEnter = () => {
    clearDropdownTimeout();
  };

  const handleDropdownBarMouseLeave = () => {
    if (!lockedDropdown) {
      dropdownTimeoutRef.current = setTimeout(() => {
        setActiveDropdown(null);
      }, 180);
    }
  };

  useEffect(() => {
    return () => {
      if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    };
  }, []);

  const handleDirectLogout = async () => {
    setLogoutLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    closeDropdowns();
    setMobileMenuOpen(false);
    setLogoutLoading(false);
    router.push("/login");
    router.refresh();
  };

  // Close user / help dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const isInsideUserToggle = userToggleRef.current?.contains(target);
      const isInsideHelpToggle = helpToggleRef.current?.contains(target);
      const isInsideMoreToggle = moreToggleRef.current?.contains(target);
      const isInsideDropdown = userDropdownRef.current?.contains(target);
      const isInsideMoreDropdown = moreDropdownRef.current?.contains(target);

      const isInsideUserBar = userBarRef.current?.contains(target);

      if (
        !isInsideUserToggle &&
        !isInsideHelpToggle &&
        !isInsideMoreToggle &&
        !isInsideDropdown &&
        !isInsideMoreDropdown &&
        !isInsideUserBar
      ) {
        closeDropdowns();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close all menus on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    closeDropdowns();
    setMobileMenuOpen(false);
    setMobileSection(null);
    setShippingModalOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleStoreClick = () => {
    if (!user) {
      router.push("/login?redirectTo=/jual");
      return;
    }
    router.push("/jual");
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navLinkClass = (href: string) =>
    `text-sm lg:text-[15px] transition-colors duration-150 ${
      isActive(href)
        ? "text-zinc-900 font-semibold"
        : "text-zinc-500 hover:text-zinc-900 font-medium"
    }`;

  const mobileNavLinkClass = (href: string) =>
    `block px-3 py-2.5 rounded-xl text-[15px] font-medium transition-colors ${
      isActive(href)
        ? "bg-zinc-100 text-zinc-900 font-semibold"
        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
    }`;

  // Admin routes and auth pages use their own clean layout without main navbar
  if (
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register"
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-zinc-200 shadow-sm">
      <div className="container mx-auto relative flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* ========================================================================= */}
        {/* KIRI: Logo baranginaja (tulisan kecil semua)                              */}
        {/* ========================================================================= */}
        <div className="flex items-center shrink-0 z-10">
          <Link
            href="/"
            className="flex items-center group transition-opacity hover:opacity-90"
            aria-label="baranginaja"
          >
            <span className="text-lg sm:text-[22px] font-bold tracking-tight text-zinc-900 select-none">
              barangin<span className="text-amber-600">aja</span>
            </span>
          </Link>
        </div>

        {/* ========================================================================= */}
        {/* TENGAH: Menu Navigasi (Katalog, Tentang Kami, Bantuan, Lainnya)            */}
        {/* ========================================================================= */}
        <nav className="hidden md:flex items-center gap-8 lg:gap-12 absolute left-1/2 -translate-x-1/2">
          <Link href="/produk" className={navLinkClass("/produk")}>
            Katalog
          </Link>
          <Link href="/tentang-kami" className={navLinkClass("/tentang-kami")}>
            Tentang Kami
          </Link>
          <div className="relative">
          <button
            suppressHydrationWarning
            ref={helpToggleRef}
            type="button"
            onMouseEnter={handleHelpMouseEnter}
            onMouseLeave={handleHelpMouseLeave}
            onClick={handleHelpClick}
            className={`inline-flex items-center gap-2 text-sm lg:text-[15px] font-medium transition-colors duration-150 cursor-pointer ${
              activeDropdown === "help" || isActive("/bantuan")
                ? "text-zinc-900"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
            aria-label="Menu Bantuan"
          >
            <span>Bantuan</span>
            <svg
              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                activeDropdown === "help" ? "rotate-180 text-zinc-900" : "text-zinc-400"
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {/* Dropdown Bantuan (right-aligned mega-dropdown bergaya Dribbble) */}
          {activeDropdown === "help" && (
            <div
              ref={userDropdownRef}
              onMouseEnter={handleDropdownBarMouseEnter}
              onMouseLeave={handleDropdownBarMouseLeave}
              className="absolute right-0 top-full pt-3 z-50"
            >
              <div className="w-[390px] max-w-[calc(100vw-2rem)] rounded-2xl border border-zinc-200/70 bg-white px-8 pt-8 pb-5 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.13)]">
                <div className="flex flex-col gap-6">
                  <Link
                    href="/panduan/cara-membeli"
                    onClick={closeDropdowns}
                    className="group flex items-start gap-3.5 transition-opacity hover:opacity-75"
                  >
                    <svg
                      className="mt-0.5 h-[21px] w-[21px] shrink-0 text-zinc-800"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.6}
                    >
                      <rect x="5" y="3" width="14" height="18" rx="2.5" />
                      <path strokeLinecap="round" d="M9 8h6M9 12h6M9 16h3.5" />
                    </svg>
                    <div>
                      <p className="text-[15px] font-medium leading-snug text-zinc-900">
                        Cara Membeli
                      </p>
                      <p className="mt-1.5 text-[14px] font-normal leading-snug text-zinc-500 whitespace-nowrap">
                        Belanja barang bekas aman di Surabaya
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/panduan/cara-menjual"
                    onClick={closeDropdowns}
                    className="group flex items-start gap-3.5 transition-opacity hover:opacity-75"
                  >
                    <svg
                      className="mt-0.5 h-[21px] w-[21px] shrink-0 text-zinc-800"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.6}
                    >
                      <rect x="3" y="7" width="18" height="13" rx="2.5" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" />
                    </svg>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <p className="text-[15px] font-medium leading-snug text-zinc-900">
                          Cara Menjual
                        </p>
                        <span className="inline-flex items-center rounded-lg border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-800 shadow-xs whitespace-nowrap">
                          Populer
                        </span>
                      </div>
                      <p className="mt-1.5 text-[14px] font-normal leading-snug text-zinc-500 whitespace-nowrap">
                        Pasang barang kosmu dan cairkan dana
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/panduan/tarif-ongkir"
                    onClick={closeDropdowns}
                    className="group flex items-start gap-3.5 transition-opacity hover:opacity-75"
                  >
                    <svg
                      className="mt-0.5 h-[21px] w-[21px] shrink-0 text-zinc-800"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.6}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                    </svg>
                    <div>
                      <p className="text-[15px] font-medium leading-snug text-zinc-900">
                        Tarif &amp; Ongkir
                      </p>
                      <p className="mt-1.5 text-[14px] font-normal leading-snug text-zinc-500 whitespace-nowrap">
                        Cek estimasi biaya antar kurir Surabaya
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/panduan/keamanan-cod"
                    onClick={closeDropdowns}
                    className="group flex items-start gap-3.5 transition-opacity hover:opacity-75"
                  >
                    <svg
                      className="mt-0.5 h-[21px] w-[21px] shrink-0 text-zinc-800"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.6}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                    </svg>
                    <div>
                      <p className="text-[15px] font-medium leading-snug text-zinc-900">
                        Keamanan &amp; COD
                      </p>
                      <p className="mt-1.5 text-[14px] font-normal leading-snug text-zinc-500 whitespace-nowrap">
                        Panduan transaksi aman &amp; rekening bersama
                      </p>
                    </div>
                  </Link>
                </div>

                {/* Footer Dropdown: Pusat Bantuan & FAQ */}
                <div className="mt-7 flex items-center justify-between gap-4 border-t border-zinc-200/80 pt-4">
                  <Link
                    href="/bantuan"
                    onClick={closeDropdowns}
                    className="group inline-flex items-center gap-2 text-[14px] font-normal text-zinc-500 transition-colors hover:text-zinc-900"
                  >
                    <svg
                      className="h-[18px] w-[18px] shrink-0 text-zinc-500 transition-colors group-hover:text-zinc-900"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.7}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    <span>Pusat Bantuan</span>
                  </Link>
                  <Link
                    href="/faq"
                    onClick={closeDropdowns}
                    className="text-[14px] font-normal text-zinc-500 transition-colors hover:text-zinc-900"
                  >
                    Tanya Jawab (FAQ)
                  </Link>
                </div>
              </div>
            </div>
          )}
          </div>

          {/* Menu Dropdown Lainnya */}
          <div className="relative">
            <button
              suppressHydrationWarning
              ref={moreToggleRef}
              type="button"
              onMouseEnter={handleMoreMouseEnter}
              onMouseLeave={handleMoreMouseLeave}
              onClick={handleMoreClick}
              className={`inline-flex items-center gap-2 text-sm lg:text-[15px] font-medium transition-colors duration-150 cursor-pointer ${
                activeDropdown === "more" || isActive("/ulasan")
                  ? "text-zinc-900"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
              aria-label="Menu Lainnya"
            >
              <span>Lainnya</span>
              <svg
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  activeDropdown === "more" ? "rotate-180 text-zinc-900" : "text-zinc-400"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {activeDropdown === "more" && (
              <div
                ref={moreDropdownRef}
                onMouseEnter={handleDropdownBarMouseEnter}
                onMouseLeave={handleDropdownBarMouseLeave}
                className="absolute right-0 top-full pt-3 z-50"
              >
                <div className="w-[390px] max-w-[calc(100vw-2rem)] rounded-2xl border border-zinc-200/70 bg-white px-8 pt-8 pb-5 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.13)]">
                  <div className="flex flex-col gap-6">
                    {/* Item 1: Rating Kepuasan (Ikon Blog/Artikel) */}
                    <Link
                      href="/ulasan"
                      onClick={closeDropdowns}
                      className="group flex items-start gap-3.5 transition-opacity hover:opacity-75"
                    >
                      <svg
                        className="mt-0.5 h-[21px] w-[21px] shrink-0 text-zinc-800"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.6}
                      >
                        <path strokeLinecap="round" d="M4 5h16M4 19h16" />
                        <rect x="4" y="8.5" width="6.5" height="7" rx="1.2" />
                        <path strokeLinecap="round" d="M14 10h6M14 14h6" />
                      </svg>
                      <div>
                        <p className="text-[15px] font-medium leading-snug text-zinc-900">
                          Rating Kepuasan
                        </p>
                        <p className="mt-1.5 text-[14px] font-normal leading-snug text-zinc-500 whitespace-nowrap">
                          Cerita, ulasan, dan penilaian pengguna
                        </p>
                      </div>
                    </Link>

                    {/* Item 2: Beri Semangat (Ikon Trophy) */}
                    <a
                      href="https://saweria.co"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeDropdowns}
                      className="group flex items-start gap-3.5 transition-opacity hover:opacity-75"
                    >
                      <svg
                        className="mt-0.5 h-[21px] w-[21px] shrink-0 text-zinc-800"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.6}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8m-4-4v4m-5-17h10v5a5 5 0 01-10 0V4z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 5H4.5a1.5 1.5 0 00-1.5 1.5v.5a3.5 3.5 0 003.5 3.5H7m10-5.5h2.5A1.5 1.5 0 0121 6.5V7a3.5 3.5 0 01-3.5 3.5H17" />
                      </svg>
                      <div>
                        <p className="text-[15px] font-medium leading-snug text-zinc-900">
                          Beri Semangat
                        </p>
                        <p className="mt-1.5 text-[14px] font-normal leading-snug text-zinc-500 whitespace-nowrap">
                          Dukung karya &amp; pengembangan platform
                        </p>
                      </div>
                    </a>

                    {/* Item 3: Hubungi Kami (Ikon Hexagon ?) */}
                    <Link
                      href="/#hubungi-kami"
                      onClick={closeDropdowns}
                      className="group flex items-start gap-3.5 transition-opacity hover:opacity-75"
                    >
                      <svg
                        className="mt-0.5 h-[21px] w-[21px] shrink-0 text-zinc-800"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.6}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 2.75l7.794 4.5v9L12 20.75l-7.794-4.5v-9L12 2.75z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9.85 9.6a2.2 2.2 0 113.75 1.55c-.7.6-1.6.95-1.6 1.85m0 2.75h.01"
                        />
                      </svg>
                      <div>
                        <p className="text-[15px] font-medium leading-snug text-zinc-900">
                          Hubungi Kami
                        </p>
                        <p className="mt-1.5 text-[14px] font-normal leading-snug text-zinc-500 whitespace-nowrap">
                          Tanya cepat &amp; kirim pesan ke tim kami
                        </p>
                      </div>
                    </Link>
                  </div>

                  {/* Footer Dropdown: Ikuti Kami + Ikon Sosial Media */}
                  <div className="mt-7 flex items-center gap-6 border-t border-zinc-200/80 pt-4">
                    <span className="text-[14px] font-normal text-zinc-500 shrink-0">
                      Ikuti Kami
                    </span>
                    <div className="flex items-center gap-5 text-zinc-900">
                      <a
                        href="https://instagram.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeDropdowns}
                        aria-label="Instagram"
                        className="transition-opacity hover:opacity-60"
                      >
                        <svg className="h-[19px] w-[19px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                          <rect x="3" y="3" width="18" height="18" rx="5" />
                          <circle cx="12" cy="12" r="4" />
                          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                        </svg>
                      </a>
                      <a
                        href="https://x.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeDropdowns}
                        aria-label="X"
                        className="transition-opacity hover:opacity-60"
                      >
                        <svg className="h-[17px] w-[17px]" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      </a>
                      <a
                        href="https://youtube.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeDropdowns}
                        aria-label="YouTube"
                        className="transition-opacity hover:opacity-60"
                      >
                        <svg className="h-[19px] w-[19px]" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                        </svg>
                      </a>
                      <a
                        href="https://tiktok.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeDropdowns}
                        aria-label="TikTok"
                        className="transition-opacity hover:opacity-60"
                      >
                        <svg className="h-[17px] w-[17px]" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                        </svg>
                      </a>
                      <a
                        href="https://whatsapp.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeDropdowns}
                        aria-label="WhatsApp"
                        className="transition-opacity hover:opacity-60"
                      >
                        <svg className="h-[18px] w-[18px]" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* ========================================================================= */}
        {/* KANAN: Ikon Toko (Kelola Toko), Masuk / Profil, Tombol Jual Barang        */}
        {/* ========================================================================= */}
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-6 shrink-0 z-10">
          {/* Ikon Toko / Kelola Toko */}
          <button
            suppressHydrationWarning
            type="button"
            onClick={handleStoreClick}
            className="flex text-zinc-500 hover:text-zinc-900 transition-colors p-1.5 cursor-pointer items-center justify-center rounded-lg hover:bg-zinc-100 sm:hover:bg-transparent sm:p-1"
            title="Kelola Toko"
            aria-label="Kelola Toko"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016 2.993 2.993 0 0 0 2.25-1.016 3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72M6.75 18h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .414.336.75.75.75Z" />
            </svg>
          </button>

          {/* Masuk / Menu Pengguna */}
          {user ? (
            <div className="relative hidden sm:block">
            <button
              suppressHydrationWarning
              ref={userToggleRef}
              type="button"
              onMouseEnter={handleUserMouseEnter}
              onMouseLeave={handleUserMouseLeave}
              onClick={handleUserClick}
              className={`hidden sm:inline-flex items-center justify-center gap-2 text-sm font-medium transition-colors duration-150 cursor-pointer py-1.5 ${
                activeDropdown === "user"
                  ? "text-zinc-900"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
              aria-label="Menu Pengguna"
            >
              <span className="truncate max-w-[100px] sm:max-w-[130px]">
                {user.name ? user.name.split(" ").slice(0, 2).join(" ") : "Akun"}
              </span>
              <svg
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  activeDropdown === "user" ? "rotate-180 text-zinc-900" : "text-zinc-400"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {/* Dropdown Pengguna (sederhana: Hi + nama depan, garis, Profil & Keluar) */}
            {activeDropdown === "user" && (
              <div
                ref={userBarRef}
                onMouseEnter={() => clearDropdownTimeout()}
                onMouseLeave={handleUserMouseLeave}
                className="absolute right-0 top-full pt-3 z-50"
              >
                <div className="w-56 rounded-2xl border border-zinc-200/70 bg-white px-6 py-5 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.13)]">
                  <div className="mb-4 border-b border-zinc-200/80 pb-3.5">
                    <p className="truncate text-[15px] font-medium leading-snug text-zinc-900">
                      Hi,{" "}
                      {user.name
                        ? user.name.trim().split(/\s+/)[0]
                        : user.email
                          ? user.email.split("@")[0]
                          : "Pengguna"}
                    </p>
                  </div>

                  <div className="flex flex-col gap-4">
                    <Link
                      href="/profil"
                      onClick={closeDropdowns}
                      className="inline-flex items-center gap-3.5 text-[15px] font-medium leading-snug text-zinc-900 transition-opacity hover:opacity-75"
                    >
                      <svg
                        className="h-[21px] w-[21px] shrink-0 text-zinc-800"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.6}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>Profil</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={closeDropdowns}
                        className="inline-flex items-center gap-3.5 text-[15px] font-medium leading-snug text-zinc-900 transition-opacity hover:opacity-75"
                      >
                        <svg
                          className="h-[21px] w-[21px] shrink-0 text-zinc-800"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.6}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                        </svg>
                        <span>Panel Admin</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleDirectLogout}
                      disabled={logoutLoading}
                      className="inline-flex items-center gap-3.5 text-left text-[15px] font-medium leading-snug text-rose-600 transition-opacity hover:opacity-75 cursor-pointer disabled:opacity-60"
                    >
                      <svg
                        className="h-[21px] w-[21px] shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.6}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                      </svg>
                      <span>{logoutLoading ? "Memproses..." : "Keluar"}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex text-zinc-500 hover:text-zinc-900 text-sm font-medium transition-colors px-3 py-2 cursor-pointer"
            >
              Masuk
            </Link>
          )}

          {/* Tombol Jual Barang (rounded-lg) */}
          <button
            suppressHydrationWarning
            type="button"
            onClick={() => {
              if (!user) {
                router.push("/login?redirectTo=/jual/tambah");
                return;
              }
              if (!isSeller) {
                router.push("/jual");
                return;
              }
              router.push("/jual/tambah");
            }}
            className="inline-flex items-center justify-center bg-zinc-900 text-white hover:bg-zinc-700 active:scale-95 transition-all duration-150 text-xs sm:text-sm font-semibold px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg shadow-sm cursor-pointer shrink-0"
          >
            Jual Barang
          </button>

          {/* Mobile Hamburger Toggle Button */}
          <button
            suppressHydrationWarning
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200/90 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 md:hidden cursor-pointer transition-colors"
            aria-label="Buka menu navigasi"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MOBILE DRAWER MENU (Selaras dengan Navbar & Dropdown Desktop)             */}
      {/* ========================================================================= */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop untuk tutup saat tap di luar */}
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-x-0 top-16 bottom-0 z-30 bg-black/25 backdrop-blur-[1px] md:hidden"
          />

          <div className="relative z-40 border-t border-zinc-200/80 bg-white px-5 py-5 md:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain shadow-[0_16px_48px_-12px_rgba(0,0,0,0.16)]">
            <div className="flex flex-col">
              {/* Sapaan Akun & Domisili (Jika sudah login) */}
              {user && (
                <div className="mb-4 border-b border-zinc-200/80 pb-4">
                  <p className="truncate text-[16px] font-medium leading-snug text-zinc-900">
                    Hi,{" "}
                    {user.name
                      ? user.name.trim().split(/\s+/)[0]
                      : user.email
                        ? user.email.split("@")[0]
                        : "Pengguna"}
                  </p>
                  {(districtName || campusName) && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-500">
                      <svg
                        className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.6}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
                        />
                      </svg>
                      <span className="truncate">
                        {districtName ? `Kec. ${districtName}, Surabaya` : campusName}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Menu Utama (Sama seperti Desktop: Katalog, Tentang Kami, Bantuan, Lainnya) */}
              <div className="flex flex-col gap-1">
                <Link
                  href="/produk"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileNavLinkClass("/produk")}
                >
                  Katalog
                </Link>
                <Link
                  href="/tentang-kami"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileNavLinkClass("/tentang-kami")}
                >
                  Tentang Kami
                </Link>

                {/* Accordion Bantuan */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileSection((prev) => (prev === "help" ? null : "help"))
                    }
                    className={`flex w-full items-center justify-between px-3 py-2.5 rounded-xl text-[15px] font-medium transition-colors cursor-pointer ${
                      mobileSection === "help" || isActive("/bantuan") || isActive("/panduan") || isActive("/faq")
                        ? "bg-zinc-100 text-zinc-900 font-semibold"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                    }`}
                  >
                    <span>Bantuan</span>
                    <svg
                      className={`h-4 w-4 text-zinc-400 transition-transform duration-150 ${
                        mobileSection === "help" ? "rotate-180 text-zinc-900" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {mobileSection === "help" && (
                    <div className="mt-2 mb-2 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-4">
                      <Link
                        href="/panduan/cara-membeli"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-start gap-3 transition-opacity hover:opacity-75"
                      >
                        <svg className="mt-0.5 h-5 w-5 shrink-0 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                          <rect x="5" y="3.5" width="14" height="17" rx="2" />
                          <path strokeLinecap="round" d="M9 8.5h6M9 12h6M9 15.5h3.5" />
                        </svg>
                        <div>
                          <p className="text-[14px] font-medium leading-snug text-zinc-900">Cara Membeli</p>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-zinc-500">Belanja barang bekas aman di Surabaya</p>
                        </div>
                      </Link>

                      <Link
                        href="/panduan/cara-menjual"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-start gap-3 transition-opacity hover:opacity-75"
                      >
                        <svg className="mt-0.5 h-5 w-5 shrink-0 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                          <rect x="3.5" y="7.5" width="17" height="12" rx="2" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 7.5V6a2 2 0 012-2h3a2 2 0 012 2v1.5" />
                        </svg>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-[14px] font-medium leading-snug text-zinc-900">Cara Menjual</p>
                            <span className="inline-flex items-center rounded-lg border border-amber-400 bg-amber-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-800">
                              POPULER
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-zinc-500">Pasang barang kosmu dan cairkan dana</p>
                        </div>
                      </Link>

                      <Link
                        href="/panduan/tarif-ongkir"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-start gap-3 transition-opacity hover:opacity-75"
                      >
                        <svg className="mt-0.5 h-5 w-5 shrink-0 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7v-6z" />
                          <circle cx="7.5" cy="17.5" r="1.75" />
                          <circle cx="17.5" cy="17.5" r="1.75" />
                        </svg>
                        <div>
                          <p className="text-[14px] font-medium leading-snug text-zinc-900">Tarif &amp; Ongkir</p>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-zinc-500">Cek estimasi biaya antar kurir Surabaya</p>
                        </div>
                      </Link>

                      <Link
                        href="/panduan/keamanan-cod"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-start gap-3 transition-opacity hover:opacity-75"
                      >
                        <svg className="mt-0.5 h-5 w-5 shrink-0 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5c0 4.5-3 8.2-7 9.8-4-1.6-7-5.3-7-9.8V6l7-3z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9.25 12.25l1.9 1.9 3.85-4.1" />
                        </svg>
                        <div>
                          <p className="text-[14px] font-medium leading-snug text-zinc-900">Keamanan &amp; COD</p>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-zinc-500">Panduan transaksi aman &amp; rekening bersama</p>
                        </div>
                      </Link>

                      <div className="flex items-center justify-between gap-3 border-t border-zinc-200/80 pt-3 text-[13px] text-zinc-600">
                        <Link
                          href="/bantuan"
                          onClick={() => setMobileMenuOpen(false)}
                          className="inline-flex items-center gap-1.5 font-medium hover:text-zinc-900"
                        >
                          <svg className="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 5.5A2.5 2.5 0 015 3h5.5A2.5 2.5 0 0113 5.5V20a2 2 0 00-2-2H5a2.5 2.5 0 01-2.5-2.5v-10zM21.5 5.5A2.5 2.5 0 0019 3h-5.5A2.5 2.5 0 0011 5.5V20a2 2 0 012-2h6a2.5 2.5 0 002.5-2.5v-10z" />
                          </svg>
                          <span>Pusat Bantuan</span>
                        </Link>
                        <Link
                          href="/faq"
                          onClick={() => setMobileMenuOpen(false)}
                          className="font-medium hover:text-zinc-900"
                        >
                          Tanya Jawab (FAQ)
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Accordion Lainnya */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setMobileSection((prev) => (prev === "more" ? null : "more"))
                    }
                    className={`flex w-full items-center justify-between px-3 py-2.5 rounded-xl text-[15px] font-medium transition-colors cursor-pointer ${
                      mobileSection === "more" || isActive("/ulasan")
                        ? "bg-zinc-100 text-zinc-900 font-semibold"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                    }`}
                  >
                    <span>Lainnya</span>
                    <svg
                      className={`h-4 w-4 text-zinc-400 transition-transform duration-150 ${
                        mobileSection === "more" ? "rotate-180 text-zinc-900" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {mobileSection === "more" && (
                    <div className="mt-2 mb-2 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-4">
                      <Link
                        href="/ulasan"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-start gap-3 transition-opacity hover:opacity-75"
                      >
                        <svg className="mt-0.5 h-5 w-5 shrink-0 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                          <path strokeLinecap="round" d="M4 5h16M4 19h16" />
                          <rect x="4" y="8.5" width="6.5" height="7" rx="1.2" />
                          <path strokeLinecap="round" d="M14 10h6M14 14h6" />
                        </svg>
                        <div>
                          <p className="text-[14px] font-medium leading-snug text-zinc-900">Rating Kepuasan</p>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-zinc-500">Cerita, ulasan, dan penilaian pengguna</p>
                        </div>
                      </Link>

                      <a
                        href="https://saweria.co"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-start gap-3 transition-opacity hover:opacity-75"
                      >
                        <svg className="mt-0.5 h-5 w-5 shrink-0 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8m-4-4v4m-5-17h10v5a5 5 0 01-10 0V4z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 5H4.5a1.5 1.5 0 00-1.5 1.5v.5a3.5 3.5 0 003.5 3.5H7m10-5.5h2.5A1.5 1.5 0 0121 6.5V7a3.5 3.5 0 01-3.5 3.5H17" />
                        </svg>
                        <div>
                          <p className="text-[14px] font-medium leading-snug text-zinc-900">Beri Semangat</p>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-zinc-500">Dukung karya &amp; pengembangan platform</p>
                        </div>
                      </a>

                      <Link
                        href="/#hubungi-kami"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-start gap-3 transition-opacity hover:opacity-75"
                      >
                        <svg className="mt-0.5 h-5 w-5 shrink-0 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.75l7.794 4.5v9L12 20.75l-7.794-4.5v-9L12 2.75z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9.85 9.6a2.2 2.2 0 113.75 1.55c-.7.6-1.6.95-1.6 1.85m0 2.75h.01" />
                        </svg>
                        <div>
                          <p className="text-[14px] font-medium leading-snug text-zinc-900">Hubungi Kami</p>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-zinc-500">Tanya cepat &amp; kirim pesan ke tim kami</p>
                        </div>
                      </Link>

                      <div className="flex items-center justify-between border-t border-zinc-200/80 pt-3">
                        <span className="text-[13px] text-zinc-500">Ikuti Kami</span>
                        <div className="flex items-center gap-4 text-zinc-800">
                          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)} aria-label="Instagram" className="hover:opacity-60">
                            <svg className="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                              <rect x="3" y="3" width="18" height="18" rx="5" />
                              <circle cx="12" cy="12" r="4" />
                              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                            </svg>
                          </a>
                          <a href="https://x.com" target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)} aria-label="X" className="hover:opacity-60">
                            <svg className="h-[16px] w-[16px]" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                          </a>
                          <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)} aria-label="YouTube" className="hover:opacity-60">
                            <svg className="h-[18px] w-[18px]" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                            </svg>
                          </a>
                          <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)} aria-label="TikTok" className="hover:opacity-60">
                            <svg className="h-[16px] w-[16px]" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                            </svg>
                          </a>
                          <a href="https://whatsapp.com" target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)} aria-label="WhatsApp" className="hover:opacity-60">
                            <svg className="h-[17px] w-[17px]" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                            </svg>
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bagian Akun (Seragam dengan Dropdown Akun Desktop) */}
              <div className="mt-4 border-t border-zinc-200/80 pt-4">
                {user ? (
                  <div className="flex flex-col gap-3.5 px-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleStoreClick();
                      }}
                      className="inline-flex items-center gap-3.5 text-left text-[15px] font-medium leading-snug text-zinc-900 transition-opacity hover:opacity-75 cursor-pointer"
                    >
                      <svg className="h-[21px] w-[21px] shrink-0 text-zinc-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016 2.993 2.993 0 0 0 2.25-1.016 3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72M6.75 18h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .414.336.75.75.75Z" />
                      </svg>
                      <span>Kelola Toko</span>
                    </button>

                    <Link
                      href="/profil"
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex items-center gap-3.5 text-[15px] font-medium leading-snug text-zinc-900 transition-opacity hover:opacity-75"
                    >
                      <svg className="h-[21px] w-[21px] shrink-0 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>Profil</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="inline-flex items-center gap-3.5 text-[15px] font-medium leading-snug text-amber-800 transition-opacity hover:opacity-75"
                      >
                        <svg className="h-[21px] w-[21px] shrink-0 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                        </svg>
                        <span>Panel Admin</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleDirectLogout}
                      disabled={logoutLoading}
                      className="inline-flex items-center gap-3.5 text-left text-[15px] font-medium leading-snug text-rose-600 transition-opacity hover:opacity-75 cursor-pointer disabled:opacity-60"
                    >
                      <svg className="h-[21px] w-[21px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                      </svg>
                      <span>{logoutLoading ? "Memproses..." : "Keluar"}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2.5">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-xl border border-zinc-300 bg-white py-2.5 text-center text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
                    >
                      Masuk
                    </Link>
                    <Link
                      href="/login?tab=register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 rounded-xl bg-zinc-950 py-2.5 text-center text-sm font-semibold text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      Daftar
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* MODAL BANTUAN                                                             */}
      {/* ========================================================================= */}
      {helpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#161616] p-6 shadow-2xl text-white">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-white font-bold text-sm">
                  ?
                </span>
                <h3 className="text-base font-bold text-white">
                  Pusat Bantuan BaranginAja
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                aria-label="Tutup modal bantuan"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-zinc-300">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5">
                <p className="font-semibold text-white flex items-center gap-2">
                  <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                  Transaksi Mahasiswa Terverifikasi
                </p>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Semua penjual dan pembeli terdaftar dengan email kampus aktif demi kenyamanan dan keamanan transaksi.
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5">
                <p className="font-semibold text-white flex items-center gap-2">
                  <svg className="h-4 w-4 text-indigo-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                  COD di Lingkungan Kampus
                </p>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Bisa janjian bertemu langsung (COD) di perpustakaan, kantin, atau lobi fakultas tanpa biaya admin.
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5">
                <p className="font-semibold text-white flex items-center gap-2">
                  <svg className="h-4 w-4 text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                  Ada Kendala?
                </p>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Hubungi admin kampus atau buka halaman detail pesanan untuk melihat kontak penjual.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <Link
                href="/bantuan"
                onClick={() => setHelpModalOpen(false)}
                className="text-xs text-zinc-400 hover:text-white hover:underline"
              >
                Lihat Semua FAQ &rarr;
              </Link>
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL KETENTUAN TARIF & ONGKOS KIRIM                                      */}
      {/* ========================================================================= */}
      {shippingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-[#161616] p-6 shadow-2xl text-white max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-white">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 102 0 1 1 0 00-2 0zm-7 0a1 1 0 102 0 1 1 0 00-2 0z" /></svg>
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Ketentuan Tarif & Ongkos Kirim
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Transparan, terjangkau, dan dihitung otomatis
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShippingModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                aria-label="Tutup modal tarif ongkir"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-sm text-zinc-300">
              {/* 2 Card tarif dasar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5">
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Tarif Jarak
                  </span>
                  <p className="text-xl font-bold text-white mt-1">
                    Rp 2.500 <span className="text-xs font-normal text-zinc-400">/ km</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                    Dihitung dari rute jarak titik lokasi penjual ke pembeli.
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5">
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Tarif Berat
                  </span>
                  <p className="text-xl font-bold text-white mt-1">
                    Rp 5.000 <span className="text-xs font-normal text-zinc-400">/ kg</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                    Dihitung berdasarkan berat barang pesanan per kilogram.
                  </p>
                </div>
              </div>

              {/* Rumus perhitungan */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5 space-y-1.5">
                <p className="font-semibold text-white flex items-center gap-2 text-xs sm:text-sm">
                  <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                  Rumus Perhitungan Kurir
                </p>
                <div className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-2.5 font-mono text-xs text-zinc-200">
                  Ongkir = (Jarak × Rp 2.500) + (Berat × Rp 5.000)
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  *Total biaya selalu dibulatkan ke atas (*round up*) ke kelipatan <strong>Rp 5.000</strong> terdekat.
                </p>
              </div>

              {/* Contoh simulasi */}
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5 space-y-2">
                <p className="font-semibold text-white flex items-center gap-2 text-xs sm:text-sm">
                  <svg className="h-4 w-4 text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                  Simulasi Contoh Pengiriman
                </p>
                <div className="space-y-2 text-xs text-zinc-300">
                  <div className="p-2.5 rounded-lg bg-zinc-950/50 border border-zinc-800/60">
                    <p className="font-semibold text-white">Contoh 1: Jarak 1 km &amp; Berat 1 kg</p>
                    <p className="text-zinc-400 mt-0.5">
                      Perhitungan: (1 km × Rp 2.500) + (1 kg × Rp 5.000) = Rp 7.500
                    </p>
                    <p className="text-emerald-400 font-semibold mt-0.5">
                      &rarr; Ongkir Akhir: Rp 10.000 (dibulatkan ke kelipatan Rp 5.000)
                    </p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-zinc-950/50 border border-zinc-800/60">
                    <p className="font-semibold text-white">Contoh 2: Jarak 3 km &amp; Berat 2 kg</p>
                    <p className="text-zinc-400 mt-0.5">
                      Perhitungan: (3 km × Rp 2.500) + (2 kg × Rp 5.000) = Rp 7.500 + Rp 10.000 = Rp 17.500
                    </p>
                    <p className="text-emerald-400 font-semibold mt-0.5">
                      &rarr; Ongkir Akhir: Rp 20.000 (dibulatkan ke kelipatan Rp 5.000)
                    </p>
                  </div>
                </div>
              </div>

              {/* Opsi COD Surabaya / Titik Temu */}
              <div className="rounded-xl border border-emerald-900/40 bg-emerald-950/20 p-3.5">
                <p className="font-semibold text-emerald-300 flex items-center gap-2 text-xs sm:text-sm">
                  <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Opsi COD / Titik Temu Surabaya: Gratis (Rp 0)
                </p>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Jika memilih metode COD / ketemuan langsung di titik temu area Surabaya (misal minimarket, taman, atau kampus), tidak dikenakan biaya ongkos kirim.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <Link
                href="/bantuan"
                onClick={() => setShippingModalOpen(false)}
                className="text-xs text-zinc-400 hover:text-white hover:underline"
              >
                Pertanyaan lainnya? Buka FAQ &rarr;
              </Link>
              <button
                type="button"
                onClick={() => setShippingModalOpen(false)}
                className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}


      {/* ========================================================================= */}
      {/* MODAL RATING KEPUASAN WEBSITE                                             */}
      {/* ========================================================================= */}
      {ratingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#161616] p-6 shadow-2xl text-white">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <svg className="h-5 w-5 fill-amber-400" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Rating Kepuasan Website
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Bantu kami meningkatkan kualitas BaranginAja
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRatingModalOpen(false);
                  setRatingSubmitted(false);
                }}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                aria-label="Tutup modal rating"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {ratingSubmitted ? (
              <div className="py-8 text-center space-y-3 animate-in fade-in zoom-in-95 duration-200">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <h4 className="text-lg font-bold text-white">
                  Terima Kasih Banyak!
                </h4>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-xs mx-auto leading-relaxed">
                  Penilaian dan masukan Anda sangat berharga untuk terus memajukan platform marketplace warga &amp; mahasiswa Surabaya.
                </p>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRatingModalOpen(false);
                      setRatingSubmitted(false);
                    }}
                    className="rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 cursor-pointer transition-colors shadow-sm"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {/* Star Selector */}
                <div className="text-center space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = (ratingHover || ratingScore) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setRatingHover(star)}
                          onMouseLeave={() => setRatingHover(0)}
                          onClick={() => setRatingScore(star)}
                          className="p-1 transition-transform hover:scale-110 cursor-pointer"
                          aria-label={`Beri bintang ${star}`}
                        >
                          <svg
                            className={`h-8 w-8 transition-colors ${
                              active ? "text-yellow-400 fill-yellow-400" : "text-zinc-700 fill-transparent"
                            }`}
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={1.5}
                          >
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </svg>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs font-semibold text-amber-400">
                    {ratingScore === 5 && "Sangat Puas!"}
                    {ratingScore === 4 && "Puas & Keren!"}
                    {ratingScore === 3 && "Cukup Baik"}
                    {ratingScore === 2 && "Kurang Memuaskan"}
                    {ratingScore === 1 && "Perlu Banyak Perbaikan"}
                  </p>
                </div>

                {/* Quick Chips */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Apa yang paling Anda sukai?
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Tampilan Rapi & Modern",
                      "Cepat & Ringan",
                      "Mudah Digunakan",
                      "Tanpa Potongan Komisi",
                      "Bermanfaat untuk Kampus",
                    ].map((tag) => {
                      const selected = ratingTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            if (selected) {
                              setRatingTags(ratingTags.filter((t) => t !== tag));
                            } else {
                              setRatingTags([...ratingTags, tag]);
                            }
                          }}
                          className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                            selected
                              ? "bg-amber-500/20 text-amber-300 border-amber-500/50 font-medium"
                              : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Feedback text */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Saran &amp; Masukan Tambahan
                  </label>
                  <textarea
                    rows={3}
                    value={ratingFeedback}
                    onChange={(e) => setRatingFeedback(e.target.value)}
                    placeholder="Tulis pendapat atau ide fitur yang Anda inginkan..."
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-hidden resize-none"
                  />
                </div>

                {/* Buttons */}
                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRatingModalOpen(false)}
                    className="rounded-lg border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRatingSubmitted(true);
                    }}
                    className="rounded-lg bg-yellow-500 hover:bg-yellow-400 px-4 py-2 text-xs font-bold text-zinc-950 cursor-pointer shadow-sm transition-colors"
                  >
                    Kirim Penilaian &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </header>
  );
}
