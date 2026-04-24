"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../utils/context/auth";
import ThemeToggle from "./theme-toggle";
import Button from "../ui/button";
import { logoutLocal } from "../../_services/auth";

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isOwner, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logoutLocal();
    logout();
    router.push("/");
  };

  const links = [
    { href: "/", label: "Discover" },
    ...(isOwner ? [{ href: "/owner/places", label: "My Venues" }] : []),
    ...(isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border glass">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-md bg-primary text-primary-foreground inline-flex items-center justify-center font-bold">
            N
          </span>
          <span className="font-semibold tracking-tight text-foreground">Nozola</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm text-muted hover:text-foreground transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <Link
                href="/user/profile"
                className="hidden sm:inline-flex items-center gap-2 text-sm text-foreground hover:text-primary px-3 h-9 rounded-lg border border-border"
              >
                <span className="h-6 w-6 rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center text-xs">
                  {user?.name?.charAt(0).toUpperCase() ?? "U"}
                </span>
                <span className="truncate max-w-[120px]">{user?.name}</span>
              </Link>
              <Button size="sm" variant="secondary" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/user/login">
                <Button size="sm" variant="ghost">
                  Sign in
                </Button>
              </Link>
              <Link href="/user/register">
                <Button size="sm">Sign up</Button>
              </Link>
            </>
          )}
          <button
            type="button"
            className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg border border-border"
            onClick={() => setOpen((v) => !v)}
            aria-label="Open menu"
          >
            ☰
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-surface">
          <nav className="flex flex-col px-4 py-3 gap-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm text-foreground py-2"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
