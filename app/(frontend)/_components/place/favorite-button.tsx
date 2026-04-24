"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../utils/context/auth";
import {
  addFavorite,
  fetchFavorites,
  removeFavorite,
} from "../../_services/favorites";
import { useToast } from "../utils/toast/toast";
import Button from "../ui/button";

export default function FavoriteButton({ placeId }: { placeId: string }) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { push } = useToast();
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchFavorites(1, 100);
        if (!cancelled) {
          setActive(data.items.some((f) => f._id === placeId));
        }
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, placeId]);

  const onClick = async () => {
    if (!isAuthenticated) {
      router.push("/user/login");
      return;
    }
    setLoading(true);
    try {
      if (active) {
        await removeFavorite(placeId);
        setActive(false);
        push("Removed from favorites");
      } else {
        await addFavorite(placeId);
        setActive(true);
        push("Added to favorites", "success");
      }
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      push(e.response?.data?.error || "Action failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={active ? "primary" : "secondary"}
      size="md"
      onClick={onClick}
      loading={loading}
    >
      {active ? "♥ Saved" : "♡ Save"}
    </Button>
  );
}
