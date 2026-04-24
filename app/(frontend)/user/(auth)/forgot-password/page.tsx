"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "../../../_components/ui/card";
import Button from "../../../_components/ui/button";
import { Input } from "../../../_components/ui/input";
import { forgotPassword } from "../../../_services/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword({ email });
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reset your password</CardTitle>
        <p className="text-sm text-muted mt-1">
          Enter your email and we'll send a reset link.
        </p>
      </CardHeader>
      <CardBody>
        {sent ? (
          <div className="text-sm text-success bg-success/10 border border-success/20 rounded-md px-3 py-3">
            If an account exists for that email, a reset link has been sent.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" loading={loading} className="w-full">
              Send reset link
            </Button>
          </form>
        )}
        <div className="mt-4 text-sm text-center">
          <Link href="/user/login" className="text-muted hover:text-foreground">
            Back to sign in
          </Link>
        </div>
      </CardBody>
    </Card>
  );
}
