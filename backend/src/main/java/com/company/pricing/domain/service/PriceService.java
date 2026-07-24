package com.company.pricing.domain.service;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;
import jakarta.inject.Singleton;

import com.company.booking.domain.model.SessionType;
import com.company.booking.domain.repository.SessionTypeRepository;
import com.company.pricing.domain.model.Product;
import com.company.pricing.domain.repository.ProductRepository;
import com.company.pricing.interfaces.rest.dto.PriceResponse;
import com.company.pricing.interfaces.rest.dto.PriceUpdateRequest;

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
                type.getPriceChild(),
                type.getPriceAdult(),
                type.getHours(),
                type.getSortOrder(),
                type.getDescription(),
                type.getBookingType());
    }

    private PriceResponse toResponse(Product product) {
        return new PriceResponse(
                product.getId(),
                product.getName(),
                product.getPriceChild(),
                product.getPriceAdult(),
                "",
                product.getSortOrder(),
                product.getDescription(),
                "DIRECT");
    }
}
