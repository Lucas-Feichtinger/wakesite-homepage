package com.company.booking.interfaces.rest;

import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.*;
import io.micronaut.security.annotation.Secured;
import io.micronaut.security.authentication.Authentication;
import io.micronaut.security.rules.SecurityRule;
import io.micronaut.validation.Validated;

import com.company.booking.domain.service.BookingSessionService;
import com.company.booking.interfaces.rest.dto.AssignEmployeesRequest;
import com.company.booking.interfaces.rest.dto.BookingHistoryEntry;
import com.company.booking.interfaces.rest.dto.DayAvailability;
import com.company.booking.interfaces.rest.dto.HourAvailability;
import com.company.booking.interfaces.rest.dto.LiftRentalRequest;
import com.company.booking.interfaces.rest.dto.SessionBookingDetail;
import com.company.booking.interfaces.rest.dto.SessionBookingRequest;
import com.company.booking.interfaces.rest.dto.SessionCreateRequest;
import com.company.booking.interfaces.rest.dto.SessionUpdateRequest;
import jakarta.validation.Valid;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.company.booking.domain.model.ScheduledSession;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Secured(SecurityRule.IS_AUTHENTICATED)
@Controller("/sessions")
public class BookingSessionController {

    private final BookingSessionService service;

    public BookingSessionController(BookingSessionService service) {
        this.service = service;
    }

    @Secured(SecurityRule.IS_ANONYMOUS)
    @Get("/{id}")
    public ScheduledSession findById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @Secured(SecurityRule.IS_ANONYMOUS)
    @Get("/range")
    public List<ScheduledSession> findBetween(
            @QueryValue LocalDate from,
            @QueryValue LocalDate to) {
        return service.findBetween(from, to);
    }

    @Secured("ADMIN")
    @Get("/range/admin")
    public List<ScheduledSession> findBetweenForAdmin(
            @QueryValue LocalDate from,
            @QueryValue LocalDate to) {
        return service.findBetweenForAdmin(from, to);
    }

    @Secured("ADMIN")
    @Post
    public ScheduledSession create(@Valid @Body SessionCreateRequest request) {
        return service.create(request);
    }

    @Secured("ADMIN")
    @Put("/{id}")
    public ScheduledSession update(UUID id, @Valid @Body SessionUpdateRequest request) {
        return service.update(id, request);
    }

    @Secured("ADMIN")
    @Delete("/{id}")
    public void delete(UUID id) {
        service.delete(id);
    }

    @Secured("ADMIN")
    @Post("/{id}/employees")
    public ScheduledSession assignEmployees(UUID id, @Valid @Body AssignEmployeesRequest request) {
        return service.assignEmployees(id, request);
    }

    @Secured("ADMIN")
    @Get("/{id}/bookings")
    public List<SessionBookingDetail> getSessionBookings(UUID id) {
        return service.getSessionBookings(id);
    }

    @Post("/{id}/book")
    public ScheduledSession book(UUID id, Authentication authentication, @Valid @Body SessionBookingRequest request) {
        return service.book(id, authentication.getName(), request);
    }

    @Post("/rentals")
    public ScheduledSession bookLiftRental(Authentication authentication, @Valid @Body LiftRentalRequest request) {
        return service.bookLiftRental(authentication.getName(), request);
    }

    @Get("/bookings")
    public List<BookingHistoryEntry> getMyBookings(Authentication authentication) {
        return service.getBookingHistory(authentication.getName());
    }

    @Secured(SecurityRule.IS_ANONYMOUS)
    @Get("/rentals/availability")
    public List<HourAvailability> getRentalAvailability(@QueryValue LocalDate date) {
        return service.getRentalAvailability(date);
    }

    @Secured(SecurityRule.IS_ANONYMOUS)
    @Get("/rentals/availability/range")
    public List<DayAvailability> getRentalAvailabilityRange(
            @QueryValue LocalDate from,
            @QueryValue LocalDate to) {
        return service.getRentalAvailabilityRange(from, to);
    }
}
