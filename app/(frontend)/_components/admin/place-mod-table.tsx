"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardBody } from "../ui/card";
import Badge from "../ui/badge";
import Button from "../ui/button";
import Modal from "../ui/modal";
import Pagination from "../ui/pagination";
import { Input, Select, Textarea } from "../ui/input";
import EmptyState from "../ui/empty";
import { Spinner } from "../utils/loading/loading";
import {
  CATEGORY_LABEL,
  Place,
  PlaceCategory,
  PlaceOwnerRef,
  PlaceStatus,
} from "../../_dto/place";
import {
  AdminPlaceQuery,
  fetchAdminPlaces,
  setPlaceStatus,
} from "../../_services/admin";
import { useToast } from "../utils/toast/toast";

const CATEGORIES: PlaceCategory[] = ["gaming", "sports", "cinema", "cafe", "other"];
const STATUSES: PlaceStatus[] = ["pending", "approved", "rejected", "banned"];

const STATUS_VARIANT = {
  pending: "warning" as const,
  approved: "success" as const,
  rejected: "danger" as const,
  banned: "danger" as const,
};

export default function PlaceModTable() {
  const { push } = useToast();
  const [items, setItems] = useState<Place[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<PlaceStatus | "">("pending");
  const [category, setCategory] = useState<PlaceCategory | "">("");

  const [target, setTarget] = useState<{
    place: Place;
    nextStatus: PlaceStatus;
  } | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async (p = 1, query: AdminPlaceQuery = {}) => {
    setItems(null);
    try {
      const data = await fetchAdminPlaces({ page: p, limit: 20, ...query });
      setItems(data.items);
      setTotalPages(data.totalPages);
      setPage(p);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    load(1, {
      q: q || undefined,
      status: status || undefined,
      category: category || undefined,
    });
  }, [q, status, category]);

  const submit = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await setPlaceStatus(target.place._id, {
        status: target.nextStatus,
        reason: reason || undefined,
      });
      push(`Status set to ${target.nextStatus}`, "success");
      setTarget(null);
      setReason("");
      await load(page, {
        q: q || undefined,
        status: status || undefined,
        category: category || undefined,
      });
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      push(e.response?.data?.error || "Action failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const requireReason =
    target?.nextStatus === "rejected" || target?.nextStatus === "banned";

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          placeholder="Search name or address…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as PlaceStatus | "")}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value as PlaceCategory | "")}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABEL[c]}
            </option>
          ))}
        </Select>
      </div>

      {items === null ? (
        <Card>
          <CardBody className="flex items-center justify-center text-muted">
            <Spinner /> Loading…
          </CardBody>
        </Card>
      ) : items.length === 0 ? (
        <EmptyState title="No venues match these filters" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {items.map((p) => {
            const owner = typeof p.owner === "object" ? (p.owner as PlaceOwnerRef) : null;
            return (
              <Card key={p._id}>
                <CardBody>
                  <div className="flex gap-4">
                    <div className="relative h-20 w-20 shrink-0 rounded-lg overflow-hidden bg-background border border-border">
                      {(p.logoUrl || p.images?.[0]) ? (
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
                          <Link
                            href={`/place/${p._id}`}
                            className="font-semibold text-foreground hover:text-primary"
                          >
                            {p.name}
                          </Link>
                          <p className="text-xs text-muted">
                            {CATEGORY_LABEL[p.category]}
                            {owner ? ` · owner: ${owner.name}` : ""}
                          </p>
                        </div>
                        <Badge variant={STATUS_VARIANT[p.status]}>{p.status}</Badge>
                      </div>
                      {p.statusReason && (
                        <p className="text-xs text-muted mt-2">
                          Reason: {p.statusReason}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        {p.status !== "approved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setTarget({ place: p, nextStatus: "approved" })
                            }
                          >
                            Approve
                          </Button>
                        )}
                        {p.status !== "rejected" && p.status !== "banned" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              setTarget({ place: p, nextStatus: "rejected" })
                            }
                          >
                            Reject
                          </Button>
                        )}
                        {p.status !== "banned" && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() =>
                              setTarget({ place: p, nextStatus: "banned" })
                            }
                          >
                            Ban
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPage={(p) => load(p)} />

      <Modal
        open={!!target}
        onClose={() => setTarget(null)}
        title={`Set status: ${target?.nextStatus}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={submit}
              loading={busy}
              disabled={requireReason && !reason.trim()}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted mb-3">
          {target?.place.name}
        </p>
        {requireReason ? (
          <Textarea
            label="Reason"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        ) : (
          <Textarea
            label="Reason (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        )}
      </Modal>
    </div>
  );
}
