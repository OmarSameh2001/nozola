"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "../../../_components/ui/card";
import { verifyEmail } from "../../../_services/auth";

type Status = "pending" | "ok" | "error";

export default function VerifyEmailPage() {
  const sp = useSearchParams();
  const token = sp.get("token");
  const [status, setStatus] = useState<Status>("pending");
  const [message, setMessage] = useState<string>("Verifying your email…");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token.");
      return;
    }
    verifyEmail(token)
      .then((data) => {
        setStatus("ok");
        setMessage(data.message || "Email verified.");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err?.response?.data?.error || "Verification failed.");
      });
  }, [token]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Email verification</CardTitle>
      </CardHeader>
      <CardBody>
        <div
          className={`text-sm rounded-md px-3 py-3 ${
            status === "ok"
              ? "text-success bg-success/10 border border-success/20"
              : status === "error"
              ? "text-danger bg-danger/10 border border-danger/20"
              : "text-muted bg-background border border-border"
          }`}
        >
          {message}
        </div>
        <div className="mt-4 text-sm text-center">
          <Link href="/user/login" className="text-primary hover:underline">
            Continue to sign in
          </Link>
        </div>
      </CardBody>
    </Card>
  );
}
