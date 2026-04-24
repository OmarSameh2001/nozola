import Link from "next/link";
import { ProtectedOwnerRoute } from "../_components/utils/protected/protected";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedOwnerRoute>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Owner dashboard</h1>
            <p className="text-sm text-muted">Manage your venues</p>
          </div>
          <nav className="flex items-center gap-2">
            <Link
              href="/owner/places"
              className="text-sm px-3 h-9 rounded-lg border border-border text-foreground hover:bg-surface inline-flex items-center"
            >
              My venues
            </Link>
            <Link
              href="/owner/places/new"
              className="text-sm px-3 h-9 rounded-lg bg-primary text-primary-foreground inline-flex items-center"
            >
              + New venue
            </Link>
          </nav>
        </div>
        {children}
      </div>
    </ProtectedOwnerRoute>
  );
}
