package com.company.booking.domain.repository;

import java.util.List;
import java.util.UUID;

import com.company.booking.domain.model.BookingTicket;

import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface BookingTicketRepository
      extends CrudRepository<BookingTicket, UUID> {

   List<BookingTicket> findByBookingId(UUID bookingId);
}
