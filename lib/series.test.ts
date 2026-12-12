import { describe, expect, it } from "vitest";
import { buildDailySeries, dayKey } from "./series";

describe("daily series", () => {
  it("buckets by the requested timezone and ignores days outside the range", () => {
    const now = new Date("2026-06-15T23:30:00.000Z");
    expect(dayKey(now, "Europe/London")).toBe("2026-06-16");
    expect(dayKey(now, "UTC")).toBe("2026-06-15");

    const series = buildDailySeries({
      now: new Date("2026-06-15T12:00:00.000Z"),
      days: 3,
      timeZone: "UTC",
      clicks: [new Date("2026-06-15T09:00:00.000Z"), new Date("2026-06-13T09:00:00.000Z"), new Date("2026-06-01T09:00:00.000Z")],
      applications: [new Date("2026-06-14T09:00:00.000Z")],
    });

    expect(series.map((point) => point.key)).toEqual(["2026-06-13", "2026-06-14", "2026-06-15"]);
    expect(series.map((point) => point.clicks)).toEqual([1, 0, 1]);
    expect(series.map((point) => point.applications)).toEqual([0, 1, 0]);
  });
});
