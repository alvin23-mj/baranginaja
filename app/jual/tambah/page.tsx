import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireSeller } from "@/lib/supabase/guards";
import type { Category } from "@/lib/types/database";
import { ProductForm } from "../product-form";

const SELLING_TIPS = [
  {
    number: "01",
    title: "Foto Asli & Pencahayaan Jelas",
    desc: "Unggah minimal 1 foto produk (maks. 5 foto) dari berbagai sisi agar pembeli yakin dengan kondisi barang.",
  },
  {
    number: "02",
    title: "Deskripsi Jujur & Lengkap",
    desc: "Jelaskan kelengkapan, lama pemakaian, serta minus minor bila ada untuk menghindari pembatalan saat COD.",
  },
  {
    number: "03",
    title: "Tentukan Titik Lokasi Akurat",
    desc: "Gunakan Ambil Lokasi Saya atau Pilih dari Maps agar sistem dapat menghitung estimasi ongkir dengan tepat.",
  },
];

export default async function TambahProdukPage() {
  const supabase = await createClient();
  const { user, profile } = await requireSeller(supabase, "/jual/tambah");

  const { data: categories } = await supabase
    .from("categories")
    .select("id, nama_kategori")
    .order("nama_kategori", { ascending: true });

  return (
    <div className="w-full bg-[#f0f0f0] dark:bg-[#0e0e10]">
      {/* ─── Hero Section (Senada dengan Beranda & Dashboard) ─── */}
      <section className="w-full bg-zinc-950 text-white">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <Link
            href="/jual"
            className="mb-5 inline-flex items-center gap-1.5 text-sm font-normal text-zinc-400 transition-colors hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Kembali ke Produk Saya
          </Link>

          <p className="mb-2.5 text-xs sm:text-sm font-normal uppercase tracking-widest text-zinc-400">
            Jual Barang
          </p>
          <h1
            className="text-[30px] sm:text-[44px] lg:text-[52px] tracking-tight leading-[1.1] text-white"
            style={{
              fontFamily: '"Reckless Neue", Didot, "Bodoni MT", serif',
              fontWeight: 300,
            }}
          >
            Pasang Barang Bekasmu
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-zinc-400 leading-relaxed">
            Lengkapi detail produk di bawah ini agar barangmu segera tampil di katalog dan mudah ditemukan pembeli di 31 kecamatan Surabaya.
          </p>
        </div>
      </section>

      {/* ─── Main Content: Form + Panduan Singkat ─── */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Form Produk */}
          <div className="lg:col-span-7 xl:col-span-8">
            <ProductForm
              mode="create"
              categories={(categories as Category[]) ?? []}
              sellerId={user.id}
              defaultLat={profile.lat}
              defaultLng={profile.lng}
            />
          </div>

          {/* Kolom Kanan: Panduan & Info Penjualan */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="rounded-xl border border-zinc-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Panduan Penjual
              </p>
              <h2
                className="mt-1.5 text-xl text-zinc-950 dark:text-zinc-50"
                style={{
                  fontFamily: '"Reckless Neue", Didot, "Bodoni MT", serif',
                  fontWeight: 300,
                }}
              >
                Tips Cepat Laku
              </h2>

              <div className="mt-5 divide-y divide-zinc-100 dark:divide-zinc-800">
                {SELLING_TIPS.map((tip) => (
                  <div key={tip.number} className="py-3.5 first:pt-0 last:pb-0 flex gap-3.5">
                    <span className="text-xs font-mono font-semibold text-amber-600 dark:text-amber-400 pt-0.5 shrink-0">
                      {tip.number}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                        {tip.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {tip.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#111111] p-6 text-white">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Transaksi Aman
              </p>
              <h3
                className="mt-1.5 text-lg text-white"
                style={{
                  fontFamily: '"Reckless Neue", Didot, "Bodoni MT", serif',
                  fontWeight: 300,
                }}
              >
                Dana Dijamin Hingga Barang Diterima
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Setiap transaksi dilindungi sistem rekening bersama BaranginAja. Hasil penjualan dapat dicairkan langsung ke rekeningmu setelah pesanan selesai.
              </p>
              <Link
                href="/panduan/cara-menjual"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors"
              >
                Pelajari cara berjualan →
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
