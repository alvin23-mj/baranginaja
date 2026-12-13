import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireSeller } from "@/lib/supabase/guards";
import type { Category, ProductWithCategory } from "@/lib/types/database";
import { ProductForm } from "../../product-form";

export const metadata = {
  title: "Edit Produk - BaranginAja",
  description: "Ubah nama, harga, deskripsi, dan informasi barang jualanmu.",
};

export default async function EditProdukPage({
  params,
}: PageProps<"/jual/edit/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { user, profile } = await requireSeller(supabase, `/jual/edit/${id}`);

  const { data: product } = await supabase
    .from("products")
    .select("*, kategori:categories(id, nama_kategori)")
    .eq("id", id)
    .single();

  if (!product || product.seller_id !== user.id || product.status !== "Tersedia") {
    redirect("/jual?error=cannot-edit");
  }

  const { data: categories } = await supabase
    .from("categories")
    .select("id, nama_kategori")
    .order("nama_kategori", { ascending: true });

  return (
    <div className="w-full bg-[#f0f0f0]">
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <Link
          href="/jual"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Kembali ke Produk Saya
        </Link>

        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            Edit Barang
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl lg:text-[40px] font-normal tracking-tight text-zinc-950">
            Perbarui Detail Produk
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-zinc-500 leading-relaxed">
            Ubah nama barang, harga, foto, atau titik lokasi selama produk belum terjual.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <ProductForm
              mode="edit"
              product={product as ProductWithCategory}
              categories={(categories as Category[]) ?? []}
              sellerId={user.id}
              defaultLat={profile.lat}
              defaultLng={profile.lng}
            />
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-3xl bg-white border border-zinc-200/80 shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-normal text-zinc-900 tracking-tight">Catatan Perubahan</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Perubahan harga dan deskripsi langsung diterapkan di katalog begitu kamu klik <strong>Simpan Perubahan</strong>.
              </p>
              <Link
                href={`/produk/${id}`}
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-100"
              >
                Lihat Halaman Produk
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
