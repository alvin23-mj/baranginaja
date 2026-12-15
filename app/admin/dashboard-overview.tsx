"use client";

import { useState, useMemo } from "react";
import { formatRupiah, calculateHargaJual } from "@/lib/pricing";
import {
  DashboardProfitChart,
  type DashboardOrderProfitData,
} from "./dashboard-profit-chart";

interface AdminDashboardOverviewProps {
  realCompletedOrders: DashboardOrderProfitData[];
  dummyCompletedOrders: DashboardOrderProfitData[];
  ordersPending: number;
  pendingPayoutCount: number;
  pendingPayoutNominal: number;
  totalSellers: number;
  totalUsers: number;
}

export function AdminDashboardOverview({
  realCompletedOrders,
  dummyCompletedOrders,
  ordersPending,
  pendingPayoutCount,
  pendingPayoutNominal,
  totalSellers,
  totalUsers,
}: AdminDashboardOverviewProps) {
  const [includeDummy, setIncludeDummy] = useState(true);

  const completedOrders = useMemo(
    () =>
      includeDummy
        ? [...realCompletedOrders, ...dummyCompletedOrders]
        : realCompletedOrders,
    [includeDummy, realCompletedOrders, dummyCompletedOrders]
  );

  const { totalMarkupProfit, totalOngkirProfit, totalPlatformProfit } =
    useMemo(() => {
      let markupSum = 0;
      let ongkirSum = 0;

      completedOrders.forEach((order) => {
        const hargaInput = order.product?.harga_input ?? 0;
        const hargaJual =
          order.product?.harga_jual ?? calculateHargaJual(hargaInput).hargaJual;
        const markup = Math.max(0, hargaJual - hargaInput);
        const ongkir =
          order.opsi_pengiriman === "kurir" ? (order.ongkir ?? 0) : 0;

        markupSum += markup;
        ongkirSum += ongkir;
      });

      return {
        totalMarkupProfit: markupSum,
        totalOngkirProfit: ongkirSum,
        totalPlatformProfit: markupSum + ongkirSum,
      };
    }, [completedOrders]);

  return (
    <>
      {/* ---- Top 4 Metric Cards ---- */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: KEUNTUNGAN PLATFORM */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              KEUNTUNGAN PLATFORM
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 font-bold text-sm shadow-2xs">
              $
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            {formatRupiah(totalPlatformProfit)}
          </p>
          <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
            MARKUP ({formatRupiah(totalMarkupProfit)}) + ONGKIR (
            {formatRupiah(totalOngkirProfit)})
          </p>
        </div>

        {/* Card 2: PESANAN PENDING WA */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              PESANAN PENDING WA
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            {ordersPending}
          </p>
          <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
            PERLU KONFIRMASI WA (HOLD 10 MNT)
          </p>
        </div>

        {/* Card 3: DAFTAR PAYOUT SELLER */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              DAFTAR PAYOUT SELLER
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            {pendingPayoutCount}
          </p>
          <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
            PENDING: {formatRupiah(pendingPayoutNominal)}
          </p>
        </div>

        {/* Card 4: TOTAL SELLER */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              TOTAL SELLER
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            {totalSellers}
          </p>
          <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">
            DARI TOTAL {totalUsers} MAHASISWA
          </p>
        </div>
      </div>

      {/* ---- Grafik Tren Keuntungan Platform Component ---- */}
      <DashboardProfitChart
        completedOrders={completedOrders}
        headerExtra={
          <button
            suppressHydrationWarning
            type="button"
            onClick={() => setIncludeDummy((prev) => !prev)}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              includeDummy
                ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                : "border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            }`}
            title="Alihkan tampilan data simulasi November–Desember"
          >
            {includeDummy ? "Simulasi Nov–Des: Aktif" : "Data Real Saja"}
          </button>
        }
      />
    </>
  );
}
