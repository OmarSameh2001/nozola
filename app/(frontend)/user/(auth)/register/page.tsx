"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "../../../_components/ui/card";
import Button from "../../../_components/ui/button";
import { Input } from "../../../_components/ui/input";
import { useToast } from "../../../_components/utils/toast/toast";
import { useAuth } from "../../../_components/utils/context/auth";
import { register } from "../../../_services/auth";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [type, setType] = useState<"user" | "owner">("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setToken, setUser, refresh } = useAuth();
  const { push } = useToast();
  const router = useRouter();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await register({ name, email, password, type });
      setToken(data.token);
      setUser(data.user);
      await refresh();
      push("Account created — check your inbox to verify.", "success");
      router.replace("/");
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
        <p className="text-sm text-muted mt-1">
          Discover venues, save favorites, or list your own.
        </p>
      </CardHeader>
      <CardBody>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Input
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            hint="Min 8 chars, at least one letter, number, and special character."
            autoComplete="new-password"
          />

          <div>
            <p className="text-sm font-medium text-foreground mb-2">I am a</p>
            <div className="grid grid-cols-2 gap-2">
              {(["user", "owner"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`border rounded-lg p-3 text-sm transition-colors ${
                    type === t
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted hover:text-foreground"
                  }`}
                >
                  <div className="font-medium capitalize">{t}</div>
                  <div className="text-xs mt-0.5">
                    {t === "user" ? "Discover places" : "List a venue"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-danger bg-danger/10 border border-danger/20 rounded-md px-3 py-2">
              {error}
            </p>
          )}
          <Button type="submit" loading={loading} className="w-full">
            Create account
          </Button>
          <p className="text-sm text-center text-muted">
            Already have one?{" "}
            <Link href="/user/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </CardBody>
    </Card>
  );
}
