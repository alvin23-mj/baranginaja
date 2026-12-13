"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { calculateOngkir, formatRupiah } from "@/lib/pricing";
import { haversineDistanceKm } from "@/lib/geo";
import { computeHoldExpiresAt } from "@/lib/orders";
import type { ShippingOption } from "@/lib/types/database";

interface CheckoutProduct {
  id: string;
  seller_id: string;
  nama_barang: string;
  harga_jual: number;
  berat_kg: number;
  foto_urls: string[];
  lat: number | null;
  lng: number | null;
  status: string;
}

export function CheckoutForm({
  product,
  buyerId,
  buyerLat,
  buyerLng,
  buyerAddressComplete,
}: {
  product: CheckoutProduct;
  buyerId: string;
  buyerLat: number | null;
  buyerLng: number | null;
  buyerAddressComplete: boolean;
}) {
  const router = useRouter();
  const [opsiPengiriman, setOpsiPengiriman] = useState<ShippingOption>("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canKurir =
    buyerAddressComplete && product.lat != null && product.lng != null;

  const jarakKm =
    canKurir && buyerLat != null && buyerLng != null
      ? haversineDistanceKm(buyerLat, buyerLng, product.lat!, product.lng!)
      : null;

  const ongkir =
    jarakKm != null ? calculateOngkir(jarakKm, product.berat_kg) : null;

  const totalHarga =
    opsiPengiriman === "kurir" && ongkir
      ? product.harga_jual + ongkir.ongkirFinal
      : product.harga_jual;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError(null);
    setLoading(true);
    const supabase = createClient();
    const holdExpiresAt = computeHoldExpiresAt();

    const { data: updatedProduct, error: updateError } = await supabase
      .from("products")
      .update({ status: "Dipesan" })
      .eq("id", product.id)
      .eq("status", "Tersedia")
      .select("id")
      .single();

    if (updateError || !updatedProduct) {
      setLoading(false);
      setError("Produk sudah dipesan orang lain.");
      return;
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        product_id: product.id,
        buyer_id: buyerId,
        opsi_pengiriman: opsiPengiriman,
        jarak_km: opsiPengiriman === "kurir" ? jarakKm : null,
        ongkir: opsiPengiriman === "kurir" ? ongkir?.ongkirFinal ?? null : null,
        total_harga: totalHarga,
        status: "Menunggu Pembayaran",
        hold_expires_at: holdExpiresAt,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      await supabase
        .from("products")
        .update({ status: "Tersedia" })
        .eq("id", product.id)
        .eq("status", "Dipesan");

      setLoading(false);
      setError("Gagal membuat pesanan. Coba lagi.");
      return;
    }

    router.push(`/order/${order.id}`);
  }

  return (
    <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
            Rincian Pesanan
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Periksa kembali barang dan pilih metode pengiriman yang paling nyaman.
          </p>
        </div>

        {/* Ringkasan Produk */}
        <div className="flex items-center gap-4 rounded-2xl border border-zinc-200/90 bg-zinc-50/50 p-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
            {product.foto_urls[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.foto_urls[0]}
                alt={product.nama_barang}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm sm:text-base font-medium text-zinc-900 leading-snug">
              {product.nama_barang}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Berat {product.berat_kg} kg
            </p>
            <p className="mt-1.5 text-base sm:text-lg font-semibold text-zinc-950">
              {formatRupiah(product.harga_jual)}
            </p>
          </div>
        </div>

        {/* Opsi Pengiriman */}
        <div className="space-y-3">
          <span className="block text-sm font-medium text-zinc-700">
            Opsi Pengiriman <span className="text-rose-500">*</span>
          </span>

          <label
            className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 text-sm transition-all ${
              opsiPengiriman === "cod"
                ? "border-zinc-900 bg-zinc-50/80 ring-1 ring-zinc-900"
                : "border-zinc-300 bg-white hover:border-zinc-400"
            }`}
          >
            <input
              type="radio"
              name="opsi_pengiriman"
              value="cod"
              checked={opsiPengiriman === "cod"}
              onChange={() => setOpsiPengiriman("cod")}
              className="mt-0.5 h-4 w-4 accent-zinc-950"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-zinc-900">COD / Ambil Sendiri</span>
                <span className="rounded-lg border border-amber-400 bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  Gratis
                </span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-500">
                Ketemu langsung di lokasi yang disepakati di Surabaya tanpa biaya ongkir.
              </p>
            </div>
          </label>

          <label
            className={`flex items-start gap-3.5 rounded-xl border p-4 text-sm transition-all ${
              !canKurir
                ? "cursor-not-allowed border-zinc-200 bg-zinc-50 text-zinc-400"
                : opsiPengiriman === "kurir"
                  ? "cursor-pointer border-zinc-900 bg-zinc-50/80 ring-1 ring-zinc-900"
                  : "cursor-pointer border-zinc-300 bg-white hover:border-zinc-400"
            }`}
          >
            <input
              type="radio"
              name="opsi_pengiriman"
              value="kurir"
              checked={opsiPengiriman === "kurir"}
              disabled={!canKurir}
              onChange={() => setOpsiPengiriman("kurir")}
              className="mt-0.5 h-4 w-4 accent-zinc-950"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className={`font-medium ${canKurir ? "text-zinc-900" : "text-zinc-400"}`}>
                  Kurir Platform
                </span>
                {canKurir && ongkir && (
                  <span className="text-xs font-semibold text-zinc-900">
                    +{formatRupiah(ongkir.ongkirFinal)}
                  </span>
                )}
              </div>
              <p className={`mt-0.5 text-xs ${canKurir ? "text-zinc-500" : "text-zinc-400"}`}>
                Diantar kurir resmi sampai ke alamat tujuan kamu di Surabaya.
              </p>
            </div>
          </label>

          {!buyerAddressComplete && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              <Link href="/profil" className="font-semibold underline hover:text-amber-950">
                Lengkapi alamat &amp; titik lokasi domisili di profil
              </Link>{" "}
              untuk mengaktifkan pengiriman Kurir Platform.
            </div>
          )}
          {buyerAddressComplete && (product.lat == null || product.lng == null) && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              Titik lokasi penjual belum tersedia, pengiriman Kurir Platform belum dapat digunakan pada produk ini.
            </div>
          )}

          {opsiPengiriman === "kurir" && jarakKm != null && ongkir != null && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-zinc-700">
              <span>
                Estimasi jarak <strong>{jarakKm.toFixed(2)} km</strong> · Berat{" "}
                <strong>{product.berat_kg} kg</strong>
              </span>
              <span className="shrink-0 text-sm font-semibold text-zinc-900">
                Ongkir {formatRupiah(ongkir.ongkirFinal)}
              </span>
            </div>
          )}
        </div>

        {/* Rincian Total Pembayaran */}
        <div className="space-y-2.5 rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs sm:text-sm text-zinc-600">
            <span>Harga Barang</span>
            <span>{formatRupiah(product.harga_jual)}</span>
          </div>
          <div className="flex items-center justify-between text-xs sm:text-sm text-zinc-600">
            <span>Biaya Pengiriman ({opsiPengiriman === "cod" ? "COD" : "Kurir Platform"})</span>
            <span>
              {opsiPengiriman === "kurir" && ongkir
                ? formatRupiah(ongkir.ongkirFinal)
                : "Gratis"}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-zinc-200 pt-2.5">
            <span className="text-sm font-medium text-zinc-900">Total Pembayaran</span>
            <span className="text-lg sm:text-xl font-semibold text-zinc-950">
              {formatRupiah(totalHarga)}
            </span>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            {error}
          </div>
        )}

        {/* Tombol Aksi */}
        <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-800 disabled:opacity-70 cursor-pointer"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>Membuat pesanan...</span>
              </>
            ) : (
              <>
                <span>Buat Pesanan</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </>
            )}
          </button>
          <Link
            href={`/produk/${product.id}`}
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-zinc-300 px-6 py-3.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}
