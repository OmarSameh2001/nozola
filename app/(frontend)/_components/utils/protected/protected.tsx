"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/auth";
import LoadingPage from "../loading/loading";
import { UserRole } from "../../../_dto/user";

export default function ProtectedRoute({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: UserRole[];
}) {
  const { token, isLoading, role } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!token) {
      router.replace("/user/login");
      return;
    }
    if (roles && role && !roles.includes(role)) {
      router.replace("/");
    }
  }, [isLoading, token, role, roles, router]);

  if (isLoading) return <LoadingPage />;
  if (!token) return null;
  if (roles && role && !roles.includes(role)) return null;
  return <>{children}</>;
}

export function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute roles={["admin"]}>{children}</ProtectedRoute>;
}

export function ProtectedOwnerRoute({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute roles={["owner", "admin"]}>{children}</ProtectedRoute>;
}

export function NonProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && token) router.replace("/");
  }, [isLoading, token, router]);

  if (isLoading) return <LoadingPage />;
  if (token) return null;
  return <>{children}</>;
}
