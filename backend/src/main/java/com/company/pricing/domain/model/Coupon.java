package com.company.pricing.domain.model;

import io.micronaut.data.annotation.GeneratedValue;
import io.micronaut.data.annotation.Id;
import io.micronaut.data.annotation.MappedEntity;
import io.micronaut.serde.annotation.Serdeable;
import jakarta.persistence.Column;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@MappedEntity("coupons")
@Serdeable
public class Coupon {

    @Id
    @GeneratedValue
    private UUID id;

    private String code;

    @Column(name = "owner_id")
    private UUID ownerId;

    @Column(name = "source_product_order_id")
    private UUID sourceProductOrderId;

    private String type;

    @Column(name = "percentage_off")
    private BigDecimal percentageOff;

    @Column(name = "original_value")
    private BigDecimal originalValue;

    @Column(name = "remaining_value")
    private BigDecimal remainingValue;

    private String status;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public UUID getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(UUID ownerId) {
        this.ownerId = ownerId;
    }

    public UUID getSourceProductOrderId() {
        return sourceProductOrderId;
    }

    public void setSourceProductOrderId(UUID sourceProductOrderId) {
        this.sourceProductOrderId = sourceProductOrderId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public BigDecimal getPercentageOff() {
        return percentageOff;
    }

    public void setPercentageOff(BigDecimal percentageOff) {
        this.percentageOff = percentageOff;
    }

    public BigDecimal getOriginalValue() {
        return originalValue;
    }

    public void setOriginalValue(BigDecimal originalValue) {
        this.originalValue = originalValue;
    }

    public BigDecimal getRemainingValue() {
        return remainingValue;
    }

    public void setRemainingValue(BigDecimal remainingValue) {
        this.remainingValue = remainingValue;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
