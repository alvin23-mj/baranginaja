"use client";

import { useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { isValidIndonesianPhone } from "@/lib/validation";
import { Toast } from "@/components/toast";
import { KECAMATAN_SURABAYA } from "@/lib/districts";
import type { Campus, District, UserWithKampus } from "@/lib/types/database";

const MapPickerModal = dynamic(
  () => import("@/components/map-picker-modal").then((mod) => mod.MapPickerModal),
  { ssr: false }
);

export function ProfileForm({
  user,
  districts,
  campuses,
}: {
  user: UserWithKampus;
  districts?: District[];
  campuses?: Campus[];
}) {
  const [namaLengkap, setNamaLengkap] = useState(user.nama_lengkap);
  const [noHp, setNoHp] = useState(user.no_hp);
  const [districtId, setDistrictId] = useState(
    String(user.kecamatan_id ?? user.kampus_id ?? "")
  );
  const [alamatKos, setAlamatKos] = useState(user.alamat_kos ?? "");
  const [lat, setLat] = useState<number | null>(user.lat);
  const [lng, setLng] = useState<number | null>(user.lng);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mapModalOpen, setMapModalOpen] = useState(false);

  const districtList: { id: string | number; nama_kecamatan: string }[] =
    districts && districts.length > 0
      ? districts
      : campuses && campuses.length > 0
      ? campuses.map((c) => ({ id: c.id, nama_kecamatan: c.nama_kampus }))
      : KECAMATAN_SURABAYA.map((d) => ({ id: d.id, nama_kecamatan: d.nama_kecamatan }));

  const [errors, setErrors] = useState<{ namaLengkap?: string; noHp?: string }>({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  async function reverseGeocode(latitude: number, longitude: number) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
        {
          headers: {
            "Accept-Language": "id,en",
          },
        }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.display_name) {
          setAlamatKos(data.display_name);

          if (data.address) {
            const rawDistrict = (
              data.address.suburb ||
              data.address.city_district ||
              data.address.town ||
              ""
            ).toLowerCase();
            if (rawDistrict) {
              const matched = districtList.find((d) =>
                rawDistrict.includes(d.nama_kecamatan.toLowerCase()) ||
                d.nama_kecamatan.toLowerCase().includes(rawDistrict)
              );
              if (matched) {
                setDistrictId(String(matched.id));
              }
            }
          }
        }
      }
    } catch {
      // Ignore geocode error
    }
  }

  function handleAmbilLokasi() {
    if (!navigator.geolocation) {
      setLocationError("Browser ini tidak mendukung geolocation.");
      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setLat(latitude);
        setLng(longitude);
        await reverseGeocode(latitude, longitude);
        setLocating(false);
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan browser."
            : "Gagal mengambil lokasi GPS. Coba lagi atau pilih manual dari Peta."
        );
        setLocating(false);
      }
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: { namaLengkap?: string; noHp?: string } = {};
    if (!namaLengkap.trim()) {
      nextErrors.namaLengkap = "Nama lengkap wajib diisi.";
    }
    if (!noHp.trim()) {
      nextErrors.noHp = "No. HP wajib diisi.";
    } else if (!isValidIndonesianPhone(noHp)) {
      nextErrors.noHp = "Format no. HP tidak valid (contoh: 08xxxxxxxxxx atau +62xxxxxxxxxx).";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const parsedDistrictId = Number(districtId);
    const { error } = await supabase
      .from("users")
      .update({
        nama_lengkap: namaLengkap.trim(),
        no_hp: noHp.trim(),
        kecamatan_id: isNaN(parsedDistrictId) ? null : parsedDistrictId,
        alamat_kos: alamatKos.trim() || null,
        lat,
        lng,
      })
      .eq("id", user.id);

    setLoading(false);

    if (error) {
      setErrors({ noHp: error.message });
      return;
    }

    setToast("Data profil Anda berhasil disimpan!");
  }

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-1 transition-all ${
      hasError
        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500"
        : "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900"
    }`;

  const labelClass = "block text-sm font-medium text-zinc-700 mb-1.5";
  const errorClass = "mt-1.5 text-xs text-rose-600";

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Nama Lengkap */}
          <div>
            <label htmlFor="nama_lengkap" className={labelClass}>
              Nama Lengkap <span className="text-rose-500">*</span>
            </label>
            <input
              id="nama_lengkap"
              type="text"
              placeholder="Contoh: Budi Santoso"
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              className={inputClass(Boolean(errors.namaLengkap))}
            />
            {errors.namaLengkap && (
              <p className={errorClass}>{errors.namaLengkap}</p>
            )}
          </div>

          {/* No HP */}
          <div>
            <label htmlFor="no_hp" className={labelClass}>
              No. HP (WhatsApp Aktif) <span className="text-rose-500">*</span>
            </label>
            <input
              id="no_hp"
              type="tel"
              placeholder="081234567890"
              value={noHp}
              onChange={(e) => setNoHp(e.target.value)}
              className={inputClass(Boolean(errors.noHp))}
            />
            {errors.noHp && <p className={errorClass}>{errors.noHp}</p>}
          </div>
        </div>

        {/* Kecamatan */}
        <div>
          <label htmlFor="kecamatan_id" className={labelClass}>
            Kecamatan Domisili (Surabaya) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <select
              id="kecamatan_id"
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className={`${inputClass()} appearance-none pr-11 cursor-pointer ${
                districtId ? "" : "text-zinc-400"
              }`}
            >
              <option value="" disabled>
                Pilih kecamatan di Surabaya
              </option>
              {districtList.map((district) => (
                <option key={district.id} value={district.id} className="text-zinc-900">
                  Kec. {district.nama_kecamatan}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-zinc-500">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Alamat Detail */}
        <div>
          <label htmlFor="alamat_kos" className={labelClass}>
            Alamat Detail <span className="font-normal text-zinc-400">(opsional, wajib untuk Kurir Platform)</span>
          </label>
          <textarea
            id="alamat_kos"
            rows={3}
            placeholder="Contoh: Jl. Keputih Tegal No. 42 (Dekat Kantin Utama)..."
            value={alamatKos}
            onChange={(e) => setAlamatKos(e.target.value)}
            className={`${inputClass()} resize-y min-h-[92px]`}
          />
        </div>

        {/* Titik Lokasi GPS (Sama persis dengan Lokasi Penjual di Jual Barang) */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-zinc-700">Titik Lokasi GPS</span>
            {lat !== null && lng !== null && (
              <span className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                ✓ GPS Tersimpan
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              suppressHydrationWarning
              type="button"
              onClick={handleAmbilLokasi}
              disabled={locating}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-60 cursor-pointer"
            >
              <svg className={`h-4 w-4 text-zinc-500 ${locating ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v3m0 14v3m10-10h-3M5 12H2m15 0a5 5 0 11-10 0 5 5 0 0110 0z" />
              </svg>
              {locating ? "Mendeteksi lokasi..." : "Ambil Lokasi Saya"}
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

        {/* Submit Button */}
        <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            suppressHydrationWarning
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
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <span>Simpan Perubahan Profil</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </>
            )}
          </button>
        </div>

        {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
      </form>

      <MapPickerModal
        isOpen={mapModalOpen}
        onClose={() => setMapModalOpen(false)}
        initialLat={lat}
        initialLng={lng}
        onSelectLocation={async (newLat, newLng, addressText) => {
          setLat(newLat);
          setLng(newLng);
          setLocationError(null);
          if (addressText) {
            setAlamatKos(addressText);
          } else {
            await reverseGeocode(newLat, newLng);
          }
        }}
      />
    </>
  );
}
