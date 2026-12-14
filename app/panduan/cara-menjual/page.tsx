import Link from "next/link";

export const metadata = {
  title: "Panduan Cara Menjual - BaranginAja",
  description:
    "Panduan lengkap cara memasang iklan barang bekas, menentukan harga, dan bertransaksi sukses di BaranginAja Surabaya.",
};

const SELLING_STEPS = [
  {
    number: "01",
    title: "Siapkan Barang & Ambil Foto Jelas",
    desc: "Bersihkan barang Anda terlebih dahulu. Ambil foto di pencahayaan terang dari beberapa sudut: tampak depan, samping, dan detail kondisi tertentu (termasuk jika ada lecet atau cacat minor agar pembeli puas dengan keterbukaan Anda).",
  },
  {
    number: "02",
    title: "Pasang Iklan via Menu 'Jual Barang'",
    desc: "Klik tombol 'Jual Barang' di bagian atas navbar atau menu akun Anda. Masukkan nama barang yang jelas, pilih kategori yang tepat, tentukan kecamatan domisili Anda di Surabaya, dan tulis deskripsi informatif.",
  },
  {
    number: "03",
    title: "Tentukan Harga yang Bersahabat",
    desc: "Riset harga pasaran barang sejenis. Menentukan harga yang wajar dan ramah kantong mahasiswa/warga akan membuat barang Anda terjual jauh lebih cepat.",
  },
  {
    number: "04",
    title: "Respon Pesan Calon Pembeli",
    desc: "Saat ada calon pembeli menghubungi via WhatsApp atau checkout di platform, jawab pertanyaan dengan ramah dan terbuka. Sepakati apakah transaksi akan menggunakan COD langsung atau kurir.",
  },
  {
    number: "05",
    title: "Serah Terima Barang & Terima Pembayaran Utuh",
    desc: "Lakukan transaksi COD di tempat umum yang aman atau kirim melalui kurir. Anda menerima 100% uang hasil penjualan tanpa potongan komisi sepeser pun dari BaranginAja.",
  },
];

const SELLER_ADVANTAGES = [
  {
    number: "01",
    title: "0% Potongan Komisi",
    desc: "Seluruh hasil penjualan masuk utuh tanpa pemotongan biaya komisi platform.",
  },
  {
    number: "02",
    title: "Peminat Lokal Surabaya",
    desc: "Iklan langsung menjangkau ribuan mahasiswa dan warga di 31 kecamatan.",
  },
  {
    number: "03",
    title: "Proses Cepat 2 Menit",
    desc: "Formulir pasang barang ringkas dan mudah diakses langsung dari ponsel.",
  },
];

export default function CaraMenjualPage() {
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
            Panduan Penjual
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Cara Menjual Barang di BaranginAja
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Ubah perabot kos, buku kuliah, dan elektronik yang sudah tidak terpakai menjadi uang tunai dengan cepat dan tanpa potongan komisi di 31 kecamatan Kota Surabaya.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Langkah Menjual */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                  Langkah Mudah Menjual
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Ikuti panduan berikut agar barang bekas Anda cepat laku dan bertransaksi dengan nyaman.
                </p>
              </div>

              <div className="space-y-4">
                {SELLING_STEPS.map((step) => (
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
                Keunggulan Penjual
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Kenapa mahasiswa &amp; warga Surabaya memilih BaranginAja.
              </p>

              <div className="mt-5 space-y-4">
                {SELLER_ADVANTAGES.map((adv) => (
                  <div key={adv.number} className="flex gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-[11px] font-bold text-amber-800">
                      {adv.number}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-zinc-900">{adv.title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{adv.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h3 className="text-lg font-normal text-zinc-900 tracking-tight">
                Siap Pasang Barang Bekasmu?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Aktifkan akun penjual atau langsung pasang barang pertama Anda dalam hitungan menit.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/jual"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
                >
                  <span>Pasang Iklan Sekarang</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
                <Link
                  href="/panduan/daftar-penjual"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
                >
                  Info Akun Penjual Terdaftar
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
