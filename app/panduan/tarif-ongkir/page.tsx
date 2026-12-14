import Link from "next/link";
import { OngkirCalculator } from "./ongkir-calculator";

export const metadata = {
  title: "Ketentuan Tarif & Ongkir - BaranginAja",
  description:
    "Rincian tarif jarak dan berat serta rumus perhitungan ongkos kirim transparan di BaranginAja Surabaya.",
};

const TARIFF_RULES = [
  {
    number: "01",
    title: "Tarif Jarak Rp 2.500 / km",
    desc: "Dihitung otomatis dari estimasi rute titik penjemputan penjual menuju alamat pembeli di Surabaya.",
  },
  {
    number: "02",
    title: "Tarif Berat Rp 5.000 / kg",
    desc: "Dihitung berdasarkan berat paket pesanan per kilogram agar penanganan kurir tetap aman.",
  },
  {
    number: "03",
    title: "Opsi Hemat COD Rp 0",
    desc: "Bertemu langsung di titik temu publik Surabaya (kampus, minimarket, taman kota) bebas ongkir.",
  },
];

export default function TarifOngkirPage() {
  return (
    <div className="w-full bg-[#f0f0f0] text-zinc-900">
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <Link
          href="/bantuan"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Kembali ke Pusat Bantuan
        </Link>

        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            Pengiriman &amp; Ongkir
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Ketentuan Tarif &amp; Ongkos Kirim
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Biaya pengiriman dihitung secara adil berdasarkan jarak tempuh rute dan berat barang pesanan antar kecamatan di Kota Surabaya.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Kalkulator & Rincian Tarif */}
          <div className="lg:col-span-8 space-y-6">
            <OngkirCalculator />

            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                  Komponen &amp; Rumus Tarif
                </h2>
                <p className="text-sm text-zinc-500 mt-1">
                  Perhitungan transparan tanpa biaya tersembunyi untuk pengiriman area Surabaya.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 space-y-1.5">
                  <span className="text-xs font-medium text-zinc-500">Tarif Jarak Rute</span>
                  <p className="text-2xl font-semibold text-zinc-950">
                    Rp 2.500 <span className="text-sm font-normal text-zinc-500">/ km</span>
                  </p>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Mengikuti jarak antar titik koordinat penjual dan alamat penerima.
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 space-y-1.5">
                  <span className="text-xs font-medium text-zinc-500">Tarif Berat Barang</span>
                  <p className="text-2xl font-semibold text-zinc-950">
                    Rp 5.000 <span className="text-sm font-normal text-zinc-500">/ kg</span>
                  </p>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Dihitung dari berat produk yang dicantumkan penjual di katalog.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200/90 bg-zinc-950 p-5 text-white space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Rumus Perhitungan
                </p>
                <p className="text-sm sm:text-base font-medium">
                  Ongkir = (Jarak × Rp 2.500) + (Berat × Rp 5.000)
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  *Total hasil penjumlahan dibulatkan ke atas ke kelipatan Rp 5.000 terdekat demi kemudahan pembayaran kurir lokal Surabaya.
                </p>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Sidebar Sticky */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-normal text-zinc-900 tracking-tight">
                Ringkasan Tarif
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Poin penting biaya kirim BaranginAja.
              </p>

              <div className="mt-5 space-y-4">
                {TARIFF_RULES.map((item) => (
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
                Pilih COD Bebas Ongkir
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Pelajari cara menentukan titik temu publik yang aman dan nyaman bersama penjual.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/panduan/keamanan-cod"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
                >
                  <span>Keamanan &amp; Titik COD</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
                <Link
                  href="/faq"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
                >
                  Pertanyaan Umum (FAQ)
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
