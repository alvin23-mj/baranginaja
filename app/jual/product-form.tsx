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

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-1 transition-all ${
      hasError
        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500"
        : "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900"
    }`;

  const labelClass = "block text-sm font-medium text-zinc-700 mb-1.5";
  const errorClass = "mt-1.5 text-xs text-rose-600";

  const ChevronIcon = (
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-zinc-500">
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  );

  return (
    <>
      <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
              {mode === "create" ? "Detail Produk" : "Ubah Detail Produk"}
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              Isi formulir berikut agar barangmu segera tampil di katalog.
            </p>
          </div>

          {/* Nama Barang */}
          <div>
            <label htmlFor="nama_barang" className={labelClass}>
              Nama Barang <span className="text-rose-500">*</span>
            </label>
            <input
              id="nama_barang"
              type="text"
              placeholder="Contoh: Kipas Angin Miyako 16 inch"
              value={namaBarang}
              onChange={(e) => setNamaBarang(e.target.value)}
              className={inputClass(Boolean(errors.namaBarang))}
            />
            {errors.namaBarang && <p className={errorClass}>{errors.namaBarang}</p>}
          </div>

          {/* Kategori & Kondisi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="kategori_id" className={labelClass}>
                Kategori <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  id="kategori_id"
                  value={kategoriId}
                  onChange={(e) => setKategoriId(e.target.value)}
                  className={`${inputClass(Boolean(errors.kategoriId))} appearance-none pr-11 cursor-pointer ${
                    kategoriId ? "" : "text-zinc-400"
                  }`}
                >
                  <option value="" disabled>
                    Pilih kategori
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id} className="text-zinc-900">
                      {category.nama_kategori}
                    </option>
                  ))}
                </select>
                {ChevronIcon}
              </div>
              {errors.kategoriId && <p className={errorClass}>{errors.kategoriId}</p>}
            </div>

            <div>
              <label htmlFor="kondisi" className={labelClass}>
                Kondisi <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  id="kondisi"
                  value={kondisi}
                  onChange={(e) => setKondisi(e.target.value as ProductCondition)}
                  className={`${inputClass(Boolean(errors.kondisi))} appearance-none pr-11 cursor-pointer ${
                    kondisi ? "" : "text-zinc-400"
                  }`}
                >
                  <option value="" disabled>
                    Pilih kondisi
                  </option>
                  {KONDISI_OPTIONS.map((option) => (
                    <option key={option} value={option} className="text-zinc-900">
                      {option}
                    </option>
                  ))}
                </select>
                {ChevronIcon}
              </div>
              {errors.kondisi && <p className={errorClass}>{errors.kondisi}</p>}
            </div>
          </div>

          {/* Harga & Berat */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="harga_input" className={labelClass}>
                Harga Kamu <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm text-zinc-500">
                  Rp
                </span>
                <input
                  id="harga_input"
                  type="text"
                  inputMode="numeric"
                  placeholder="50.000"
                  value={hargaInputDisplay}
                  onChange={(e) => handleHargaChange(e.target.value)}
                  className={`${inputClass(Boolean(errors.hargaInput))} pl-11`}
                />
              </div>
              {errors.hargaInput && <p className={errorClass}>{errors.hargaInput}</p>}
            </div>

            <div>
              <label htmlFor="berat_kg" className={labelClass}>
                Berat <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="berat_kg"
                  type="number"
                  step={0.1}
                  min={0.1}
                  placeholder="0.5"
                  value={beratKg}
                  onChange={(e) => setBeratKg(e.target.value)}
                  className={`${inputClass(Boolean(errors.beratKg))} pr-12`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-sm text-zinc-500">
                  kg
                </span>
              </div>
              {errors.beratKg && <p className={errorClass}>{errors.beratKg}</p>}
            </div>
          </div>

          {hargaInput > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-zinc-700">
              <span>
                Harga kamu {formatRupiah(breakdown.hargaInput)} + biaya platform{" "}
                {Math.round(breakdown.markupRate * 100)}% ({formatRupiah(breakdown.markupAmount)})
              </span>
              <span className="shrink-0 text-sm font-semibold text-zinc-900">
                {formatRupiah(breakdown.hargaJual)}
              </span>
            </div>
          )}

          {/* Deskripsi */}
          <div>
            <label htmlFor="deskripsi" className={labelClass}>
              Deskripsi <span className="font-normal text-zinc-400">(opsional)</span>
            </label>
            <textarea
              id="deskripsi"
              rows={4}
              placeholder="Jelaskan kondisi, kelengkapan, lama pemakaian, atau minus barang secara detail di sini..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className={`${inputClass()} resize-y min-h-[100px]`}
            />
          </div>

          {/* Foto Produk */}
          <PhotoPicker
            existingUrls={existingUrls}
            onRemoveExisting={(url) => setExistingUrls((prev) => prev.filter((u) => u !== url))}
            newFiles={newFiles}
            onAddFiles={(files) => setNewFiles((prev) => [...prev, ...files])}
            onRemoveNewFile={(index) => setNewFiles((prev) => prev.filter((_, i) => i !== index))}
            error={errors.photos}
          />

          {/* Lokasi Penjual */}
          <div>
            <span className={labelClass}>Lokasi Penjual</span>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                suppressHydrationWarning
                type="button"
                onClick={handleAmbilLokasi}
                disabled={locating}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-60 cursor-pointer"
              >
                <svg className="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v3m0 14v3m10-10h-3M5 12H2m15 0a5 5 0 11-10 0 5 5 0 0110 0z" />
                </svg>
                {locating ? "Mengambil lokasi..." : "Ambil Lokasi Saya"}
              </button>
              <button
                suppressHydrationWarning
                type="button"
                onClick={() => setMapModalOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 cursor-pointer"
              >
                <svg className="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Pilih dari Maps
              </button>
            </div>
            {lat !== null && lng !== null && (
              <p className="mt-2 text-xs text-zinc-500">
                Koordinat tersimpan:{" "}
                <span className="font-mono text-zinc-700">
                  {lat.toFixed(6)}, {lng.toFixed(6)}
                </span>
              </p>
            )}
            {locationError && <p className={errorClass}>{locationError}</p>}
          </div>

          {errors.submit && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              {errors.submit}
            </div>
          )}

          {/* Tombol Aksi */}
          <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3.5 text-sm font-semibold text-white transition-all hover:bg-zinc-800 disabled:opacity-70 shadow-sm cursor-pointer"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <span>{mode === "create" ? "Simpan Produk" : "Simpan Perubahan"}</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => router.push("/jual")}
              className="w-full sm:w-auto rounded-xl border border-zinc-300 px-6 py-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              Batal
            </button>
          </div>
        </form>
      </div>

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
