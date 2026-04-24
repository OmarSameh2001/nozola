"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import ProtectedRoute from "../../_components/utils/protected/protected";
import LoadingPage from "../../_components/utils/loading/loading";
import EmptyState from "../../_components/ui/empty";
import Pagination from "../../_components/ui/pagination";
import Button from "../../_components/ui/button";
import {
  FavoriteItem,
  fetchFavorites,
  removeFavorite,
} from "../../_services/favorites";
import { useToast } from "../../_components/utils/toast/toast";

export default function FavoritesPage() {
  const { push } = useToast();
  const [items, setItems] = useState<FavoriteItem[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = async (p: number) => {
    setItems(null);
    const data = await fetchFavorites(p, 12);
    setItems(data.items);
    setTotalPages(data.totalPages);
    setPage(p);
  };

  useEffect(() => {
    load(1).catch(() => setItems([]));
  }, []);

  const onRemove = async (id: string) => {
    try {
      await removeFavorite(id);
      push("Removed from favorites");
      await load(page);
    } catch {
      push("Could not remove", "error");
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-foreground mb-6">Favorites</h1>
        {items === null ? (
          <LoadingPage />
        ) : items.length === 0 ? (
          <EmptyState
            icon="♥"
            title="No favorites yet"
            description="Save venues you like to find them faster later."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((p) => {
                const cover = p.images?.[0] || p.logoUrl;
                return (
                  <div
                    key={p._id}
                    className="bg-surface border border-border rounded-xl overflow-hidden flex flex-col"
                  >
                    <Link
                      href={`/place/${p._id}`}
                      className="relative aspect-video bg-background"
                    >
                      {cover ? (
                        <Image
                          src={cover}
                          alt={p.name}
                          fill
                          sizes="(min-width:768px) 33vw, 100vw"
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-3xl text-muted">
                          🏛
                        </div>
                      )}
                    </Link>
                    <div className="p-4 flex items-center justify-between">
                      <Link
                        href={`/place/${p._id}`}
                        className="font-semibold text-foreground hover:text-primary"
                      >
                        {p.name}
                      </Link>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onRemove(p._id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
            <Pagination page={page} totalPages={totalPages} onPage={load} />
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}
