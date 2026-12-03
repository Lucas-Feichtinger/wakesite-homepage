package com.company.booking.domain.repository;

import io.micronaut.data.annotation.Query;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

import com.company.booking.domain.model.ScheduledSession;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface ScheduledSessionRepository extends CrudRepository<ScheduledSession, UUID> {

  @Query("""
          SELECT *
          FROM scheduled_sessions
          WHERE start_time >= :from
            AND start_time < :to
            AND deleted_at IS NULL
          ORDER BY start_time
      """)
  List<ScheduledSession> findBetween(LocalDateTime from, LocalDateTime to);

  // The exclusive-booking queries below ignore CANCELLED bookings, so a cancelled lift rental frees the lift again.
  @Query("""
          SELECT COUNT(*)
          FROM scheduled_sessions s
          WHERE s.start_time < :end
            AND s.end_time > :start
            AND s.status <> 'CANCELLED'
            AND s.deleted_at IS NULL
            AND EXISTS (
                SELECT 1 FROM bookings b
                WHERE b.scheduled_session_id = s.id AND b.exclusive = true AND b.status <> 'CANCELLED'
            )
      """)
  Long countExclusiveOverlaps(LocalDateTime start, LocalDateTime end);

  @Query("""
          SELECT COALESCE(SUM(s.booked_count), 0)
          FROM scheduled_sessions s
          WHERE s.start_time < :end
            AND s.end_time > :start
            AND s.status <> 'CANCELLED'
            AND s.deleted_at IS NULL
            AND NOT EXISTS (
                SELECT 1 FROM bookings b
                WHERE b.scheduled_session_id = s.id AND b.exclusive = true AND b.status <> 'CANCELLED'
            )
      """)
  Long sumSharedRidersOverlapping(LocalDateTime start, LocalDateTime end);

  @Query("""
          SELECT *
          FROM scheduled_sessions s
          WHERE s.start_time < :end
            AND s.end_time > :start
            AND s.status <> 'CANCELLED'
            AND s.deleted_at IS NULL
            AND EXISTS (
                SELECT 1 FROM bookings b
                WHERE b.scheduled_session_id = s.id AND b.exclusive = true AND b.status <> 'CANCELLED'
            )
      """)
  List<ScheduledSession> findExclusiveOverlapping(LocalDateTime start, LocalDateTime end);

  /** Arbitrary app-wide key for pg_advisory_xact_lock serialising all booking/bookedCount writes. */
  long BOOKING_WRITE_LOCK_KEY = 7_311_202_601L;

  /**
   * Serialises all booking writes (capacity check + bookedCount update) across requests. Transaction-scoped:
   * must be called inside a transaction and is released automatically on commit/rollback.
   */
  @Query("SELECT 1 FROM pg_advisory_xact_lock(:key)")
  Integer lockBookingWrites(long key);
}
