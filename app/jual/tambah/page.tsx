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
    <div className="w-full bg-[#f0f0f0]">
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        {/* Header */}
        <Link
          href="/jual"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Kembali ke Produk Saya
        </Link>

        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            Jual Barang
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Pasang Barang Bekasmu
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Lengkapi detail produk agar barangmu segera tampil di katalog dan mudah ditemukan pembeli di 31 kecamatan Surabaya.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Form Produk */}
          <div className="lg:col-span-8">
            <ProductForm
              mode="create"
              categories={(categories as Category[]) ?? []}
              sellerId={user.id}
              defaultLat={profile.lat}
              defaultLng={profile.lng}
            />
          </div>

          {/* Panduan Singkat */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-normal text-zinc-900 tracking-tight">Tips Cepat Laku</h2>
              <p className="mt-1 text-sm text-zinc-500">Ikuti panduan singkat berikut.</p>

              <div className="mt-5 space-y-4">
                {SELLING_TIPS.map((tip) => (
                  <div key={tip.number} className="flex gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-[11px] font-bold text-amber-800">
                      {tip.number}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-zinc-900">{tip.title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{tip.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h3 className="text-lg font-normal text-zinc-900 tracking-tight">
                Dana Dijamin Hingga Barang Diterima
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Setiap transaksi dilindungi sistem rekening bersama BaranginAja. Hasil penjualan bisa dicairkan ke rekeningmu setelah pesanan selesai.
              </p>
              <Link
                href="/panduan/cara-menjual"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
              >
                Pelajari cara berjualan
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
