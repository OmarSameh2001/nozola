"use client";

import Image from "next/image";
import { ChangeEvent, useState } from "react";
import { Card, CardBody, CardHeader, CardTitle } from "../ui/card";
import Button from "../ui/button";
import { Place } from "../../_dto/place";
import { updatePlaceImage } from "../../_services/places";
import { useToast } from "../utils/toast/toast";

interface Props {
  place: Place;
  onUpdate: (next: Place) => void;
}

export default function ImagesEditor({ place, onUpdate }: Props) {
  const { push } = useToast();
  const [busy, setBusy] = useState(false);

  const onLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const { place: next } = await updatePlaceImage(place._id, { addLogo: file });
      onUpdate(next);
      push("Logo updated", "success");
    } catch {
      push("Could not update logo", "error");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const onAddImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const { place: next } = await updatePlaceImage(place._id, { addImage: file });
      onUpdate(next);
      push("Image added", "success");
    } catch {
      push("Could not add image", "error");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  const onDelete = async (url: string) => {
    if (!confirm("Remove this image?")) return;
    setBusy(true);
    try {
      const { place: next } = await updatePlaceImage(place._id, {
        deleteImage: url,
      });
      onUpdate(next);
      push("Image removed");
    } catch {
      push("Could not remove image", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Photos</CardTitle>
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-6">
          <div>
            <p className="text-sm font-medium mb-2">Logo</p>
            <div className="relative h-32 w-32 rounded-lg overflow-hidden border border-border bg-background mb-2">
              {place.logoUrl ? (
                <Image
                  src={place.logoUrl}
                  alt="logo"
                  fill
                  sizes="128px"
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl text-muted">
                  🏛
                </div>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={onLogo}
              disabled={busy}
              className="block text-xs text-muted file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:bg-primary file:text-primary-foreground"
            />
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Gallery</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-3">
              {(place.images || []).map((src) => (
                <div
                  key={src}
                  className="relative aspect-square rounded-lg overflow-hidden border border-border group"
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                    unoptimized
                  />
                  <button
                    type="button"
                    onClick={() => onDelete(src)}
                    className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/70 text-white text-xs hidden group-hover:flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <label className="inline-flex items-center justify-center gap-2 h-8 px-3 text-sm rounded-md bg-surface text-foreground border border-border hover:bg-background cursor-pointer">
              + Add image
              <input
                type="file"
                accept="image/*"
                onChange={onAddImage}
                className="hidden"
                disabled={busy}
              />
            </label>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
