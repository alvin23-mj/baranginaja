import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/guards";
import { formatRupiah } from "@/lib/pricing";
import {
  ORDER_STATUS_CLASS,
  ORDER_STATUS_LABEL,
  expireHoldIfNeeded,
} from "@/lib/orders";
import {
  DUMMY_NOV_DEC_COMPLETED_ORDERS,
  DUMMY_NOV_DEC_ORDER_ROWS,
} from "@/lib/admin-dummy-data";
import type { AdminOrderListItem, OrderStatus } from "@/lib/types/database";
import { AdminFilters } from "./admin-filters";
import { type DashboardOrderProfitData } from "./dashboard-profit-chart";
import { AdminDashboardOverview } from "./dashboard-overview";
import { AdminPageHeader } from "./admin-page-header";
import { OrderCountdownBadge } from "@/components/order-countdown-badge";

const ORDER_STATUSES: OrderStatus[] = [
  "Menunggu Pembayaran",
  "Dibayar",
  "Dijemput",
  "Dalam Pengiriman",
  "Diterima",
  "Selesai",
  "Dibatalkan",
];

const ORDER_SELECT =
  "*, product:products(id, nama_barang, harga_input, harga_jual), buyer:users!buyer_id(id, nama_lengkap, no_hp)";

function paramStr(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export default async function AdminDashboardPage({
  searchParams,
}: PageProps<"/admin">) {
  const params = await searchParams;
  const supabase = await createClient();
  await requireAdmin(supabase, "/admin");

  const statusParam = paramStr(params.status);
  const status: OrderStatus | "" = ORDER_STATUSES.includes(
    statusParam as OrderStatus
  )
    ? (statusParam as OrderStatus)
    : "";
  const search = paramStr(params.q).toLowerCase();

  // Optimized Parallel Database Queries
  const [
    { data: ordersData },
    { count: ordersPending },
    { data: completedOrdersData },
    { data: pendingPayoutsData },
    { count: totalUsers },
    { count: totalSellers },
  ] = await Promise.all([
    // 1. Main order list (Recent 100 orders for ultra-fast rendering)
    supabase
      .from("orders")
      .select(ORDER_SELECT)
      .order("created_at", { ascending: false })
      .limit(100),

    // 2. Count pending orders
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "Menunggu Pembayaran"),

    // 3. Completed orders stats
    supabase
      .from("orders")
      .select("id, status, created_at, completed_at, total_harga, ongkir, opsi_pengiriman, product:products(harga_input, harga_jual)")
      .eq("status", "Selesai"),

    // 4. Pending payouts
    supabase
      .from("payouts")
      .select("id, nominal, status")
      .eq("status", "menunggu"),

    // 5. Total users count
    supabase
      .from("users")
      .select("id", { count: "exact", head: true }),

    // 6. Total sellers count
    supabase
      .from("users")
      .select("id", { count: "exact", head: true })
      .eq("is_seller", true),
  ]);

  const rawOrders = (ordersData as AdminOrderListItem[]) ?? [];

  // Fast Reconcile: Only run expireHoldIfNeeded for orders in "Menunggu Pembayaran" status
  const pendingHoldOrders = rawOrders.filter(
    (o) => o.status === "Menunggu Pembayaran"
  );
  if (pendingHoldOrders.length > 0) {
    await Promise.all(
      pendingHoldOrders.map((order) => expireHoldIfNeeded(supabase, order))
    );
  }

  const completedOrders = (completedOrdersData as unknown as DashboardOrderProfitData[]) ?? [];

  // Payout Stats
  const pendingPayouts = pendingPayoutsData ?? [];
  const pendingPayoutCount = pendingPayouts.length;
  const pendingPayoutNominal = pendingPayouts.reduce((sum, p) => sum + (p.nominal ?? 0), 0);

  // Filter Status & Search locally
  const baseOrders =
    rawOrders.length > 0 ? rawOrders : DUMMY_NOV_DEC_ORDER_ROWS;
  const isShowingDummyRows = rawOrders.length === 0;

  const statusFiltered = status
    ? baseOrders.filter((order) => order.status === status)
    : baseOrders;

  const orders = search
    ? statusFiltered.filter((order) => {
        const namaBarang = order.product?.nama_barang?.toLowerCase() ?? "";
        const namaBuyer = order.buyer?.nama_lengkap?.toLowerCase() ?? "";
        return namaBarang.includes(search) || namaBuyer.includes(search);
      })
    : statusFiltered;

  return (
    <div className="w-full px-4 sm:px-6 md:px-8 py-6">
      <AdminPageHeader
        title="Dashboard Admin"
        subtitle="Ringkasan performa platform, statistik keuangan, dan transaksi terbaru"
      />

      <AdminDashboardOverview
        realCompletedOrders={completedOrders}
        dummyCompletedOrders={DUMMY_NOV_DEC_COMPLETED_ORDERS}
        ordersPending={ordersPending ?? 0}
        pendingPayoutCount={pendingPayoutCount}
        pendingPayoutNominal={pendingPayoutNominal}
        totalSellers={totalSellers ?? 0}
        totalUsers={totalUsers ?? 0}
      />

      {/* ---- Order Table ---- */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
          Order Terbaru
        </h2>
        {isShowingDummyRows && (
          <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            Menampilkan Data Simulasi Nov–Des
          </span>
        )}
      </div>

      <AdminFilters />

      {orders.length === 0 ? (
        <p className="py-16 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Tidak ada order ditemukan.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-300">
              <tr>
                <th className="px-4 py-3">ID Order</th>
                <th className="px-4 py-3">Barang</th>
                <th className="px-4 py-3">Pembeli</th>
                <th className="px-4 py-3">Pengiriman</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Dibuat</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isDemoRow = order.id.startsWith("demo-");
                return (
                <tr
                  key={order.id}
                  className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/80 transition-colors dark:border-zinc-800/60 dark:hover:bg-zinc-800/40"
                >
                  <td className="px-4 py-3 font-mono">
                    {isDemoRow ? (
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                        {order.id}
                      </span>
                    ) : (
                      <Link
                        href={`/admin/order/${order.id}`}
                        className="font-semibold text-zinc-950 hover:underline dark:text-zinc-50"
                      >
                        {order.id.slice(0, 8)}
                      </Link>
                    )}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {order.product?.nama_barang ?? "Produk dihapus"}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {order.buyer?.nama_lengkap ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {order.opsi_pengiriman === "cod"
                      ? "COD / Ambil Sendiri"
                      : "Kurir Platform"}
                  </td>
                  <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {formatRupiah(order.total_harga)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1 items-start">
                      <span
                        className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_CLASS[order.status]}`}
                      >
                        {ORDER_STATUS_LABEL[order.status]}
                      </span>
                      {order.status === "Menunggu Pembayaran" && order.hold_expires_at && (
                        <OrderCountdownBadge holdExpiresAt={order.hold_expires_at} compact />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                    {new Date(order.created_at).toLocaleString("id-ID")}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
