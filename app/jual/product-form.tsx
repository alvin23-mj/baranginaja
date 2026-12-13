"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { PRODUCT_PHOTOS_BUCKET, getStoragePathFromPublicUrl } from "@/lib/supabase/storage";
import { calculateHargaJual, formatRupiah } from "@/lib/pricing";
import type { Category, ProductCondition, ProductWithCategory } from "@/lib/types/database";
import { PhotoPicker } from "./photo-picker";

const MapPickerModal = dynamic(
  () => import("@/components/map-picker-modal").then((mod) => mod.MapPickerModal),
  { ssr: false }
);

const KONDISI_OPTIONS: ProductCondition[] = [
  "Baru",
  "Bekas - Layak Pakai",
  "Bekas - Ada Cacat Minor",
];

interface FormErrors {
  namaBarang?: string;
  kategoriId?: string;
  kondisi?: string;
  hargaInput?: string;
  beratKg?: string;
  photos?: string;
  submit?: string;
}

function extensionForMime(type: string): string {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

export function ProductForm({
  mode,
  product,
  categories,
  sellerId,
  defaultLat,
  defaultLng,
}: {
  mode: "create" | "edit";
  product?: ProductWithCategory;
  categories: Category[];
  sellerId: string;
  defaultLat: number | null;
  defaultLng: number | null;
}) {
  const router = useRouter();

  const [namaBarang, setNamaBarang] = useState(product?.nama_barang ?? "");
  const [deskripsi, setDeskripsi] = useState(product?.deskripsi ?? "");
  const [kategoriId, setKategoriId] = useState(product?.kategori_id ?? "");
  const [kondisi, setKondisi] = useState<ProductCondition | "">(
    product?.kondisi ?? ""
  );
  const [hargaInput, setHargaInput] = useState<number>(product?.harga_input ?? 0);
  const [hargaInputDisplay, setHargaInputDisplay] = useState(
    product?.harga_input ? product.harga_input.toLocaleString("id-ID") : ""
  );
  const [beratKg, setBeratKg] = useState(
    product?.berat_kg !== undefined ? String(product.berat_kg) : ""
  );

  const [existingUrls, setExistingUrls] = useState<string[]>(product?.foto_urls ?? []);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const [lat, setLat] = useState<number | null>(product?.lat ?? defaultLat);
  const [lng, setLng] = useState<number | null>(product?.lng ?? defaultLng);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mapModalOpen, setMapModalOpen] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const breakdown = calculateHargaJual(hargaInput || 0);

  function handleHargaChange(raw: string) {
    const digits = raw.replace(/[^0-9]/g, "");
    const value = digits ? parseInt(digits, 10) : 0;
    setHargaInput(value);
    setHargaInputDisplay(value ? value.toLocaleString("id-ID") : "");
  }

  function handleAmbilLokasi() {
    if (!navigator.geolocation) {
      setLocationError("Browser ini tidak mendukung geolocation.");
      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setLocating(false);
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Izin lokasi ditolak. Aktifkan izin lokasi di browser."
            : "Gagal mengambil lokasi. Coba lagi."
        );
        setLocating(false);
      }
    );
  }

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};

    if (!namaBarang.trim()) {
      nextErrors.namaBarang = "Nama barang wajib diisi.";
    }
    if (!kategoriId) {
      nextErrors.kategoriId = "Pilih kategori.";
    }
    if (!kondisi) {
      nextErrors.kondisi = "Pilih kondisi barang.";
    }
    if (!hargaInput || hargaInput < 1_000) {
      nextErrors.hargaInput = "Harga minimal Rp 1.000.";
    }
    const beratValue = parseFloat(beratKg);
    if (!beratKg || isNaN(beratValue) || beratValue <= 0) {
      nextErrors.beratKg = "Berat wajib diisi dan lebih besar dari 0.";
    }
    if (existingUrls.length + newFiles.length < 1) {
      nextErrors.photos = "Tambahkan minimal 1 foto produk.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const uploadedUrls: string[] = [];
    for (const file of newFiles) {
      const path = `${sellerId}/${crypto.randomUUID()}.${extensionForMime(file.type)}`;
      const { error: uploadError } = await supabase.storage
        .from(PRODUCT_PHOTOS_BUCKET)
        .upload(path, file);

      if (uploadError) {
        setLoading(false);
        setErrors({ photos: `Gagal mengunggah foto: ${uploadError.message}` });
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from(PRODUCT_PHOTOS_BUCKET)
        .getPublicUrl(path);
      uploadedUrls.push(publicUrlData.publicUrl);
    }

    if (mode === "edit" && product) {
      const removedUrls = product.foto_urls.filter(
        (url) => !existingUrls.includes(url)
      );
      const removedPaths = removedUrls
        .map(getStoragePathFromPublicUrl)
        .filter((path): path is string => Boolean(path));
      if (removedPaths.length > 0) {
        await supabase.storage.from(PRODUCT_PHOTOS_BUCKET).remove(removedPaths);
      }
    }

    const fotoUrls = [...existingUrls, ...uploadedUrls];
    const { hargaJual } = calculateHargaJual(hargaInput);
    const beratKgValue = parseFloat(beratKg);

    if (mode === "create") {
      const { error } = await supabase.from("products").insert({
        seller_id: sellerId,
        nama_barang: namaBarang.trim(),
        deskripsi: deskripsi.trim() || null,
        kategori_id: kategoriId,
        kondisi,
        harga_input: hargaInput,
        harga_jual: hargaJual,
        berat_kg: beratKgValue,
        foto_urls: fotoUrls,
        lat,
        lng,
        status: "Tersedia",
      });

      setLoading(false);

      if (error) {
        setErrors({ submit: error.message });
        return;
      }

      router.push("/jual?created=1");
      return;
    }

    const { error } = await supabase
      .from("products")
      .update({
        nama_barang: namaBarang.trim(),
        deskripsi: deskripsi.trim() || null,
        kategori_id: kategoriId,
        kondisi,
        harga_input: hargaInput,
        harga_jual: hargaJual,
        berat_kg: beratKgValue,
        foto_urls: fotoUrls,
        lat,
        lng,
      })
      .eq("id", product!.id)
      .eq("seller_id", sellerId);

    setLoading(false);

    if (error) {
      setErrors({ submit: error.message });
      return;
    }

    router.push("/jual?updated=1");
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* SECTION 1: INFORMASI PRODUK */}
        <div>
          <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Informasi Produk
          </p>
          <div className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] divide-y divide-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:divide-zinc-800">
            {/* Nama barang */}
            <div
              className={`group flex items-center gap-3 px-4 min-h-[46px] transition-colors ${
                errors.namaBarang
                  ? "bg-red-50/70 dark:bg-red-950/20"
                  : "focus-within:bg-blue-50/30 dark:focus-within:bg-blue-950/10"
              }`}
            >
              <label
                htmlFor="nama_barang"
                className={`w-28 sm:w-32 shrink-0 text-[13px] font-medium transition-colors ${
                  errors.namaBarang
                    ? "text-red-600 dark:text-red-400"
                    : "text-zinc-500 group-focus-within:text-blue-600 dark:text-zinc-400 dark:group-focus-within:text-blue-400"
                }`}
              >
                Nama barang
              </label>
              <input
                id="nama_barang"
                type="text"
                placeholder="Contoh: Keyboard Mechanical"
                value={namaBarang}
                onChange={(e) => setNamaBarang(e.target.value)}
                className="h-11 flex-1 bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
              />
            </div>

            {/* Kategori */}
            <div
              className={`group flex items-center gap-3 px-4 min-h-[46px] transition-colors ${
                errors.kategoriId
                  ? "bg-red-50/70 dark:bg-red-950/20"
                  : "focus-within:bg-blue-50/30 dark:focus-within:bg-blue-950/10"
              }`}
            >
              <label
                htmlFor="kategori_id"
                className={`w-28 sm:w-32 shrink-0 text-[13px] font-medium transition-colors ${
                  errors.kategoriId
                    ? "text-red-600 dark:text-red-400"
                    : "text-zinc-500 group-focus-within:text-blue-600 dark:text-zinc-400 dark:group-focus-within:text-blue-400"
                }`}
              >
                Kategori
              </label>
              <select
                id="kategori_id"
                value={kategoriId}
                onChange={(e) => setKategoriId(e.target.value)}
                className={`h-11 flex-1 cursor-pointer bg-transparent text-sm outline-none dark:bg-zinc-900 ${
                  kategoriId
                    ? "text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                <option value="" disabled>
                  Pilih kategori
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id} className="text-zinc-950 dark:text-zinc-50">
                    {category.nama_kategori}
                  </option>
                ))}
              </select>
            </div>

            {/* Kondisi */}
            <div
              className={`group flex items-center gap-3 px-4 min-h-[46px] transition-colors ${
                errors.kondisi
                  ? "bg-red-50/70 dark:bg-red-950/20"
                  : "focus-within:bg-blue-50/30 dark:focus-within:bg-blue-950/10"
              }`}
            >
              <label
                htmlFor="kondisi"
                className={`w-28 sm:w-32 shrink-0 text-[13px] font-medium transition-colors ${
                  errors.kondisi
                    ? "text-red-600 dark:text-red-400"
                    : "text-zinc-500 group-focus-within:text-blue-600 dark:text-zinc-400 dark:group-focus-within:text-blue-400"
                }`}
              >
                Kondisi
              </label>
              <select
                id="kondisi"
                value={kondisi}
                onChange={(e) => setKondisi(e.target.value as ProductCondition)}
                className={`h-11 flex-1 cursor-pointer bg-transparent text-sm outline-none dark:bg-zinc-900 ${
                  kondisi
                    ? "text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                <option value="" disabled>
                  Pilih kondisi
                </option>
                {KONDISI_OPTIONS.map((option) => (
                  <option key={option} value={option} className="text-zinc-950 dark:text-zinc-50">
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {/* Deskripsi */}
            <div className="group flex items-start gap-3 px-4 py-3 transition-colors focus-within:bg-blue-50/30 dark:focus-within:bg-blue-950/10">
              <div className="w-28 sm:w-32 shrink-0 pt-0.5">
                <label
                  htmlFor="deskripsi"
                  className="block text-[13px] font-medium text-zinc-500 transition-colors group-focus-within:text-blue-600 dark:text-zinc-400 dark:group-focus-within:text-blue-400"
                >
                  Deskripsi
                </label>
                <span className="text-[11px] text-zinc-400 dark:text-zinc-500">Opsional</span>
              </div>
              <textarea
                id="deskripsi"
                rows={3}
                placeholder="Jelaskan kondisi, kelengkapan, atau minus barang..."
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                className="flex-1 resize-y bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
              />
            </div>
          </div>

          {(errors.namaBarang || errors.kategoriId || errors.kondisi) && (
            <div className="mt-1.5 flex flex-col gap-0.5 px-1">
              {errors.namaBarang && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.namaBarang}</p>
              )}
              {errors.kategoriId && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.kategoriId}</p>
              )}
              {errors.kondisi && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.kondisi}</p>
              )}
            </div>
          )}
        </div>

        {/* SECTION 2: HARGA & BERAT */}
        <div>
          <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Harga & Berat
          </p>
          <div className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] divide-y divide-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:divide-zinc-800">
            {/* Harga kamu */}
            <div
              className={`group flex items-center gap-3 px-4 min-h-[46px] transition-colors ${
                errors.hargaInput
                  ? "bg-red-50/70 dark:bg-red-950/20"
                  : "focus-within:bg-blue-50/30 dark:focus-within:bg-blue-950/10"
              }`}
            >
              <label
                htmlFor="harga_input"
                className={`w-28 sm:w-32 shrink-0 text-[13px] font-medium transition-colors ${
                  errors.hargaInput
                    ? "text-red-600 dark:text-red-400"
                    : "text-zinc-500 group-focus-within:text-blue-600 dark:text-zinc-400 dark:group-focus-within:text-blue-400"
                }`}
              >
                Harga kamu
              </label>
              <div className="flex flex-1 items-center gap-1.5">
                <span className="text-sm font-medium text-zinc-400 dark:text-zinc-500">Rp</span>
                <input
                  id="harga_input"
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={hargaInputDisplay}
                  onChange={(e) => handleHargaChange(e.target.value)}
                  className="h-11 w-full bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
                />
              </div>
            </div>

            {/* Berat */}
            <div
              className={`group flex items-center gap-3 px-4 min-h-[46px] transition-colors ${
                errors.beratKg
                  ? "bg-red-50/70 dark:bg-red-950/20"
                  : "focus-within:bg-blue-50/30 dark:focus-within:bg-blue-950/10"
              }`}
            >
              <label
                htmlFor="berat_kg"
                className={`w-28 sm:w-32 shrink-0 text-[13px] font-medium transition-colors ${
                  errors.beratKg
                    ? "text-red-600 dark:text-red-400"
                    : "text-zinc-500 group-focus-within:text-blue-600 dark:text-zinc-400 dark:group-focus-within:text-blue-400"
                }`}
              >
                Berat
              </label>
              <div className="flex flex-1 items-center gap-1.5">
                <input
                  id="berat_kg"
                  type="number"
                  step={0.1}
                  min={0.1}
                  placeholder="0.5"
                  value={beratKg}
                  onChange={(e) => setBeratKg(e.target.value)}
                  className="h-11 w-full bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
                />
                <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">kg</span>
              </div>
            </div>
          </div>

          {(errors.hargaInput || errors.beratKg) && (
            <div className="mt-1.5 flex flex-col gap-0.5 px-1">
              {errors.hargaInput && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.hargaInput}</p>
              )}
              {errors.beratKg && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.beratKg}</p>
              )}
            </div>
          )}

          {hargaInput > 0 && (
            <div className="mt-2.5 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-zinc-600 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-zinc-300">
              <span>
                Harga kamu {formatRupiah(breakdown.hargaInput)} + Markup {Math.round(breakdown.markupRate * 100)}% ({formatRupiah(breakdown.markupAmount)})
              </span>
              <span className="shrink-0 font-semibold text-blue-700 dark:text-blue-300">
                {formatRupiah(breakdown.hargaJual)}
              </span>
            </div>
          )}
        </div>

        {/* SECTION 3: FOTO PRODUK */}
        <div>
          <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Media
          </p>
          <div className="rounded-xl border border-zinc-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900">
            <PhotoPicker
              existingUrls={existingUrls}
              onRemoveExisting={(url) => setExistingUrls((prev) => prev.filter((u) => u !== url))}
              newFiles={newFiles}
              onAddFiles={(files) => setNewFiles((prev) => [...prev, ...files])}
              onRemoveNewFile={(index) => setNewFiles((prev) => prev.filter((_, i) => i !== index))}
              error={errors.photos}
            />
          </div>
        </div>

        {/* SECTION 4: LOKASI PENJUAL */}
        <div>
          <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Lokasi Penjual
          </p>
          <div className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] divide-y divide-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:divide-zinc-800">
            <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-zinc-100 dark:divide-zinc-800">
              <button
                suppressHydrationWarning
                type="button"
                onClick={handleAmbilLokasi}
                disabled={locating}
                className="flex h-11 flex-1 items-center justify-center gap-2 px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
              >
                <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {locating ? "Mengambil lokasi..." : "Ambil Lokasi Saya"}
              </button>
              <button
                suppressHydrationWarning
                type="button"
                onClick={() => setMapModalOpen(true)}
                className="flex h-11 flex-1 items-center justify-center gap-2 px-4 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50/60 dark:text-blue-400 dark:hover:bg-blue-950/30 cursor-pointer"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Pilih dari Maps</span>
              </button>
            </div>
            {lat !== null && lng !== null && (
              <div className="flex items-center justify-between bg-zinc-50/70 px-4 py-2.5 text-xs dark:bg-zinc-800/40">
                <span className="text-zinc-500 dark:text-zinc-400">Koordinat tersimpan</span>
                <span className="font-mono text-zinc-700 dark:text-zinc-300">
                  {lat.toFixed(6)}, {lng.toFixed(6)}
                </span>
              </div>
            )}
          </div>
          {locationError && (
            <p className="mt-1.5 px-1 text-xs text-red-600 dark:text-red-400">{locationError}</p>
          )}
        </div>

        {errors.submit && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {errors.submit}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="h-11 w-full rounded-xl bg-blue-600 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
        >
          {loading
            ? "Menyimpan..."
            : mode === "create"
              ? "Simpan Produk"
              : "Simpan Perubahan"}
        </button>
      </form>

    <MapPickerModal
      isOpen={mapModalOpen}
      onClose={() => setMapModalOpen(false)}
      initialLat={lat}
      initialLng={lng}
      onSelectLocation={(newLat, newLng) => {
        setLat(newLat);
        setLng(newLng);
        setLocationError(null);
      }}
    />
  </>
  );
}
