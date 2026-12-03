package com.company.pricing.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.pricing.domain.model.Coupon;
import com.company.pricing.domain.model.Product;
import com.company.pricing.domain.model.ProductOrder;
import com.company.pricing.domain.repository.CouponRedemptionRepository;
import com.company.pricing.domain.repository.CouponRepository;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class CouponServiceTest {

    @Mock
    private CouponRepository couponRepository;

    @Mock
    private CouponRedemptionRepository couponRedemptionRepository;

    @Mock
    private AuthenticationRepository authenticationRepository;

    private CouponService couponService;

    @BeforeEach
    void setUp() {
        couponService = new CouponService(couponRepository, couponRedemptionRepository,
                new com.company.authentication.domain.service.AccountService(authenticationRepository, null));
    }

    private Coupon vipCoupon() {
        Coupon coupon = new Coupon();
        coupon.setId(UUID.randomUUID());
        coupon.setCode("VIP-ABC123");
        coupon.setType("VIP_PERCENTAGE");
        coupon.setPercentageOff(new BigDecimal("33.00"));
        coupon.setStatus("ACTIVE");
        return coupon;
    }

    private Coupon balanceCoupon(BigDecimal remaining) {
        Coupon coupon = new Coupon();
        coupon.setId(UUID.randomUUID());
        coupon.setCode("GUT-XYZ789");
        coupon.setType("BALANCE");
        coupon.setOriginalValue(new BigDecimal("100.00"));
        coupon.setRemainingValue(remaining);
        coupon.setStatus("ACTIVE");
        return coupon;
    }

    @Test
    void redeem_vipPercentage_computesDiscountFromServerAmount() {
        when(couponRepository.findByCode("VIP-ABC123")).thenReturn(Optional.of(vipCoupon()));
        UUID bookingId = UUID.randomUUID();

        BigDecimal discount = couponService.redeem("VIP-ABC123", new BigDecimal("100.00"), new BigDecimal("100.00"), bookingId);

        assertEquals(0, new BigDecimal("33.00").compareTo(discount));
        verify(couponRedemptionRepository, times(1)).save(any());
        verify(couponRepository, never()).update(any());
    }

    @Test
    void redeem_vipPercentage_throwsBadRequestWhenTicketAmountMissing() {
        when(couponRepository.findByCode("VIP-ABC123")).thenReturn(Optional.of(vipCoupon()));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> couponService.redeem("VIP-ABC123", null, new BigDecimal("100.00"), UUID.randomUUID()));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void redeem_balance_deductsFromRemainingAndPersistsUpdate() {
        Coupon coupon = balanceCoupon(new BigDecimal("50.00"));
        when(couponRepository.findByCode("GUT-XYZ789")).thenReturn(Optional.of(coupon));
        UUID bookingId = UUID.randomUUID();

        BigDecimal discount = couponService.redeem("GUT-XYZ789", new BigDecimal("30.00"), new BigDecimal("30.00"), bookingId);

        assertEquals(0, new BigDecimal("30.00").compareTo(discount));
        ArgumentCaptor<Coupon> captor = ArgumentCaptor.forClass(Coupon.class);
        verify(couponRepository).update(captor.capture());
        assertEquals(0, new BigDecimal("20.00").compareTo(captor.getValue().getRemainingValue()));
        assertEquals("ACTIVE", captor.getValue().getStatus());
    }

    @Test
    void redeem_balance_capsDiscountAtRemainingValueAndMarksExhausted() {
        Coupon coupon = balanceCoupon(new BigDecimal("20.00"));
        when(couponRepository.findByCode("GUT-XYZ789")).thenReturn(Optional.of(coupon));

        BigDecimal discount = couponService.redeem("GUT-XYZ789", new BigDecimal("50.00"), new BigDecimal("50.00"), UUID.randomUUID());

        assertEquals(0, new BigDecimal("20.00").compareTo(discount));
        ArgumentCaptor<Coupon> captor = ArgumentCaptor.forClass(Coupon.class);
        verify(couponRepository).update(captor.capture());
        assertEquals(0, BigDecimal.ZERO.compareTo(captor.getValue().getRemainingValue()));
        assertEquals("EXHAUSTED", captor.getValue().getStatus());
    }

    @Test
    void redeem_balance_throwsConflictWhenAlreadyExhausted() {
        Coupon coupon = balanceCoupon(BigDecimal.ZERO);
        when(couponRepository.findByCode("GUT-XYZ789")).thenReturn(Optional.of(coupon));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> couponService.redeem("GUT-XYZ789", new BigDecimal("10.00"), new BigDecimal("10.00"), UUID.randomUUID()));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void redeem_balance_throwsBadRequestWhenOrderTotalMissing() {
        Coupon coupon = balanceCoupon(new BigDecimal("50.00"));
        when(couponRepository.findByCode("GUT-XYZ789")).thenReturn(Optional.of(coupon));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> couponService.redeem("GUT-XYZ789", null, null, UUID.randomUUID()));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void redeem_unknownCode_throwsNotFound() {
        when(couponRepository.findByCode("NOPE")).thenReturn(Optional.empty());

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> couponService.redeem("NOPE", BigDecimal.TEN, BigDecimal.TEN, UUID.randomUUID()));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void generateForProductOrder_vipTicket_createsOneCouponPerQuantity() {
        ProductOrder order = new ProductOrder();
        order.setId(UUID.randomUUID());
        order.setCustomerId(UUID.randomUUID());
        order.setQuantity(3);

        Product product = new Product();
        product.setCode("VIP_TICKET");

        when(couponRepository.findByCode(any())).thenReturn(Optional.empty());
        when(couponRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var coupons = couponService.generateForProductOrder(order, product);

        assertEquals(3, coupons.size());
        coupons.forEach(c -> {
            assertEquals("VIP_PERCENTAGE", c.getType());
            assertEquals(0, new BigDecimal("33.00").compareTo(c.getPercentageOff()));
            assertEquals("ACTIVE", c.getStatus());
        });
    }

    @Test
    void generateForProductOrder_giftVoucher_createsBalanceCouponWithOrderValue() {
        ProductOrder order = new ProductOrder();
        order.setId(UUID.randomUUID());
        order.setCustomerId(UUID.randomUUID());
        order.setCouponValue(75);

        Product product = new Product();
        product.setCode("GIFT_VOUCHER");

        when(couponRepository.findByCode(any())).thenReturn(Optional.empty());
        when(couponRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var coupons = couponService.generateForProductOrder(order, product);

        assertEquals(1, coupons.size());
        Coupon coupon = coupons.get(0);
        assertEquals("BALANCE", coupon.getType());
        assertEquals(0, new BigDecimal("75").compareTo(coupon.getOriginalValue()));
        assertEquals(0, new BigDecimal("75").compareTo(coupon.getRemainingValue()));
    }

    @Test
    void findMine_throwsNotFoundWhenAccountMissing() {
        when(authenticationRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> couponService.findMine("ghost@example.com"));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void findMine_returnsMappedCoupons() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("user@example.com");
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(couponRepository.findByOwnerIdOrderByCreatedAtDesc(user.getId())).thenReturn(java.util.List.of(vipCoupon()));

        var result = couponService.findMine("user@example.com");

        assertEquals(1, result.size());
        assertEquals("VIP-ABC123", result.get(0).code());
    }

    // ---- B2a: non-ACTIVE coupons are rejected with 409 ----

    @Test
    void preview_nonActiveCoupon_throwsConflict() {
        Coupon coupon = vipCoupon();
        coupon.setStatus("EXHAUSTED");
        when(couponRepository.findByCode("VIP-ABC123")).thenReturn(Optional.of(coupon));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> couponService.preview("VIP-ABC123", new BigDecimal("100.00"), new BigDecimal("100.00")));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void redeem_nonActiveCoupon_throwsConflictAndRecordsNothing() {
        Coupon coupon = balanceCoupon(new BigDecimal("50.00"));
        coupon.setStatus("CANCELLED");
        when(couponRepository.findByCode("GUT-XYZ789")).thenReturn(Optional.of(coupon));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> couponService.redeem("GUT-XYZ789", new BigDecimal("30.00"), new BigDecimal("30.00"), UUID.randomUUID()));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(couponRedemptionRepository, never()).save(any());
        verify(couponRepository, never()).update(any());
    }

    // ---- restoreForBooking (L-05) ----

    private com.company.pricing.domain.model.CouponRedemption redemption(Coupon coupon, UUID bookingId, String amount) {
        com.company.pricing.domain.model.CouponRedemption r = new com.company.pricing.domain.model.CouponRedemption();
        r.setCouponId(coupon.getId());
        r.setBookingId(bookingId);
        r.setDiscountAmount(new BigDecimal(amount));
        return r;
    }

    @Test
    void restoreForBooking_balanceCoupon_addsBackAndDeletesRedemption() {
        UUID bookingId = UUID.randomUUID();
        Coupon coupon = balanceCoupon(new BigDecimal("50.00"));
        var redemption = redemption(coupon, bookingId, "30.00");
        when(couponRedemptionRepository.findByBookingId(bookingId)).thenReturn(java.util.List.of(redemption));
        when(couponRepository.findById(coupon.getId())).thenReturn(Optional.of(coupon));

        couponService.restoreForBooking(bookingId);

        assertEquals(0, new BigDecimal("80.00").compareTo(coupon.getRemainingValue()));
        verify(couponRepository).update(coupon);
        verify(couponRedemptionRepository).deleteAll(java.util.List.of(redemption));
    }

    @Test
    void restoreForBooking_exhaustedCoupon_becomesActiveAgain() {
        UUID bookingId = UUID.randomUUID();
        Coupon coupon = balanceCoupon(BigDecimal.ZERO);
        coupon.setStatus("EXHAUSTED");
        when(couponRedemptionRepository.findByBookingId(bookingId))
                .thenReturn(java.util.List.of(redemption(coupon, bookingId, "40.00")));
        when(couponRepository.findById(coupon.getId())).thenReturn(Optional.of(coupon));

        couponService.restoreForBooking(bookingId);

        assertEquals("ACTIVE", coupon.getStatus());
        assertEquals(0, new BigDecimal("40.00").compareTo(coupon.getRemainingValue()));
    }

    @Test
    void restoreForBooking_cappedAtOriginalValue() {
        UUID bookingId = UUID.randomUUID();
        Coupon coupon = balanceCoupon(new BigDecimal("90.00")); // original 100
        when(couponRedemptionRepository.findByBookingId(bookingId))
                .thenReturn(java.util.List.of(redemption(coupon, bookingId, "30.00")));
        when(couponRepository.findById(coupon.getId())).thenReturn(Optional.of(coupon));

        couponService.restoreForBooking(bookingId);

        assertEquals(0, new BigDecimal("100.00").compareTo(coupon.getRemainingValue()));
    }

    @Test
    void restoreForBooking_vipCoupon_noValueChangeButRedemptionDeleted() {
        UUID bookingId = UUID.randomUUID();
        Coupon coupon = vipCoupon();
        var redemption = redemption(coupon, bookingId, "10.00");
        when(couponRedemptionRepository.findByBookingId(bookingId)).thenReturn(java.util.List.of(redemption));
        when(couponRepository.findById(coupon.getId())).thenReturn(Optional.of(coupon));

        couponService.restoreForBooking(bookingId);

        verify(couponRepository, never()).update(any());
        assertEquals(null, coupon.getRemainingValue());
        verify(couponRedemptionRepository).deleteAll(java.util.List.of(redemption));
    }

    @Test
    void restoreForBooking_noRedemptions_isNoOp() {
        UUID bookingId = UUID.randomUUID();
        when(couponRedemptionRepository.findByBookingId(bookingId)).thenReturn(java.util.List.of());

        couponService.restoreForBooking(bookingId);

        verify(couponRepository, never()).update(any());
        verify(couponRepository, never()).findById(any());
    }
}
