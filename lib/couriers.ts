import type { SupabaseClient } from "@supabase/supabase-js";
import type { CourierRow, OrderStatus } from "@/lib/types/database";
import { formatRupiah } from "@/lib/pricing";
import { normalizeIndonesianPhoneForWhatsApp } from "@/lib/whatsapp";

export const DEFAULT_PRESET_COURIERS: CourierRow[] = [
  {
    id: "preset-kurir-1",
    nama_kurir: "Kurir Andi (Surabaya Timur)",
    no_hp: "081234567801",
    area_tugas: "Sukolilo, Mulyorejo, Gubeng",
    aktif: true,
    created_at: "",
  },
  {
    id: "preset-kurir-2",
    nama_kurir: "Kurir Budi (Surabaya Pusat/Selatan)",
    no_hp: "081234567802",
    area_tugas: "Wonokromo, Tegalsari, Ketintang",
    aktif: true,
    created_at: "",
  },
  {
    id: "preset-kurir-3",
    nama_kurir: "Kurir Citra (Surabaya Barat/Utara)",
    no_hp: "081234567803",
    area_tugas: "Lakarsantri, Sambikerep, Wiyung",
    aktif: true,
    created_at: "",
  },
];

export function isPresetCourierId(id: string | null | undefined): boolean {
  return Boolean(id && id.startsWith("preset-"));
}

/**
 * Fetches couriers from Supabase `couriers` table without throwing if the
 * migration hasn't been executed yet.
 */
export async function fetchCouriersSafe(
  supabase: SupabaseClient
): Promise<{ couriers: CourierRow[]; tableMissing: boolean }> {
  const { data, error } = await supabase
    .from("couriers")
    .select("*")
    .order("nama_kurir", { ascending: true });

  if (error) {
    const msg = error.message.toLowerCase();
    const tableMissing =
      msg.includes("does not exist") ||
      msg.includes("schema cache") ||
      error.code === "42P01" ||
      error.code === "PGRST205";
    return { couriers: [], tableMissing };
  }

  return {
    couriers: (data as CourierRow[]) ?? [],
    tableMissing: false,
  };
}

export interface AssignCourierParams {
  orderId: string;
  adminId: string;
  courierId: string | null;
  courierName: string;
  courierPhone: string;
  currentStatus: OrderStatus;
  advanceToDijemput?: boolean;
}

export interface AssignCourierResult {
  error: string | null;
  schemaMissing: boolean;
  updates?: {
    kurir_id: string | null;
    kurir_nama: string;
    kurir_no_hp: string;
    kurir_ditugaskan_at: string;
    status?: OrderStatus;
  };
}

/**
 * Assigns a courier to an order, optionally advancing status from "Dibayar" to "Dijemput",
 * and writes an audit entry to `activity_logs`.
 */
export async function assignCourierToOrder(
  supabase: SupabaseClient,
  params: AssignCourierParams
): Promise<AssignCourierResult> {
  const now = new Date().toISOString();
  const shouldAdvance =
    Boolean(params.advanceToDijemput) && params.currentStatus === "Dibayar";

  const persistedCourierId = isPresetCourierId(params.courierId)
    ? null
    : params.courierId;

  const updates: {
    kurir_id: string | null;
    kurir_nama: string;
    kurir_no_hp: string;
    kurir_ditugaskan_at: string;
    status?: OrderStatus;
  } = {
    kurir_id: persistedCourierId,
    kurir_nama: params.courierName.trim(),
    kurir_no_hp: params.courierPhone.trim(),
    kurir_ditugaskan_at: now,
    ...(shouldAdvance ? { status: "Dijemput" as OrderStatus } : {}),
  };

  const { error } = await supabase
    .from("orders")
    .update(updates)
    .eq("id", params.orderId);

  if (error) {
    const msg = error.message.toLowerCase();
    const schemaMissing =
      msg.includes("column") ||
      msg.includes("schema cache") ||
      error.code === "42703" ||
      error.code === "PGRST204";
    return { error: error.message, schemaMissing };
  }

  const logAction = shouldAdvance
    ? `Menugaskan kurir ${updates.kurir_nama} (${updates.kurir_no_hp}) & mengubah status menjadi Dijemput untuk order #${params.orderId.slice(0, 8)}`
    : `Menugaskan kurir ${updates.kurir_nama} (${updates.kurir_no_hp}) untuk order #${params.orderId.slice(0, 8)}`;

  await supabase.from("activity_logs").insert({
    admin_id: params.adminId,
    order_id: params.orderId,
    aksi: logAction,
    timestamp: now,
  });

  return { error: null, schemaMissing: false, updates };
}

export function buildCourierWhatsAppLink({
  courierPhone,
  courierName,
  orderId,
  namaBarang,
  sellerName,
  sellerPhone,
  sellerAddress,
  buyerName,
  buyerPhone,
  buyerAddress,
  ongkir,
  jarakKm,
}: {
  courierPhone: string;
  courierName: string;
  orderId: string;
  namaBarang: string;
  sellerName: string;
  sellerPhone: string;
  sellerAddress: string;
  buyerName: string;
  buyerPhone: string;
  buyerAddress: string;
  ongkir: number | null;
  jarakKm: number | null;
}): string {
  const message = [
    `Halo ${courierName}, ada tugas pengantaran BaranginAja:`,
    "",
    `ID Order: #${orderId.slice(0, 8)} (${orderId})`,
    `Barang: ${namaBarang}`,
    "",
    `[JEMPUT - PENJUAL]`,
    `Nama: ${sellerName}`,
    `No HP: ${sellerPhone}`,
    `Alamat: ${sellerAddress}`,
    "",
    `[ANTAR - PEMBELI]`,
    `Nama: ${buyerName}`,
    `No HP: ${buyerPhone}`,
    `Alamat: ${buyerAddress}`,
    "",
    `Jarak: ${jarakKm != null ? `${jarakKm} km` : "-"} | Ongkir: ${formatRupiah(ongkir ?? 0)}`,
    "",
    "Mohon konfirmasi setelah dijemput & diterima ya.",
  ].join("\n");

  const phone = normalizeIndonesianPhoneForWhatsApp(courierPhone);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
