"use client";

import { useState } from "react";

export function ProductGallery({
  photos,
  alt,
}: {
  photos: string[];
  alt: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-zinc-100 text-sm text-zinc-400">
        Tanpa foto
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="aspect-square w-full overflow-hidden rounded-2xl bg-zinc-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photos[activeIndex]}
          alt={alt}
          className="h-full w-full object-cover"
        />
      </div>

      {photos.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {photos.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`aspect-square overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                index === activeIndex
                  ? "border-zinc-950 ring-2 ring-zinc-950/10"
                  : "border-zinc-200/80 opacity-75 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
