"use client";

import { useEffect, useState } from "react";
import { fetchAdminStats } from "../../_services/admin";
import { AdminStats } from "../../_dto/audit";
import { Card, CardBody } from "../ui/card";
import { Spinner } from "../utils/loading/loading";

function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: number;
  hint?: string;
  accent?: "default" | "success" | "warning" | "danger" | "primary";
}) {
  const accentClass = {
    default: "text-foreground",
    success: "text-success",
    warning: "text-warning",
    danger: "text-danger",
    primary: "text-primary",
  }[accent || "default"];

  return (
    <Card>
      <CardBody>
        <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
        <p className={`text-3xl font-bold mt-1 ${accentClass}`}>{value}</p>
        {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
      </CardBody>
    </Card>
  );
}

export default function StatsCards() {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    fetchAdminStats().then(setStats).catch(() => setStats(null));
  }, []);

  if (!stats)
    return (
      <div className="text-muted text-sm flex items-center gap-2">
        <Spinner /> Loading stats…
      </div>
    );

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <StatCard label="Total users" value={stats.users.total} accent="primary" />
      <StatCard
        label="Active"
        value={stats.users.active}
        accent="success"
        hint={`${stats.users.banned} banned`}
      />
      <StatCard label="Owners" value={stats.users.owners} />
      <StatCard
        label="Pending venues"
        value={stats.places.pending}
        accent="warning"
      />
      <StatCard label="Approved venues" value={stats.places.approved} accent="success" />
      <StatCard label="Rejected" value={stats.places.rejected} />
      <StatCard label="Banned" value={stats.places.banned} accent="danger" />
      <StatCard label="Open reports" value={stats.reports.open} accent="danger" />
    </div>
  );
}
