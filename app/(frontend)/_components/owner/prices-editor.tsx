"use client";

import { PriceItem } from "../../_dto/place";
import Button from "../ui/button";
import { Input } from "../ui/input";

interface Props {
  value: PriceItem[];
  onChange: (next: PriceItem[]) => void;
}

export default function PricesEditor({ value, onChange }: Props) {
  const update = (i: number, patch: Partial<PriceItem>) => {
    const next = [...value];
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };
  const add = () =>
    onChange([...value, { label: "", amount: 0, currency: "EGP", unit: "" }]);
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  return (
    <div className="flex flex-col gap-3">
      {value.map((p, i) => (
        <div
          key={i}
          className="grid grid-cols-1 sm:grid-cols-[1fr_120px_100px_120px_auto] gap-2 items-end"
        >
          <Input
            label={i === 0 ? "Label" : undefined}
            value={p.label}
            onChange={(e) => update(i, { label: e.target.value })}
            placeholder="e.g. Hour"
          />
          <Input
            label={i === 0 ? "Amount" : undefined}
            type="number"
            value={p.amount}
            onChange={(e) => update(i, { amount: Number(e.target.value) })}
          />
          <Input
            label={i === 0 ? "Currency" : undefined}
            value={p.currency}
            onChange={(e) => update(i, { currency: e.target.value })}
          />
          <Input
            label={i === 0 ? "Unit" : undefined}
            value={p.unit || ""}
            onChange={(e) => update(i, { unit: e.target.value })}
            placeholder="hour, day…"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => remove(i)}
            className="self-end"
          >
            ✕
          </Button>
        </div>
      ))}
      <Button type="button" variant="secondary" size="sm" onClick={add}>
        + Add price
      </Button>
    </div>
  );
}
