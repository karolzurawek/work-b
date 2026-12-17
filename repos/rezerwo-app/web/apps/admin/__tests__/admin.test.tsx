import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import AdminPage from "../components/AdminPage";

const api = vi.hoisted(() => ({ bookings: [] as Booking[], failing: false }));
vi.mock("@rezerwo/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@rezerwo/api-client")>();
  return {
    ...actual,
    getRooms: async () => { if (api.failing) throw new Error("offline"); return actual.sampleRooms; },
    getOffices: async () => actual.sampleOffices,
    getBookings: async () => api.bookings,
  };
});

function booking(id: string, roomId: string, roomName: string, office: string, startsAt: string, endsAt: string, status: Booking["status"] = "confirmed"): Booking {
  return { id, roomId, roomName, office, startsAt, endsAt, title: id, attendees: 2, status };
}

afterEach(() => {
  vi.useRealTimers();
  api.bookings = [];
  api.failing = false;
});

async function roomsTable() {
  const card = (await screen.findByRole("heading", { name: "Sale biura" })).closest("section")!;
  await within(card).findByText("Wisła");
  return within(card).getByRole("table");
}
function nextBookingCell(table: HTMLElement, room: string) {
  const row = within(table).getByText(room).closest("tr")!;
  return within(row).getAllByRole("cell").at(-1)!;
}

describe("admin page", () => {
  it("shows the two manager screens", () => {
    render(<AdminPage />);
    expect(screen.getByRole("heading", { name: "Sale biura" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Rezerwacje biura" })).toBeInTheDocument();
  });

  it("shows each room's next booking in the office time as the last column", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-17T08:00:00Z"), toFake: ["Date"] });
    api.bookings = [
      booking("odra-1", "odra", "Odra", "Warszawa", "2026-12-18T11:00:00Z", "2026-12-18T12:00:00Z"),
      booking("wisla-2", "wisla", "Wisła", "Warszawa", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
      booking("wisla-cancelled", "wisla", "Wisła", "Warszawa", "2026-12-18T08:00:00Z", "2026-12-18T09:00:00Z", "cancelled"),
      booking("wisla-1", "wisla", "Wisła", "Warszawa", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
      booking("wisla-past", "wisla", "Wisła", "Warszawa", "2026-12-16T09:00:00Z", "2026-12-16T10:00:00Z"),
      booking("tejo-1", "tejo", "Tejo", "Lizbona", "2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z"),
    ];
    render(<AdminPage />);
    const table = await roomsTable();

    expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
    expect(nextBookingCell(table, "Wisła")).toHaveTextContent("18 gru, 10:00–11:00");
    expect(nextBookingCell(table, "Odra")).toHaveTextContent("18 gru, 12:00–13:00");
    expect(nextBookingCell(table, "Pilica")).toHaveTextContent("brak");
    const wislaCells = within(within(table).getByText("Wisła").closest("tr")!).getAllByRole("cell").map((cell) => cell.textContent);
    expect(wislaCells.slice(1, 4)).toEqual(["12 os.", "120 zł/h", "projektorwideokonferencjatablica"]);

    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(await within(table).findByText("Tejo")).toBeInTheDocument();
    expect(nextBookingCell(table, "Tejo")).toHaveTextContent("18 gru, 10:00–11:00");
    expect(nextBookingCell(table, "Douro")).toHaveTextContent("brak");
  });

  it("keeps the rooms table usable when loading data fails", async () => {
    api.failing = true;
    render(<AdminPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Nie udało się pobrać danych biura.");
    expect(screen.getByText("Brak sal w tym biurze.")).toBeInTheDocument();
  });
});
