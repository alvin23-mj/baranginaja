"use client";

import { useState } from "react";
import type { CourierRow } from "@/lib/types/database";
import { createClient } from "@/lib/supabase/client";
import { isPresetCourierId } from "@/lib/couriers";

interface CourierManagementModalProps {
  open: boolean;
  onClose: () => void;
  couriers: CourierRow[];
  tableMissing: boolean;
  onCouriersChange: (nextCouriers: CourierRow[]) => void;
  onTableMissingChange: (missing: boolean) => void;
}

export function CourierManagementModal({
  open,
  onClose,
  couriers,
  tableMissing,
  onCouriersChange,
  onTableMissingChange,
}: CourierManagementModalProps) {
  const [namaKurir, setNamaKurir] = useState("");
  const [noHp, setNoHp] = useState("");
  const [areaTugas, setAreaTugas] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  async function handleAddCourier(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!namaKurir.trim() || !noHp.trim()) {
      setErrorMsg("Nama kurir dan nomor HP wajib diisi.");
      return;
    }

    setSubmitting(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("couriers")
      .insert({
        nama_kurir: namaKurir.trim(),
        no_hp: noHp.trim(),
        area_tugas: areaTugas.trim() || null,
        aktif: true,
      })
      .select("*")
      .single();

    setSubmitting(false);

    if (error) {
      const msg = error.message.toLowerCase();
      if (
        msg.includes("does not exist") ||
        msg.includes("schema cache") ||
        error.code === "42P01"
      ) {
        onTableMissingChange(true);
        setErrorMsg(
          "Tabel 'couriers' belum dibuat di Supabase. Jalankan file SQL migration terlebih dahulu."
        );
      } else {
        setErrorMsg(`Gagal menambah kurir: ${error.message}`);
      }
      return;
    }

    const created = data as CourierRow;
    const withoutPresets = couriers.filter((c) => !isPresetCourierId(c.id));
    onCouriersChange(
      [...withoutPresets, created].sort((a, b) =>
        a.nama_kurir.localeCompare(b.nama_kurir)
      )
    );
    onTableMissingChange(false);
    setNamaKurir("");
    setNoHp("");
    setAreaTugas("");
  }

  async function handleToggleActive(courier: CourierRow) {
    if (isPresetCourierId(courier.id)) {
      setErrorMsg("Kurir preset contoh tidak tersimpan di database. Jalankan SQL migration atau tambahkan kurir baru.");
      return;
    }

    setLoadingId(courier.id);
    setErrorMsg(null);
    const supabase = createClient();
    const nextAktif = !courier.aktif;

    const { error } = await supabase
      .from("couriers")
      .update({ aktif: nextAktif })
      .eq("id", courier.id);

    setLoadingId(null);

    if (error) {
      setErrorMsg(`Gagal memperbarui status kurir: ${error.message}`);
      return;
    }

    onCouriersChange(
      couriers.map((c) =>
        c.id === courier.id ? { ...c, aktif: nextAktif } : c
      )
    );
  }

  async function handleDeleteCourier(courier: CourierRow) {
    if (isPresetCourierId(courier.id)) return;
    if (!window.confirm(`Hapus kurir "${courier.nama_kurir}" dari daftar?`)) {
      return;
    }

    setLoadingId(courier.id);
    setErrorMsg(null);
    const supabase = createClient();

    const { error } = await supabase
      .from("couriers")
      .delete()
      .eq("id", courier.id);

    setLoadingId(null);

    if (error) {
      setErrorMsg(`Gagal menghapus kurir: ${error.message}`);
      return;
    }

    onCouriersChange(couriers.filter((c) => c.id !== courier.id));
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-backdrop"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 animate-modal-pop">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
              Kelola Daftar Kurir Internal
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Tambah atau atur kurir yang dapat ditugaskan pada order pengiriman kurir.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          {tableMissing && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              <p className="font-bold">Tabel database kurir belum aktif</p>
              <p className="mt-1">
                Daftar di bawah memakai kurir preset sementara. Jalankan SQL pada file{" "}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono dark:bg-amber-900/60">
                  supabase/migrations/20261214_add_couriers.sql
                </code>{" "}
                di Supabase SQL Editor agar kurir tersimpan permanen.
              </p>
            </div>
          )}

          {/* Add Courier Form */}
          <form
            onSubmit={handleAddCourier}
            className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-800/40 space-y-3"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
              Tambah Kurir Baru
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={namaKurir}
                onChange={(e) => setNamaKurir(e.target.value)}
                placeholder="Nama Kurir *"
                required
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <input
                type="text"
                value={noHp}
                onChange={(e) => setNoHp(e.target.value)}
                placeholder="No. HP / WA (08...) *"
                required
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <input
                type="text"
                value={areaTugas}
                onChange={(e) => setAreaTugas(e.target.value)}
                placeholder="Area Tugas (opsional)"
                className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            {errorMsg && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                {errorMsg}
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-zinc-950 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                {submitting ? "Menyimpan..." : "+ Tambah Kurir"}
              </button>
            </div>
          </form>

          {/* Existing Couriers List */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Daftar Kurir ({couriers.length})
            </p>
            {couriers.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
                Belum ada kurir terdaftar.
              </p>
            ) : (
              <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                {couriers.map((courier) => {
                  const isPreset = isPresetCourierId(courier.id);
                  const isBusy = loadingId === courier.id;
                  return (
                    <div
                      key={courier.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-zinc-950 dark:text-zinc-100">
                            {courier.nama_kurir}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              courier.aktif
                                ? "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                                : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                            }`}
                          >
                            {courier.aktif ? "Aktif" : "Nonaktif"}
                          </span>
                          {isPreset && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                              Preset
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-zinc-500 dark:text-zinc-400 font-mono">
                          {courier.no_hp}
                          {courier.area_tugas ? ` • ${courier.area_tugas}` : ""}
                        </p>
                      </div>

                      {!isPreset && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleActive(courier)}
                            className="rounded-md border border-zinc-300 bg-white px-2.5 py-1 font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                          >
                            {courier.aktif ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteCourier(courier)}
                            className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
