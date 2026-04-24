"use client";

import { useEffect, useState } from "react";
import { Card, CardBody } from "../ui/card";
import Badge from "../ui/badge";
import Pagination from "../ui/pagination";
import { Select } from "../ui/input";
import EmptyState from "../ui/empty";
import { Spinner } from "../utils/loading/loading";
import { AuditAction, AuditAdminRef, AuditLog } from "../../_dto/audit";
import { fetchAdminAudit } from "../../_services/admin";

const ACTIONS: AuditAction[] = [
  "user.ban",
  "user.unban",
  "place.approve",
  "place.reject",
  "place.ban",
  "place.unban",
  "report.resolve",
  "report.dismiss",
];

const ACTION_VARIANT: Record<AuditAction, "danger" | "success" | "warning" | "muted"> = {
  "user.ban": "danger",
  "user.unban": "success",
  "place.approve": "success",
  "place.reject": "warning",
  "place.ban": "danger",
  "place.unban": "success",
  "report.resolve": "success",
  "report.dismiss": "muted",
};

export default function AuditTable() {
  const [items, setItems] = useState<AuditLog[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [action, setAction] = useState<AuditAction | "">("");
  const [targetType, setTargetType] = useState<"user" | "place" | "report" | "">("");

  const load = async (p = 1) => {
    setItems(null);
    try {
      const data = await fetchAdminAudit({
        page: p,
        limit: 30,
        action: action || undefined,
        targetType: targetType || undefined,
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
  }, [action, targetType]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 max-w-lg gap-3">
        <Select
          value={action}
          onChange={(e) => setAction(e.target.value as AuditAction | "")}
        >
          <option value="">All actions</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Select>
        <Select
          value={targetType}
          onChange={(e) =>
            setTargetType(e.target.value as "user" | "place" | "report" | "")
          }
        >
          <option value="">All target types</option>
          <option value="user">user</option>
          <option value="place">place</option>
          <option value="report">report</option>
        </Select>
      </div>

      {items === null ? (
        <Card>
          <CardBody className="flex items-center justify-center text-muted">
            <Spinner /> Loading…
          </CardBody>
        </Card>
      ) : items.length === 0 ? (
        <EmptyState title="No audit entries" />
      ) : (
        <Card>
          <CardBody className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-background text-muted text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-2">When</th>
                  <th className="text-left px-4 py-2">Admin</th>
                  <th className="text-left px-4 py-2">Action</th>
                  <th className="text-left px-4 py-2">Target</th>
                  <th className="text-left px-4 py-2">Meta</th>
                </tr>
              </thead>
              <tbody>
                {items.map((a) => {
                  const admin =
                    typeof a.admin === "object" ? (a.admin as AuditAdminRef) : null;
                  return (
                    <tr key={a._id} className="border-t border-border align-top">
                      <td className="px-4 py-3 text-muted whitespace-nowrap">
                        {new Date(a.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{admin?.name ?? "—"}</div>
                        <div className="text-xs text-muted">{admin?.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={ACTION_VARIANT[a.action]}>{a.action}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs text-muted">{a.targetType}</div>
                        <div className="font-mono text-xs">{a.targetId}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted max-w-md">
                        {a.meta ? (
                          <pre className="whitespace-pre-wrap break-all">
                            {JSON.stringify(a.meta, null, 0)}
                          </pre>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardBody>
        </Card>
      )}
      <Pagination page={page} totalPages={totalPages} onPage={(p) => load(p)} />
    </div>
  );
}
