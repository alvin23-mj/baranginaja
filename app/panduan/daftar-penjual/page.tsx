import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SellerSection } from "@/app/profil/seller-section";
import type { UserWithKampus } from "@/lib/types/database";

export const metadata = {
  title: "Daftar Jadi Penjual - BaranginAja",
  description: "Form pendaftaran akun penjual BaranginAja.",
};

const SELLER_STEPS = [
  {
    number: "01",
    title: "Lengkapi Data Rekening",
    desc: "Pastikan nama pemilik rekening sesuai agar pencairan dana penjualan berjalan lancar.",
  },
  {
    number: "02",
    title: "Unggah Identitas / KTM",
    desc: "Digunakan untuk verifikasi komunitas mahasiswa dan warga 31 kecamatan Surabaya.",
  },
  {
    number: "03",
    title: "Langsung Pasang Barang",
    desc: "Setelah aktif, Anda bebas mengunggah produk tanpa potongan komisi sepeser pun.",
  },
];

export default async function DaftarPenjualPage() {
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect("/login?redirectTo=/panduan/daftar-penjual");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("*, kecamatan:districts(id, nama_kecamatan)")
    .eq("id", authUser.id)
    .single();

  if (!profile) {
    redirect("/login?redirectTo=/panduan/daftar-penjual");
  }

  const user = profile as UserWithKampus;

  return (
    <div className="w-full bg-[#f0f0f0] text-zinc-900">
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <Link
          href="/panduan/cara-menjual"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Kembali ke Cara Menjual
        </Link>

        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            Aktivasi Penjual
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Pendaftaran Akun Penjual
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Lengkapi data rekening dan identitas Anda di bawah ini untuk mengaktifkan fitur berjualan di BaranginAja Surabaya.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <SellerSection user={user} />
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-normal text-zinc-900 tracking-tight">
                Syarat &amp; Alur Penjual
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Tiga langkah singkat untuk mulai berjualan.
              </p>

              <div className="mt-5 space-y-4">
                {SELLER_STEPS.map((item) => (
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
                Butuh Panduan Berjualan?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Pelajari cara menentukan harga dan tips foto produk agar barang cepat terjual.
              </p>
              <Link
                href="/panduan/cara-menjual"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
              >
                <span>Baca Cara Menjual</span>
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
