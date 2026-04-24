"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "../../../_components/ui/card";
import Button from "../../../_components/ui/button";
import { Input } from "../../../_components/ui/input";
import { resetPassword } from "../../../_services/auth";
import { useToast } from "../../../_components/utils/toast/toast";

export default function ResetPasswordPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const { push } = useToast();
  const [token] = useState(sp.get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await resetPassword({ token, newPassword });
      push("Password updated. Please sign in.", "success");
      router.replace("/user/login");
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Choose a new password</CardTitle>
      </CardHeader>
      <CardBody>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Input
            label="Reset token"
            value={token}
            readOnly
            disabled
            hint="From the link in your email."
          />
          <Input
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            hint="Min 8 chars, at least one letter, number, and special character."
          />
          {error && (
            <p className="text-sm text-danger bg-danger/10 border border-danger/20 rounded-md px-3 py-2">
              {error}
            </p>
          )}
          <Button type="submit" loading={loading} className="w-full" disabled={!token}>
            Update password
          </Button>
          <div className="text-sm text-center">
            <Link href="/user/login" className="text-muted hover:text-foreground">
              Back to sign in
            </Link>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
