"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardBody } from "../ui/card";
import { Textarea } from "../ui/input";
import Button from "../ui/button";
import RatingStars from "../ui/rating";
import EmptyState from "../ui/empty";
import { Spinner } from "../utils/loading/loading";
import { Review } from "../../_dto/review";
import { useAuth } from "../utils/context/auth";
import { useToast } from "../utils/toast/toast";
import { axiosAuth } from "../../_services/axios";
import {
  createReview,
  deleteReview,
  updateReview,
} from "../../_services/reviews";

interface ReviewsSectionProps {
  placeId: string;
  initialReviews: Review[];
  total: number;
}

export default function ReviewsSection({
  placeId,
  initialReviews,
  total,
}: ReviewsSectionProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { push } = useToast();
  const [reviews, setReviews] = useState(initialReviews);
  const [count, setCount] = useState(total);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    setReviews(initialReviews);
    setCount(total);
  }, [initialReviews, total]);

  const reload = async () => {
    try {
      const { data } = await axiosAuth.get(`/place/${placeId}/reviews?page=1&limit=20`);
      setReviews(data.items);
      setCount(data.total);
    } catch {}
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push("/user/login");
      return;
    }
    setSubmitting(true);
    try {
      if (editingId) {
        await updateReview(editingId, { rating, text });
        push("Review updated", "success");
      } else {
        await createReview(placeId, { rating, text });
        push("Thanks for your review!", "success");
      }
      setText("");
      setRating(5);
      setEditingId(null);
      await reload();
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      push(e.response?.data?.error || "Could not submit review", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (r: Review) => {
    setEditingId(r._id);
    setRating(r.rating);
    setText(r.text || "");
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    try {
      await deleteReview(id);
      push("Review deleted");
      await reload();
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      push(e.response?.data?.error || "Delete failed", "error");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">
          Reviews <span className="text-muted text-sm">({count})</span>
        </h2>
      </div>

      <Card>
        <CardBody>
          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted">Your rating:</span>
              <RatingStars value={rating} size="md" onChange={setRating} />
            </div>
            <Textarea
              placeholder="Share your experience…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
            />
            <div className="flex items-center gap-2 self-end">
              {editingId && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setEditingId(null);
                    setText("");
                    setRating(5);
                  }}
                >
                  Cancel
                </Button>
              )}
              <Button type="submit" loading={submitting}>
                {editingId ? "Update review" : "Post review"}
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <div className="flex flex-col gap-3">
        {reviews.length === 0 ? (
          <EmptyState
            icon="✍️"
            title="No reviews yet"
            description="Be the first to share your experience."
          />
        ) : (
          reviews.map((r) => {
            const author = typeof r.user === "string" ? null : r.user;
            const isMine = !!user && author?._id === user.id;
            return (
              <Card key={r._id}>
                <CardBody>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-primary/15 text-primary inline-flex items-center justify-center font-semibold">
                        {author?.name?.charAt(0).toUpperCase() ?? "?"}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {author?.name ?? "Anonymous"}
                        </div>
                        <div className="text-xs text-muted">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <RatingStars value={r.rating} />
                  </div>
                  {r.text && (
                    <p className="text-sm text-foreground mt-3 whitespace-pre-line">
                      {r.text}
                    </p>
                  )}
                  {isMine && (
                    <div className="flex items-center gap-2 mt-3">
                      <Button size="sm" variant="ghost" onClick={() => startEdit(r)}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => remove(r._id)}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </CardBody>
              </Card>
            );
          })
        )}
        {submitting && (
          <div className="text-center text-muted text-sm">
            <Spinner /> Working…
          </div>
        )}
      </div>
    </div>
  );
}
