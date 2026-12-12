import { describe, expect, it } from "vitest";
import { isDuplicateClick, isWithinWindow, openAttribution, sealAttribution, UNIQUE_CLICK_WINDOW_MS } from "./attribution";
import { signPayload } from "./token";

const SECRET = "test-secret";
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 5, 15, 12, 0, 0);

describe("attribution window", () => {
  it("accepts a click inside the window, including the exact boundary", () => {
    expect(isWithinWindow(NOW - 30 * DAY, NOW, 30)).toBe(true);
    expect(isWithinWindow(NOW - 1 * DAY, NOW, 30)).toBe(true);
  });

  it("rejects a click one millisecond outside the window", () => {
    expect(isWithinWindow(NOW - 30 * DAY - 1, NOW, 30)).toBe(false);
  });

  it("rejects a far-future timestamp and a non-integer window", () => {
    expect(isWithinWindow(NOW + 2 * 60 * 1000, NOW, 30)).toBe(false);
    expect(isWithinWindow(NOW + 10_000, NOW, 30)).toBe(true);
    expect(isWithinWindow(NOW, NOW, 30.5)).toBe(false);
  });
});

describe("sealed attribution cookie", () => {
  it("round-trips a valid cookie", async () => {
    const token = await sealAttribution({ code: "maya0demo", clickId: "click_1", clickedAt: NOW - DAY }, SECRET);
    const opened = await openAttribution(token, SECRET, NOW, 30);
    expect(opened).toEqual({ code: "maya0demo", clickId: "click_1", clickedAt: NOW - DAY });
  });

  it("rejects an expired cookie", async () => {
    const token = await sealAttribution({ code: "maya0demo", clickId: "click_1", clickedAt: NOW - 31 * DAY }, SECRET);
    expect(await openAttribution(token, SECRET, NOW, 30)).toBeNull();
  });

  it("rejects a tampered signature, the wrong secret, and a session token", async () => {
    const token = await sealAttribution({ code: "maya0demo", clickId: "click_1", clickedAt: NOW }, SECRET);
    const tampered = `${token.slice(0, -4)}aaaa`;
    expect(await openAttribution(tampered, SECRET, NOW, 30)).toBeNull();
    expect(await openAttribution(token, "other-secret", NOW, 30)).toBeNull();

    const session = await signPayload({ typ: "session", sub: "user_1", role: "AFFILIATE", exp: 9, v: 0 }, SECRET);
    expect(await openAttribution(session, SECRET, NOW, 30)).toBeNull();
    expect(await openAttribution("not-a-token", SECRET, NOW, 30)).toBeNull();
  });
});

describe("unique clicks", () => {
  it("treats a repeat inside 30 minutes as a duplicate and a hit at 30 minutes as new", () => {
    expect(isDuplicateClick(NOW - 29 * 60 * 1000, NOW)).toBe(true);
    expect(isDuplicateClick(NOW - UNIQUE_CLICK_WINDOW_MS, NOW)).toBe(false);
    expect(isDuplicateClick(null, NOW)).toBe(false);
    expect(isDuplicateClick(NOW + 1000, NOW)).toBe(false);
  });
});
