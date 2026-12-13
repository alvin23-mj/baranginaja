import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireSeller } from "@/lib/supabase/guards";
import type { Category } from "@/lib/types/database";
import { ProductForm } from "../product-form";

export default async function TambahProdukPage() {
  const supabase = await createClient();
  const { user, profile } = await requireSeller(supabase, "/jual/tambah");

  const { data: categories } = await supabase
    .from("categories")
    .select("id, nama_kategori")
    .order("nama_kategori", { ascending: true });

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-8 sm:py-10">
      <Link
        href="/jual"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
        Kembali ke Produk Saya
      </Link>

      <h1 className="mb-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
        Tambah Produk
      </h1>
      <p className="mb-7 text-sm text-zinc-500 dark:text-zinc-400">
        Isi detail produk yang ingin kamu jual.
      </p>

      <ProductForm
        mode="create"
        categories={(categories as Category[]) ?? []}
        sellerId={user.id}
        defaultLat={profile.lat}
        defaultLng={profile.lng}
      />
    </div>
  );
}
