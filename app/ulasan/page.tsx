"use client";

import { useState } from "react";
import Link from "next/link";

const AVAILABLE_TAGS = [
  "Tampilan Rapi & Modern",
  "Cepat & Ringan Digunakan",
  "Pencarian & Filter Akurat",
  "Bebas Potongan Komisi (0%)",
  "Sangat Membantu Mahasiswa",
  "Transaksi COD Surabaya Praktis",
];

const RATING_LABELS: Record<number, string> = {
  5: "Sangat Puas & Membantu Sekali",
  4: "Puas dan Bagus",
  3: "Cukup Baik",
  2: "Kurang Memuaskan",
  1: "Perlu Banyak Peningkatan",
};

const FEEDBACK_GUIDES = [
  {
    number: "01",
    title: "Beri Penilaian Jujur",
    desc: "Pilih jumlah bintang sesuai pengalaman nyata Anda saat berbelanja atau berjualan di BaranginAja.",
  },
  {
    number: "02",
    title: "Pilih Keunggulan Utama",
    desc: "Tandai aspek yang paling membantu aktivitas jual beli barang bekas di Surabaya.",
  },
  {
    number: "03",
    title: "Tulis Saran Fitur Baru",
    desc: "Setiap masukan Anda menjadi prioritas perbaikan tim pengembang BaranginAja.",
  },
];

export default function RatingWebsitePage() {
  const [ratingScore, setRatingScore] = useState<number>(5);
  const [ratingHover, setRatingHover] = useState<number>(0);
  const [ratingTags, setRatingTags] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const toggleTag = (tag: string) => {
    setRatingTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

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
            Ulasan Pengguna
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Rating Kepuasan Website
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Pendapat dan masukan Anda sangat berarti bagi pengembangan platform BaranginAja agar semakin nyaman, aman, dan bermanfaat bagi seluruh warga dan mahasiswa di 31 kecamatan Kota Surabaya.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Form Rating Kepuasan */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
              {isSubmitted ? (
                <div className="py-8 text-center space-y-4">
                  <span className="inline-flex items-center justify-center rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Ulasan Berhasil Terkirim
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-normal text-zinc-950 tracking-tight">
                    Terima Kasih Banyak Atas Masukan Anda!
                  </h2>
                  <p className="text-sm sm:text-base text-zinc-500 max-w-md mx-auto leading-relaxed">
                    Penilaian Anda telah kami terima. Tim BaranginAja terus berkomitmen menghadirkan pengalaman jual beli barang bekas terbaik di Surabaya.
                  </p>
                  <div className="pt-4 flex flex-wrap justify-center gap-3">
                    <Link
                      href="/"
                      className="inline-flex items-center justify-center rounded-xl bg-zinc-950 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
                    >
                      Kembali ke Beranda
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSubmitted(false);
                        setRatingScore(5);
                        setRatingTags([]);
                        setFeedback("");
                      }}
                      className="inline-flex items-center justify-center rounded-xl border border-zinc-300 bg-white px-6 py-3 text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
                    >
                      Kirim Ulasan Lain
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                      Bagikan Pengalaman Anda
                    </h2>
                    <p className="text-sm text-zinc-500 mt-1">
                      Beri rating bintang dan pilih hal yang paling Anda sukai di BaranginAja.
                    </p>
                  </div>

                  {/* Star Rating */}
                  <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 sm:p-6 space-y-3">
                    <label className="block text-sm font-medium text-zinc-700">
                      Bagaimana Pengalaman Anda Menggunakan BaranginAja?
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = (ratingHover || ratingScore) >= star;
                        return (
                          <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setRatingHover(star)}
                            onMouseLeave={() => setRatingHover(0)}
                            onClick={() => setRatingScore(star)}
                            className="p-0.5 transition-transform hover:scale-110 cursor-pointer text-3xl sm:text-4xl leading-none"
                            aria-label={`Beri bintang ${star}`}
                          >
                            <span className={active ? "text-amber-500" : "text-zinc-300"}>
                              ★
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-sm font-medium text-zinc-700">
                      {RATING_LABELS[ratingScore]}
                    </p>
                  </div>

                  {/* Tag Selection */}
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-2">
                      Apa yang Paling Anda Apresiasi?
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {AVAILABLE_TAGS.map((tag) => {
                        const selected = ratingTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleTag(tag)}
                            className={`text-xs sm:text-sm px-4 py-2 rounded-xl border transition-colors cursor-pointer font-medium ${
                              selected
                                ? "border-zinc-950 bg-zinc-950 text-white"
                                : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100"
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Textarea Feedback */}
                  <div>
                    <label htmlFor="rating-feedback" className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Pesan, Saran, atau Ide Fitur Baru
                    </label>
                    <textarea
                      id="rating-feedback"
                      rows={4}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Ceritakan pengalaman Anda, fitur yang diinginkan, atau kendala yang Anda temui..."
                      className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-all resize-y min-h-[110px]"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 shadow-sm cursor-pointer"
                    >
                      <span>Kirim Penilaian Anda</span>
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Kolom Kanan: Sidebar Sticky */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-normal text-zinc-900 tracking-tight">
                Panduan Ulasan
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Masukan singkat Anda sangat membantu kami berkembang.
              </p>

              <div className="mt-5 space-y-4">
                {FEEDBACK_GUIDES.map((guide) => (
                  <div key={guide.number} className="flex gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-[11px] font-bold text-amber-800">
                      {guide.number}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-zinc-900">{guide.title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{guide.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h3 className="text-lg font-normal text-zinc-900 tracking-tight">
                Dukung Pengembangan Platform
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                BaranginAja beroperasi 100% bebas komisi untuk membantu warga dan mahasiswa Surabaya.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href="https://saweria.co"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
                >
                  <span>Beri Semangat via Saweria</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </a>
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
