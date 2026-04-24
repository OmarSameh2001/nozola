"use client";

import { FormEvent, useEffect, useState } from "react";
import ProtectedRoute from "../../_components/utils/protected/protected";
import { Card, CardBody, CardHeader, CardTitle } from "../../_components/ui/card";
import { Input } from "../../_components/ui/input";
import Button from "../../_components/ui/button";
import { useAuth } from "../../_components/utils/context/auth";
import { useToast } from "../../_components/utils/toast/toast";
import { axiosInstance } from "../../_services/axios";

export default function SettingsPage() {
  const { user, refresh } = useAuth();
  const { push } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await axiosInstance.put(`/user/${user.id}`, { name, email });
      await refresh();
      push("Profile updated", "success");
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      push(e.response?.data?.error || "Update failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-foreground mb-6">Settings</h1>
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardBody>
            <form onSubmit={onSave} className="flex flex-col gap-4">
              <Input
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div className="self-end">
                <Button type="submit" loading={saving}>
                  Save changes
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
