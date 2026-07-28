package com.company.pricing.domain.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.company.pricing.domain.model.Product;

import io.micronaut.data.annotation.Query;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface ProductRepository extends CrudRepository<Product, UUID> {

   @Query("SELECT * FROM products WHERE deleted_at IS NULL AND is_active = TRUE ORDER BY sort_order")
   List<Product> findAllOrderBySortOrder();

   Optional<Product> findByCode(String code);
}
