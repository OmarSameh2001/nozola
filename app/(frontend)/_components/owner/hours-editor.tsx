"use client";

import { DAY_KEYS, DAY_LABEL, WorkingHours } from "../../_dto/place";

interface Props {
  value: WorkingHours;
  onChange: (next: WorkingHours) => void;
}

export default function HoursEditor({ value, onChange }: Props) {
  const setDay = (
    day: keyof WorkingHours,
    patch: { open?: string; close?: string; closed?: boolean },
  ) => {
    const current = value[day] || { open: "", close: "", closed: false };
    onChange({ ...value, [day]: { ...current, ...patch } });
  };

  return (
    <div className="border border-border rounded-xl divide-y divide-border bg-surface">
      {DAY_KEYS.map((day) => {
        const d = value[day] || { open: "", close: "", closed: false };
        return (
          <div
            key={day}
            className="grid grid-cols-1 sm:grid-cols-[120px_1fr_1fr_auto] items-center gap-2 p-3"
          >
            <span className="text-sm font-medium">{DAY_LABEL[day]}</span>
            <input
              type="time"
              value={d.open || ""}
              onChange={(e) => setDay(day, { open: e.target.value })}
              disabled={d.closed}
              className="bg-background border border-border rounded-md px-2 py-1 text-sm disabled:opacity-50"
            />
            <input
              type="time"
              value={d.close || ""}
              onChange={(e) => setDay(day, { close: e.target.value })}
              disabled={d.closed}
              className="bg-background border border-border rounded-md px-2 py-1 text-sm disabled:opacity-50"
            />
            <label className="text-xs text-muted flex items-center gap-1">
              <input
                type="checkbox"
                checked={!!d.closed}
                onChange={(e) => setDay(day, { closed: e.target.checked })}
              />
              Closed
            </label>
          </div>
        );
      })}
    </div>
  );
}
