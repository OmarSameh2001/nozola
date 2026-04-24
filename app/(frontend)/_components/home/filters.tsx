"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CATEGORY_LABEL, PlaceCategory } from "../../_dto/place";

const CATEGORIES: PlaceCategory[] = ["gaming", "sports", "cinema", "cafe", "other"];

export default function HomeFilters() {
  const sp = useSearchParams();
  const router = useRouter();

  const [q, setQ] = useState(sp.get("q") || "");
  const [debounced, setDebounced] = useState(q);
  const [openNow, setOpenNow] = useState(sp.get("openNow") === "true");
  const [category, setCategory] = useState<PlaceCategory | "">(
    (sp.get("category") as PlaceCategory) || "",
  );
  const [nearMe, setNearMe] = useState(false);
  const [coords, setCoords] = useState<{ lng: number; lat: number } | null>(() => {
    const lng = sp.get("lng");
    const lat = sp.get("lat");
    return lng && lat ? { lng: Number(lng), lat: Number(lat) } : null;
  });

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 400);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debounced) params.set("q", debounced);
    if (category) params.set("category", category);
    if (openNow) params.set("openNow", "true");
    if (coords) {
      params.set("lng", String(coords.lng));
      params.set("lat", String(coords.lat));
      params.set("radius", "10");
    }
    const qs = params.toString();
    router.replace(qs ? `/?${qs}` : "/", { scroll: false });
  }, [debounced, category, openNow, coords, router]);

  const useGeo = () => {
    if (!navigator.geolocation) return;
    setNearMe(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lng: pos.coords.longitude, lat: pos.coords.latitude });
        setNearMe(false);
      },
      () => setNearMe(false),
    );
  };

  const clearGeo = () => setCoords(null);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 bg-surface border border-border rounded-xl px-3 py-2 focus-within:border-primary transition-colors">
        <span className="text-muted">🔎</span>
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search venues, tags, descriptions…"
          className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted"
        />
      </div>

      <div className="flex items-center gap-2 overflow-x-auto scrollbar-thin">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={`px-3 h-8 rounded-full text-xs whitespace-nowrap border transition-colors ${
            category === ""
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-muted hover:text-foreground"
          }`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(category === c ? "" : c)}
            className={`px-3 h-8 rounded-full text-xs whitespace-nowrap border transition-colors ${
              category === c
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted hover:text-foreground"
            }`}
          >
            {CATEGORY_LABEL[c]}
          </button>
        ))}

        <span className="mx-1 h-5 w-px bg-border" />

        <button
          type="button"
          onClick={() => setOpenNow((v) => !v)}
          className={`px-3 h-8 rounded-full text-xs whitespace-nowrap border transition-colors ${
            openNow
              ? "bg-success/10 text-success border-success/30"
              : "border-border text-muted hover:text-foreground"
          }`}
        >
          🟢 Open now
        </button>
        {coords ? (
          <button
            type="button"
            onClick={clearGeo}
            className="px-3 h-8 rounded-full text-xs whitespace-nowrap border border-primary text-primary"
          >
            📍 Near me · clear
          </button>
        ) : (
          <button
            type="button"
            onClick={useGeo}
            disabled={nearMe}
            className="px-3 h-8 rounded-full text-xs whitespace-nowrap border border-border text-muted hover:text-foreground disabled:opacity-50"
          >
            {nearMe ? "Locating…" : "📍 Near me"}
          </button>
        )}
      </div>
    </div>
  );
}
