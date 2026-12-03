package com.company.booking.domain.service;

import jakarta.inject.Singleton;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

import com.company.booking.domain.model.ScheduledSession;
import com.company.booking.domain.model.SessionType;
import com.company.booking.domain.repository.ScheduledSessionRepository;
import com.company.booking.domain.repository.SessionTypeRepository;
import com.company.booking.interfaces.rest.dto.DayAvailability;
import com.company.booking.interfaces.rest.dto.HourAvailability;
import com.company.pricing.domain.service.PriceService;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;

/**
 * Read side of scheduled sessions and lift capacity. Also hosts the package-private session/type
 * helpers shared with {@link SessionAdminService} and {@link BookingService}.
 */
@Singleton
public class AvailabilityService {

    private static final int LIFT_COUNT = 2;
    static final int RENTAL_LIFT_CAPACITY = 6;
    private static final int MAX_CONCURRENT_RENTALS = 1;
    private static final int RENTAL_UNIT_COST = 2;
    private static final int WINDOW_CAPACITY = LIFT_COUNT * RENTAL_LIFT_CAPACITY;
    static final LocalTime OPEN_TIME = LocalTime.of(9, 0);
    static final LocalTime CLOSE_TIME = LocalTime.of(20, 0);
    private static final int MAX_RANGE_DAYS = 62;

    private final ScheduledSessionRepository sessionRepository;
    private final SessionTypeRepository sessionTypeRepository;
    private final PriceService priceService;

    public AvailabilityService(ScheduledSessionRepository sessionRepository,
            SessionTypeRepository sessionTypeRepository,
            PriceService priceService) {
        this.sessionRepository = sessionRepository;
        this.sessionTypeRepository = sessionTypeRepository;
        this.priceService = priceService;
    }

    SessionType requireSessionTypeByCode(String code) {
        return sessionTypeRepository.findByCode(code)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.BAD_REQUEST, "Unknown session type: " + code));
    }

    /**
     * sessionType/description aren't real columns on ScheduledSession anymore (normalized into
     * SessionType) — this populates the transient fields from the joined type so the JSON response
     * keeps its pre-normalization shape.
     */
    ScheduledSession applyType(ScheduledSession session, SessionType type) {
        session.setSessionType(type.getCode());
        session.setDescription(type.getDescription());
        session.setPriceAdult(priceService.formatPrice(type.getPriceAdult()));
        session.setPriceChild(priceService.formatPrice(type.getPriceChild()));
        return session;
    }

    SessionType loadType(ScheduledSession session) {
        return sessionTypeRepository.findById(session.getSessionTypeId())
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Session type not found."));
    }

    /** Loads a session that is not soft-deleted; deleted sessions are 404 for reads and bookings. */
    ScheduledSession loadSession(UUID id) {
        return sessionRepository.findById(id)
                .filter(session -> session.getDeletedAt() == null)
                .orElseThrow(() -> new HttpStatusException(
                        HttpStatus.NOT_FOUND,
                        "Booking session not found."));
    }

    private static void validateRange(LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "'from' must not be after 'to'.");
        }
        if (ChronoUnit.DAYS.between(from, to) > MAX_RANGE_DAYS) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                    "Date range must not exceed " + MAX_RANGE_DAYS + " days.");
        }
    }

    /**
     * A confirmed lift rental reserves {@code RENTAL_UNIT_COST} slots per overlapping hour on any
     * shared session it overlaps, without ever mutating the shared session's stored bookedCount —
     * this is computed fresh on every read so a cancelled rental frees the capacity automatically.
     */
    int computeRentalBlockedCapacity(ScheduledSession session, List<ScheduledSession> exclusiveOverlaps) {
        int blocked = 0;
        for (ScheduledSession exclusive : exclusiveOverlaps) {
            LocalDateTime overlapStart = session.getStartTime().isAfter(exclusive.getStartTime())
                    ? session.getStartTime() : exclusive.getStartTime();
            LocalDateTime overlapEnd = session.getEndTime().isBefore(exclusive.getEndTime())
                    ? session.getEndTime() : exclusive.getEndTime();
            long overlapHours = Duration.between(overlapStart, overlapEnd).toHours();
            if (overlapHours > 0) {
                blocked += (int) (RENTAL_UNIT_COST * overlapHours);
            }
        }
        return Math.min(blocked, Math.max(0, session.getCapacity() - session.getBookedCount()));
    }

    private void applyRentalCapacityDisplay(ScheduledSession session, List<ScheduledSession> exclusiveOverlaps) {
        if ("RENTAL".equals(session.getSessionType())) {
            return;
        }
        int blocked = computeRentalBlockedCapacity(session, exclusiveOverlaps);
        if (blocked > 0) {
            session.setBookedCount(session.getBookedCount() + blocked);
        }
    }

    @Transactional(readOnly = true)
    public ScheduledSession findById(UUID id) {
        ScheduledSession session = loadSession(id);
        applyType(session, loadType(session));
        List<ScheduledSession> exclusiveOverlaps = sessionRepository.findExclusiveOverlapping(
                session.getStartTime(), session.getEndTime());
        applyRentalCapacityDisplay(session, exclusiveOverlaps);
        return session;
    }

    @Transactional(readOnly = true)
    public List<ScheduledSession> findBetween(LocalDate from, LocalDate to) {
        return findBetween(from, to, false);
    }

    @Transactional(readOnly = true)
    public List<ScheduledSession> findBetweenForAdmin(LocalDate from, LocalDate to) {
        return findBetween(from, to, true);
    }

    private List<ScheduledSession> findBetween(LocalDate from, LocalDate to, boolean includeRentals) {
        validateRange(from, to);

        LocalDateTime start = from.atStartOfDay();

        LocalDateTime end = to.plusDays(1).atStartOfDay();

        List<ScheduledSession> sessions = sessionRepository.findBetween(start, end);
        List<ScheduledSession> exclusiveOverlaps = sessionRepository.findExclusiveOverlapping(start, end);

        Map<UUID, SessionType> typesById = StreamSupport
                .stream(sessionTypeRepository.findAll().spliterator(), false)
                .collect(Collectors.toMap(SessionType::getId, type -> type));

        for (ScheduledSession session : sessions) {
            SessionType type = typesById.get(session.getSessionTypeId());
            if (type != null) {
                applyType(session, type);
            }
            applyRentalCapacityDisplay(session, exclusiveOverlaps);
        }

        if (includeRentals) {
            return sessions;
        }

        return sessions.stream()
                .filter(session -> !"RENTAL".equals(session.getSessionType()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<HourAvailability> getRentalAvailability(LocalDate date) {
        List<HourAvailability> result = new ArrayList<>();

        for (LocalTime hour = OPEN_TIME; hour.isBefore(CLOSE_TIME); hour = hour.plusHours(1)) {
            LocalDateTime slotStart = LocalDateTime.of(date, hour);
            LocalDateTime slotEnd = slotStart.plusHours(1);

            long exclusiveOverlapCount = sessionRepository.countExclusiveOverlaps(slotStart, slotEnd);
            long sharedRidersOverlapping = sessionRepository.sumSharedRidersOverlapping(slotStart, slotEnd);
            boolean bookable = isBookable(exclusiveOverlapCount, sharedRidersOverlapping);

            result.add(new HourAvailability(hour.toString(), (int) sharedRidersOverlapping,
                    (int) exclusiveOverlapCount, bookable));
        }

        return result;
    }

    @Transactional(readOnly = true)
    public List<DayAvailability> getRentalAvailabilityRange(LocalDate from, LocalDate to) {
        validateRange(from, to);
        List<DayAvailability> result = new ArrayList<>();

        for (LocalDate date = from; !date.isAfter(to); date = date.plusDays(1)) {
            List<HourAvailability> hours = getRentalAvailability(date);
            long bookableCount = hours.stream().filter(HourAvailability::bookable).count();

            String status;
            if (bookableCount == 0) {
                status = "FULL";
            } else if (bookableCount == hours.size()) {
                status = "FREE";
            } else {
                status = "LIMITED";
            }

            result.add(new DayAvailability(date, status));
        }

        return result;
    }

    boolean hasCapacityForRental(LocalDateTime start, LocalDateTime end) {
        long exclusiveOverlapCount = sessionRepository.countExclusiveOverlaps(start, end);
        long sharedRidersOverlapping = sessionRepository.sumSharedRidersOverlapping(start, end);

        return isBookable(exclusiveOverlapCount, sharedRidersOverlapping);
    }

    private boolean isBookable(long exclusiveOverlapCount, long sharedRidersOverlapping) {
        return exclusiveOverlapCount < MAX_CONCURRENT_RENTALS
                && exclusiveOverlapCount * RENTAL_UNIT_COST + sharedRidersOverlapping
                        + RENTAL_UNIT_COST <= WINDOW_CAPACITY;
    }

}
