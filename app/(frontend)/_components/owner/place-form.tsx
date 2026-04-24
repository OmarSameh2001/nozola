"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardBody, CardHeader, CardTitle } from "../ui/card";
import Button from "../ui/button";
import { Input, Select, Textarea } from "../ui/input";
import HoursEditor from "./hours-editor";
import PricesEditor from "./prices-editor";
import {
  CATEGORY_LABEL,
  CreatePlaceFormData,
  Place,
  PlaceCategory,
  PriceItem,
  WorkingHours,
} from "../../_dto/place";
import { createPlace, updatePlace } from "../../_services/places";
import { useToast } from "../utils/toast/toast";

const CATEGORIES: PlaceCategory[] = ["gaming", "sports", "cinema", "cafe", "other"];

interface Props {
  initial?: Place;
}

export default function PlaceForm({ initial }: Props) {
  const router = useRouter();
  const { push } = useToast();
  const isEdit = !!initial;

  const [name, setName] = useState(initial?.name || "");
  const [category, setCategory] = useState<PlaceCategory>(initial?.category || "cafe");
  const [description, setDescription] = useState(initial?.description || "");
  const [address, setAddress] = useState(initial?.address || "");
  const [phone, setPhone] = useState(initial?.phone || "");
  const [website, setWebsite] = useState(initial?.website || "");
  const [lng, setLng] = useState<string>(
    initial?.location?.coordinates?.[0]?.toString() || "",
  );
  const [lat, setLat] = useState<string>(
    initial?.location?.coordinates?.[1]?.toString() || "",
  );
  const [tagsInput, setTagsInput] = useState((initial?.tags || []).join(", "));
  const [hours, setHours] = useState<WorkingHours>(initial?.workingHours || {});
  const [prices, setPrices] = useState<PriceItem[]>(initial?.prices || []);
  const [logo, setLogo] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      if (isEdit && initial) {
        await updatePlace(initial._id, {
          name,
          category,
          description,
          address,
          phone,
          website,
          tags,
          workingHours: hours,
          prices,
          lng: lng ? Number(lng) : undefined,
          lat: lat ? Number(lat) : undefined,
        });
        push("Place updated", "success");
        router.push("/owner/places");
      } else {
        const data: CreatePlaceFormData = {
          name,
          category,
          description,
          address,
          phone,
          website,
          tags,
          workingHours: hours,
          prices,
          lng: lng ? Number(lng) : undefined,
          lat: lat ? Number(lat) : undefined,
          logo,
          images,
        };
        await createPlace(data);
        push("Place created — pending admin review", "success");
        router.push("/owner/places");
      }
    } catch (err) {
      const e = err as { response?: { data?: { error?: string } } };
      setError(e.response?.data?.error || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Basics</CardTitle>
        </CardHeader>
        <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as PlaceCategory)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </Select>
          <div className="md:col-span-2">
            <Textarea
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>
          <Input
            label="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            label="Website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://"
          />
          <div className="md:col-span-2">
            <Input
              label="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <Input
            label="Longitude"
            type="number"
            step="any"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            placeholder="31.2357"
          />
          <Input
            label="Latitude"
            type="number"
            step="any"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            placeholder="30.0444"
          />
          <div className="md:col-span-2">
            <Input
              label="Tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="comma, separated, tags"
              hint="Help discoverability."
            />
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Working hours</CardTitle>
        </CardHeader>
        <CardBody>
          <HoursEditor value={hours} onChange={setHours} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Prices</CardTitle>
        </CardHeader>
        <CardBody>
          <PricesEditor value={prices} onChange={setPrices} />
        </CardBody>
      </Card>

      {!isEdit && (
        <Card>
          <CardHeader>
            <CardTitle>Photos</CardTitle>
          </CardHeader>
          <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium block mb-2">Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogo(e.target.files?.[0] || null)}
                className="block text-sm text-muted file:mr-4 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground"
              />
            </div>
            <div>
              <label className="text-sm font-medium block mb-2">Photos</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) =>
                  setImages(e.target.files ? Array.from(e.target.files) : [])
                }
                className="block text-sm text-muted file:mr-4 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground"
              />
            </div>
          </CardBody>
        </Card>
      )}

      {error && (
        <div className="text-sm text-danger bg-danger/10 border border-danger/20 rounded-md px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {isEdit ? "Save changes" : "Create venue"}
        </Button>
      </div>
    </form>
  );
}
