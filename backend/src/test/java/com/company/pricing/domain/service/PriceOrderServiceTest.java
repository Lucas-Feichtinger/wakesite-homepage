package com.company.pricing.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.service.AccountService;
import com.company.booking.interfaces.rest.dto.TicketGearRequest;
import com.company.pricing.domain.model.Coupon;
import com.company.pricing.domain.model.Product;
import com.company.pricing.domain.model.ProductOrder;
import com.company.pricing.domain.repository.ProductOrderRepository;
import com.company.pricing.domain.repository.ProductOrderTicketRepository;
import com.company.pricing.domain.repository.ProductRepository;
import com.company.pricing.interfaces.rest.dto.PriceOrderRequest;
import com.company.pricing.interfaces.rest.dto.PriceOrderResponse;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class PriceOrderServiceTest {

    @Mock
    private ProductOrderRepository productOrderRepository;

    @Mock
    private ProductOrderTicketRepository productOrderTicketRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private AccountService accountService;

    @Mock
    private CouponService couponService;

    private PriceOrderService priceOrderService;

    private final UUID priceId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        priceOrderService = new PriceOrderService(productOrderRepository, productOrderTicketRepository,
                productRepository, accountService, couponService);
    }

    private Product product(String code, String name) {
        Product product = new Product();
        product.setId(priceId);
        product.setCode(code);
        product.setName(name);
        return product;
    }

    private User customer() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("customer@example.com");
        return user;
    }

    private PriceOrderRequest baseRequest(Integer quantity, List<TicketGearRequest> tickets) {
        return new PriceOrderRequest(priceId, "Jane Doe", "0123456789", quantity, null, null, null, null, null, null, tickets);
    }

    private void stubProductAndCustomer(Product product) {
        when(productRepository.findById(priceId)).thenReturn(Optional.of(product));
        when(accountService.getCurrentUser("customer@example.com")).thenReturn(customer());
    }

    @Test
    void create_priceNotFound_throwsNotFound() {
        when(productRepository.findById(priceId)).thenReturn(Optional.empty());
        var request = baseRequest(1, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> priceOrderService.create("customer@example.com", request));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void create_accountNotFound_throwsNotFound() {
        when(productRepository.findById(priceId)).thenReturn(Optional.of(product("STANDARD", "Standard")));
        when(accountService.getCurrentUser("ghost@example.com"))
                .thenThrow(new HttpStatusException(HttpStatus.NOT_FOUND, "Account not found."));
        var request = baseRequest(1, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> priceOrderService.create("ghost@example.com", request));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void create_quantityBelowOne_throwsBadRequest() {
        stubProductAndCustomer(product("STANDARD", "Standard"));
        var request = new PriceOrderRequest(priceId, "Jane Doe", "0123456789", 0, null, null, null, null, null, null, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> priceOrderService.create("customer@example.com", request));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void create_invalidTicketType_throwsBadRequest() {
        stubProductAndCustomer(product("STANDARD", "Standard"));
        var request = new PriceOrderRequest(priceId, "Jane Doe", "0123456789", 1, "SENIOR", null, null, null, null, null, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> priceOrderService.create("customer@example.com", request));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void create_invalidCouponValue_throwsBadRequest() {
        stubProductAndCustomer(product("STANDARD", "Standard"));
        var request = new PriceOrderRequest(priceId, "Jane Doe", "0123456789", 1, null, null, null, null, null, 999, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> priceOrderService.create("customer@example.com", request));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void create_vipTicketByCodeOverMaxQuantity_throwsBadRequest() {
        stubProductAndCustomer(product("VIP_TICKET", "VIP Ticket"));
        var request = baseRequest(7, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> priceOrderService.create("customer@example.com", request));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(productOrderRepository, never()).save(any());
    }

    @Test
    void create_productRenamedToLookLikeVip_isNotGatedByStaleNameCheck() {
        // Regression test: the VIP cap must key off the stable product code, not the
        // admin-editable display name, so renaming a non-VIP product can't bypass or
        // accidentally trigger the cap.
        stubProductAndCustomer(product("STANDARD", "VIP-Ticket"));
        when(productOrderRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(couponService.generateForProductOrder(any(), any())).thenReturn(List.of());
        var request = baseRequest(7, null);

        PriceOrderResponse response = priceOrderService.create("customer@example.com", request);

        assertEquals(7, response.quantity());
    }

    @Test
    void create_tooManyTickets_throwsBadRequest() {
        stubProductAndCustomer(product("STANDARD", "Standard"));
        List<TicketGearRequest> tickets = java.util.stream.IntStream.range(0, 13)
                .mapToObj(i -> new TicketGearRequest(null, null, null, null, null))
                .toList();
        var request = baseRequest(null, tickets);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> priceOrderService.create("customer@example.com", request));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void create_invalidBoardChoiceInTicket_throwsBadRequest() {
        stubProductAndCustomer(product("STANDARD", "Standard"));
        var request = baseRequest(null, List.of(new TicketGearRequest("expert", null, null, null, null)));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> priceOrderService.create("customer@example.com", request));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void create_withTickets_derivesQuantityFromTicketListAndPersistsThem() {
        stubProductAndCustomer(product("STANDARD", "Standard"));
        when(productOrderRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(couponService.generateForProductOrder(any(), any())).thenReturn(List.of());
        List<TicketGearRequest> tickets = List.of(
                new TicketGearRequest("beginner", true, null, false, "ADULT"),
                new TicketGearRequest(null, false, null, false, "CHILD"));
        var request = baseRequest(null, tickets);

        PriceOrderResponse response = priceOrderService.create("customer@example.com", request);

        assertEquals(2, response.quantity());
        verify(productOrderTicketRepository, times(1)).saveAll(any());
    }

    @Test
    void create_success_returnsMintedCouponCodes() {
        Product product = product("GIFT_VOUCHER", "Gift Voucher");
        stubProductAndCustomer(product);
        ProductOrder savedOrder = new ProductOrder();
        savedOrder.setId(UUID.randomUUID());
        when(productOrderRepository.save(any())).thenReturn(savedOrder);
        Coupon coupon = new Coupon();
        coupon.setCode("GUT-ABC123");
        when(couponService.generateForProductOrder(any(), any())).thenReturn(List.of(coupon));
        var request = baseRequest(1, null);

        PriceOrderResponse response = priceOrderService.create("customer@example.com", request);

        assertEquals(List.of("GUT-ABC123"), response.couponCodes());
        assertEquals(product.getName(), response.priceName());
    }
}
