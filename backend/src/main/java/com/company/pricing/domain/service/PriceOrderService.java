package com.company.pricing.domain.service;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;
import jakarta.inject.Singleton;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.booking.interfaces.rest.dto.TicketGearRequest;
import com.company.pricing.domain.model.Coupon;
import com.company.pricing.domain.model.Product;
import com.company.pricing.domain.model.ProductOrder;
import com.company.pricing.domain.model.ProductOrderTicket;
import com.company.pricing.domain.repository.ProductOrderRepository;
import com.company.pricing.domain.repository.ProductOrderTicketRepository;
import com.company.pricing.domain.repository.ProductRepository;
import com.company.pricing.interfaces.rest.dto.PriceOrderRequest;
import com.company.pricing.interfaces.rest.dto.PriceOrderResponse;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Singleton
public class PriceOrderService {

    private static final Set<String> VALID_TICKET_TYPES = Set.of("ADULT", "CHILD");
    private static final Set<String> VALID_BOARD_CHOICES = Set.of("none", "beginner", "pro");
    private static final Set<Integer> VALID_COUPON_VALUES = Set.of(20, 50, 100);
    private static final int MAX_VIP_TICKET_QUANTITY = 6;
    private static final int MAX_TICKETS_PER_ORDER = 12;

    private final ProductOrderRepository productOrderRepository;
    private final ProductOrderTicketRepository productOrderTicketRepository;
    private final ProductRepository productRepository;
    private final AuthenticationRepository authenticationRepository;
    private final CouponService couponService;

    public PriceOrderService(ProductOrderRepository productOrderRepository,
            ProductOrderTicketRepository productOrderTicketRepository,
            ProductRepository productRepository,
            AuthenticationRepository authenticationRepository,
            CouponService couponService) {
        this.productOrderRepository = productOrderRepository;
        this.productOrderTicketRepository = productOrderTicketRepository;
        this.productRepository = productRepository;
        this.authenticationRepository = authenticationRepository;
        this.couponService = couponService;
    }

    @Transactional
    public PriceOrderResponse create(String customerEmail, PriceOrderRequest request) {
        Product product = productRepository.findById(request.priceId())
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Price not found."));

        User customer = authenticationRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Account not found."));

        if (request.quantity() != null && request.quantity() < 1) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Quantity must be at least 1.");
        }
        if (request.ticketType() != null && !VALID_TICKET_TYPES.contains(request.ticketType())) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid ticket type: " + request.ticketType());
        }
        if (request.couponValue() != null && !VALID_COUPON_VALUES.contains(request.couponValue())) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid coupon value: " + request.couponValue());
        }
        if ("VIP_TICKET".equals(product.getCode()) && request.quantity() != null
                && request.quantity() > MAX_VIP_TICKET_QUANTITY) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                    "VIP tickets can be booked for at most " + MAX_VIP_TICKET_QUANTITY + " people.");
        }
        boolean hasRecipientName = request.recipientFirstName() != null || request.recipientLastName() != null;
        if (hasRecipientName
                && (request.recipientFirstName() == null || request.recipientFirstName().isBlank()
                        || request.recipientLastName() == null || request.recipientLastName().isBlank()
                        || request.recipientEmail() == null || request.recipientEmail().isBlank())) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                    "Recipient first name, last name, and email are required when gifting.");
        }

        boolean hasTickets = request.tickets() != null && !request.tickets().isEmpty();
        if (hasTickets) {
            validateTickets(request.tickets());
        }
        int quantity = hasTickets ? request.tickets().size() : (request.quantity() != null ? request.quantity() : 1);

        ProductOrder order = new ProductOrder();
        order.setProductId(product.getId());
        order.setCustomerId(customer.getId());
        order.setContactName(request.contactName());
        order.setContactPhone(request.contactPhone());
        order.setQuantity(quantity);
        order.setTicketType(request.ticketType());
        order.setRecipientFirstName(request.recipientFirstName());
        order.setRecipientLastName(request.recipientLastName());
        order.setRecipientEmail(request.recipientEmail());
        order.setGiftMessage(request.giftMessage());
        order.setCouponValue(request.couponValue());
        order.setStatus("CONFIRMED");
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        order = productOrderRepository.save(order);

        if (hasTickets) {
            productOrderTicketRepository.saveAll(buildTicketEntities(order.getId(), request.tickets()));
        }

        List<Coupon> mintedCoupons = couponService.generateForProductOrder(order, product);
        List<String> couponCodes = mintedCoupons.stream().map(Coupon::getCode).toList();

        return new PriceOrderResponse(
                order.getId(),
                product.getId(),
                product.getName(),
                order.getContactName(),
                order.getContactPhone(),
                order.getQuantity(),
                order.getTicketType(),
                order.getRecipientFirstName(),
                order.getRecipientLastName(),
                order.getRecipientEmail(),
                order.getGiftMessage(),
                order.getCouponValue(),
                order.getCreatedAt(),
                couponCodes);
    }

    private void validateTickets(List<TicketGearRequest> tickets) {
        if (tickets.size() > MAX_TICKETS_PER_ORDER) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST,
                    "An order can include at most " + MAX_TICKETS_PER_ORDER + " tickets.");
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

    private List<ProductOrderTicket> buildTicketEntities(UUID orderId, List<TicketGearRequest> tickets) {
        List<ProductOrderTicket> ticketEntities = new ArrayList<>();
        for (int i = 0; i < tickets.size(); i++) {
            TicketGearRequest gear = tickets.get(i);
            ProductOrderTicket entity = new ProductOrderTicket();
            entity.setProductOrderId(orderId);
            entity.setTicketNumber(i + 1);
            entity.setBoardChoice(gear.boardChoice() != null ? gear.boardChoice() : "none");
            entity.setWetsuit(Boolean.TRUE.equals(gear.wetsuit()));
            entity.setTicketType(gear.ticketType() != null ? gear.ticketType() : "ADULT");
            entity.setCreatedAt(LocalDateTime.now());
            ticketEntities.add(entity);
        }
        return ticketEntities;
    }
}
