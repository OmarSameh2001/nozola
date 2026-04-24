import Link from "next/link";
import Image from "next/image";
import { CATEGORY_LABEL, Place } from "../../_dto/place";
import Badge from "../ui/badge";
import RatingStars from "../ui/rating";

export default function PlaceCard({ place }: { place: Place }) {
  const cover = place.images?.[0] || place.logoUrl;
  return (
    <Link
      href={`/place/${place._id}`}
      className="group block bg-surface border border-border rounded-xl overflow-hidden hover:border-primary/40 transition-colors"
    >
      <div className="relative aspect-[16/10] bg-background overflow-hidden">
        {cover ? (
          <Image
            src={cover}
            alt={place.name}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-muted">
            🏛
          </div>
        )}
        <div className="absolute top-2 left-2">
          <Badge variant="primary">{CATEGORY_LABEL[place.category]}</Badge>
        </div>
      </div>
      <div className="p-4 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {place.name}
          </h3>
          <RatingStars value={place.rating?.avg ?? 0} count={place.rating?.count ?? 0} />
        </div>
        {place.address && (
          <p className="text-sm text-muted line-clamp-1">📍 {place.address}</p>
        )}
        {place.tags && place.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {place.tags.slice(0, 3).map((t) => (
              <span
                key={t}
                className="text-[10px] px-2 py-0.5 rounded-full bg-background text-muted border border-border"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
