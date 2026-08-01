package com.company.booking.domain.service;

import jakarta.inject.Singleton;

import java.math.BigDecimal;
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
    private static final int LIFT_CAPACITY = 6;
    private static final LocalTime OPEN_TIME = LocalTime.of(9, 0);
    private static final LocalTime CLOSE_TIME = LocalTime.of(20, 0);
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
            amount = amount.add(priceService.getGearAddonAmount(ticket.boardChoice(), Boolean.TRUE.equals(ticket.wetsuit())));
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
                amount = amount.add(priceService.getGearAddonAmount(ticket.boardChoice(), Boolean.TRUE.equals(ticket.wetsuit())));
            }
        }

        return amount.setScale(2, java.math.RoundingMode.HALF_UP);
    }

    private SessionType requireSessionTypeByCode(String code) {
        return sessionTypeRepository.findByCode(code)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.BAD_REQUEST, "Unknown session type: " + code));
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

    @Transactional(readOnly = true)
    public ScheduledSession findById(UUID id) {

        ScheduledSession session = sessionRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(
                        HttpStatus.NOT_FOUND,
                        "Booking session not found."));
        return applyTypeShim(session);
    }

    @Transactional(readOnly = true)
    public List<ScheduledSession> findBetween(LocalDate from, LocalDate to) {

        LocalDateTime start = from.atStartOfDay();

        LocalDateTime end = to.plusDays(1).atStartOfDay();

        List<ScheduledSession> sessions = sessionRepository.findBetween(start, end);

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
        }

        return sessions;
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

    @Transactional
    public ScheduledSession create(SessionCreateRequest request) {
        SessionType type = requireSessionTypeByCode(request.sessionType());

        ScheduledSession session = new ScheduledSession();
        session.setSessionTypeId(type.getId());
        session.setTitle(request.title());
        session.setLocation("");
        // request.description() has no home anymore — descriptions live on SessionType now.
        session.setStartTime(request.startTime());
        session.setEndTime(request.endTime());
        session.setCapacity(request.capacity());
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
        session.setSessionTypeId(type.getId());
        session.setTitle(request.title());
        session.setStartTime(request.startTime());
        session.setEndTime(request.endTime());
        session.setCapacity(request.capacity());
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
        ScheduledSession session = findById(sessionId);

        if (!"ACTIVE".equalsIgnoreCase(session.getStatus())) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "This session is no longer bookable.");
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
        if (session.getBookedCount() + requestedTicketCount > session.getCapacity()) {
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
        validateTickets(request.tickets(), LIFT_CAPACITY);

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
        session.setCapacity(LIFT_CAPACITY);
        session.setBookedCount(0);
        session.setStatus("ACTIVE");
        session.setIsPublic(true);
        session.setCreatedAt(LocalDateTime.now());
        session.setUpdatedAt(LocalDateTime.now());
        session = sessionRepository.save(session);
        session.setSessionType(rentalType.getCode());
        session.setDescription("Exclusive lift rental");

        return createExclusiveBooking(session, customer, request.contactName(), request.contactPhone(),
                null, request.liftPreference(), request.tickets(), request.couponCode());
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
        return exclusiveOverlapCount < LIFT_COUNT
                && exclusiveOverlapCount * LIFT_CAPACITY + sharedRidersOverlapping
                        + LIFT_CAPACITY <= (long) LIFT_COUNT * LIFT_CAPACITY;
    }

}
