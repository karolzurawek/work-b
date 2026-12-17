import { describe, expect, it } from "vitest";
import { formatOfficeBookingSlot } from "./index";

describe("formatOfficeBookingSlot", () => {
  it("formats day and hours in the Warsaw office time zone", () => {
    expect(formatOfficeBookingSlot("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Warsaw")).toBe("18 gru, 10:00–11:00");
  });

  it("uses the office time zone, not the browser one", () => {
    expect(formatOfficeBookingSlot("2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Lisbon")).toBe("18 gru, 10:00–11:00");
    expect(formatOfficeBookingSlot("2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Warsaw")).toBe("18 gru, 11:00–12:00");
  });

  it("takes the day from the office time zone around midnight", () => {
    expect(formatOfficeBookingSlot("2026-12-18T23:30:00Z", "2026-12-19T00:30:00Z", "Europe/Warsaw")).toBe("19 gru, 00:30–01:30");
    expect(formatOfficeBookingSlot("2026-12-18T23:30:00Z", "2026-12-19T00:30:00Z", "Europe/Lisbon")).toBe("18 gru, 23:30–00:30");
  });

  it("applies the daylight saving offset of the booking date", () => {
    expect(formatOfficeBookingSlot("2027-03-29T08:00:00Z", "2027-03-29T09:00:00Z", "Europe/Warsaw")).toBe("29 mar, 10:00–11:00");
    expect(formatOfficeBookingSlot("2027-11-01T09:00:00Z", "2027-11-01T10:00:00Z", "Europe/Warsaw")).toBe("1 lis, 10:00–11:00");
  });
});
