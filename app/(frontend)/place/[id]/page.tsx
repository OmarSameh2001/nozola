import { notFound } from "next/navigation";
import { fetchPlace } from "../../_services/places";
import { fetchReviews } from "../../_services/reviews";
import { CATEGORY_LABEL } from "../../_dto/place";
import Badge from "../../_components/ui/badge";
import RatingStars from "../../_components/ui/rating";
import Gallery from "../../_components/place/gallery";
import WorkingHoursList from "../../_components/place/working-hours";
import PriceList from "../../_components/place/price-list";
import FavoriteButton from "../../_components/place/favorite-button";
import ReportButton from "../../_components/place/report-modal";
import ReviewsSection from "../../_components/place/reviews-section";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function PlaceDetailPage({ params }: Props) {
  const { id } = await params;

  const [placeRes, reviewsRes] = await Promise.all([
    fetchPlace(id).catch(() => null),
    fetchReviews(id, 1, 20).catch(() => ({
      items: [],
      total: 0,
      totalPages: 0,
      hasNextPage: false,
    })),
  ]);

  if (!placeRes?.place) notFound();
  const place = placeRes.place;
  const owner = typeof place.owner === "object" ? place.owner : null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <Gallery images={place.images || []} title={place.name} />

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="primary">{CATEGORY_LABEL[place.category]}</Badge>
                  {place.status !== "approved" && (
                    <Badge variant="warning">{place.status}</Badge>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                  {place.name}
                </h1>
                <div className="mt-2 flex items-center gap-3">
                  <RatingStars
                    value={place.rating?.avg ?? 0}
                    count={place.rating?.count ?? 0}
                    size="md"
                  />
                  {owner?.name && (
                    <span className="text-sm text-muted">by {owner.name}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FavoriteButton placeId={place._id} />
                <ReportButton placeId={place._id} />
              </div>
            </div>

            {place.description && (
              <p className="text-foreground/90 leading-relaxed whitespace-pre-line">
                {place.description}
              </p>
            )}

            {place.tags && place.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {place.tags.map((t) => (
                  <span
                    key={t}
                    className="text-xs px-2.5 py-1 rounded-full bg-background border border-border text-muted"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          <ReviewsSection
            placeId={place._id}
            initialReviews={reviewsRes.items}
            total={reviewsRes.total ?? 0}
          />
        </div>

        <aside className="flex flex-col gap-4">
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3">
            <h3 className="font-semibold text-foreground">Contact</h3>
            {place.address && (
              <div className="text-sm">
                <p className="text-muted text-xs uppercase tracking-wide">Address</p>
                <p className="text-foreground">{place.address}</p>
              </div>
            )}
            {place.phone && (
              <div className="text-sm">
                <p className="text-muted text-xs uppercase tracking-wide">Phone</p>
                <a className="text-primary hover:underline" href={`tel:${place.phone}`}>
                  {place.phone}
                </a>
              </div>
            )}
            {place.website && (
              <div className="text-sm">
                <p className="text-muted text-xs uppercase tracking-wide">Website</p>
                <a
                  className="text-primary hover:underline break-all"
                  href={place.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {place.website}
                </a>
              </div>
            )}
            {place.location?.coordinates && (
              <a
                className="text-sm text-primary hover:underline"
                href={`https://www.google.com/maps?q=${place.location.coordinates[1]},${place.location.coordinates[0]}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps →
              </a>
            )}
          </div>

          {place.workingHours && (
            <div>
              <h3 className="font-semibold text-foreground mb-2">Working hours</h3>
              <WorkingHoursList hours={place.workingHours} />
            </div>
          )}

          {place.prices && place.prices.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-2">Prices</h3>
              <PriceList prices={place.prices} />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
