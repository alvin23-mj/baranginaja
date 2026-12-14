"use client";

import { useState } from "react";
import Link from "next/link";
import type { Campus, District, UserWithKampus } from "@/lib/types/database";
import { ProfileForm } from "./profile-form";
import { SellerSection } from "./seller-section";

interface ProfileTabsClientProps {
  user: UserWithKampus;
  districts: District[];
  campuses?: Campus[];
  productCount: number;
  districtName: string;
}

export function ProfileTabsClient({
  user,
  districts,
  campuses,
  productCount,
  districtName,
}: ProfileTabsClientProps) {
  const [activeTab, setActiveTab] = useState<"profil" | "penjual" | "keamanan">("profil");

  // Generate initials e.g. Budi Santoso -> BS
  const initials = user.nama_lengkap
    ? user.nama_lengkap
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "US";

  const accountSummary = [
    {
      number: "01",
      title: "Kecamatan Domisili",
      desc: districtName !== "-" ? `Kec. ${districtName}, Surabaya` : "Belum diatur",
    },
    {
      number: "02",
      title: "Produk Dagangan",
      desc: `${productCount} barang terdaftar di katalog`,
    },
    {
      number: "03",
      title: "Kontak WhatsApp",
      desc: user.no_hp || "Belum diatur",
    },
  ];

  const verifLabel =
    user.status_verifikasi === "verified"
      ? "Terverifikasi"
      : user.status_verifikasi === "pending"
        ? "Menunggu Verifikasi"
        : "Verifikasi Ditolak";

  const verifBadgeClass =
    user.status_verifikasi === "verified"
      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
      : user.status_verifikasi === "pending"
        ? "border-amber-400 bg-amber-100 text-amber-800"
        : "border-rose-300 bg-rose-50 text-rose-700";

  return (
    <div>
      {/* Header (Senada dengan Jual Barang) */}
      <Link
        href="/jual"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
        Kembali ke Akun Saya
      </Link>

      <div className="mb-6 sm:mb-8">
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
          Profil Pengguna
        </p>
        <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
          Pengaturan Profil &amp; Akun
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
          Kelola data diri, alamat domisili Surabaya, dan pengaturan rekening pencairan penjual di BaranginAja.
        </p>
      </div>

      {/* Tab Navigation Bar */}
      <div className="mb-8 flex items-center gap-1 border-b border-zinc-200/90 overflow-x-auto scrollbar-hide">
        <button
          type="button"
          onClick={() => setActiveTab("profil")}
          className={`-mb-px flex items-center gap-2 border-b-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-normal transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "profil"
              ? "border-zinc-950 text-zinc-950"
              : "border-transparent text-zinc-500 hover:text-zinc-900 hover:border-zinc-300"
          }`}
        >
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span>Data Diri &amp; Lokasi</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("penjual")}
          className={`-mb-px flex items-center gap-2 border-b-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-normal transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "penjual"
              ? "border-zinc-950 text-zinc-950"
              : "border-transparent text-zinc-500 hover:text-zinc-900 hover:border-zinc-300"
          }`}
        >
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <span>Fitur &amp; Rekening Penjual</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("keamanan")}
          className={`-mb-px flex items-center gap-2 border-b-2 px-3 sm:px-4 py-3 text-xs sm:text-sm font-normal transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "keamanan"
              ? "border-zinc-950 text-zinc-950"
              : "border-transparent text-zinc-500 hover:text-zinc-900 hover:border-zinc-300"
          }`}
        >
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <span>Ringkasan Akses &amp; Bantuan</span>
        </button>
      </div>

      {/* Main 2-Column Grid (Sama persis seperti Halaman Jual Barang) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Kolom Kiri: Konten Form / Tab */}
        <div className="lg:col-span-8">
          {activeTab === "profil" && (
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                  Edit Data Diri &amp; Domisili
                </h2>
                <p className="text-sm text-zinc-500 mt-1">
                  Perbarui nama lengkap, nomor WhatsApp, lokasi kecamatan, dan titik pin lokasi Anda.
                </p>
              </div>

              <ProfileForm user={user} districts={districts} campuses={campuses} />
            </div>
          )}

          {activeTab === "penjual" && <SellerSection user={user} />}

          {activeTab === "keamanan" && (
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                  Status Otorisasi &amp; Akses Akun
                </h2>
                <p className="text-sm text-zinc-500 mt-1">
                  Informasi hak akses sistem dan status verifikasi akun kampus kamu di BaranginAja.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 space-y-1.5">
                  <span className="text-xs font-medium text-zinc-500">Role Hak Akses Sistem</span>
                  <p className="text-base font-semibold uppercase font-mono text-zinc-950">
                    {user.role}
                  </p>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    {user.role === "admin"
                      ? "Akses penuh ke dashboard manajemen admin."
                      : "Pengguna terdaftar platform BaranginAja."}
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 space-y-1.5">
                  <span className="text-xs font-medium text-zinc-500">Status Verifikasi Kampus</span>
                  <p className="text-base font-semibold uppercase font-mono text-zinc-950">
                    {user.status_verifikasi}
                  </p>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Status verifikasi identitas domisili &amp; mahasiswa Surabaya.
                  </p>
                </div>
              </div>

              <div className="border-t border-zinc-100 pt-5 space-y-3">
                <h3 className="text-sm font-medium text-zinc-700">Pintasan Menu Pengguna</h3>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/pesanan-saya"
                    className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors"
                  >
                    <span>Lihat Pesanan Saya</span>
                  </Link>

                  {user.is_seller && (
                    <Link
                      href="/jual/tambah"
                      className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
                    >
                      <span>Pasang Barang Baru</span>
                    </Link>
                  )}

                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-2 rounded-xl border border-amber-400 bg-amber-100 px-5 py-2.5 text-sm font-medium text-amber-900 hover:bg-amber-200/70 transition-colors"
                    >
                      <span>Buka Dashboard Admin</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Kolom Kanan: Sidebar Kartu Putih (Sama persis seperti Halaman Jual Barang) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 text-base font-semibold text-zinc-900">
                {initials}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-normal text-zinc-900 tracking-tight">
                  {user.nama_lengkap}
                </h2>
                <p className="truncate text-xs text-zinc-500">{user.email}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${verifBadgeClass}`}>
                {verifLabel}
              </span>
              {user.is_seller && (
                <span className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-700">
                  Penjual Aktif
                </span>
              )}
              {user.role === "admin" && (
                <span className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-700">
                  Admin
                </span>
              )}
            </div>

            <div className="mt-6 space-y-4 border-t border-zinc-100 pt-5">
              {accountSummary.map((item) => (
                <div key={item.number} className="flex gap-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-[11px] font-bold text-amber-800">
                    {item.number}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-zinc-900">{item.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
            <h3 className="text-lg font-normal text-zinc-900 tracking-tight">
              Kelola Toko &amp; Pesanan
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-500">
              {user.is_seller
                ? "Pantau daftar produk jualanmu, cek pesanan pembelian, atau pasang barang bekas baru di katalog."
                : "Ingin mulai berjualan? Buka tab Fitur & Rekening Penjual untuk mengaktifkan mode penjual."}
            </p>
            {user.is_seller ? (
              <Link
                href="/jual/tambah"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
              >
                <span>Jual Barang Baru</span>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab("penjual")}
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100 cursor-pointer"
              >
                <span>Daftar Akun Penjual</span>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
