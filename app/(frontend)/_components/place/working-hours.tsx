import { DAY_KEYS, DAY_LABEL, WorkingHours } from "../../_dto/place";

export default function WorkingHoursList({ hours }: { hours?: WorkingHours }) {
  if (!hours) return null;
  return (
    <ul className="text-sm divide-y divide-border border border-border rounded-xl overflow-hidden">
      {DAY_KEYS.map((day) => {
        const d = hours[day];
        return (
          <li
            key={day}
            className="flex items-center justify-between px-4 py-2 bg-surface"
          >
            <span className="font-medium">{DAY_LABEL[day]}</span>
            <span className="text-muted">
              {!d || d.closed
                ? "Closed"
                : d.open && d.close
                ? `${d.open} – ${d.close}`
                : "—"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
