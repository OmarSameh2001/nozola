"use client";

import Link from "next/link";
import ProtectedRoute from "../../_components/utils/protected/protected";
import { Card, CardBody, CardHeader, CardTitle } from "../../_components/ui/card";
import Badge from "../../_components/ui/badge";
import { useAuth } from "../../_components/utils/context/auth";
import Button from "../../_components/ui/button";
import { resendVerifyEmail } from "../../_services/auth";
import { useToast } from "../../_components/utils/toast/toast";
import { useState } from "react";

export default function ProfilePage() {
  const { user } = useAuth();
  const { push } = useToast();
  const [resending, setResending] = useState(false);

  if (!user) return null;

  const resend = async () => {
    setResending(true);
    try {
      await resendVerifyEmail();
      push("Verification email sent", "success");
    } catch {
      push("Could not send verification", "error");
    } finally {
      setResending(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground inline-flex items-center justify-center text-2xl font-bold">
            {user.name?.charAt(0).toUpperCase() ?? "U"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{user.name}</h1>
            <p className="text-sm text-muted">{user.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="primary">{user.type}</Badge>
              {user.emailVerified ? (
                <Badge variant="success">Verified</Badge>
              ) : (
                <Badge variant="warning">Email not verified</Badge>
              )}
            </div>
          </div>
        </div>

        {!user.emailVerified && (
          <Card>
            <CardBody className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Verify your email</p>
                <p className="text-xs text-muted">
                  Confirm your email so we can keep you in the loop.
                </p>
              </div>
              <Button onClick={resend} loading={resending}>
                Resend
              </Button>
            </CardBody>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Quick links</CardTitle>
          </CardHeader>
          <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/user/favorites"
              className="rounded-lg border border-border p-4 hover:border-primary transition-colors"
            >
              <p className="font-medium">Favorites</p>
              <p className="text-xs text-muted">Places you saved</p>
            </Link>
            <Link
              href="/user/settings"
              className="rounded-lg border border-border p-4 hover:border-primary transition-colors"
            >
              <p className="font-medium">Settings</p>
              <p className="text-xs text-muted">Profile and password</p>
            </Link>
            {(user.type === "owner" || user.type === "admin") && (
              <Link
                href="/owner/places"
                className="rounded-lg border border-border p-4 hover:border-primary transition-colors"
              >
                <p className="font-medium">Owner dashboard</p>
                <p className="text-xs text-muted">Manage your venues</p>
              </Link>
            )}
            {user.type === "admin" && (
              <Link
                href="/admin"
                className="rounded-lg border border-border p-4 hover:border-primary transition-colors"
              >
                <p className="font-medium">Admin panel</p>
                <p className="text-xs text-muted">Moderate the platform</p>
              </Link>
            )}
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
