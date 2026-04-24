"use client";

import { useEffect, useState } from "react";
import { Card, CardBody } from "../ui/card";
import Badge from "../ui/badge";
import Button from "../ui/button";
import Modal from "../ui/modal";
import Pagination from "../ui/pagination";
import { Input, Select, Textarea } from "../ui/input";
import EmptyState from "../ui/empty";
import { Spinner } from "../utils/loading/loading";
import { User, UserRole, UserStatus } from "../../_dto/user";
import {
  AdminUserQuery,
  banUser,
  fetchAdminUsers,
} from "../../_services/admin";
import { useToast } from "../utils/toast/toast";

export default function UserTable() {
  const { push } = useToast();
  const [users, setUsers] = useState<User[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [status, setStatus] = useState<UserStatus | "">("");

  const [target, setTarget] = useState<User | null>(null);
  const [banReason, setBanReason] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async (p = 1, query: AdminUserQuery = {}) => {
    setUsers(null);
    try {
      const data = await fetchAdminUsers({ page: p, limit: 20, ...query });
      setUsers(data.items);
      setTotalPages(data.totalPages);
      setPage(p);
    } catch {
      setUsers([]);
    }
  };

  useEffect(() => {
    load(1, { q: q || undefined, role: role || undefined, status: status || undefined });
  }, [q, role, status]);

  const onBan = async () => {
    if (!target) return;
    setBusy(true);
    try {
      const next: UserStatus = target.status === "banned" ? "active" : "banned";
      await banUser(target._id, { status: next, reason: banReason || undefined });
      push(`User ${next === "banned" ? "banned" : "unbanned"}`, "success");
      setTarget(null);
      setBanReason("");
      await load(page);
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      push(e.response?.data?.error || "Action failed", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          placeholder="Search name or email…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Select value={role} onChange={(e) => setRole(e.target.value as UserRole | "")}>
          <option value="">All roles</option>
          <option value="user">User</option>
          <option value="owner">Owner</option>
          <option value="admin">Admin</option>
        </Select>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as UserStatus | "")}
        >
          <option value="">All status</option>
          <option value="active">Active</option>
          <option value="banned">Banned</option>
        </Select>
      </div>

      <Card>
        <CardBody className="p-0 overflow-x-auto">
          {users === null ? (
            <div className="p-6 flex items-center justify-center text-muted">
              <Spinner /> Loading…
            </div>
          ) : users.length === 0 ? (
            <EmptyState title="No users found" />
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-background text-muted text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-2">Name</th>
                  <th className="text-left px-4 py-2">Email</th>
                  <th className="text-left px-4 py-2">Role</th>
                  <th className="text-left px-4 py-2">Status</th>
                  <th className="text-left px-4 py-2">Joined</th>
                  <th className="text-right px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t border-border">
                    <td className="px-4 py-3 font-medium">{u.name}</td>
                    <td className="px-4 py-3 text-muted">{u.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant="primary">{u.type}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {u.status === "banned" ? (
                        <Badge variant="danger">Banned</Badge>
                      ) : (
                        <Badge variant="success">Active</Badge>
                      )}
                      {u.banReason && (
                        <p className="text-xs text-muted mt-1">{u.banReason}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.type !== "admin" && (
                        <Button
                          size="sm"
                          variant={u.status === "banned" ? "outline" : "danger"}
                          onClick={() => setTarget(u)}
                        >
                          {u.status === "banned" ? "Unban" : "Ban"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>

      <Pagination page={page} totalPages={totalPages} onPage={(p) => load(p)} />

      <Modal
        open={!!target}
        onClose={() => setTarget(null)}
        title={target?.status === "banned" ? "Unban user" : "Ban user"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={onBan} loading={busy}>
              {target?.status === "banned" ? "Unban" : "Ban"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted mb-3">
          {target?.status === "banned"
            ? `Restore access for ${target?.name}? Their venues will remain banned until you re-review them.`
            : `Ban ${target?.name}? Their approved venues will also be banned.`}
        </p>
        {target?.status !== "banned" && (
          <Textarea
            label="Reason (optional)"
            value={banReason}
            onChange={(e) => setBanReason(e.target.value)}
          />
        )}
      </Modal>
    </div>
  );
}
