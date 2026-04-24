"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "../../../_components/ui/card";
import Button from "../../../_components/ui/button";
import { Input } from "../../../_components/ui/input";
import { useToast } from "../../../_components/utils/toast/toast";
import { useAuth } from "../../../_components/utils/context/auth";
import { login } from "../../../_services/auth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setToken, setUser } = useAuth();
  const { push } = useToast();
  const router = useRouter();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await login({ email, password });
      setToken(data.accessToken);
      setUser(data.user);
      push("Welcome back!", "success");
      router.replace("/");
    } catch (err) {
      const e = err as { response?: { data?: { error?: string; reason?: string } } };
      setError(e.response?.data?.reason || e.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in to Nozola</CardTitle>
        <p className="text-sm text-muted mt-1">
          Welcome back. Enter your credentials below.
        </p>
      </CardHeader>
      <CardBody>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          {error && (
            <p className="text-sm text-danger bg-danger/10 border border-danger/20 rounded-md px-3 py-2">
              {error}
            </p>
          )}
          <Button type="submit" loading={loading} className="w-full">
            Sign in
          </Button>
          <div className="flex items-center justify-between text-sm">
            <Link href="/user/forgot-password" className="text-primary hover:underline">
              Forgot password?
            </Link>
            <Link href="/user/register" className="text-muted hover:text-foreground">
              Create account
            </Link>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
