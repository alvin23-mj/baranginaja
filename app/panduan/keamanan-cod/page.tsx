import Link from "next/link";

export const metadata = {
  title: "Panduan Keamanan & COD - BaranginAja",
  description:
    "Panduan bertransaksi aman, memilih titik temu publik di Surabaya, dan menghindari penipuan saat jual beli barang bekas.",
};

const SAFETY_RULES = [
  {
    number: "01",
    title: "Bertemu di Jam Wajar & Tempat Ramai",
    desc: "Hindari janjian COD pada larut malam atau di tempat sepi, gang sempit, dan kos/rumah pribadi orang yang belum Anda kenal.",
  },
  {
    number: "02",
    title: "Jangan Bayar Uang Muka (DP) Mencurigakan",
    desc: "Untuk transaksi COD langsung, bayarlah secara utuh hanya setelah Anda memeriksa dan memegang langsung barang tersebut.",
  },
  {
    number: "03",
    title: "Periksa Fisik & Uji Fungsi di Depan Penjual",
    desc: "Buka kemasan, nyalakan elektronik, periksa kelengkapan, dan pastikan tidak ada cacat tersembunyi sebelum uang diserahkan.",
  },
  {
    number: "04",
    title: "Verifikasi Mutasi Rekening Nyata",
    desc: "Bagi penjual: jika pembeli membayar via transfer bank atau QRIS, selalu periksa mutasi saldo di aplikasi m-banking Anda sendiri, jangan hanya percaya pada tangkapan layar bukti transfer.",
  },
];

const SAFE_SPOTS = [
  {
    number: "01",
    title: "Lingkungan Kampus Surabaya",
    desc: "Lobi fakultas, perpustakaan pusat, kantin kampus, atau pos keamanan kampus (ITS, UNAIR, UNESA, UPN Veteran Jatim, UK Petra, UBAYA).",
  },
  {
    number: "02",
    title: "Minimarket Waralaba 24 Jam",
    desc: "Pilih minimarket ramai dengan penerangan terang dan CCTV di area parkir atau teras.",
  },
  {
    number: "03",
    title: "Taman Kota & Ruang Publik",
    desc: "Taman Bungkul, Taman Apsari, Balai Pemuda, atau ruang publik di siang atau sore hari.",
  },
  {
    number: "04",
    title: "Pusat Perbelanjaan & Food Court",
    desc: "Area terbuka food court mall atau atrium perbelanjaan di kecamatan terdekat.",
  },
];

export default function KeamananCodPage() {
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
            Keamanan Transaksi
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Panduan Keamanan &amp; Titik Temu COD
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Kenyamanan dan rasa aman adalah pondasi komunitas BaranginAja. Ikuti panduan praktis berikut sebelum melakukan serah terima barang di wilayah Surabaya.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Aturan Utama */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                  Aturan Utama Bertransaksi Aman
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Langkah perlindungan dasar agar pembeli maupun penjual bertransaksi dengan penuh keyakinan.
                </p>
              </div>

              <div className="space-y-4">
                {SAFETY_RULES.map((rule) => (
                  <div
                    key={rule.number}
                    className="flex flex-col sm:flex-row sm:items-start gap-4 rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-xs font-bold text-amber-800">
                      {rule.number}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-medium text-zinc-900">
                        {rule.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-zinc-600">
                        {rule.desc}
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
                Rekomendasi Titik Temu
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Lokasi publik yang netral &amp; aman di Surabaya.
              </p>

              <div className="mt-5 space-y-4">
                {SAFE_SPOTS.map((spot) => (
                  <div key={spot.number} className="flex gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-[11px] font-bold text-amber-800">
                      {spot.number}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-zinc-900">{spot.title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{spot.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h3 className="text-lg font-normal text-zinc-900 tracking-tight">
                Menemukan Indikasi Penipuan?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Tim BaranginAja senantiasa menjaga keamanan platform. Laporkan segera jika menemukan aktivitas mencurigakan.
              </p>
              <Link
                href="/#hubungi-kami"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
              >
                <span>Laporkan ke Tim Kami</span>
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
