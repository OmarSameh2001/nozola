import type { IWorkingHours, IDayHours } from "../api/place/model";

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
type DayKey = typeof DAY_KEYS[number];

interface NowParts {
  weekday: DayKey;
  prevWeekday: DayKey;
  time: string;
}

function extractNowParts(tz: string, now: Date): NowParts | null {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const weekday = parts
    .find((p) => p.type === 'weekday')
    ?.value.toLowerCase()
    .slice(0, 3) as DayKey | undefined;
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  if (!weekday) return null;

  return {
    weekday,
    prevWeekday: DAY_KEYS[(DAY_KEYS.indexOf(weekday) + 6) % 7],
    time: `${hour}:${minute}`,
  };
}

// Build a MongoDB filter that matches only places currently open.
// Handles:
//   - same-day hours (e.g. 09:00–23:00)
//   - overnight hours starting today (e.g. 22:00–02:00, now ≥ 22:00)
//   - overnight hours started yesterday (e.g. 22:00–02:00, now < 02:00)
export function buildOpenNowFilter(
  tz: string = 'Africa/Cairo',
  now: Date = new Date()
): Record<string, unknown> | null {
  const parts = extractNowParts(tz, now);
  if (!parts) return null;
  const { weekday, prevWeekday, time } = parts;
  const today = `workingHours.${weekday}`;
  const prev = `workingHours.${prevWeekday}`;

  return {
    $or: [
      // Same-day: close > open, open ≤ now < close
      {
        [`${today}.closed`]: { $ne: true },
        [`${today}.open`]: { $lte: time },
        [`${today}.close`]: { $gt: time },
        $expr: { $gt: [`$${today}.close`, `$${today}.open`] },
      },
      // Overnight starting today: close ≤ open (crosses midnight), open ≤ now
      {
        [`${today}.closed`]: { $ne: true },
        [`${today}.open`]: { $lte: time },
        $expr: { $lt: [`$${today}.close`, `$${today}.open`] },
      },
      // Overnight started yesterday: prev.close > now, prev.close < prev.open
      {
        [`${prev}.closed`]: { $ne: true },
        [`${prev}.close`]: { $gt: time },
        $expr: { $lt: [`$${prev}.close`, `$${prev}.open`] },
      },
    ],
  };
}

export function isOpenNow(
  hours: IWorkingHours | undefined | null,
  tz: string = 'Africa/Cairo',
  now: Date = new Date()
): boolean {
  if (!hours) return false;

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = fmt.formatToParts(now);
  const weekday = parts.find((p) => p.type === 'weekday')?.value.toLowerCase().slice(0, 3) as DayKey | undefined;
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const time = `${hour}:${minute}`;

  if (!weekday) return false;

  const today = hours[weekday] as IDayHours | undefined;
  if (today && !today.closed && today.open && today.close) {
    if (today.close > today.open) {
      // same-day hours
      if (time >= today.open && time < today.close) return true;
    } else {
      // overnight (e.g. 22:00 → 02:00): still open if time >= open today
      if (time >= today.open) return true;
    }
  }

  // check previous day for overnight hours spilling into today
  const prevIdx = (DAY_KEYS.indexOf(weekday) + 6) % 7;
  const prev = hours[DAY_KEYS[prevIdx]] as IDayHours | undefined;
  if (prev && !prev.closed && prev.open && prev.close && prev.close < prev.open) {
    if (time < prev.close) return true;
  }

  return false;
}
