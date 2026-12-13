import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/pricing";
import { ORDER_STATUS_CLASS, ORDER_STATUS_LABEL, expireHoldIfNeeded } from "@/lib/orders";
import type { OrderListItem } from "@/lib/types/database";

const ORDER_SELECT = "*, product:products(id, nama_barang, foto_urls)";

export default async function PesananSayaPage() {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect("/login?redirectTo=/pesanan-saya");
  }

  const { data: ordersData } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("buyer_id", authUser.id)
    .order("created_at", { ascending: false });

  const orders = await Promise.all(
    ((ordersData as OrderListItem[]) ?? []).map((order) =>
      expireHoldIfNeeded(supabase, order)
    )
  );

  return (
    <div className="w-full bg-[#f0f0f0]">
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <Link
          href="/produk"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Kembali ke Katalog
        </Link>

        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            Transaksi Pembelian
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Pesanan Saya
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Pantau status pembayaran dan pengiriman barang yang sudah kamu pesan di BaranginAja.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-10">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-300 py-16 text-center px-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-base font-medium text-zinc-900">
                  Belum ada pesanan
                </p>
                <p className="mt-1 text-sm text-zinc-500">
                  Temukan barang bekas berkualitas dari sesama mahasiswa dan warga di Surabaya.
                </p>
              </div>
              <Link
                href="/produk"
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                <span>Mulai Belanja</span>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/order/${order.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-zinc-200/90 bg-white p-4 transition-all hover:border-zinc-400 hover:bg-zinc-50/50"
                >
                  <div className="h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                    {order.product?.foto_urls[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={order.product.foto_urls[0]}
                        alt={order.product.nama_barang}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                    <p className="truncate text-sm sm:text-base font-medium text-zinc-900">
                      {order.product?.nama_barang ?? "Produk dihapus"}
                    </p>
                    <p className="text-sm font-semibold text-zinc-950">
                      {formatRupiah(order.total_harga)}
                    </p>
                    <span
                      className={`mt-0.5 w-fit rounded-lg px-2.5 py-0.5 text-xs font-medium ${ORDER_STATUS_CLASS[order.status]}`}
                    >
                      {ORDER_STATUS_LABEL[order.status]}
                    </span>
                  </div>

                  <svg className="h-4 w-4 shrink-0 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
