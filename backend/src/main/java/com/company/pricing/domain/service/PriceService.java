package com.company.pricing.domain.service;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;
import jakarta.inject.Singleton;

import com.company.booking.domain.model.SessionType;
import com.company.booking.domain.repository.SessionTypeRepository;
import com.company.pricing.domain.model.Product;
import com.company.pricing.domain.repository.ProductRepository;
import com.company.pricing.interfaces.rest.dto.PriceCreateRequest;
import com.company.pricing.interfaces.rest.dto.AddonPriceResponse;
import com.company.pricing.interfaces.rest.dto.PriceResponse;
import com.company.pricing.interfaces.rest.dto.PriceUpdateRequest;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;

/**
 * Serves the merged public price catalog: bookable session/rental types (SessionType) and
 * stand-alone direct-purchase products (Product) behind the one pre-existing /prices response shape.
 */
@Singleton
public class PriceService {

    // Internal addon-config Products (is_active = FALSE) — not part of the public catalog,
    // looked up individually by code for gear/rental-hour surcharge pricing.
    private static final List<String> ADDON_CODES = List.of(
            "GEAR_BOARD_BEGINNER", "GEAR_BOARD_PRO", "GEAR_WETSUIT", "GEAR_FOIL", "COACHING", "RENTAL_EXTRA_HOUR");

    private final SessionTypeRepository sessionTypeRepository;
    private final ProductRepository productRepository;

    public PriceService(SessionTypeRepository sessionTypeRepository, ProductRepository productRepository) {
        this.sessionTypeRepository = sessionTypeRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<PriceResponse> findAll() {
        Stream<PriceResponse> sessionTypes = sessionTypeRepository.findAllOrderBySortOrder()
                .stream()
                .map(this::toResponse);
        Stream<PriceResponse> products = productRepository.findAllOrderBySortOrder()
                .stream()
                .map(this::toResponse);
        return Stream.concat(sessionTypes, products).toList();
    }

    @Transactional
    public PriceResponse create(PriceCreateRequest request) {
        if ("DIRECT".equals(request.bookingType())) {
            Product product = new Product();
            product.setCode(request.code());
            product.setName(request.name());
            product.setPriceChild(request.priceChild());
            product.setPriceAdult(request.priceAdult());
            product.setSortOrder(request.sortOrder());
            product.setDescription(request.description());
            product.setIsActive(true);
            product.setCreatedAt(LocalDateTime.now());
            product.setUpdatedAt(LocalDateTime.now());
            return toResponse(productRepository.save(product));
        }

        SessionType type = new SessionType();
        type.setCode(request.code());
        type.setName(request.name());
        type.setPriceChild(request.priceChild());
        type.setPriceAdult(request.priceAdult());
        type.setHours(request.hours());
        type.setSortOrder(request.sortOrder());
        type.setDescription(request.description());
        type.setBookingType(request.bookingType());
        type.setIsActive(true);
        type.setCreatedAt(LocalDateTime.now());
        type.setUpdatedAt(LocalDateTime.now());
        return toResponse(sessionTypeRepository.save(type));
    }

    @Transactional
    public void delete(UUID id) {
        var sessionType = sessionTypeRepository.findById(id);
        if (sessionType.isPresent()) {
            SessionType type = sessionType.get();
            type.setDeletedAt(LocalDateTime.now());
            sessionTypeRepository.update(type);
            return;
        }

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Price not found."));
        product.setDeletedAt(LocalDateTime.now());
        productRepository.update(product);
    }

    @Transactional
    public PriceResponse update(UUID id, PriceUpdateRequest request) {
        var sessionType = sessionTypeRepository.findById(id);
        if (sessionType.isPresent()) {
            SessionType type = sessionType.get();
            type.setName(request.name());
            type.setPriceChild(request.priceChild());
            type.setPriceAdult(request.priceAdult());
            type.setHours(request.hours());
            type.setSortOrder(request.sortOrder());
            type.setDescription(request.description());
            type.setBookingType(request.bookingType());
            type.setUpdatedAt(LocalDateTime.now());
            return toResponse(sessionTypeRepository.update(type));
        }

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Price not found."));

        product.setName(request.name());
        product.setPriceChild(request.priceChild());
        product.setPriceAdult(request.priceAdult());
        product.setSortOrder(request.sortOrder());
        product.setDescription(request.description());
        product.setUpdatedAt(LocalDateTime.now());
        return toResponse(productRepository.update(product));
    }

    private PriceResponse toResponse(SessionType type) {
        return new PriceResponse(
                type.getId(),
                type.getName(),
                type.getCode(),
                formatPrice(type.getPriceChild()),
                formatPrice(type.getPriceAdult()),
                type.getHours(),
                type.getSortOrder(),
                type.getDescription(),
                type.getBookingType());
    }

    private PriceResponse toResponse(Product product) {
        return new PriceResponse(
                product.getId(),
                product.getName(),
                product.getCode(),
                formatPrice(product.getPriceChild()),
                formatPrice(product.getPriceAdult()),
                "",
                product.getSortOrder(),
                product.getDescription(),
                "DIRECT");
    }

    public String formatPrice(BigDecimal price) {
        return price.setScale(2, RoundingMode.HALF_UP).toString().replace('.', ',') + " €";
    }

    @Transactional(readOnly = true)
    public List<AddonPriceResponse> findAddonPrices() {
        return ADDON_CODES.stream()
                .map(code -> new AddonPriceResponse(code, formatPrice(getAddonPrice(code))))
                .toList();
    }

    @Transactional(readOnly = true)
    public BigDecimal getAddonPrice(String code) {
        Product product = productRepository.findByCode(code)
                .orElseThrow(() -> new HttpStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR, "Missing pricing configuration: " + code));
        return product.getPriceAdult();
    }

    @Transactional(readOnly = true)
    public BigDecimal getGearAddonAmount(String boardChoice, boolean wetsuit, boolean coaching, boolean foil) {
        BigDecimal amount = BigDecimal.ZERO;
        if ("beginner".equals(boardChoice)) {
            amount = amount.add(getAddonPrice("GEAR_BOARD_BEGINNER"));
        } else if ("pro".equals(boardChoice)) {
            amount = amount.add(getAddonPrice("GEAR_BOARD_PRO"));
        }
        if (wetsuit) {
            amount = amount.add(getAddonPrice("GEAR_WETSUIT"));
        }
        if (coaching) {
            amount = amount.add(getAddonPrice("COACHING"));
        }
        if (foil) {
            amount = amount.add(getAddonPrice("GEAR_FOIL"));
        }
        return amount;
    }

    @Transactional(readOnly = true)
    public BigDecimal getRentalExtraHourPrice() {
        return getAddonPrice("RENTAL_EXTRA_HOUR");
    }
}
