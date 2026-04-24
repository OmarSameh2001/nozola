"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardBody } from "../ui/card";
import Badge from "../ui/badge";
import Button from "../ui/button";
import Modal from "../ui/modal";
import Pagination from "../ui/pagination";
import { Select, Textarea } from "../ui/input";
import EmptyState from "../ui/empty";
import { Spinner } from "../utils/loading/loading";
import {
  Report,
  ReportPlaceRef,
  ReportReporterRef,
  ReportStatus,
} from "../../_dto/report";
import { fetchAdminReports, resolveReport } from "../../_services/admin";
import { useToast } from "../utils/toast/toast";

const STATUS_VARIANT = {
  open: "warning" as const,
  resolved: "success" as const,
  dismissed: "muted" as const,
};

export default function ReportTable() {
  const { push } = useToast();
  const [items, setItems] = useState<Report[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState<ReportStatus | "">("open");

  const [target, setTarget] = useState<{
    report: Report;
    decision: "resolved" | "dismissed";
  } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async (p = 1) => {
    setItems(null);
    try {
      const data = await fetchAdminReports({
        page: p,
        limit: 20,
        status: status || undefined,
      });
      setItems(data.items);
      setTotalPages(data.totalPages);
      setPage(p);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const submit = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await resolveReport(target.report._id, {
        status: target.decision,
        note: note || undefined,
      });
      push(`Report ${target.decision}`, "success");
      setTarget(null);
      setNote("");
      await load(page);
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      push(e.response?.data?.error || "Failed", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:max-w-xs">
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as ReportStatus | "")}
        >
          <option value="">All</option>
          <option value="open">Open</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </Select>
      </div>

      {items === null ? (
        <Card>
          <CardBody className="flex items-center justify-center text-muted">
            <Spinner /> Loading…
          </CardBody>
        </Card>
      ) : items.length === 0 ? (
        <EmptyState title="No reports" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {items.map((r) => {
            const place =
              typeof r.place === "object" ? (r.place as ReportPlaceRef) : null;
            const reporter =
              typeof r.reporter === "object"
                ? (r.reporter as ReportReporterRef)
                : null;
            return (
              <Card key={r._id}>
                <CardBody>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={place ? `/place/${place._id}` : "#"}
                        className="font-semibold text-foreground hover:text-primary"
                      >
                        {place?.name || "Unknown venue"}
                      </Link>
                      <p className="text-xs text-muted">
                        Reported by {reporter?.name || "anonymous"}
                      </p>
                    </div>
                    <Badge variant={STATUS_VARIANT[r.status]}>{r.status}</Badge>
                  </div>
                  <div className="mt-3 text-sm">
                    <p className="font-medium">{r.reason}</p>
                    {r.details && (
                      <p className="text-muted whitespace-pre-line mt-1">
                        {r.details}
                      </p>
                    )}
                  </div>
                  {r.status === "open" && (
                    <div className="flex items-center gap-2 mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setTarget({ report: r, decision: "resolved" })
                        }
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setTarget({ report: r, decision: "dismissed" })
                        }
                      >
                        Dismiss
                      </Button>
                    </div>
                  )}
                  {r.resolutionNote && (
                    <p className="text-xs text-muted mt-3">
                      Note: {r.resolutionNote}
                    </p>
                  )}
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
        title={target?.decision === "resolved" ? "Resolve report" : "Dismiss report"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button onClick={submit} loading={busy}>
              Confirm
            </Button>
          </>
        }
      >
        <Textarea
          label="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </Modal>
    </div>
  );
}
