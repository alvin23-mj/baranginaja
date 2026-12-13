import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CheckoutForm } from "./checkout-form";

const CHECKOUT_STEPS = [
  {
    number: "01",
    title: "Pilih Opsi Pengiriman",
    desc: "Pilih COD / Ambil Sendiri (gratis ongkir) atau diantar Kurir Platform sesuai jarak alamatmu.",
  },
  {
    number: "02",
    title: "Selesaikan Pembayaran",
    desc: "Setelah membuat pesanan, barang ditahan untukmu sehingga tidak bisa dibeli pengguna lain.",
  },
  {
    number: "03",
    title: "Terima & Konfirmasi Barang",
    desc: "Dana baru diteruskan ke penjual setelah barang kamu terima dalam kondisi sesuai.",
  },
];

const CHECKOUT_PRODUCT_SELECT =
  "id, seller_id, nama_barang, harga_jual, berat_kg, foto_urls, lat, lng, status";

interface CheckoutProduct {
  id: string;
  seller_id: string;
  nama_barang: string;
  harga_jual: number;
  berat_kg: number;
  foto_urls: string[];
  lat: number | null;
  lng: number | null;
  status: string;
}

export default async function CheckoutPage({
  params,
}: PageProps<"/checkout/[id]">) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect(`/login?redirectTo=/checkout/${id}`);
  }

  const { data: productData } = await supabase
    .from("products")
    .select(CHECKOUT_PRODUCT_SELECT)
    .eq("id", id)
    .single();

  if (!productData) {
    redirect("/produk");
  }

  const product = productData as CheckoutProduct;

  if (product.seller_id === authUser.id) {
    redirect(`/produk/${id}?checkout_error=own_product`);
  }

  if (product.status !== "Tersedia") {
    redirect(`/produk/${id}?checkout_error=unavailable`);
  }

  const { data: buyerProfile } = await supabase
    .from("users")
    .select("alamat_kos, lat, lng")
    .eq("id", authUser.id)
    .single();

  const buyerAddressComplete = Boolean(
    buyerProfile?.alamat_kos && buyerProfile?.lat != null && buyerProfile?.lng != null
  );

  return (
    <div className="w-full bg-[#f0f0f0]">
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <Link
          href={`/produk/${id}`}
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Kembali ke Detail Produk
        </Link>

        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            Checkout Pesanan
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Selesaikan Pesananmu
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Pilih metode pengiriman yang kamu inginkan dan buat pesanan dengan perlindungan rekening bersama BaranginAja.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <CheckoutForm
              product={product}
              buyerId={authUser.id}
              buyerLat={buyerProfile?.lat ?? null}
              buyerLng={buyerProfile?.lng ?? null}
              buyerAddressComplete={buyerAddressComplete}
            />
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-normal text-zinc-900 tracking-tight">Tahapan Transaksi</h2>
              <p className="mt-1 text-sm text-zinc-500">Belanja mudah dan terjamin aman.</p>

              <div className="mt-5 space-y-4">
                {CHECKOUT_STEPS.map((step) => (
                  <div key={step.number} className="flex gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-400 bg-amber-100 text-[11px] font-bold text-amber-800">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-zinc-900">{step.title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h3 className="text-lg font-normal text-zinc-900 tracking-tight">
                Perlindungan Pembeli 100%
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Uang pembayaran tidak langsung dikirim ke penjual, melainkan diamankan oleh sistem BaranginAja hingga transaksi selesai.
              </p>
              <Link
                href="/panduan/keamanan-cod"
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
              >
                Panduan keamanan transaksi
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
