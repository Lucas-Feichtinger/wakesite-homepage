package com.company.booking.domain.service;

import jakarta.inject.Singleton;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.BookingTicket;
import com.company.booking.domain.model.ScheduledSession;
import com.company.booking.domain.model.SessionType;
import com.company.booking.domain.repository.BookingRepository;
import com.company.booking.domain.repository.BookingTicketRepository;
import com.company.booking.domain.repository.ScheduledSessionRepository;
import com.company.booking.domain.repository.SessionTypeRepository;
import com.company.booking.interfaces.rest.dto.AssignEmployeesRequest;
import com.company.booking.interfaces.rest.dto.BookingHistoryEntry;
import com.company.booking.interfaces.rest.dto.DayAvailability;
import com.company.booking.interfaces.rest.dto.HourAvailability;
import com.company.booking.interfaces.rest.dto.LiftRentalRequest;
import com.company.booking.interfaces.rest.dto.BookingTicketDetail;
import com.company.booking.interfaces.rest.dto.SessionBookingDetail;
import com.company.booking.interfaces.rest.dto.SessionBookingRequest;
import com.company.booking.interfaces.rest.dto.SessionCreateRequest;
import com.company.booking.interfaces.rest.dto.SessionUpdateRequest;
import com.company.booking.interfaces.rest.dto.TicketGearRequest;
import com.company.pricing.domain.model.Product;
import com.company.pricing.domain.model.ProductOrder;
import com.company.pricing.domain.repository.ProductOrderRepository;
import com.company.pricing.domain.repository.ProductRepository;
import com.company.pricing.domain.service.CouponService;
import com.company.pricing.domain.service.PriceService;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;

@Singleton
public class BookingSessionService {

    private static final int LIFT_COUNT = 2;
    private static final int RENTAL_LIFT_CAPACITY = 6;
    private static final int MAX_CONCURRENT_RENTALS = 1;
    private static final int RENTAL_UNIT_COST = 2;
    private static final int WINDOW_CAPACITY = LIFT_COUNT * RENTAL_LIFT_CAPACITY;
    private static final int DEFAULT_CAPACITY = 12;
    private static final int DEFAULT_SESSION_DURATION_HOURS = 2;
    private static final LocalTime OPEN_TIME = LocalTime.of(9, 0);
    private static final LocalTime CLOSE_TIME = LocalTime.of(20, 0);
    private static final LocalTime CAMP_START_TIME = LocalTime.of(9, 0);
    private static final LocalTime CAMP_END_TIME = LocalTime.of(13, 0);
    private static final int MAX_TICKETS_PER_BOOKING = 12;
    private static final Set<String> VALID_BOARD_CHOICES = Set.of("none", "beginner", "pro");
    private static final Set<String> VALID_TICKET_TYPES = Set.of("ADULT", "CHILD");

    private final ScheduledSessionRepository sessionRepository;
    private final SessionTypeRepository sessionTypeRepository;
    private final BookingRepository bookingRepository;
    private final BookingTicketRepository bookingTicketRepository;
    private final AuthenticationRepository authenticationRepository;
    private final BookingConfirmationMailer confirmationMailer;
    private final ProductOrderRepository productOrderRepository;
    private final ProductRepository productRepository;
    private final CouponService couponService;
    private final PriceService priceService;

    public BookingSessionService(ScheduledSessionRepository sessionRepository,
            SessionTypeRepository sessionTypeRepository,
            BookingRepository bookingRepository,
            BookingTicketRepository bookingTicketRepository,
            AuthenticationRepository authenticationRepository,
            BookingConfirmationMailer confirmationMailer,
            ProductOrderRepository productOrderRepository,
            ProductRepository productRepository,
            CouponService couponService,
            PriceService priceService) {
        this.sessionRepository = sessionRepository;
        this.sessionTypeRepository = sessionTypeRepository;
        this.bookingRepository = bookingRepository;
        this.bookingTicketRepository = bookingTicketRepository;
        this.authenticationRepository = authenticationRepository;
        this.confirmationMailer = confirmationMailer;
        this.productOrderRepository = productOrderRepository;
        this.productRepository = productRepository;
        this.couponService = couponService;
        this.priceService = priceService;
    }

    private BigDecimal computeSharedBookingAmount(SessionType type, List<TicketGearRequest> tickets) {
        BigDecimal amount = BigDecimal.ZERO;
        for (TicketGearRequest ticket : tickets) {
            BigDecimal unitPrice = "CHILD".equals(ticket.ticketType()) ? type.getPriceChild() : type.getPriceAdult();
            amount = amount.add(unitPrice);
            amount = amount.add(priceService.getGearAddonAmount(ticket.boardChoice(), Boolean.TRUE.equals(ticket.wetsuit()),
                    Boolean.TRUE.equals(ticket.coaching()), Boolean.TRUE.equals(ticket.foil())));
        }
        return amount.setScale(2, java.math.RoundingMode.HALF_UP);
    }

    private BigDecimal computeExclusiveRentalAmount(ScheduledSession session, List<TicketGearRequest> tickets) {
        SessionType rentalType = requireSessionTypeByCode("RENTAL");
        long hours = Duration.between(session.getStartTime(), session.getEndTime()).toHours();
        BigDecimal amount = rentalType.getPriceAdult()
                .add(priceService.getRentalExtraHourPrice().multiply(BigDecimal.valueOf(Math.max(0, hours - 1))));

        if (tickets != null && !tickets.isEmpty()) {
            for (TicketGearRequest ticket : tickets) {
                amount = amount.add(priceService.getGearAddonAmount(ticket.boardChoice(), Boolean.TRUE.equals(ticket.wetsuit()),
                        Boolean.TRUE.equals(ticket.coaching()), Boolean.TRUE.equals(ticket.foil())));
            }
        }

        return amount.setScale(2, java.math.RoundingMode.HALF_UP);
    }

    private SessionType requireSessionTypeByCode(String code) {
        return sessionTypeRepository.findByCode(code)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.BAD_REQUEST, "Unknown session type: " + code));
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

    /**
     * sessionType/description aren't real columns on ScheduledSession anymore (normalized into
     * SessionType) — this populates the transient fields from the joined type so the JSON response
     * keeps its pre-normalization shape.
     */
    private ScheduledSession applyTypeShim(ScheduledSession session) {
        SessionType type = sessionTypeRepository.findById(session.getSessionTypeId())
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Session type not found."));
        session.setSessionType(type.getCode());
        session.setDescription(type.getDescription());
        session.setPriceAdult(priceService.formatPrice(type.getPriceAdult()));
        session.setPriceChild(priceService.formatPrice(type.getPriceChild()));
        return session;
    }

    private ScheduledSession loadSession(UUID id) {
        ScheduledSession session = sessionRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(
                        HttpStatus.NOT_FOUND,
                        "Booking session not found."));
        return applyTypeShim(session);
    }

    /**
     * A confirmed lift rental reserves {@code RENTAL_UNIT_COST} slots per overlapping hour on any
     * shared session it overlaps, without ever mutating the shared session's stored bookedCount —
     * this is computed fresh on every read so a cancelled rental frees the capacity automatically.
     */
    private int computeRentalBlockedCapacity(ScheduledSession session, List<ScheduledSession> exclusiveOverlaps) {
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
                session.setSessionType(type.getCode());
                session.setDescription(type.getDescription());
                session.setPriceAdult(priceService.formatPrice(type.getPriceAdult()));
                session.setPriceChild(priceService.formatPrice(type.getPriceChild()));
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
    public List<BookingHistoryEntry> getBookingHistory(String customerEmail) {
        User customer = authenticationRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Account not found."));

        List<Booking> bookings = bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId());

        Map<UUID, SessionType> typesById = StreamSupport
                .stream(sessionTypeRepository.findAll().spliterator(), false)
                .collect(Collectors.toMap(SessionType::getId, type -> type));

        List<BookingHistoryEntry> history = new ArrayList<>();
        for (Booking booking : bookings) {
            ScheduledSession session = sessionRepository.findById(booking.getScheduledSessionId()).orElse(null);
            if (session == null) {
                continue;
            }
            SessionType type = typesById.get(session.getSessionTypeId());
            history.add(new BookingHistoryEntry(
                    booking.getId(),
                    session.getId(),
                    session.getTitle(),
                    type != null ? type.getCode() : null,
                    session.getStartTime(),
                    session.getEndTime(),
                    session.getLocation(),
                    booking.getPartySize(),
                    booking.getExclusive(),
                    booking.getStatus(),
                    booking.getCreatedAt()));
        }

        List<ProductOrder> productOrders = productOrderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId());
        for (ProductOrder order : productOrders) {
            Product product = productRepository.findById(order.getProductId()).orElse(null);
            if (product == null || !"PRIORITY".equals(product.getCode())) {
                continue;
            }
            history.add(new BookingHistoryEntry(
                    order.getId(),
                    null,
                    product.getName(),
                    product.getCode(),
                    null,
                    null,
                    null,
                    order.getQuantity(),
                    false,
                    order.getStatus(),
                    order.getCreatedAt()));
        }

        history.sort((a, b) -> b.createdAt().compareTo(a.createdAt()));
        return history;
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
        SessionType type = requireSessionTypeByCode(request.sessionType());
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
        return applyTypeShim(session);
    }

    @Transactional
    public ScheduledSession update(UUID id, SessionUpdateRequest request) {
        ScheduledSession session = sessionRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Session not found."));

        SessionType type = requireSessionTypeByCode(request.sessionType());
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

        session = sessionRepository.update(session);
        return applyTypeShim(session);
    }

    @Transactional
    public void delete(UUID id) {
        ScheduledSession session = sessionRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Session not found."));
        session.setDeletedAt(LocalDateTime.now());
        session.setUpdatedAt(LocalDateTime.now());
        sessionRepository.update(session);
    }

    @Transactional
    public ScheduledSession assignEmployees(UUID sessionId, AssignEmployeesRequest request) {
        ScheduledSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Session not found."));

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
        return applyTypeShim(session);
    }

    @Transactional
    public ScheduledSession book(UUID sessionId, String customerEmail, SessionBookingRequest request) {
        ScheduledSession session = loadSession(sessionId);

        if (!"ACTIVE".equalsIgnoreCase(session.getStatus())) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "This session is no longer bookable.");
        }
        if (Boolean.FALSE.equals(session.getIsPublic())) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "This session is not open for booking.");
        }

        User customer = authenticationRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Account not found."));

        boolean exclusive = Boolean.TRUE.equals(request.exclusive());

        if (exclusive) {
            if (!"RENTAL".equalsIgnoreCase(session.getSessionType())) {
                throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                        "Only lift rental sessions can be booked exclusively.");
            }
            return createExclusiveBooking(session, customer, request.contactName(), request.contactPhone(),
                    request.partySize(), null, request.tickets(), request.couponCode());
        }

        SessionType type = requireSessionTypeByCode(session.getSessionType());
        List<TicketGearRequest> tickets = request.tickets();
        validateTickets(tickets, MAX_TICKETS_PER_BOOKING);

        if (bookingRepository.existsByScheduledSessionIdAndExclusive(sessionId, true)) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "This slot has been exclusively rented and is no longer bookable.");
        }

        int requestedTicketCount = tickets.size();
        List<ScheduledSession> exclusiveOverlaps = sessionRepository.findExclusiveOverlapping(
                session.getStartTime(), session.getEndTime());
        int rentalBlockedCapacity = computeRentalBlockedCapacity(session, exclusiveOverlaps);
        if (session.getBookedCount() + rentalBlockedCapacity + requestedTicketCount > session.getCapacity()) {
            throw new HttpStatusException(HttpStatus.CONFLICT, "Not enough spots left in this slot.");
        }

        Booking booking = new Booking();
        booking.setScheduledSessionId(sessionId);
        booking.setCustomerId(customer.getId());
        booking.setContactName(request.contactName());
        booking.setContactPhone(request.contactPhone());
        booking.setPartySize(requestedTicketCount);
        booking.setExclusive(false);
        booking.setStatus("CONFIRMED");
        booking.setCreatedAt(LocalDateTime.now());
        booking.setUpdatedAt(LocalDateTime.now());
        booking = bookingRepository.save(booking);
        bookingTicketRepository.saveAll(buildTicketEntities(booking.getId(), tickets));

        if (request.couponCode() != null) {
            BigDecimal amount = computeSharedBookingAmount(type, tickets);
            couponService.redeem(request.couponCode(), amount, amount, booking.getId());
        }

        session.setBookedCount(session.getBookedCount() + requestedTicketCount);
        if (session.getBookedCount() >= session.getCapacity()) {
            session.setStatus("FULL");
        }
        session.setUpdatedAt(LocalDateTime.now());
        ScheduledSession updated = sessionRepository.update(session);
        applyTypeShim(updated);
        confirmationMailer.sendConfirmation(customer, updated, booking);
        return updated;
    }

    private ScheduledSession createExclusiveBooking(ScheduledSession session, User customer, String contactName,
            String contactPhone, Integer requestedPartySize, String liftPreference, List<TicketGearRequest> tickets,
            String couponCode) {
        if (session.getBookedCount() > 0) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "This slot already has bookings and can no longer be rented exclusively.");
        }

        int partySize = tickets != null && !tickets.isEmpty()
                ? tickets.size()
                : (requestedPartySize != null ? requestedPartySize : session.getCapacity());

        Booking booking = new Booking();
        booking.setScheduledSessionId(session.getId());
        booking.setCustomerId(customer.getId());
        booking.setContactName(contactName);
        booking.setContactPhone(contactPhone);
        booking.setPartySize(partySize);
        booking.setExclusive(true);
        booking.setLiftPreference(liftPreference);
        booking.setStatus("CONFIRMED");
        booking.setCreatedAt(LocalDateTime.now());
        booking.setUpdatedAt(LocalDateTime.now());
        booking = bookingRepository.save(booking);

        if (tickets != null && !tickets.isEmpty()) {
            bookingTicketRepository.saveAll(buildTicketEntities(booking.getId(), tickets));
        }

        if (couponCode != null) {
            BigDecimal amount = computeExclusiveRentalAmount(session, tickets);
            couponService.redeem(couponCode, amount, amount, booking.getId());
        }

        session.setBookedCount(partySize);
        session.setStatus("FULL");
        session.setUpdatedAt(LocalDateTime.now());
        ScheduledSession updated = sessionRepository.update(session);
        applyTypeShim(updated);
        confirmationMailer.sendConfirmation(customer, updated, booking);
        return updated;
    }

    private void validateTickets(List<TicketGearRequest> tickets, int maxCount) {
        if (tickets == null || tickets.isEmpty()) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "At least one ticket is required.");
        }
        if (tickets.size() > maxCount) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                    "A booking can include at most " + maxCount + " tickets.");
        }
        for (TicketGearRequest ticket : tickets) {
            String boardChoice = ticket.boardChoice();
            if (boardChoice != null && !VALID_BOARD_CHOICES.contains(boardChoice)) {
                throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid board choice: " + boardChoice);
            }
            String ticketType = ticket.ticketType();
            if (ticketType != null && !VALID_TICKET_TYPES.contains(ticketType)) {
                throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid ticket type: " + ticketType);
            }
        }
    }

    private List<BookingTicket> buildTicketEntities(UUID bookingId, List<TicketGearRequest> tickets) {
        List<BookingTicket> ticketEntities = new ArrayList<>();
        for (int i = 0; i < tickets.size(); i++) {
            TicketGearRequest gear = tickets.get(i);
            BookingTicket entity = new BookingTicket();
            entity.setBookingId(bookingId);
            entity.setTicketNumber(i + 1);
            entity.setBoardChoice(gear.boardChoice() != null ? gear.boardChoice() : "none");
            entity.setWetsuit(Boolean.TRUE.equals(gear.wetsuit()));
            entity.setCoaching(Boolean.TRUE.equals(gear.coaching()));
            entity.setFoil(Boolean.TRUE.equals(gear.foil()));
            entity.setTicketType(gear.ticketType() != null ? gear.ticketType() : "ADULT");
            entity.setCreatedAt(LocalDateTime.now());
            ticketEntities.add(entity);
        }
        return ticketEntities;
    }

    @Transactional
    public ScheduledSession bookLiftRental(String customerEmail, LiftRentalRequest request) {
        LocalDateTime start = request.startTime();
        LocalDateTime end = request.endTime();

        if (start == null || end == null) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Start and end time are required.");
        }
        if (!end.isAfter(start)) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "End time must be after start time.");
        }
        if (start.getMinute() != 0 || start.getSecond() != 0 || end.getMinute() != 0 || end.getSecond() != 0) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Rentals must start and end on the hour.");
        }
        if (!start.toLocalDate().equals(end.toLocalDate())) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Rentals must start and end on the same day.");
        }
        if (Duration.between(start, end).toHours() < 1) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Rentals must be at least 1 hour long.");
        }
        if (start.toLocalTime().isBefore(OPEN_TIME) || end.toLocalTime().isAfter(CLOSE_TIME)) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                    "Rentals must fall within opening hours (" + OPEN_TIME + " - " + CLOSE_TIME + ").");
        }
        if (!start.isAfter(LocalDateTime.now())) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Rentals must start in the future.");
        }
        validateTickets(request.tickets(), RENTAL_LIFT_CAPACITY);

        User customer = authenticationRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Account not found."));

        if (!hasCapacityForRental(start, end)) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "No lift is free for the requested time. Try a different time or a shorter duration.");
        }

        SessionType rentalType = requireSessionTypeByCode("RENTAL");

        ScheduledSession session = new ScheduledSession();
        session.setSessionTypeId(rentalType.getId());
        session.setTitle("Private Lift Rental");
        session.setLocation("");
        session.setStartTime(start);
        session.setEndTime(end);
        session.setCapacity(RENTAL_LIFT_CAPACITY);
        session.setBookedCount(0);
        session.setStatus("ACTIVE");
        session.setIsPublic(true);
        session.setCreatedAt(LocalDateTime.now());
        session.setUpdatedAt(LocalDateTime.now());
        session = sessionRepository.save(session);
        session.setSessionType(rentalType.getCode());
        session.setDescription("Exclusive lift rental");

        return createExclusiveBooking(session, customer, request.contactName(),
                request.contactPhone(), null, request.liftPreference(), request.tickets(), request.couponCode());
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

    private boolean hasCapacityForRental(LocalDateTime start, LocalDateTime end) {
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
