import { Suspense } from "react";
import HomeFilters from "./_components/home/filters";
import PlaceGrid from "./_components/place/place-grid";
import { fetchPlaces } from "./_services/places";
import { PlaceCategory } from "./_dto/place";
import LoadingPage from "./_components/utils/loading/loading";

interface SearchParamsShape {
  q?: string;
  category?: string;
  openNow?: string;
  lng?: string;
  lat?: string;
  radius?: string;
  page?: string;
}

async function PlacesList({ sp }: { sp: SearchParamsShape }) {
  const data = await fetchPlaces({
    q: sp.q,
    category: (sp.category as PlaceCategory) || undefined,
    openNow: sp.openNow === "true",
    lng: sp.lng ? Number(sp.lng) : undefined,
    lat: sp.lat ? Number(sp.lat) : undefined,
    radius: sp.radius ? Number(sp.radius) : undefined,
    page: sp.page ? Number(sp.page) : 1,
    limit: 12,
  });
  return <PlaceGrid places={data.items} />;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsShape>;
}) {
  const sp = await searchParams;
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <section className="mb-8">
        <div className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-surface to-accent/10 p-8 sm:p-12">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Find your next favorite spot
          </h1>
          <p className="text-muted mt-2 max-w-xl">
            Discover gaming lounges, sports venues, cinemas, and cafes around you.
            Filter by what's open right now.
          </p>
          <div className="mt-6">
            <HomeFilters />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Venues for you
        </h2>
        <Suspense fallback={<LoadingPage />}>
          <PlacesList sp={sp} />
        </Suspense>
      </section>
    </div>
  );
}
