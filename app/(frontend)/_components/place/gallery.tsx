"use client";

import Image from "next/image";
import { useState } from "react";

export default function Gallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [active, setActive] = useState(0);
  if (!images?.length) {
    return (
      <div className="aspect-[16/9] rounded-xl bg-surface border border-border flex items-center justify-center text-5xl text-muted">
        🏛
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-border bg-background">
        <Image
          src={images[active]}
          alt={title}
          fill
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover"
          unoptimized
          priority
        />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {images.slice(0, 5).map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              className={`relative aspect-square rounded-lg overflow-hidden border ${
                i === active ? "border-primary" : "border-border"
              }`}
            >
              <Image
                src={src}
                alt={`${title} ${i + 1}`}
                fill
                sizes="100px"
                className="object-cover"
                unoptimized
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
