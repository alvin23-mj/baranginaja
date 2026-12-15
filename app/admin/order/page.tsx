import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/guards";
import { expireHoldIfNeeded } from "@/lib/orders";
import { DEFAULT_PRESET_COURIERS, fetchCouriersSafe } from "@/lib/couriers";
import {
  OrderManagementView,
  AdminOrderListItemFull,
} from "./order-management-view";

const ORDER_SELECT =
  "*, product:products(id, nama_barang, foto_urls, berat_kg, harga_input, harga_jual, kondisi, status, seller:users(id, nama_lengkap, no_hp, alamat_kos)), buyer:users!buyer_id(id, nama_lengkap, no_hp, alamat_kos)";

export default async function AdminOrderManagementPage() {
  const supabase = await createClient();
  const { user } = await requireAdmin(supabase, "/admin/order");

  const [
    { data: ordersData, error },
    { couriers, tableMissing },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select(ORDER_SELECT)
      .order("created_at", { ascending: false }),
    fetchCouriersSafe(supabase),
  ]);

  if (error) {
    console.error(
      "Gagal mengambil data orders:",
      JSON.stringify(error, null, 2),
      "| message:",
      error.message
    );
  }

  const rawOrders = (ordersData as unknown as AdminOrderListItemFull[]) ?? [];

  // Fast Reconcile: Only run expireHoldIfNeeded for pending payment orders
  const pendingHoldOrders = rawOrders.filter(
    (o) => o.status === "Menunggu Pembayaran"
  );
  const reconciledOrders =
    pendingHoldOrders.length > 0
      ? await Promise.all(
          pendingHoldOrders.map((order) => expireHoldIfNeeded(supabase, order))
        )
      : [];

  const reconciledMap = new Map(reconciledOrders.map((o) => [o.id, o]));
  const orders = rawOrders.map((o) => reconciledMap.get(o.id) ?? o);

  // Heal any products still stuck in "Dipesan" when all of their orders are "Dibatalkan"
  const activeProductIds = new Set(
    orders
      .filter((o) => o.status !== "Dibatalkan" && o.product_id)
      .map((o) => o.product_id)
  );
  const stuckProductIds = Array.from(
    new Set(
      orders
        .filter((o) => {
          const productStatus = (o.product as { status?: string } | null)?.status;
          return (
            o.status === "Dibatalkan" &&
            o.product_id &&
            productStatus === "Dipesan" &&
            !activeProductIds.has(o.product_id)
          );
        })
        .map((o) => o.product_id)
    )
  );
  if (stuckProductIds.length > 0) {
    await supabase
      .from("products")
      .update({ status: "Tersedia" })
      .in("id", stuckProductIds)
      .eq("status", "Dipesan");
  }

  const initialCouriers =
    tableMissing && couriers.length === 0 ? DEFAULT_PRESET_COURIERS : couriers;

  return (
    <OrderManagementView
      initialOrders={orders}
      initialCouriers={initialCouriers}
      initialCourierTableMissing={tableMissing}
      adminId={user.id}
    />
  );
}
