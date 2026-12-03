package com.company.booking.domain.repository;

import java.util.List;
import java.util.UUID;

import com.company.booking.domain.model.Booking;

import io.micronaut.data.annotation.Query;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface BookingRepository
      extends CrudRepository<Booking, UUID> {

   List<Booking> findByScheduledSessionId(UUID scheduledSessionId);

   /** Cancelled bookings don't count: a cancelled exclusive rental no longer blocks the slot. */
   @Query("""
         SELECT EXISTS (
             SELECT 1 FROM bookings
             WHERE scheduled_session_id = :scheduledSessionId
               AND exclusive = :exclusive
               AND status <> 'CANCELLED'
         )
         """)
   boolean existsByScheduledSessionIdAndExclusive(UUID scheduledSessionId, Boolean exclusive);

   List<Booking> findByCustomerIdOrderByCreatedAtDesc(UUID customerId);
}
