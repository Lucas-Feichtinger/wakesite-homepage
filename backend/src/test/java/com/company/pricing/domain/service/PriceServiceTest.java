package com.company.pricing.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.company.booking.domain.repository.SessionTypeRepository;
import com.company.pricing.domain.model.Product;
import com.company.pricing.domain.repository.ProductRepository;

import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class PriceServiceTest {

    @Mock
    private SessionTypeRepository sessionTypeRepository;

    @Mock
    private ProductRepository productRepository;

    private PriceService priceService;

    @BeforeEach
    void setUp() {
        priceService = new PriceService(sessionTypeRepository, productRepository);
    }

    private Product productWithAdultPrice(String code, BigDecimal price) {
        Product product = new Product();
        product.setId(UUID.randomUUID());
        product.setCode(code);
        product.setPriceAdult(price);
        product.setPriceChild(price);
        return product;
    }

    private static void assertMoneyEquals(String expected, BigDecimal actual) {
        assertEquals(0, new BigDecimal(expected).compareTo(actual),
                () -> "expected " + expected + " but was " + actual);
    }

    @Test
    void getAddonPrice_returnsConfiguredPrice() {
        when(productRepository.findByCode("GEAR_WETSUIT"))
                .thenReturn(Optional.of(productWithAdultPrice("GEAR_WETSUIT", new BigDecimal("8.00"))));

        BigDecimal price = priceService.getAddonPrice("GEAR_WETSUIT");

        assertMoneyEquals("8.00", price);
    }

    @Test
    void getAddonPrice_throws500WhenMissing() {
        when(productRepository.findByCode("MISSING_CODE")).thenReturn(Optional.empty());

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> priceService.getAddonPrice("MISSING_CODE"));
        assertTrue(ex.getMessage().contains("Missing pricing configuration"));
    }

    @Test
    void getGearAddonAmount_noneBoardNoWetsuit_isZero() {
        BigDecimal amount = priceService.getGearAddonAmount("none", false);

        assertMoneyEquals("0", amount);
    }

    @Test
    void getGearAddonAmount_nullBoardNoWetsuit_isZero() {
        BigDecimal amount = priceService.getGearAddonAmount(null, false);

        assertMoneyEquals("0", amount);
    }

    @Test
    void getGearAddonAmount_beginnerBoard_addsBeginnerPrice() {
        when(productRepository.findByCode("GEAR_BOARD_BEGINNER"))
                .thenReturn(Optional.of(productWithAdultPrice("GEAR_BOARD_BEGINNER", new BigDecimal("10.00"))));

        BigDecimal amount = priceService.getGearAddonAmount("beginner", false);

        assertMoneyEquals("10.00", amount);
    }

    @Test
    void getGearAddonAmount_proBoardWithWetsuit_addsBoth() {
        when(productRepository.findByCode("GEAR_BOARD_PRO"))
                .thenReturn(Optional.of(productWithAdultPrice("GEAR_BOARD_PRO", new BigDecimal("20.00"))));
        when(productRepository.findByCode("GEAR_WETSUIT"))
                .thenReturn(Optional.of(productWithAdultPrice("GEAR_WETSUIT", new BigDecimal("8.00"))));

        BigDecimal amount = priceService.getGearAddonAmount("pro", true);

        assertMoneyEquals("28.00", amount);
    }

    @Test
    void getRentalExtraHourPrice_delegatesToAddonLookup() {
        when(productRepository.findByCode("RENTAL_EXTRA_HOUR"))
                .thenReturn(Optional.of(productWithAdultPrice("RENTAL_EXTRA_HOUR", new BigDecimal("95.00"))));

        BigDecimal price = priceService.getRentalExtraHourPrice();

        assertMoneyEquals("95.00", price);
    }
}
