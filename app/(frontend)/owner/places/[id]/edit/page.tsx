"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Place } from "../../../../_dto/place";
import { axiosInstance } from "../../../../_services/axios";
import PlaceForm from "../../../../_components/owner/place-form";
import LoadingPage from "../../../../_components/utils/loading/loading";
import ImagesEditor from "../../../../_components/owner/images-editor";

export default function EditPlacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [place, setPlace] = useState<Place | null>(null);

  useEffect(() => {
    axiosInstance
      .get<{ place: Place }>(`/place/${id}`)
      .then(({ data }) => setPlace(data.place))
      .catch(() => router.replace("/owner/places"));
  }, [id, router]);

  if (!place) return <LoadingPage />;

  return (
    <div className="flex flex-col gap-6">
      <ImagesEditor place={place} onUpdate={setPlace} />
      <PlaceForm initial={place} />
    </div>
  );
}
