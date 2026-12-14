import Link from "next/link";

export const metadata = {
  title: "Pertanyaan Umum (FAQ) - BaranginAja",
  description:
    "Daftar pertanyaan yang sering diajukan mengenai jual beli, pengiriman, dan keamanan di BaranginAja Surabaya",
};

const FAQ_CATEGORIES = [
  {
    category: "Jual & Beli",
    items: [
      {
        q: "Bagaimana cara mulai menjual barang di BaranginAja?",
        a: "Klik tombol 'Jual Barang' di bagian navbar atas atau menu profil. Unggah foto produk asli, masukkan judul, deskripsi barang, kondisi (baru/bekas), kategori, dan harga. Iklan Anda akan langsung tayang dan dapat dilihat oleh warga serta mahasiswa se-Surabaya.",
      },
      {
        q: "Apakah ada potongan komisi atau biaya admin platform?",
        a: "Tidak ada sama sekali! BaranginAja 100% bebas komisi transaksi. Semua uang hasil penjualan barang bekas Anda masuk utuh ke kantong atau rekening Anda.",
      },
      {
        q: "Bagaimana cara menghubungi penjual untuk membeli barang?",
        a: "Di setiap halaman detail produk terdapat tombol 'Beli / Chat WhatsApp'. Anda bisa langsung terhubung ke WhatsApp penjual untuk bertanya, menawar, atau menentukan janji COD.",
      },
    ],
  },
  {
    category: "Keamanan & COD",
    items: [
      {
        q: "Di mana lokasi terbaik untuk COD di Surabaya?",
        a: "Pilihlah tempat umum yang ramai dan terang seperti lobi kampus (ITS, UNAIR, UNESA, UPN, dll.), minimarket, SPBU, atau pusat perbelanjaan di 31 kecamatan Kota Surabaya.",
      },
      {
        q: "Bagaimana cara memastikan barang sesuai deskripsi saat COD?",
        a: "Periksa kondisi fisik dan fungsi barang secara langsung di depan penjual sebelum menyerahkan uang. Jangan ragu membatalkan transaksi jika kondisi tidak sesuai kesepakatan.",
      },
      {
        q: "Apakah pengguna terverifikasi domisilinya?",
        a: "Ya, setiap pengguna dan produk diklasifikasikan berdasarkan kecamatan dan kampus terdekat di Surabaya untuk memastikan kenyamanan transaksi lokal.",
      },
    ],
  },
  {
    category: "Pengiriman & Ongkir",
    items: [
      {
        q: "Berapa tarif ongkos kirim jika menggunakan kurir?",
        a: "Tarif kurir dihitung transparan: Tarif Jarak (Rp 2.500/km) + Tarif Berat (Rp 5.000/kg), dengan pembulatan ke kelipatan Rp 5.000 terdekat. Untuk COD tatap muka, ongkos kirim Rp 0 (Gratis).",
      },
      {
        q: "Bisakah memilih pengiriman selain COD?",
        a: "Bisa, pembeli dan penjual bebas menyepakati pengiriman melalui ojek online lokal atau ekspedisi instan di wilayah Surabaya.",
      },
    ],
  },
  {
    category: "Dukungan & Komunitas",
    items: [
      {
        q: "Bagaimana cara mendukung kelangsungan website BaranginAja?",
        a: "BaranginAja dibuat gratis untuk membantu warga dan mahasiswa Surabaya. Anda dapat mendukung kami melalui Saweria via menu 'Beri Semangat' atau memberikan ulasan di 'Rating Kepuasan'.",
      },
      {
        q: "Ke mana saya harus melapor jika menemukan indikasi penipuan?",
        a: "Hubungi admin kami melalui formulir di bagian Hubungi Kami atau lihat Pusat Bantuan untuk langkah pelaporan cepat.",
      },
    ],
  },
];

const FAQ_HIGHLIGHTS = [
  {
    number: "01",
    title: "Bebas Komisi Penjual",
    desc: "100% uang penjualan masuk utuh tanpa potongan biaya admin platform.",
  },
  {
    number: "02",
    title: "COD Titik Temu Gratis",
    desc: "Pilih tempat umum ramai di 31 kecamatan Surabaya tanpa biaya kirim.",
  },
  {
    number: "03",
    title: "Tarif Kurir Transparan",
    desc: "Perhitungan ongkir jelas berdasarkan jarak dan berat barang.",
  },
];

export default function FaqPage() {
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
            Tanya Jawab
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Pertanyaan Umum (FAQ)
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Semua yang perlu Anda ketahui tentang jual beli barang bekas aman, hemat, dan tanpa potongan di Kota Surabaya.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Kategori & Accordion FAQ */}
          <div className="lg:col-span-8 space-y-6">
            {FAQ_CATEGORIES.map((cat) => (
              <div
                key={cat.category}
                className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10 space-y-5"
              >
                <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                  {cat.category}
                </h2>

                <div className="space-y-3">
                  {cat.items.map((item) => (
                    <details
                      key={item.q}
                      className="group rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 transition-colors open:bg-white list-none"
                    >
                      <summary className="font-medium text-base text-zinc-900 cursor-pointer list-none flex items-center justify-between gap-4 select-none">
                        <span>{item.q}</span>
                        <span className="text-zinc-400 transition-transform duration-200 group-open:rotate-180 shrink-0">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </span>
                      </summary>
                      <p className="mt-3.5 pt-3.5 border-t border-zinc-200/70 text-sm text-zinc-600 leading-relaxed">
                        {item.a}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Kolom Kanan: Sidebar Sticky */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-normal text-zinc-900 tracking-tight">
                Ringkasan Aturan Utama
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Poin penting yang paling sering ditanyakan pengguna.
              </p>

              <div className="mt-5 space-y-4">
                {FAQ_HIGHLIGHTS.map((item) => (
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
                Dukung &amp; Hubungi Kami
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Ada pertanyaan lain yang belum terjawab? Hubungi tim kami atau beri dukungan untuk pengembangan platform.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/#hubungi-kami"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
                >
                  <span>Kirim Pesan ke Tim</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
                <a
                  href="https://saweria.co"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
                >
                  Beri Semangat via Saweria
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
