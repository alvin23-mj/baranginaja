"use client";

import { useState, type FormEvent, useRef, useMemo, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Toast } from "@/components/toast";
import type { UserWithKampus } from "@/lib/types/database";
import {
  BankFields,
  resolveBankName,
  validateBankFields,
  type BankFieldsValue,
} from "./bank-fields";
import { FOTO_KTM_BUCKET, isValidFotoKtmFile, ALLOWED_FOTO_KTM_TYPES, MAX_FOTO_KTM_SIZE_BYTES } from "@/lib/supabase/storage";

const EMPTY_BANK_FIELDS: BankFieldsValue = {
  noRekening: "",
  namaBank: "",
  namaBankLainnya: "",
  namaPemilikRekening: "",
};

export function SellerSection({ user }: { user: UserWithKampus }) {
  const [isSeller, setIsSeller] = useState(user.is_seller);
  const [toast, setToast] = useState<string | null>(null);

  // Registration Form State
  const [modalValue, setModalValue] = useState<BankFieldsValue>(EMPTY_BANK_FIELDS);
  const [modalErrors, setModalErrors] = useState<Partial<Record<keyof BankFieldsValue, string>>>({});
  const [modalLoading, setModalLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // KTM Photo State
  const ktmInputRef = useRef<HTMLInputElement>(null);
  const [ktmFile, setKtmFile] = useState<File | null>(null);
  const [ktmError, setKtmError] = useState<string | null>(null);
  const ktmPreviewUrl = useMemo(() => ktmFile ? URL.createObjectURL(ktmFile) : null, [ktmFile]);

  useEffect(() => {
    return () => {
      if (ktmPreviewUrl) URL.revokeObjectURL(ktmPreviewUrl);
    };
  }, [ktmPreviewUrl]);

  // Edit Bank State (for existing sellers)
  const [bankValue, setBankValue] = useState<BankFieldsValue>({
    noRekening: user.no_rekening ?? "",
    namaBank: user.nama_bank ?? "",
    namaBankLainnya: "",
    namaPemilikRekening: user.nama_pemilik_rekening ?? "",
  });
  const [bankErrors, setBankErrors] = useState<Partial<Record<keyof BankFieldsValue, string>>>({});
  const [bankLoading, setBankLoading] = useState(false);
  const [bankToast, setBankToast] = useState<string | null>(null);
  const [isEditingBank, setIsEditingBank] = useState(!user.no_rekening && isSeller);

  function handleKtmSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setKtmError(null);
    const file = fileList[0];

    if (!isValidFotoKtmFile(file)) {
      setKtmError("Foto KTM harus berformat JPG/PNG/WEBP dan berukuran maksimal 5MB.");
      return;
    }
    setKtmFile(file);
  }

  function getExtension(type: string) {
    if (type === "image/png") return "png";
    if (type === "image/webp") return "webp";
    return "jpg";
  }

  async function handleRegisterSeller(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setKtmError(null);

    const nextErrors = validateBankFields(modalValue);
    setModalErrors(nextErrors);
    
    let hasError = Object.keys(nextErrors).length > 0;

    if (!ktmFile) {
      setKtmError("Foto KTM wajib diunggah.");
      hasError = true;
    }

    if (hasError) return;

    setModalLoading(true);
    const supabase = createClient();
    const namaBank = resolveBankName(modalValue);

    // Upload KTM Photo
    const ext = getExtension(ktmFile!.type);
    const fileName = `${user.id}-${Date.now()}.${ext}`;
    const { error: uploadError, data: uploadData } = await supabase.storage
      .from(FOTO_KTM_BUCKET)
      .upload(fileName, ktmFile!);

    if (uploadError) {
      setFormError("Gagal mengunggah foto KTM: " + uploadError.message);
      setModalLoading(false);
      return;
    }

    const { data: publicUrlData } = supabase.storage
      .from(FOTO_KTM_BUCKET)
      .getPublicUrl(uploadData.path);

    const { error } = await supabase
      .from("users")
      .update({
        no_rekening: modalValue.noRekening.trim(),
        nama_bank: namaBank,
        nama_pemilik_rekening: modalValue.namaPemilikRekening.trim(),
        foto_ktm: publicUrlData.publicUrl,
        is_seller: true,
      })
      .eq("id", user.id);

    setModalLoading(false);

    if (error) {
      setFormError("Gagal menyimpan data: " + error.message);
      return;
    }

    setBankValue({ ...modalValue, namaBank, namaBankLainnya: "" });
    setIsSeller(true);
    setIsEditingBank(false);
    setToast("Pendaftaran Penjual berhasil. Anda bisa menjual barang sekarang!");
  }

  async function handleBankSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateBankFields(bankValue);
    setBankErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setBankLoading(true);
    const supabase = createClient();
    const namaBank = resolveBankName(bankValue);
    const { error } = await supabase
      .from("users")
      .update({
        no_rekening: bankValue.noRekening.trim(),
        nama_bank: namaBank,
        nama_pemilik_rekening: bankValue.namaPemilikRekening.trim(),
      })
      .eq("id", user.id);
    setBankLoading(false);

    if (error) {
      setBankErrors({ noRekening: error.message });
      return;
    }

    setBankValue({ ...bankValue, namaBank, namaBankLainnya: "" });
    setIsEditingBank(false);
    setBankToast("Data rekening pencairan berhasil diperbarui.");
  }

  if (!isSeller) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
              Daftar Sebagai Penjual
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              Lengkapi data rekening pencairan dan unggah foto KTM aktif untuk mulai menjual barang di BaranginAja.
            </p>
          </div>

          <form onSubmit={handleRegisterSeller} className="space-y-5">
            <BankFields
              idPrefix="register"
              value={modalValue}
              onChange={setModalValue}
              errors={modalErrors}
            />

            <div className="space-y-2">
              <span className="block text-sm font-medium text-zinc-700">
                Foto KTM <span className="text-rose-500">*</span>
              </span>

              <div className="flex flex-wrap gap-4 items-center">
                {ktmPreviewUrl && (
                  <div className="relative h-24 w-36 overflow-hidden rounded-xl border border-zinc-300">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ktmPreviewUrl} alt="Preview KTM" className="h-full w-full object-cover" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => ktmInputRef.current?.click()}
                  className="flex h-24 w-36 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-zinc-300 bg-white text-xs text-zinc-500 transition-colors hover:border-zinc-900 hover:text-zinc-900 cursor-pointer"
                >
                  <span className="text-xl leading-none">+</span>
                  <span>{ktmFile ? "Ganti Foto KTM" : "Unggah Foto KTM"}</span>
                </button>
              </div>

              <input
                ref={ktmInputRef}
                type="file"
                accept={ALLOWED_FOTO_KTM_TYPES.join(",")}
                className="hidden"
                onChange={(e) => handleKtmSelected(e.target.files)}
              />

              <p className="text-xs text-zinc-400">
                Wajib mengunggah foto Kartu Tanda Mahasiswa (KTM) yang masih berlaku (JPG/PNG/WEBP, maks. 5MB).
              </p>

              {ktmError && <p className="text-xs text-rose-600">{ktmError}</p>}
            </div>

            {formError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                {formError}
              </div>
            )}

            <div className="pt-3">
              <button
                type="submit"
                disabled={modalLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
              >
                <span>{modalLoading ? "Mendaftarkan..." : "Aktifkan Akun Penjual"}</span>
                {!modalLoading && (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                )}
              </button>
            </div>
          </form>
        </div>
        {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
      </div>
    );
  }

  // View for already registered seller
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-zinc-100 pb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-normal text-zinc-900 tracking-tight">
                Rekening &amp; Akses Penjual
              </h2>
              <span className="inline-flex items-center rounded-lg border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                Penjual Aktif
              </span>
            </div>
            <p className="text-sm text-zinc-500 mt-1">
              Dana hasil penjualan produk akan dicairkan ke rekening atau e-wallet di bawah ini setelah pesanan selesai.
            </p>
          </div>
          {!isEditingBank && (
            <button
              type="button"
              onClick={() => setIsEditingBank(true)}
              className="shrink-0 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
            >
              Ubah Rekening
            </button>
          )}
        </div>

        {!isEditingBank ? (
          <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {bankValue.namaBank || user.nama_bank || "Bank / E-Wallet"}
              </span>
              <span className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                ✓ Aktif
              </span>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Nomor Rekening / E-Wallet</p>
              <p className="mt-0.5 text-lg sm:text-xl font-mono font-semibold tracking-wider text-zinc-950">
                {bankValue.noRekening || user.no_rekening}
              </p>
            </div>
            <div className="border-t border-zinc-200/80 pt-3 text-xs text-zinc-500">
              Atas Nama:{" "}
              <strong className="font-medium text-zinc-900">
                {bankValue.namaPemilikRekening || user.nama_pemilik_rekening}
              </strong>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBankSubmit} className="space-y-5">
            <BankFields
              idPrefix="bank"
              value={bankValue}
              onChange={setBankValue}
              errors={bankErrors}
            />
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="submit"
                disabled={bankLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-7 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-zinc-800 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <span>{bankLoading ? "Menyimpan..." : "Simpan Data Rekening"}</span>
                {!bankLoading && (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsEditingBank(false)}
                className="w-full sm:w-auto rounded-xl border border-zinc-300 px-6 py-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                Batal
              </button>
            </div>
          </form>
        )}
      </div>

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
      {bankToast && <Toast message={bankToast} onDismiss={() => setBankToast(null)} />}
    </div>
  );
}
