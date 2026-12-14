"use client";

import { BANK_OPTIONS } from "@/lib/constants";
import { isDigitsOnly } from "@/lib/validation";

export interface BankFieldsValue {
  noRekening: string;
  namaBank: string;
  namaBankLainnya: string;
  namaPemilikRekening: string;
}

export function BankFields({
  value,
  onChange,
  errors,
  idPrefix,
}: {
  value: BankFieldsValue;
  onChange: (value: BankFieldsValue) => void;
  errors: Partial<Record<keyof BankFieldsValue, string>>;
  idPrefix: string;
}) {
  const inputClass = (hasError?: boolean) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-1 transition-all ${
      hasError
        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500"
        : "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900"
    }`;

  const labelClass = "block text-sm font-medium text-zinc-700 mb-1.5";
  const errorClass = "mt-1.5 text-xs text-rose-600";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Nama Bank */}
        <div>
          <label htmlFor={`${idPrefix}_nama_bank`} className={labelClass}>
            Nama Bank / E-Wallet <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <select
              id={`${idPrefix}_nama_bank`}
              value={value.namaBank}
              onChange={(e) => onChange({ ...value, namaBank: e.target.value })}
              className={`${inputClass(Boolean(errors.namaBank))} appearance-none pr-11 cursor-pointer ${
                value.namaBank ? "" : "text-zinc-400"
              }`}
            >
              <option value="" disabled>
                Pilih bank / e-wallet
              </option>
              {BANK_OPTIONS.map((bank) => (
                <option key={bank} value={bank} className="text-zinc-900">
                  {bank}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-zinc-500">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          {errors.namaBank && <p className={errorClass}>{errors.namaBank}</p>}
        </div>

        {/* Nomor Rekening */}
        <div>
          <label htmlFor={`${idPrefix}_no_rekening`} className={labelClass}>
            Nomor Rekening / E-Wallet <span className="text-rose-500">*</span>
          </label>
          <input
            id={`${idPrefix}_no_rekening`}
            type="text"
            inputMode="numeric"
            placeholder="Contoh: 1234567890"
            value={value.noRekening}
            onChange={(e) => onChange({ ...value, noRekening: e.target.value })}
            className={inputClass(Boolean(errors.noRekening))}
          />
          {errors.noRekening && <p className={errorClass}>{errors.noRekening}</p>}
        </div>
      </div>

      {/* Nama Bank Lainnya */}
      {value.namaBank === "Lainnya" && (
        <div>
          <label htmlFor={`${idPrefix}_nama_bank_lainnya`} className={labelClass}>
            Sebutkan Nama Bank / Layanan Lain <span className="text-rose-500">*</span>
          </label>
          <input
            id={`${idPrefix}_nama_bank_lainnya`}
            type="text"
            placeholder="Contoh: Bank Jatim / Seabank"
            value={value.namaBankLainnya}
            onChange={(e) => onChange({ ...value, namaBankLainnya: e.target.value })}
            className={inputClass(Boolean(errors.namaBankLainnya))}
          />
          {errors.namaBankLainnya && <p className={errorClass}>{errors.namaBankLainnya}</p>}
        </div>
      )}

      {/* Nama Pemilik Rekening */}
      <div>
        <label htmlFor={`${idPrefix}_nama_pemilik_rekening`} className={labelClass}>
          Nama Pemilik Rekening <span className="text-rose-500">*</span>
        </label>
        <input
          id={`${idPrefix}_nama_pemilik_rekening`}
          type="text"
          placeholder="Sesuai buku tabungan / akun e-wallet"
          value={value.namaPemilikRekening}
          onChange={(e) => onChange({ ...value, namaPemilikRekening: e.target.value })}
          className={inputClass(Boolean(errors.namaPemilikRekening))}
        />
        {errors.namaPemilikRekening && (
          <p className={errorClass}>{errors.namaPemilikRekening}</p>
        )}
      </div>
    </div>
  );
}

export function validateBankFields(
  value: BankFieldsValue
): Partial<Record<keyof BankFieldsValue, string>> {
  const errors: Partial<Record<keyof BankFieldsValue, string>> = {};

  if (!value.namaBank) {
    errors.namaBank = "Pilih nama bank atau e-wallet.";
  }
  if (value.namaBank === "Lainnya" && !value.namaBankLainnya.trim()) {
    errors.namaBankLainnya = "Nama bank lainnya wajib diisi.";
  }
  if (!value.noRekening.trim()) {
    errors.noRekening = "Nomor rekening wajib diisi.";
  } else if (!isDigitsOnly(value.noRekening)) {
    errors.noRekening = "Nomor rekening hanya boleh berisi angka.";
  }
  if (!value.namaPemilikRekening.trim()) {
    errors.namaPemilikRekening = "Nama pemilik rekening wajib diisi.";
  }

  return errors;
}

export function resolveBankName(value: BankFieldsValue): string {
  return value.namaBank === "Lainnya" ? value.namaBankLainnya.trim() : value.namaBank;
}
