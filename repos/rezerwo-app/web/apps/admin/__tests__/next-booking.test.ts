import { describe, expect, it } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import { nextBookingForRoom } from "../components/next-booking";

const now = new Date("2026-12-17T12:00:00Z");
function booking(id: string, startsAt: string, endsAt: string, overrides: Partial<Booking> = {}): Booking {
  return { id, roomId: "wisla", roomName: "Wisła", office: "Warszawa", startsAt, endsAt, title: id, attendees: 2, status: "confirmed", ...overrides };
}

describe("nextBookingForRoom", () => {
  it("returns nothing when the room has no bookings", () => {
    expect(nextBookingForRoom([booking("other", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { roomId: "odra" })], "wisla", now)).toBeUndefined();
  });

  it("picks the earliest start, not the first booking in the list", () => {
    const later = booking("later", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z");
    const earlier = booking("earlier", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z");
    expect(nextBookingForRoom([later, earlier], "wisla", now)?.id).toBe("earlier");
  });

  it("keeps a meeting in progress as the next booking", () => {
    const ongoing = booking("ongoing", "2026-12-17T11:00:00Z", "2026-12-17T13:00:00Z");
    const upcoming = booking("upcoming", "2026-12-17T14:00:00Z", "2026-12-17T15:00:00Z");
    expect(nextBookingForRoom([upcoming, ongoing], "wisla", now)?.id).toBe("ongoing");
  });

  it("skips bookings that have ended, including one ending exactly now", () => {
    const ended = booking("ended", "2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z");
    const endingNow = booking("ending-now", "2026-12-17T11:00:00Z", "2026-12-17T12:00:00Z");
    expect(nextBookingForRoom([ended, endingNow], "wisla", now)).toBeUndefined();
  });

  it("ignores cancelled bookings", () => {
    const cancelled = booking("cancelled", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { status: "cancelled" });
    const confirmed = booking("confirmed", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z");
    expect(nextBookingForRoom([cancelled, confirmed], "wisla", now)?.id).toBe("confirmed");
  });

  it("compares instants, not strings with different offsets", () => {
    const a = booking("a", "2026-12-18T10:30:00+01:00", "2026-12-18T11:00:00+01:00");
    const b = booking("b", "2026-12-18T09:45:00Z", "2026-12-18T10:30:00Z");
    expect(nextBookingForRoom([b, a], "wisla", now)?.id).toBe("a");
  });
});
