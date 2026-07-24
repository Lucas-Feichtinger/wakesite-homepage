package com.company.pricing.domain.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.company.pricing.domain.model.Coupon;

import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface CouponRepository extends CrudRepository<Coupon, UUID> {

   Optional<Coupon> findByCode(String code);

   List<Coupon> findByOwnerIdOrderByCreatedAtDesc(UUID ownerId);
}
