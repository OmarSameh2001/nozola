"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "../ui/modal";
import Button from "../ui/button";
import { Input, Textarea } from "../ui/input";
import { useAuth } from "../utils/context/auth";
import { useToast } from "../utils/toast/toast";
import { createReport } from "../../_services/reports";

export default function ReportButton({ placeId }: { placeId: string }) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { push } = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);

  const onClick = () => {
    if (!isAuthenticated) {
      router.push("/user/login");
      return;
    }
    setOpen(true);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createReport(placeId, { reason, details });
      push("Report submitted. Thanks for letting us know.", "success");
      setOpen(false);
      setReason("");
      setDetails("");
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      push(e.response?.data?.error || "Failed to report", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button variant="ghost" size="md" onClick={onClick}>
        ⚑ Report
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Report this venue"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onSubmit} loading={loading} disabled={!reason.trim()}>
              Submit report
            </Button>
          </>
        }
      >
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Input
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Misleading info, closed permanently, inappropriate content…"
            required
          />
          <Textarea
            label="Details (optional)"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={4}
          />
        </form>
      </Modal>
    </>
  );
}
