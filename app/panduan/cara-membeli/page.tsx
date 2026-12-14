import Link from "next/link";

export const metadata = {
  title: "Panduan Cara Membeli - BaranginAja",
  description:
    "Panduan lengkap cara mencari, menawar, dan membeli barang bekas dengan aman di BaranginAja Surabaya.",
};

const BUYING_STEPS = [
  {
    number: "01",
    title: "Cari & Filter Berdasarkan Kecamatan Terdekat",
    desc: "Gunakan fitur pencarian dan filter kategori atau pilih salah satu dari 31 kecamatan di Kota Surabaya. Memilih barang yang dekat dengan tempat tinggal atau kampus Anda akan menghemat waktu dan mempermudah janji COD.",
  },
  {
    number: "02",
    title: "Cek Detail, Foto & Deskripsi Barang",
    desc: "Perhatikan foto produk dari berbagai sudut, baca keterangan kondisi (apakah ada minus pemakaian, kelengkapan aksesoris, atau buku garansi), serta reputasi domisili penjual.",
  },
  {
    number: "03",
    title: "Hubungi Penjual Langsung",
    desc: "Gunakan tombol WhatsApp di halaman produk untuk menghubungi penjual secara langsung. Anda bisa menanyakan ketersediaan barang, mengajukan negosiasi harga secara sopan, atau memastikan kondisi fisik.",
  },
  {
    number: "04",
    title: "Sepakati Metode Penyerahan & Titik Temu",
    desc: "Pilih opsi COD (Cash on Delivery) bebas biaya di tempat umum yang aman (seperti perpustakaan kampus, lobi fakultas, kantin, minimarket 24 jam, atau taman kota Surabaya). Alternatif lain, Anda dapat menggunakan opsi kurir lokal yang transparan.",
  },
  {
    number: "05",
    title: "Periksa Fisik Barang Sebelum Membayar",
    desc: "Saat bertemu langsung, luangkan waktu untuk memeriksa fisik, fungsi, dan kelengkapan barang sebelum menyerahkan uang. Transaksi selesai dengan tenang tanpa rasa khawatir.",
  },
];

const BUYER_TIPS = [
  {
    number: "01",
    title: "Pilih Lokasi Publik yang Ramai",
    desc: "Jangan pernah menyepakati pertemuan di tempat sepi atau rumah orang yang tidak dikenal sendirian.",
  },
  {
    number: "02",
    title: "Uji Fungsi di Tempat",
    desc: "Untuk barang elektronik, bawalah power bank atau cari titik temu yang memiliki stopkontak untuk menguji fungsinya.",
  },
  {
    number: "03",
    title: "Siapkan Uang Pas",
    desc: "Jika membayar dengan tunai saat COD, bawa uang dengan nominal pas untuk mempercepat proses pembayaran.",
  },
];

export default function CaraMembeliPage() {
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
            Panduan Pembeli
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Cara Membeli Barang di BaranginAja
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Panduan langkah demi langkah untuk mendapatkan barang bekas berkualitas dengan aman, hemat, dan praktis di 31 kecamatan Kota Surabaya.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Langkah Pembelian */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                  Alur Pembelian Aman
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Ikuti 5 tahap berikut dari mencari barang hingga serah terima di lokasi.
                </p>
              </div>

              <div className="space-y-4">
                {BUYING_STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="flex flex-col sm:flex-row sm:items-start gap-4 rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-xs font-bold text-amber-800">
                      {step.number}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-medium text-zinc-900">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-zinc-600">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Sidebar Sticky */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-normal text-zinc-900 tracking-tight">
                Tips Penting Membeli
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Perhatikan hal-hal berikut demi kelancaran transaksi COD.
              </p>

              <div className="mt-5 space-y-4">
                {BUYER_TIPS.map((tip) => (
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
                Siap Mencari Barang?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Jelajahi katalog barang bekas pilihan dari warga dan mahasiswa di 31 kecamatan Surabaya.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/produk"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
                >
                  <span>Cari Barang di Katalog</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
                <Link
                  href="/panduan/keamanan-cod"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
                >
                  Baca Panduan Keamanan COD
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
