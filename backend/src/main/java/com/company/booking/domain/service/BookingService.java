package com.company.booking.domain.service;

import jakarta.inject.Singleton;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.service.AccountService;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.BookingConfirmedEvent;
import com.company.booking.domain.model.BookingTicket;
import com.company.booking.domain.model.ScheduledSession;
import com.company.booking.domain.model.SessionType;
import com.company.booking.domain.repository.BookingRepository;
import com.company.booking.domain.repository.BookingTicketRepository;
import com.company.booking.domain.repository.ScheduledSessionRepository;
import com.company.booking.domain.repository.SessionTypeRepository;
import com.company.booking.interfaces.rest.dto.BookingHistoryEntry;
import com.company.booking.interfaces.rest.dto.LiftRentalRequest;
import com.company.booking.interfaces.rest.dto.SessionBookingRequest;
import com.company.booking.interfaces.rest.dto.TicketGearRequest;
import com.company.pricing.domain.model.Product;
import com.company.pricing.domain.model.ProductOrder;
import com.company.pricing.domain.repository.ProductOrderRepository;
import com.company.pricing.domain.repository.ProductRepository;
import com.company.pricing.domain.service.CouponService;
import com.company.pricing.domain.service.PriceService;

import io.micronaut.context.event.ApplicationEventPublisher;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;

import static com.company.booking.domain.service.AvailabilityService.CLOSE_TIME;
import static com.company.booking.domain.service.AvailabilityService.OPEN_TIME;
import static com.company.booking.domain.service.AvailabilityService.RENTAL_LIFT_CAPACITY;

/**
 * Customer bookings: shared sessions, exclusive lift rentals and booking history.
 * Uses {@link AvailabilityService} for capacity/opening rules and publishes a
 * {@link BookingConfirmedEvent} so the mail goes out only after commit.
 */
@Singleton
public class BookingService {

    private static final int MAX_TICKETS_PER_BOOKING = 12;

    private final ScheduledSessionRepository sessionRepository;
    private final SessionTypeRepository sessionTypeRepository;
    private final BookingRepository bookingRepository;
    private final BookingTicketRepository bookingTicketRepository;
    private final AccountService accountService;
    private final ApplicationEventPublisher<BookingConfirmedEvent> bookingConfirmedPublisher;
    private final ProductOrderRepository productOrderRepository;
    private final ProductRepository productRepository;
    private final CouponService couponService;
    private final PriceService priceService;
    private final AvailabilityService availabilityService;

    public BookingService(ScheduledSessionRepository sessionRepository,
            SessionTypeRepository sessionTypeRepository,
            BookingRepository bookingRepository,
            BookingTicketRepository bookingTicketRepository,
            AccountService accountService,
            ApplicationEventPublisher<BookingConfirmedEvent> bookingConfirmedPublisher,
            ProductOrderRepository productOrderRepository,
            ProductRepository productRepository,
            CouponService couponService,
            PriceService priceService,
            AvailabilityService availabilityService) {
        this.sessionRepository = sessionRepository;
        this.sessionTypeRepository = sessionTypeRepository;
        this.bookingRepository = bookingRepository;
        this.bookingTicketRepository = bookingTicketRepository;
        this.accountService = accountService;
        this.bookingConfirmedPublisher = bookingConfirmedPublisher;
        this.productOrderRepository = productOrderRepository;
        this.productRepository = productRepository;
        this.couponService = couponService;
        this.priceService = priceService;
        this.availabilityService = availabilityService;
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

    private BigDecimal computeExclusiveRentalAmount(SessionType rentalType, ScheduledSession session,
            List<TicketGearRequest> tickets) {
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

    @Transactional(readOnly = true)
    public List<BookingHistoryEntry> getBookingHistory(String customerEmail) {
        User customer = accountService.getCurrentUser(customerEmail);

        List<Booking> bookings = bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId());

        Map<UUID, SessionType> typesById = StreamSupport
                .stream(sessionTypeRepository.findAll().spliterator(), false)
                .collect(Collectors.toMap(SessionType::getId, type -> type));

        LocalDateTime now = LocalDateTime.now();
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
                    booking.getCreatedAt(),
                    BookingCancellationService.cancellableUntil(booking, session, now)));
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
                    order.getCreatedAt(),
                    null));
        }

        history.sort((a, b) -> b.createdAt().compareTo(a.createdAt()));
        return history;
    }

    @Transactional
    public ScheduledSession book(UUID sessionId, String customerEmail, SessionBookingRequest request) {
        // Serialise booking writes so concurrent requests can't oversell capacity or double-spend a coupon.
        sessionRepository.lockBookingWrites(ScheduledSessionRepository.BOOKING_WRITE_LOCK_KEY);
        ScheduledSession session = availabilityService.loadSession(sessionId);
        SessionType type = availabilityService.loadType(session);
        availabilityService.applyType(session, type);

        if (!"ACTIVE".equalsIgnoreCase(session.getStatus())) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "This session is no longer bookable.");
        }
        if (Boolean.FALSE.equals(session.getIsPublic())) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "This session is not open for booking.");
        }

        User customer = accountService.getCurrentUser(customerEmail);

        boolean exclusive = Boolean.TRUE.equals(request.exclusive());

        if (exclusive) {
            if (!"RENTAL".equalsIgnoreCase(session.getSessionType())) {
                throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                        "Only lift rental sessions can be booked exclusively.");
            }
            return createExclusiveBooking(session, type, customer, request.contactName(), request.contactPhone(),
                    request.partySize(), null, request.tickets(), request.couponCode());
        }

        List<TicketGearRequest> tickets = request.tickets();
        validateTickets(tickets, MAX_TICKETS_PER_BOOKING);

        if (bookingRepository.existsByScheduledSessionIdAndExclusive(sessionId, true)) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "This slot has been exclusively rented and is no longer bookable.");
        }

        int requestedTicketCount = tickets.size();
        List<ScheduledSession> exclusiveOverlaps = sessionRepository.findExclusiveOverlapping(
                session.getStartTime(), session.getEndTime());
        int rentalBlockedCapacity = availabilityService.computeRentalBlockedCapacity(session, exclusiveOverlaps);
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
        availabilityService.applyType(updated, type);
        bookingConfirmedPublisher.publishEvent(new BookingConfirmedEvent(customer, updated, booking));
        return updated;
    }

    private ScheduledSession createExclusiveBooking(ScheduledSession session, SessionType type, User customer,
            String contactName,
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
            BigDecimal amount = computeExclusiveRentalAmount(type, session, tickets);
            couponService.redeem(couponCode, amount, amount, booking.getId());
        }

        session.setBookedCount(partySize);
        session.setStatus("FULL");
        session.setUpdatedAt(LocalDateTime.now());
        ScheduledSession updated = sessionRepository.update(session);
        availabilityService.applyType(updated, type);
        bookingConfirmedPublisher.publishEvent(new BookingConfirmedEvent(customer, updated, booking));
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
        TicketRules.validateGear(tickets);
    }

    private List<BookingTicket> buildTicketEntities(UUID bookingId, List<TicketGearRequest> tickets) {
        List<BookingTicket> ticketEntities = new ArrayList<>();
        for (int i = 0; i < tickets.size(); i++) {
            TicketGearRequest gear = tickets.get(i);
            BookingTicket entity = new BookingTicket();
            entity.setBookingId(bookingId);
            entity.setTicketNumber(i + 1);
            entity.setBoardChoice(TicketRules.boardChoice(gear));
            entity.setWetsuit(Boolean.TRUE.equals(gear.wetsuit()));
            entity.setCoaching(Boolean.TRUE.equals(gear.coaching()));
            entity.setFoil(Boolean.TRUE.equals(gear.foil()));
            entity.setTicketType(TicketRules.ticketType(gear));
            entity.setCreatedAt(LocalDateTime.now());
            ticketEntities.add(entity);
        }
        return ticketEntities;
    }

    @Transactional
    public ScheduledSession bookLiftRental(String customerEmail, LiftRentalRequest request) {
        // Serialise booking writes so concurrent requests can't overbook the lifts or double-spend a coupon.
        sessionRepository.lockBookingWrites(ScheduledSessionRepository.BOOKING_WRITE_LOCK_KEY);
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

        User customer = accountService.getCurrentUser(customerEmail);

        if (!availabilityService.hasCapacityForRental(start, end)) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "No lift is free for the requested time. Try a different time or a shorter duration.");
        }

        SessionType rentalType = availabilityService.requireSessionTypeByCode("RENTAL");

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
        availabilityService.applyType(session, rentalType);

        return createExclusiveBooking(session, rentalType, customer, request.contactName(),
                request.contactPhone(), null, request.liftPreference(), request.tickets(), request.couponCode());
    }

}
