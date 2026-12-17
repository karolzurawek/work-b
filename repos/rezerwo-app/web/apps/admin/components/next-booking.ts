import type { Booking } from "@rezerwo/api-client";

/**
 * The room's next booking: the confirmed one with the earliest start that has not ended yet.
 * A meeting in progress still counts; one ending exactly at `now` has already ended.
 */
export function nextBookingForRoom(bookings: readonly Booking[], roomId: string, now: Date): Booking | undefined {
  const nowMs = now.getTime();
  let next: Booking | undefined;
  for (const booking of bookings) {
    if (booking.roomId !== roomId || booking.status !== "confirmed" || !(Date.parse(booking.endsAt) > nowMs)) continue;
    if (!next || Date.parse(booking.startsAt) < Date.parse(next.startsAt)) next = booking;
  }
  return next;
}
