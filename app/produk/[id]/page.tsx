import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { calculateOngkir, formatRupiah } from "@/lib/pricing";
import { haversineDistanceKm } from "@/lib/geo";
import { findDistrictName } from "@/lib/districts";
import type { ProductWithSeller } from "@/lib/types/database";
import { ProductGallery } from "./product-gallery";

const PRODUCT_SELECT =
  "*, kategori:categories(id, nama_kategori), seller:users(id, nama_lengkap, status_verifikasi, kecamatan_id, kecamatan:districts(id, nama_kecamatan))";

function formatSellerName(namaLengkap: string): string {
  const parts = namaLengkap.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? "Penjual";
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

const CHECKOUT_ERROR_MESSAGE: Record<string, string> = {
  unavailable: "Produk ini sudah tidak tersedia untuk dipesan.",
  own_product: "Kamu tidak bisa memesan produkmu sendiri.",
};

export default async function ProdukDetailPage({
  params,
  searchParams,
}: PageProps<"/produk/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const checkoutErrorParam = sp.checkout_error;
  const checkoutError =
    typeof checkoutErrorParam === "string"
      ? CHECKOUT_ERROR_MESSAGE[checkoutErrorParam]
      : undefined;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("id", id)
    .single();

  const item = product as ProductWithSeller | null;
  if (!item) {
    notFound();
  }

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  let buyerProfile: { lat: number | null; lng: number | null } | null = null;
  if (authUser) {
    const { data } = await supabase
      .from("users")
      .select("lat, lng")
      .eq("id", authUser.id)
      .single();
    buyerProfile = data;
  }

  const isOwnProduct = authUser?.id === item.seller_id;
  const isAvailable = item.status === "Tersedia";

  let ongkirNode: React.ReactNode;
  if (!authUser || buyerProfile?.lat == null || buyerProfile?.lng == null) {
    ongkirNode = (
      <p className="text-sm text-zinc-600">
        <Link
          href={authUser ? "/profil" : `/login?redirectTo=/produk/${item.id}`}
          className="font-medium text-zinc-950 underline hover:text-amber-700"
        >
          {authUser ? "Lengkapi alamat profil" : "Login & lengkapi profil"}
        </Link>{" "}
        untuk melihat estimasi ongkir kurir.
      </p>
    );
  } else if (item.lat == null || item.lng == null) {
    ongkirNode = (
      <p className="text-sm text-zinc-500">
        Lokasi produk belum tersedia, estimasi ongkir kurir tidak dapat dihitung.
      </p>
    );
  } else {
    const jarakKm = haversineDistanceKm(
      buyerProfile.lat,
      buyerProfile.lng,
      item.lat,
      item.lng
    );
    const { ongkirFinal } = calculateOngkir(jarakKm, item.berat_kg);
    ongkirNode = (
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-zinc-600">
          Estimasi ongkir kurir <span className="text-zinc-400">(~{jarakKm.toFixed(1)} km)</span>
        </span>
        <span className="font-semibold text-zinc-950">
          {formatRupiah(ongkirFinal)}
        </span>
      </div>
    );
  }

  const sellerDistrict = (() => {
    const dName =
      item.seller?.kecamatan?.nama_kecamatan ||
      findDistrictName(item.seller?.kecamatan_id) ||
      findDistrictName(item.seller?.kampus_id) ||
      item.seller?.kampus?.nama_kampus;
    return dName ? `Kec. ${dName}, Surabaya` : "Surabaya";
  })();

  return (
    <div className="w-full bg-white">
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <Link
          href="/produk"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Kembali ke Katalog
        </Link>

        {checkoutError && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-3.5 text-sm text-amber-800">
            {checkoutError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Kolom Kiri: Galeri Foto dalam Card Putih */}
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-4 sm:p-6">
              <ProductGallery photos={item.foto_urls} alt={item.nama_barang} />
            </div>
          </div>

          {/* Kolom Kanan: Informasi Produk & Pembelian */}
          <div className="lg:col-span-6 xl:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8 space-y-5">
              {/* Eyebrow & Nama & Harga */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700">
                  {item.kategori?.nama_kategori ?? "Detail Produk"}
                </p>
                <h1 className="mt-1.5 text-xl sm:text-2xl font-normal leading-snug tracking-tight text-zinc-950">
                  {item.nama_barang}
                </h1>
                <p className="mt-2.5 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
                  {formatRupiah(item.harga_jual)}
                </p>
              </div>

              {/* Badge kondisi, kategori, berat */}
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-lg border border-amber-400 bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                  {item.kondisi}
                </span>
                {item.kategori && (
                  <span className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-normal text-zinc-600">
                    {item.kategori.nama_kategori}
                  </span>
                )}
                <span className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-normal text-zinc-600">
                  Berat {item.berat_kg} kg
                </span>
              </div>

              {/* Deskripsi */}
              {item.deskripsi && (
                <div className="border-t border-zinc-100 pt-4">
                  <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Deskripsi Barang
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-600">
                    {item.deskripsi}
                  </p>
                </div>
              )}

              {/* Seller & Ongkir Box */}
              <div className="space-y-3 border-t border-zinc-100 pt-4">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/90 bg-zinc-50/60 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-zinc-900">
                      {item.seller ? formatSellerName(item.seller.nama_lengkap) : "Penjual"}
                    </p>
                    <span className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500">
                      <svg
                        className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.75}
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                      </svg>
                      {sellerDistrict}
                    </span>
                  </div>
                  {item.seller?.status_verifikasi === "verified" && (
                    <span className="shrink-0 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                      ✓ Terverifikasi
                    </span>
                  )}
                </div>

                <div className="rounded-xl border border-zinc-200/90 bg-white px-4 py-3">
                  {ongkirNode}
                </div>
              </div>

              {/* Status tidak tersedia */}
              {!isAvailable && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                  Produk ini sudah tidak tersedia.
                </div>
              )}

              {/* CTA Button */}
              <div className="pt-1">
                {isOwnProduct ? (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      href={`/jual/edit/${item.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
                    >
                      <span>Edit Produk Ini</span>
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </Link>
                  </div>
                ) : !isAvailable ? (
                  <button
                    type="button"
                    disabled
                    className="w-full cursor-not-allowed rounded-xl bg-zinc-200 px-6 py-3.5 text-sm font-medium text-zinc-500"
                  >
                    Stok Tidak Tersedia
                  </button>
                ) : (
                  <Link
                    href={authUser ? `/checkout/${item.id}` : `/login?redirectTo=/produk/${item.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-800"
                  >
                    <span>Pesan Sekarang</span>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                )}
              </div>
            </div>

            {/* 3 Ikon Jaminan Transaksi Aman */}
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-5 sm:p-6">
              <div className="grid grid-cols-3 gap-4 text-center">
              <div className="flex flex-col items-center">
                <svg
                  className="h-6 w-6 text-zinc-900"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2.75l2.85 5.77 6.37.93-4.61 4.49 1.09 6.34L12 17.28l-5.7 3 1.09-6.34-4.61-4.49 6.37-.93L12 2.75z" />
                </svg>
                <p className="mt-2.5 text-xs sm:text-[13px] font-normal leading-snug text-zinc-800">
                  Rekening Bersama
                  <br />
                  Terpercaya
                </p>
              </div>

              <div className="flex flex-col items-center">
                <svg
                  className="h-6 w-6 text-zinc-900"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 10v11M2.5 11.5h4.5v9.5H2.5v-9.5zM7 10l3.2-6.4A1.75 1.75 0 0113.5 4.5V9h5.3a2 2 0 011.97 2.34l-1.15 6.9A2.5 2.5 0 0117.15 21H7" />
                </svg>
                <p className="mt-2.5 text-xs sm:text-[13px] font-normal leading-snug text-zinc-800">
                  100% Jaminan
                  <br />
                  Belanja Aman
                </p>
              </div>

              <div className="flex flex-col items-center">
                <svg
                  className="h-6 w-6 text-zinc-900"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.5 6.5h11.5v9.5H2.5zM14 9.5h4l3.5 3.5v3H14v-6.5z" />
                  <circle cx="7" cy="17.5" r="1.75" />
                  <circle cx="17.5" cy="17.5" r="1.75" />
                </svg>
                <p className="mt-2.5 text-xs sm:text-[13px] font-normal leading-snug text-zinc-800">
                  COD Gratis &amp;
                  <br />
                  Kurir Platform
                </p>
              </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
