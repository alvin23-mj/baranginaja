import Link from "next/link";

export const metadata = {
  title: "Pusat Bantuan - BaranginAja",
  description: "Pertanyaan umum dan panduan bertransaksi di BaranginAja Surabaya.",
};

const HELP_FAQS = [
  {
    number: "01",
    q: "Bagaimana cara bertransaksi aman di BaranginAja?",
    a: "Selalu pastikan Anda bertransaksi dengan pengguna yang domisili kecamatannya terverifikasi. Untuk transaksi COD, pilih tempat umum di area Surabaya seperti minimarket, taman kota, atau kampus.",
  },
  {
    number: "02",
    q: "Bagaimana cara mulai menjual barang?",
    a: "Klik tombol 'Jual Barang' di bagian atas navbar, unggah foto produk, isi nama barang, kondisi, harga, dan deskripsi singkat. Barang Anda akan langsung tampil di katalog warga dan mahasiswa se-Surabaya.",
  },
  {
    number: "03",
    q: "Apakah ada biaya administrasi?",
    a: "Untuk transaksi COD langsung antar pembeli & penjual, tidak dikenakan biaya platform. Anda dapat bertransaksi dengan bebas dan hemat tanpa potongan sepeser pun.",
  },
  {
    number: "04",
    q: "Bagaimana jika ada kendala dengan pembeli atau penjual?",
    a: "Anda dapat melaporkan pengguna atau produk yang bermasalah melalui fitur kontak admin di halaman Hubungi Kami.",
  },
];

const GUIDE_LINKS = [
  {
    number: "01",
    title: "Cara Membeli",
    desc: "Panduan mencari barang dan transaksi COD aman.",
    href: "/panduan/cara-membeli",
  },
  {
    number: "02",
    title: "Cara Menjual",
    desc: "Tips pasang iklan cepat laku tanpa komisi.",
    href: "/panduan/cara-menjual",
  },
  {
    number: "03",
    title: "Tarif & Ongkir",
    desc: "Simulasi ongkos kirim kurir lokal Surabaya.",
    href: "/panduan/tarif-ongkir",
  },
  {
    number: "04",
    title: "Keamanan & COD",
    desc: "Aturan aman & rekomendasi titik temu publik.",
    href: "/panduan/keamanan-cod",
  },
];

export default function BantuanPage() {
  return (
    <div className="w-full bg-[#f0f0f0] text-zinc-900">
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Kembali ke Beranda
        </Link>

        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            Layanan Bantuan
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Pusat Bantuan BaranginAja
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Temukan jawaban cepat untuk pertanyaan seputar jual beli dan panduan bertransaksi di 31 kecamatan Kota Surabaya.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Daftar Topik Bantuan */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                  Pertanyaan Bantuan Populer
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Ringkasan jawaban penting bagi pembeli dan penjual di BaranginAja.
                </p>
              </div>

              <div className="space-y-4">
                {HELP_FAQS.map((item) => (
                  <div
                    key={item.number}
                    className="flex flex-col sm:flex-row sm:items-start gap-4 rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-xs font-bold text-amber-800">
                      {item.number}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-medium text-zinc-900">
                        {item.q}
                      </h3>
                      <p className="text-sm leading-relaxed text-zinc-600">
                        {item.a}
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
                Panduan Lengkap
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Pilih topik panduan sesuai kebutuhan Anda.
              </p>

              <div className="mt-5 space-y-3.5">
                {GUIDE_LINKS.map((guide) => (
                  <Link
                    key={guide.number}
                    href={guide.href}
                    className="group flex gap-3.5 rounded-xl p-2 -mx-2 transition-colors hover:bg-zinc-50"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-[11px] font-bold text-amber-800">
                      {guide.number}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-zinc-900 group-hover:text-amber-700 transition-colors">
                        {guide.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">
                        {guide.desc}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h3 className="text-lg font-normal text-zinc-900 tracking-tight">
                Masih Butuh Jawaban?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Baca daftar Tanya Jawab (FAQ) lengkap atau kirim pesan langsung ke tim kami.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/faq"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
                >
                  <span>Buka Tanya Jawab (FAQ)</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
                <Link
                  href="/#hubungi-kami"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
                >
                  Hubungi Tim Kami
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
