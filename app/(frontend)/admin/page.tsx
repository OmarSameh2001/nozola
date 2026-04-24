import StatsCards from "../_components/admin/stats-cards";

export default function AdminOverviewPage() {
  return (
    <div className="flex flex-col gap-6">
      <StatsCards />
      <div className="text-sm text-muted">
        Pick a tab above to manage users, venues, reports, or browse the audit log.
      </div>
    </div>
  );
}
