package com.company.pricing.domain.service;

import jakarta.inject.Singleton;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.service.AccountService;
import com.company.pricing.domain.model.Coupon;
import com.company.pricing.domain.model.CouponRedemption;
import com.company.pricing.domain.model.Product;
import com.company.pricing.domain.model.ProductOrder;
import com.company.pricing.domain.repository.CouponRedemptionRepository;
import com.company.pricing.domain.repository.CouponRepository;
import com.company.pricing.interfaces.rest.dto.CouponPreviewResponse;
import com.company.pricing.interfaces.rest.dto.CouponResponse;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;

@Singleton
public class CouponService {

    private static final String TYPE_VIP_PERCENTAGE = "VIP_PERCENTAGE";
    private static final String TYPE_BALANCE = "BALANCE";
    private static final String STATUS_ACTIVE = "ACTIVE";
    private static final String STATUS_EXHAUSTED = "EXHAUSTED";
    private static final BigDecimal VIP_PERCENTAGE_OFF = new BigDecimal("33.00");
    private static final String CODE_CHARSET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final int CODE_LENGTH = 6;

    private final CouponRepository couponRepository;
    private final CouponRedemptionRepository couponRedemptionRepository;
    private final AccountService accountService;
    private final SecureRandom random = new SecureRandom();

    public CouponService(CouponRepository couponRepository,
            CouponRedemptionRepository couponRedemptionRepository,
            AccountService accountService) {
        this.couponRepository = couponRepository;
        this.couponRedemptionRepository = couponRedemptionRepository;
        this.accountService = accountService;
    }

    @Transactional
    public List<Coupon> generateForProductOrder(ProductOrder order, Product product) {
        String code = product.getCode();

        if ("VIP_TICKET".equals(code)) {
            List<Coupon> coupons = new ArrayList<>();
            int quantity = order.getQuantity() != null ? order.getQuantity() : 1;
            for (int i = 0; i < quantity; i++) {
                Coupon coupon = new Coupon();
                coupon.setCode(generateUniqueCode("VIP"));
                coupon.setOwnerId(order.getCustomerId());
                coupon.setSourceProductOrderId(order.getId());
                coupon.setType(TYPE_VIP_PERCENTAGE);
                coupon.setPercentageOff(VIP_PERCENTAGE_OFF);
                coupon.setStatus(STATUS_ACTIVE);
                coupon.setCreatedAt(LocalDateTime.now());
                coupon.setUpdatedAt(LocalDateTime.now());
                coupons.add(couponRepository.save(coupon));
            }
            return coupons;
        }

        if ("GIFT_VOUCHER".equals(code)) {
            BigDecimal value = order.getCouponValue() != null
                    ? BigDecimal.valueOf(order.getCouponValue())
                    : BigDecimal.ZERO;

            Coupon coupon = new Coupon();
            coupon.setCode(generateUniqueCode("GUT"));
            coupon.setOwnerId(order.getCustomerId());
            coupon.setSourceProductOrderId(order.getId());
            coupon.setType(TYPE_BALANCE);
            coupon.setOriginalValue(value);
            coupon.setRemainingValue(value);
            coupon.setStatus(STATUS_ACTIVE);
            coupon.setCreatedAt(LocalDateTime.now());
            coupon.setUpdatedAt(LocalDateTime.now());
            return List.of(couponRepository.save(coupon));
        }

        return List.of();
    }

    @Transactional(readOnly = true)
    public CouponPreviewResponse preview(String code, BigDecimal ticketAmount, BigDecimal orderTotal) {
        Coupon coupon = requireCoupon(code);
        BigDecimal discount = computeDiscount(coupon, ticketAmount, orderTotal);
        BigDecimal remainingAfter = TYPE_BALANCE.equals(coupon.getType())
                ? coupon.getRemainingValue().subtract(discount)
                : null;
        return new CouponPreviewResponse(coupon.getCode(), coupon.getType(), discount, remainingAfter);
    }

    // ticketAmount/orderTotal must be server-computed by the caller, never taken from client input.
    @Transactional
    public BigDecimal redeem(String code, BigDecimal ticketAmount, BigDecimal orderTotal, UUID bookingId) {
        Coupon coupon = requireCoupon(code);
        BigDecimal discount = computeDiscount(coupon, ticketAmount, orderTotal);

        if (TYPE_BALANCE.equals(coupon.getType())) {
            BigDecimal remaining = coupon.getRemainingValue().subtract(discount);
            coupon.setRemainingValue(remaining);
            if (remaining.compareTo(BigDecimal.ZERO) <= 0) {
                coupon.setStatus(STATUS_EXHAUSTED);
            }
            coupon.setUpdatedAt(LocalDateTime.now());
            couponRepository.update(coupon);
        }

        CouponRedemption redemption = new CouponRedemption();
        redemption.setCouponId(coupon.getId());
        redemption.setBookingId(bookingId);
        redemption.setDiscountAmount(discount);
        redemption.setCreatedAt(LocalDateTime.now());
        couponRedemptionRepository.save(redemption);

        return discount;
    }

    /**
     * Undoes the coupon redemptions of a cancelled booking: balance coupons get the discount back (capped at the
     * original value) and become ACTIVE again; percentage coupons have nothing to give back. Redemption rows are deleted.
     */
    @Transactional
    public void restoreForBooking(UUID bookingId) {
        List<CouponRedemption> redemptions = couponRedemptionRepository.findByBookingId(bookingId);
        for (CouponRedemption redemption : redemptions) {
            Coupon coupon = couponRepository.findById(redemption.getCouponId()).orElse(null);
            if (coupon != null && TYPE_BALANCE.equals(coupon.getType())) {
                BigDecimal restored = coupon.getRemainingValue().add(redemption.getDiscountAmount());
                if (coupon.getOriginalValue() != null) {
                    restored = restored.min(coupon.getOriginalValue());
                }
                coupon.setRemainingValue(restored);
                coupon.setStatus(STATUS_ACTIVE);
                coupon.setUpdatedAt(LocalDateTime.now());
                couponRepository.update(coupon);
            }
        }
        couponRedemptionRepository.deleteAll(redemptions);
    }

    @Transactional(readOnly = true)
    public List<CouponResponse> findMine(String customerEmail) {
        User customer = accountService.getCurrentUser(customerEmail);

        return couponRepository.findByOwnerIdOrderByCreatedAtDesc(customer.getId()).stream()
                .map(coupon -> new CouponResponse(
                        coupon.getCode(),
                        coupon.getType(),
                        coupon.getPercentageOff(),
                        coupon.getOriginalValue(),
                        coupon.getRemainingValue(),
                        coupon.getStatus(),
                        coupon.getCreatedAt()))
                .toList();
    }

    private Coupon requireCoupon(String code) {
        Coupon coupon = couponRepository.findByCode(code)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Ungültiger Gutscheincode."));
        if (!STATUS_ACTIVE.equals(coupon.getStatus())) {
            throw new HttpStatusException(HttpStatus.CONFLICT, "Dieser Gutschein ist nicht mehr gültig.");
        }
        return coupon;
    }

    // ticketAmount/orderTotal must be server-computed by the caller, never taken from client input.
    private BigDecimal computeDiscount(Coupon coupon, BigDecimal ticketAmount, BigDecimal orderTotal) {
        if (TYPE_VIP_PERCENTAGE.equals(coupon.getType())) {
            if (ticketAmount == null) {
                throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Ticket amount is required for this coupon.");
            }
            return ticketAmount.multiply(coupon.getPercentageOff())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        }

        if (TYPE_BALANCE.equals(coupon.getType())) {
            if (coupon.getRemainingValue().compareTo(BigDecimal.ZERO) <= 0) {
                throw new HttpStatusException(HttpStatus.CONFLICT, "Dieser Gutschein ist bereits aufgebraucht.");
            }
            if (orderTotal == null) {
                throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Order total is required for this coupon.");
            }
            return orderTotal.min(coupon.getRemainingValue()).setScale(2, RoundingMode.HALF_UP);
        }

        throw new HttpStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unknown coupon type.");
    }

    private String generateUniqueCode(String prefix) {
        String code;
        do {
            StringBuilder suffix = new StringBuilder(CODE_LENGTH);
            for (int i = 0; i < CODE_LENGTH; i++) {
                suffix.append(CODE_CHARSET.charAt(random.nextInt(CODE_CHARSET.length())));
            }
            code = prefix + "-" + suffix;
        } while (couponRepository.findByCode(code).isPresent());
        return code;
    }
}
