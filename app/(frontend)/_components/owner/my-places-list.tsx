"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardBody } from "../ui/card";
import Badge from "../ui/badge";
import Button from "../ui/button";
import EmptyState from "../ui/empty";
import { Spinner } from "../utils/loading/loading";
import { axiosInstance } from "../../_services/axios";
import { CATEGORY_LABEL, Place } from "../../_dto/place";
import { deletePlace } from "../../_services/places";
import { useToast } from "../utils/toast/toast";

const STATUS_VARIANT = {
  pending: "warning" as const,
  approved: "success" as const,
  rejected: "danger" as const,
  banned: "danger" as const,
};

export default function MyPlacesList() {
  const { push } = useToast();
  const [items, setItems] = useState<Place[] | null>(null);

  const load = async () => {
    try {
      const { data } = await axiosInstance.get<{ items: Place[] }>("/place/my");
      setItems(data.items);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onDelete = async (p: Place) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await deletePlace(p._id);
      push("Place deleted");
      await load();
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      push(e.response?.data?.error || "Delete failed", "error");
    }
  };

  if (!items)
    return (
      <div className="flex justify-center py-10 text-muted">
        <Spinner /> Loading…
      </div>
    );

  if (items.length === 0)
    return (
      <EmptyState
        icon="🏢"
        title="No venues yet"
        description="Create your first venue to start getting visitors."
        action={
          <Link href="/owner/places/new">
            <Button>Create a venue</Button>
          </Link>
        }
      />
    );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map((p) => (
        <Card key={p._id}>
          <CardBody>
            <div className="flex gap-4">
              <div className="relative h-20 w-20 shrink-0 rounded-lg overflow-hidden bg-background border border-border">
                {p.logoUrl || p.images?.[0] ? (
                  <Image
                    src={p.logoUrl || p.images?.[0] || ""}
                    alt={p.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl text-muted">
                    🏛
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground truncate">
                      {p.name}
                    </h3>
                    <p className="text-xs text-muted">
                      {CATEGORY_LABEL[p.category]}
                      {p.address ? ` · ${p.address}` : ""}
                    </p>
                  </div>
                  <Badge variant={STATUS_VARIANT[p.status]}>{p.status}</Badge>
                </div>
                {p.statusReason && (
                  <p className="text-xs text-muted mt-2">
                    Reason: {p.statusReason}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-3">
                  <Link href={`/place/${p._id}`}>
                    <Button size="sm" variant="secondary">
                      View
                    </Button>
                  </Link>
                  <Link href={`/owner/places/${p._id}/edit`}>
                    <Button size="sm" variant="outline">
                      Edit
                    </Button>
                  </Link>
                  <Button size="sm" variant="ghost" onClick={() => onDelete(p)}>
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
