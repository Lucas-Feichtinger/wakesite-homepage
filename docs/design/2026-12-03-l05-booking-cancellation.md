# L-05 Booking cancellation

Date: 2026-12-03. Status: done 2026-12-03 (uncommitted), see Outcome. Ticket: `2026-11-10-launch-tickets.md` L-05.

## Goal
Customers cancel their own bookings online up to a deadline; admins cancel any booking or a whole session.
Cancelling frees capacity/the lift, restores a redeemed coupon and sends a mail.

## Owner decisions (2026-12-03)
- Customer deadline: **24 h** before start for shared sessions, **48 h** for exclusive lift rentals. After that only staff.
- **Whole booking only** (no partial cancellation).
- Admin cancels or deletes a session -> **all its CONFIRMED bookings are cancelled** (coupons restored, mail to each customer).
- Priority tickets and bought coupons (`/price-orders`, product orders) are **out of scope**: not cancellable online.
- Payment is cash on arrival: no money refund logic.

## No DB migration
`bookings.status` (`CONFIRMED` | `CANCELLED`, VARCHAR) and `bookings.cancelled_at` already exist (V6). Highest migration stays V19.

## Backend (package `com.company.booking`, plus `CouponService`)
Rules for one booking cancellation (shared by all paths), inside `@Transactional` and after
`sessionRepository.lockBookingWrites(BOOKING_WRITE_LOCK_KEY)`:
1. Booking must be `CONFIRMED`, else 409.
2. `status = CANCELLED`, `cancelledAt = now`, `updatedAt = now`.
3. Shared booking: `session.bookedCount -= partySize` (never below 0); if session status was `FULL` and now
   `bookedCount < capacity`, set `ACTIVE`.
4. Exclusive booking (lift rental): session `bookedCount = 0`, `status = CANCELLED` (the slot only existed or was
   blocked for this rental; cancelling it frees the lift because all overlap queries skip `CANCELLED` sessions).
5. Coupon restore: new `CouponService.restoreForBooking(UUID bookingId)`: for each `coupon_redemptions` row of the
   booking: `BALANCE` coupon -> `remainingValue += discountAmount` (capped at `originalValue`), status back to `ACTIVE`;
   `VIP_PERCENTAGE` -> nothing to give back. Then delete the redemption rows. Needs `findByBookingId` on
   `CouponRedemptionRepository`.
6. Publish a `BookingCancelledEvent(customer, session, booking, byAdmin)`; a new `BookingCancellationMailer`
   sends the mail `AFTER_COMMIT` (same pattern and error handling as `BookingConfirmationMailer`, German text,
   subject `Deine Buchung wurde storniert – <title>`; if `byAdmin`, the text says the park cancelled it and to contact us).

**Bug to fix on the way:** cancelled exclusive bookings must not count as exclusive anymore. Every query that checks
"an exclusive booking exists" (`existsByScheduledSessionIdAndExclusive`, `countExclusiveOverlaps`,
`sumSharedRidersOverlapping`, `findExclusiveOverlapping`, and anything similar in `AvailabilityService`) must ignore
bookings with `status = 'CANCELLED'`.

Session cascade (`SessionAdminService`):
- `update`: if the new status is `CANCELLED` and the old one was not, cancel every `CONFIRMED` booking of the session
  with the rules above (`byAdmin = true`), but keep the session `CANCELLED` and set its `bookedCount = 0`.
  Setting it back to `ACTIVE` later does **not** restore bookings.
- `delete`: same cascade before setting `deletedAt`.

Customer deadline: `cancellableUntil = startTime - 24h` (shared) or `- 48h` (exclusive). Server time, `LocalDateTime`
like the rest of the booking code.

## API contract
All errors use the existing Micronaut error body produced by `HttpStatusException` (the frontend reads it with
`apiRequest`/`getErrorMessage` as everywhere else). Messages below are exact.

### 1. Customer cancels own booking
`POST /sessions/bookings/{bookingId}/cancel`, auth `IS_AUTHENTICATED`, no request body.
- `204 No Content` on success.
- `404` `"Booking not found."`: unknown id, or the booking belongs to another user (don't reveal which).
- `409` `"This booking is already cancelled."`
- `409` `"The cancellation deadline has passed. Please contact us to cancel."`: now is after `cancellableUntil`.

### 2. Admin cancels any booking
`POST /sessions/{sessionId}/bookings/{bookingId}/cancel`, auth `ADMIN`, no request body. No deadline.
- `204 No Content`.
- `404` `"Booking not found."`: unknown id or booking not in this session.
- `409` `"This booking is already cancelled."`

### 3. Booking history gets one new field
`GET /sessions/bookings` (existing). `BookingHistoryEntry` adds:
```json
"cancellableUntil": "2026-12-10T10:00:00"   // string (LocalDateTime) or null
```
Non-null only if `status == "CONFIRMED"`, `sessionId != null` (not a product order) and now is before the deadline.
The frontend shows the cancel button exactly when `cancellableUntil != null`; it never computes the 24/48 h itself.
`status` values stay `"CONFIRMED"` | `"CANCELLED"` (product orders keep their own status strings).

### 4. Admin session bookings (existing, unchanged shape)
`GET /sessions/{id}/bookings` -> `SessionBookingDetail[]`; `status` is already included and now can be `"CANCELLED"`.
Cancelled bookings stay in the list.

### 5. Session cancel/delete (existing endpoints, new behaviour only)
`PUT /sessions/{id}` with `status: "CANCELLED"` and `DELETE /sessions/{id}`: cascade described above. Same responses as today.

## Frontend
- Types: `BookingHistoryEntry.cancellableUntil: string | null` in `pages/booking/booking-dto.ts`.
- API (`pages/booking/booking-api.tsx`): `cancelMyBooking(bookingId)` -> `POST sessions/bookings/{id}/cancel`;
  `cancelSessionBooking(sessionId, bookingId)` -> `POST sessions/{sessionId}/bookings/{bookingId}/cancel`.
- Account page `pages/account/booking-history.tsx`: "Cancel booking" button on entries with `cancellableUntil`,
  small text "Free cancellation until <date, time>". Confirm step before the call (inline confirm or the existing
  dialog pattern; no `window.confirm`). On success reload the list and show a success toast; on error show the message.
  Upcoming confirmed bookings past the deadline show "Cancellation only by phone" with the park's phone if it exists
  in the locale files, otherwise just the text.
- Admin `pages/admin-dashboard/calendar/session-detail-panel.tsx`: per `CONFIRMED` booking a "Cancel" button with
  `ConfirmDialog`; on success reload bookings and call `onSaved` so the calendar count refreshes. Cancelled bookings
  show a "Cancelled" badge. Changing the session status to `CANCELLED` or deleting it shows a warning in the confirm
  text: "All N bookings will be cancelled and the customers notified." (N = confirmed bookings).
- i18n keys under `account.bookings.cancel*` (de + en). Admin panel is English-only today: keep it that way.

## Edge cases
- Double click / two tabs: second call gets 409 already cancelled (lock + status check).
- Booking whose session was soft-deleted: the cascade already cancelled it -> 409 already cancelled.
- Coupon fully used (`EXHAUSTED`) -> back to `ACTIVE` with the restored value.
- Shared session at `FULL` -> back to `ACTIVE` after a cancellation; a `CANCELLED`/`COMPLETED` session keeps its status.
- Past bookings: customer deadline already passed -> 409; admin may still cancel (no-show records) - allowed.

## Test plan
Backend (JUnit + Mockito, `BookingServiceTest`/new `BookingCancellationServiceTest`, `CouponServiceTest`, `SessionAdminServiceTest`):
own booking ok, someone else's -> 404, deadline 24 h / 48 h boundaries, already cancelled -> 409, bookedCount and
FULL->ACTIVE, exclusive -> session CANCELLED, coupon restore (balance, exhausted, capped, VIP no-op), event published,
cascade on update-to-CANCELLED and delete, cancelled exclusive booking no longer blocks availability.
Frontend (Vitest + RTL): button only when `cancellableUntil`, confirm then API call then reload, error message shown;
admin cancel button + dialog.

## Open (not now)
Real mail delivery waits for L-02 (mails go to `LoggingEmailService` until then). Refunds come with L-01.

## Outcome (2026-12-03)
Backend + frontend built in parallel against the contract; contract check OK. Review: backend approved first time;
frontend 2 fix rounds (calendar-page delete dialog had no cascade warning; stale `bookedCount`/status on admin save;
panel closed after a cancel; a11y focus/labels; warning missing when the bookings fetch fails).
Tests: backend +30 (BookingCancellationService, mailer, coupon restore, session cascade), frontend +17.
Accepted limits: SQL changes (`b.status <> 'CANCELLED'`) only tested via mocks until a real-DB test exists (needs
`backend/.env.test`); deadline uses server `LocalDateTime` (server must run on Europe/Vienna, check at L-07);
"Hallo null" if a booking has no contact name (same as the confirmation mail); `restoreForBooking` sets ACTIVE even
for a 0 discount (harmless). Mails only reach the log until L-02.
