"use client";

import { useState } from "react";
import type { CourierRow, OrderStatus } from "@/lib/types/database";
import { createClient } from "@/lib/supabase/client";
import {
  assignCourierToOrder,
  buildCourierWhatsAppLink,
  type AssignCourierResult,
} from "@/lib/couriers";

interface CourierAssignBoxProps {
  orderId: string;
  orderStatus: OrderStatus;
  adminId: string;
  couriers: CourierRow[];
  assignedCourierId?: string | null;
  assignedCourierName?: string | null;
  assignedCourierPhone?: string | null;
  assignedAt?: string | null;
  whatsappContext: {
    namaBarang: string;
    sellerName: string;
    sellerPhone: string;
    sellerAddress: string;
    buyerName: string;
    buyerPhone: string;
    buyerAddress: string;
    ongkir: number | null;
    jarakKm: number | null;
  };
  onAssigned: (updates: NonNullable<AssignCourierResult["updates"]>) => void;
  onSchemaMissing?: () => void;
}

export function CourierAssignBox({
  orderId,
  orderStatus,
  adminId,
  couriers,
  assignedCourierId,
  assignedCourierName,
  assignedCourierPhone,
  assignedAt,
  whatsappContext,
  onAssigned,
  onSchemaMissing,
}: CourierAssignBoxProps) {
  const activeCouriers = couriers.filter((c) => c.aktif);
  const hasAssigned = Boolean(assignedCourierName);

  const [isEditing, setIsEditing] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>(
    assignedCourierId || ""
  );
  const [manualName, setManualName] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [advanceToDijemput, setAdvanceToDijemput] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const showAssignForm = !hasAssigned || isEditing;

  async function handleAssign() {
    setErrorMsg(null);

    let courierId: string | null = null;
    let courierName = "";
    let courierPhone = "";

    if (selectedOption === "manual") {
      courierName = manualName.trim();
      courierPhone = manualPhone.trim();
      if (!courierName || !courierPhone) {
        setErrorMsg("Isi nama dan nomor HP kurir terlebih dahulu.");
        return;
      }
    } else {
      const picked = couriers.find((c) => c.id === selectedOption);
      if (!picked) {
        setErrorMsg("Pilih kurir yang akan ditugaskan.");
        return;
      }
      courierId = picked.id;
      courierName = picked.nama_kurir;
      courierPhone = picked.no_hp;
    }

    setSaving(true);
    const supabase = createClient();
    const result = await assignCourierToOrder(supabase, {
      orderId,
      adminId,
      courierId,
      courierName,
      courierPhone,
      currentStatus: orderStatus,
      advanceToDijemput,
    });
    setSaving(false);

    if (result.error) {
      if (result.schemaMissing && onSchemaMissing) {
        onSchemaMissing();
      }
      setErrorMsg(
        result.schemaMissing
          ? "Kolom kurir belum ada di database. Jalankan SQL migration terlebih dahulu."
          : `Gagal menugaskan kurir: ${result.error}`
      );
      return;
    }

    if (result.updates) {
      onAssigned(result.updates);
      setIsEditing(false);
      setManualName("");
      setManualPhone("");
    }
  }

  function handleWhatsAppCourier() {
    if (!assignedCourierPhone || !assignedCourierName) {
      alert("Nomor HP kurir tidak tersedia.");
      return;
    }
    const url = buildCourierWhatsAppLink({
      courierPhone: assignedCourierPhone,
      courierName: assignedCourierName,
      orderId,
      ...whatsappContext,
    });
    window.open(url, "_blank");
  }

  if (orderStatus === "Dibatalkan") {
    return null;
  }

  if (!showAssignForm) {
    return (
      <div className="mt-3 rounded-lg border border-indigo-200/80 bg-indigo-50/60 p-2.5 text-xs dark:border-indigo-900/60 dark:bg-indigo-950/30">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              Kurir Bertugas
            </span>
            <p className="mt-0.5 font-bold text-zinc-950 dark:text-zinc-100 truncate">
              {assignedCourierName}
            </p>
            <p className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
              {assignedCourierPhone || "-"}
            </p>
            {assignedAt && (
              <p className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                Ditugaskan: {new Date(assignedAt).toLocaleString("id-ID")}
              </p>
            )}
          </div>
          {orderStatus !== "Selesai" && (
            <button
              suppressHydrationWarning
              type="button"
              onClick={() => {
                setSelectedOption(assignedCourierId || "");
                setIsEditing(true);
              }}
              className="shrink-0 rounded-md border border-indigo-200 bg-white px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-zinc-900 dark:text-indigo-300 dark:hover:bg-indigo-950"
            >
              Ganti
            </button>
          )}
        </div>

        {assignedCourierPhone && (
          <button
            suppressHydrationWarning
            type="button"
            onClick={handleWhatsAppCourier}
            className="mt-2 w-full flex items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700 transition-colors"
          >
            Kirim Info Tugas via WA Kurir
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-xs dark:border-amber-900/60 dark:bg-amber-950/30">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
          {hasAssigned ? "Ganti Kurir Bertugas" : "Deliver / Tugaskan Kurir"}
        </span>
        {hasAssigned && (
          <button
            suppressHydrationWarning
            type="button"
            onClick={() => {
              setIsEditing(false);
              setErrorMsg(null);
            }}
            className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            Batal
          </button>
        )}
      </div>

      <select
        suppressHydrationWarning
        value={selectedOption}
        onChange={(e) => {
          setSelectedOption(e.target.value);
          setErrorMsg(null);
        }}
        disabled={saving}
        className="w-full rounded-md border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-950 focus:border-zinc-500 focus:outline-hidden dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <option value="">-- Pilih Kurir Bertugas --</option>
        {activeCouriers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nama_kurir} ({c.no_hp}){c.area_tugas ? ` • ${c.area_tugas}` : ""}
          </option>
        ))}
        <option value="manual">+ Input Kurir Manual...</option>
      </select>

      {selectedOption === "manual" && (
        <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          <input
            suppressHydrationWarning
            type="text"
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            placeholder="Nama Kurir"
            className="w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <input
            suppressHydrationWarning
            type="text"
            value={manualPhone}
            onChange={(e) => setManualPhone(e.target.value)}
            placeholder="No. HP (08...)"
            className="w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      )}

      {orderStatus === "Dibayar" && (
        <label className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={advanceToDijemput}
            onChange={(e) => setAdvanceToDijemput(e.target.checked)}
            className="rounded border-zinc-300 text-zinc-900 dark:border-zinc-700"
          />
          <span>Sekaligus ubah status ke &ldquo;Dijemput&rdquo;</span>
        </label>
      )}

      {errorMsg && (
        <p className="mt-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
          {errorMsg}
        </p>
      )}

      <button
        suppressHydrationWarning
        type="button"
        onClick={handleAssign}
        disabled={saving || !selectedOption}
        className="mt-2 w-full rounded-md bg-zinc-950 px-3 py-1.5 text-xs font-bold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 transition-colors"
      >
        {saving ? "Menugaskan..." : "Tugaskan Kurir"}
      </button>
    </div>
  );
}
