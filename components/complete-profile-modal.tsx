"use client";

import { useEffect, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isValidIndonesianPhone } from "@/lib/validation";
import { KECAMATAN_SURABAYA } from "@/lib/districts";
import type { District } from "@/lib/types/database";

const MapPickerModal = dynamic(
  () => import("@/components/map-picker-modal").then((mod) => mod.MapPickerModal),
  { ssr: false }
);

export interface IncompleteProfileData {
  id: string;
  nama_lengkap: string;
  no_hp: string;
  kecamatan_id: number | null;
  alamat_kos: string;
  lat: number | null;
  lng: number | null;
}

interface CompleteProfileModalProps {
  profile: IncompleteProfileData;
  districts: District[];
}

export function CompleteProfileModal({
  profile,
  districts,
}: CompleteProfileModalProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [completed, setCompleted] = useState(false);
  const [namaLengkap, setNamaLengkap] = useState(profile.nama_lengkap);
  const [noHp, setNoHp] = useState(profile.no_hp);
  const [districtId, setDistrictId] = useState(
    profile.kecamatan_id != null ? String(profile.kecamatan_id) : ""
  );
  const [alamatKos, setAlamatKos] = useState(profile.alamat_kos);
  const [lat, setLat] = useState<number | null>(profile.lat);
  const [lng, setLng] = useState<number | null>(profile.lng);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [errors, setErrors] = useState<{
    namaLengkap?: string;
    noHp?: string;
    districtId?: string;
    alamatKos?: string;
    location?: string;
    general?: string;
  }>({});

  const isHiddenRoute =
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register";

  const isVisible = !completed && !isHiddenRoute;

  useEffect(() => {
    if (!isVisible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isVisible]);

  if (!isVisible) {
    return null;
  }

  const districtList: { id: string | number; nama_kecamatan: string }[] =
    districts && districts.length > 0
      ? districts
      : KECAMATAN_SURABAYA.map((d) => ({
          id: d.id,
          nama_kecamatan: d.nama_kecamatan,
        }));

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
              const matched = districtList.find(
                (d) =>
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
      // Abaikan error reverse geocode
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
        setErrors((prev) => ({ ...prev, location: undefined }));
        await reverseGeocode(latitude, longitude);
        setLocating(false);
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Izin lokasi ditolak. Aktifkan izin lokasi atau pilih manual dari Maps."
            : "Gagal mengambil lokasi GPS. Coba lagi atau pilih manual dari Maps."
        );
        setLocating(false);
      }
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: typeof errors = {};
    if (!namaLengkap.trim()) {
      nextErrors.namaLengkap = "Nama lengkap wajib diisi.";
    }
    if (!noHp.trim()) {
      nextErrors.noHp = "No. HP WhatsApp wajib diisi.";
    } else if (!isValidIndonesianPhone(noHp)) {
      nextErrors.noHp =
        "Format no. HP tidak valid (contoh: 08xxxxxxxxxx atau +62xxxxxxxxxx).";
    }
    if (!districtId) {
      nextErrors.districtId = "Pilih kecamatan domisili Anda di Surabaya.";
    }
    if (!alamatKos.trim()) {
      nextErrors.alamatKos = "Alamat detail wajib diisi.";
    }
    if (lat == null || lng == null) {
      nextErrors.location =
        "Tentukan titik lokasi GPS melalui Ambil Lokasi Saya atau Pilih dari Maps.";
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
        alamat_kos: alamatKos.trim(),
        lat,
        lng,
      })
      .eq("id", profile.id);

    setLoading(false);

    if (error) {
      setErrors({ general: error.message });
      return;
    }

    setCompleted(true);
    router.refresh();
  }

  async function handleSignOut() {
    setLogoutLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setLogoutLoading(false);
    router.push("/login");
    router.refresh();
  }

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-1 transition-all ${
      hasError
        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500"
        : "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900"
    }`;

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="complete-profile-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      >
        <div className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-white border border-zinc-200/80 shadow-2xl p-6 sm:p-8">
          {/* Header */}
          <div className="mb-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700">
              Lengkapi Profil
            </p>
            <h2
              id="complete-profile-title"
              className="mt-1 text-xl sm:text-2xl font-normal tracking-tight text-zinc-950"
            >
              Lengkapi Data Profil Anda
            </h2>
            <p className="mt-1.5 text-sm text-zinc-500 leading-relaxed">
              Sebelum melanjutkan, lengkapi data diri, domisili Surabaya, dan titik lokasi agar estimasi ongkir dan transaksi dapat digunakan.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nama Lengkap */}
              <div>
                <label
                  htmlFor="modal-nama"
                  className="block text-sm font-medium text-zinc-700 mb-1.5"
                >
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  id="modal-nama"
                  type="text"
                  value={namaLengkap}
                  onChange={(e) => {
                    setNamaLengkap(e.target.value);
                    if (errors.namaLengkap) {
                      setErrors((prev) => ({ ...prev, namaLengkap: undefined }));
                    }
                  }}
                  placeholder="Contoh: Budi Santoso"
                  className={inputClass(Boolean(errors.namaLengkap))}
                />
                {errors.namaLengkap && (
                  <p className="mt-1 text-xs text-rose-600">{errors.namaLengkap}</p>
                )}
              </div>

              {/* No. HP */}
              <div>
                <label
                  htmlFor="modal-hp"
                  className="block text-sm font-medium text-zinc-700 mb-1.5"
                >
                  No. HP (WhatsApp Aktif) <span className="text-rose-500">*</span>
                </label>
                <input
                  id="modal-hp"
                  type="tel"
                  value={noHp}
                  onChange={(e) => {
                    setNoHp(e.target.value);
                    if (errors.noHp) {
                      setErrors((prev) => ({ ...prev, noHp: undefined }));
                    }
                  }}
                  placeholder="0812xxxxxxxx"
                  className={inputClass(Boolean(errors.noHp))}
                />
                {errors.noHp && (
                  <p className="mt-1 text-xs text-rose-600">{errors.noHp}</p>
                )}
              </div>
            </div>

            {/* Kecamatan Domisili */}
            <div>
              <label
                htmlFor="modal-kecamatan"
                className="block text-sm font-medium text-zinc-700 mb-1.5"
              >
                Kecamatan Domisili (Surabaya) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  id="modal-kecamatan"
                  value={districtId}
                  onChange={(e) => {
                    setDistrictId(e.target.value);
                    if (errors.districtId) {
                      setErrors((prev) => ({ ...prev, districtId: undefined }));
                    }
                  }}
                  className={`${inputClass(Boolean(errors.districtId))} appearance-none pr-10 cursor-pointer`}
                >
                  <option value="">-- Pilih Kecamatan Surabaya --</option>
                  {districtList.map((d) => (
                    <option key={d.id} value={d.id}>
                      Kec. {d.nama_kecamatan}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-zinc-500">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              {errors.districtId && (
                <p className="mt-1 text-xs text-rose-600">{errors.districtId}</p>
              )}
            </div>

            {/* Alamat Detail */}
            <div>
              <label
                htmlFor="modal-alamat"
                className="block text-sm font-medium text-zinc-700 mb-1.5"
              >
                Alamat Detail <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="modal-alamat"
                rows={2}
                value={alamatKos}
                onChange={(e) => {
                  setAlamatKos(e.target.value);
                  if (errors.alamatKos) {
                    setErrors((prev) => ({ ...prev, alamatKos: undefined }));
                  }
                }}
                placeholder="Nama jalan, nomor kos/rumah, patokan terdekat..."
                className={`${inputClass(Boolean(errors.alamatKos))} resize-y min-h-[72px]`}
              />
              {errors.alamatKos && (
                <p className="mt-1 text-xs text-rose-600">{errors.alamatKos}</p>
              )}
            </div>

            {/* Titik Lokasi GPS */}
            <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-zinc-800">
                  Titik Lokasi GPS <span className="text-rose-500">*</span>
                </span>
                {lat != null && lng != null ? (
                  <span className="inline-flex items-center rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                    ✓ GPS Tersimpan
                  </span>
                ) : (
                  <span className="text-xs text-zinc-400">Belum dipilih</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleAmbilLokasi}
                  disabled={locating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <svg className="h-4 w-4 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v3m0 14v3m10-10h-3M5 12H2m15.364-5.364l-2.121 2.121M8.757 15.243l-2.121 2.121m0-10.728l2.121 2.121m6.486 6.486l2.121 2.121M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{locating ? "Mendeteksi..." : "Ambil Lokasi Saya"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMapModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  <svg className="h-4 w-4 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                  <span>Pilih dari Maps</span>
                </button>
              </div>

              {lat != null && lng != null && (
                <p className="text-xs text-zinc-500">
                  Koordinat tersimpan: {lat.toFixed(6)}, {lng.toFixed(6)}
                </p>
              )}
              {locationError && (
                <p className="text-xs text-rose-600">{locationError}</p>
              )}
              {errors.location && (
                <p className="text-xs text-rose-600">{errors.location}</p>
              )}
            </div>

            {errors.general && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
                {errors.general}
              </div>
            )}

            {/* Tombol Aksi */}
            <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={handleSignOut}
                disabled={logoutLoading || loading}
                className="inline-flex items-center justify-center rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-60"
              >
                {logoutLoading ? "Keluar..." : "Keluar Akun"}
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors shadow-sm cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? "Menyimpan..." : "Simpan & Lanjutkan"}</span>
                {!loading && (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Render MapPickerModal sebagai sibling setelah modal profil agar selalu di atas */}
      <MapPickerModal
        isOpen={mapModalOpen}
        onClose={() => setMapModalOpen(false)}
        initialLat={lat}
        initialLng={lng}
        onSelectLocation={async (selectedLat, selectedLng, addressText) => {
          setLat(selectedLat);
          setLng(selectedLng);
          setLocationError(null);
          setErrors((prev) => ({ ...prev, location: undefined }));
          if (addressText) {
            setAlamatKos(addressText);
            setErrors((prev) => ({ ...prev, alamatKos: undefined }));
            const lowerAddr = addressText.toLowerCase();
            const matched = districtList.find((d) =>
              lowerAddr.includes(d.nama_kecamatan.toLowerCase())
            );
            if (matched) {
              setDistrictId(String(matched.id));
              setErrors((prev) => ({ ...prev, districtId: undefined }));
            }
          } else {
            await reverseGeocode(selectedLat, selectedLng);
          }
          setMapModalOpen(false);
        }}
      />
    </>
  );
}
