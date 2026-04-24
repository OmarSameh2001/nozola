import { Place } from "../../_dto/place";
import EmptyState from "../ui/empty";
import PlaceCard from "./place-card";

export default function PlaceGrid({ places }: { places: Place[] }) {
  if (!places.length) {
    return (
      <EmptyState
        icon="🔍"
        title="No venues found"
        description="Try adjusting your filters or search."
      />
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {places.map((p) => (
        <PlaceCard key={p._id} place={p} />
      ))}
    </div>
  );
}
