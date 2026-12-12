export type DayPoint = { key: string; label: string; clicks: number; applications: number };

export function dayKey(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value ?? "0000";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function shiftDay(key: string, delta: number): string {
  const [year, month, day] = key.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + delta));
  const yyyy = shifted.getUTCFullYear();
  const mm = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(shifted.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function shortDayLabel(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function buildDailySeries(input: {
  clicks: Date[];
  applications: Date[];
  now: Date;
  days: number;
  timeZone?: string;
}): DayPoint[] {
  const timeZone = input.timeZone ?? "Europe/London";
  const today = dayKey(input.now, timeZone);
  const keys: string[] = [];
  for (let offset = input.days - 1; offset >= 0; offset -= 1) keys.push(shiftDay(today, -offset));

  const clicks = new Map(keys.map((key) => [key, 0]));
  const applications = new Map(keys.map((key) => [key, 0]));
  for (const date of input.clicks) {
    const key = dayKey(date, timeZone);
    if (clicks.has(key)) clicks.set(key, (clicks.get(key) ?? 0) + 1);
  }
  for (const date of input.applications) {
    const key = dayKey(date, timeZone);
    if (applications.has(key)) applications.set(key, (applications.get(key) ?? 0) + 1);
  }

  return keys.map((key) => ({
    key,
    label: shortDayLabel(key),
    clicks: clicks.get(key) ?? 0,
    applications: applications.get(key) ?? 0,
  }));
}
