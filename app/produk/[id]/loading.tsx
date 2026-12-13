export default function ProdukDetailLoading() {
  return (
    <div className="w-full bg-[#f0f0f0]">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <div className="mb-6 h-5 w-36 animate-pulse rounded bg-zinc-200" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 xl:col-span-7 rounded-3xl bg-white border border-zinc-200/80 p-4 sm:p-6">
            <div className="aspect-square w-full animate-pulse rounded-2xl bg-zinc-100" />
          </div>
          <div className="lg:col-span-6 xl:col-span-5 rounded-3xl bg-white border border-zinc-200/80 p-6 sm:p-8 space-y-4">
            <div className="h-4 w-24 animate-pulse rounded bg-zinc-100" />
            <div className="h-7 w-3/4 animate-pulse rounded bg-zinc-200" />
            <div className="h-8 w-1/2 animate-pulse rounded bg-zinc-200" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-zinc-100" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-zinc-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
