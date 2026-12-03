package com.company.booking.domain.service;

import jakarta.inject.Singleton;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.UUID;
import java.util.stream.StreamSupport;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.ScheduledSession;
import com.company.booking.domain.model.SessionType;
import com.company.booking.domain.repository.BookingRepository;
import com.company.booking.domain.repository.BookingTicketRepository;
import com.company.booking.domain.repository.ScheduledSessionRepository;
import com.company.booking.interfaces.rest.dto.AssignEmployeesRequest;
import com.company.booking.interfaces.rest.dto.BookingTicketDetail;
import com.company.booking.interfaces.rest.dto.SessionBookingDetail;
import com.company.booking.interfaces.rest.dto.SessionCreateRequest;
import com.company.booking.interfaces.rest.dto.SessionUpdateRequest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;

/**
 * Admin management of scheduled sessions (create, update, employee assignment, booking details).
 * Depends on {@link AvailabilityService} for shared session/type lookups.
 */
@Singleton
public class SessionAdminService {

    private static final int DEFAULT_CAPACITY = 12;
    private static final int DEFAULT_SESSION_DURATION_HOURS = 2;
    private static final LocalTime CAMP_START_TIME = LocalTime.of(9, 0);
    private static final LocalTime CAMP_END_TIME = LocalTime.of(13, 0);

    private final ScheduledSessionRepository sessionRepository;
    private final BookingRepository bookingRepository;
    private final BookingTicketRepository bookingTicketRepository;
    private final AuthenticationRepository authenticationRepository;
    private final AvailabilityService availabilityService;
    private final BookingCancellationService bookingCancellationService;

    public SessionAdminService(ScheduledSessionRepository sessionRepository,
            BookingRepository bookingRepository,
            BookingTicketRepository bookingTicketRepository,
            AuthenticationRepository authenticationRepository,
            AvailabilityService availabilityService,
            BookingCancellationService bookingCancellationService) {
        this.sessionRepository = sessionRepository;
        this.bookingRepository = bookingRepository;
        this.bookingTicketRepository = bookingTicketRepository;
        this.authenticationRepository = authenticationRepository;
        this.availabilityService = availabilityService;
        this.bookingCancellationService = bookingCancellationService;
    }

    /** Falls back to a default duration for non-camp sessions when the client omits an end time. */
    private LocalDateTime resolveEndTime(SessionType type, LocalDateTime startTime, LocalDateTime endTime) {
        if (endTime != null) {
            return endTime;
        }
        if ("CAMP".equals(type.getCode())) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Camp end time is required.");
        }
        return startTime.plusHours(DEFAULT_SESSION_DURATION_HOURS);
    }

    /** Camps are admin-managed week-long blocks: Monday 10:00 through Friday 13:00 of the same week. */
    private void validateCampWindow(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Start and end time are required.");
        }
        if (start.getDayOfWeek() != DayOfWeek.MONDAY || !start.toLocalTime().equals(CAMP_START_TIME)) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                    "Camps must start on a Monday at " + CAMP_START_TIME + ".");
        }
        if (end.getDayOfWeek() != DayOfWeek.FRIDAY || !end.toLocalTime().equals(CAMP_END_TIME)) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                    "Camps must end on a Friday at " + CAMP_END_TIME + ".");
        }
        if (!end.toLocalDate().equals(start.toLocalDate().plusDays(4))) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                    "Camps must span Monday through Friday of the same week.");
        }
    }

    @Transactional(readOnly = true)
    public List<SessionBookingDetail> getSessionBookings(UUID sessionId) {
        List<Booking> bookings = bookingRepository.findByScheduledSessionId(sessionId);

        List<SessionBookingDetail> details = new ArrayList<>();
        for (Booking booking : bookings) {
            List<BookingTicketDetail> tickets = bookingTicketRepository.findByBookingId(booking.getId()).stream()
                    .map(ticket -> new BookingTicketDetail(
                            ticket.getTicketNumber(),
                            ticket.getBoardChoice(),
                            ticket.getWetsuit(),
                            ticket.getCoaching(),
                            ticket.getFoil(),
                            ticket.getTicketType()))
                    .toList();

            details.add(new SessionBookingDetail(
                    booking.getId(),
                    booking.getContactName(),
                    booking.getContactPhone(),
                    booking.getPartySize(),
                    booking.getExclusive(),
                    booking.getLiftPreference(),
                    booking.getStatus(),
                    booking.getCreatedAt(),
                    tickets));
        }

        return details;
    }

    @Transactional
    public ScheduledSession create(SessionCreateRequest request) {
        SessionType type = availabilityService.requireSessionTypeByCode(request.sessionType());
        LocalDateTime endTime = resolveEndTime(type, request.startTime(), request.endTime());
        if ("CAMP".equals(type.getCode())) {
            validateCampWindow(request.startTime(), endTime);
        }

        ScheduledSession session = new ScheduledSession();
        session.setSessionTypeId(type.getId());
        session.setTitle(request.title());
        session.setLocation("");
        // request.description() has no home anymore — descriptions live on SessionType now.
        session.setStartTime(request.startTime());
        session.setEndTime(endTime);
        session.setCapacity(request.capacity() != null ? request.capacity() : DEFAULT_CAPACITY);
        session.setBookedCount(0);
        session.setStatus("ACTIVE");
        session.setIsPublic(request.isPublic() != null ? request.isPublic() : true);
        session.setCreatedAt(LocalDateTime.now());
        session.setUpdatedAt(LocalDateTime.now());
        session = sessionRepository.save(session);
        return availabilityService.applyType(session, type);
    }

    @Transactional
    public ScheduledSession update(UUID id, SessionUpdateRequest request) {
        // Same lock as BookingService: otherwise a concurrent booking's bookedCount increment can be overwritten.
        sessionRepository.lockBookingWrites(ScheduledSessionRepository.BOOKING_WRITE_LOCK_KEY);
        ScheduledSession session = availabilityService.loadSession(id);
        boolean cancelling = "CANCELLED".equalsIgnoreCase(request.status())
                && !"CANCELLED".equalsIgnoreCase(session.getStatus());

        SessionType type = availabilityService.requireSessionTypeByCode(request.sessionType());
        LocalDateTime endTime = resolveEndTime(type, request.startTime(), request.endTime());
        if ("CAMP".equals(type.getCode())) {
            validateCampWindow(request.startTime(), endTime);
        }
        session.setSessionTypeId(type.getId());
        session.setTitle(request.title());
        session.setStartTime(request.startTime());
        session.setEndTime(endTime);
        session.setCapacity(request.capacity() != null ? request.capacity() : session.getCapacity());
        session.setBookedCount(request.bookedCount() != null ? request.bookedCount() : session.getBookedCount());
        session.setStatus(request.status() != null ? request.status() : session.getStatus());
        session.setIsPublic(request.isPublic() != null ? request.isPublic() : session.getIsPublic());
        session.setUpdatedAt(LocalDateTime.now());
        if (cancelling) {
            // Cancelling the session cancels all its bookings; reactivating it later does not restore them.
            bookingCancellationService.cancelAllForSession(session);
            session.setBookedCount(0);
            session.setStatus("CANCELLED");
        }

        session = sessionRepository.update(session);
        return availabilityService.applyType(session, type);
    }

    @Transactional
    public void delete(UUID id) {
        sessionRepository.lockBookingWrites(ScheduledSessionRepository.BOOKING_WRITE_LOCK_KEY);
        ScheduledSession session = availabilityService.loadSession(id);
        // Cancel all CONFIRMED bookings first (coupons restored, customers notified) so none stay on a deleted session.
        bookingCancellationService.cancelAllForSession(session);
        session.setDeletedAt(LocalDateTime.now());
        session.setUpdatedAt(LocalDateTime.now());
        sessionRepository.update(session);
    }

    @Transactional
    public ScheduledSession assignEmployees(UUID sessionId, AssignEmployeesRequest request) {
        ScheduledSession session = availabilityService.loadSession(sessionId);

        Iterable<User> foundUsers = authenticationRepository.findAllById(request.employeeIds());

        List<User> employees = StreamSupport.stream(foundUsers.spliterator(), false)
                .filter(user -> "EMPLOYEE".equalsIgnoreCase(user.getRole()))
                .toList();

        if (employees.size() != request.employeeIds().size()) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "One or more users were not found or are not employees.");
        }

        session.setAssignedEmployees(new HashSet<>(employees));
        session.setUpdatedAt(LocalDateTime.now());
        session = sessionRepository.update(session);
        return availabilityService.applyType(session, availabilityService.loadType(session));
    }

}
