import { PriceItem } from "../../_dto/place";

export default function PriceList({ prices }: { prices?: PriceItem[] }) {
  if (!prices?.length) return null;
  return (
    <ul className="text-sm border border-border rounded-xl divide-y divide-border overflow-hidden">
      {prices.map((p, i) => (
        <li
          key={`${p.label}-${i}`}
          className="flex items-center justify-between px-4 py-2 bg-surface"
        >
          <span className="font-medium">{p.label}</span>
          <span className="text-foreground">
            {p.amount} {p.currency}
            {p.unit ? <span className="text-muted"> / {p.unit}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
