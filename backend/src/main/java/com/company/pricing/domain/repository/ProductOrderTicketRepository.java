package com.company.pricing.domain.repository;

import java.util.List;
import java.util.UUID;

import com.company.pricing.domain.model.ProductOrderTicket;

import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface ProductOrderTicketRepository
      extends CrudRepository<ProductOrderTicket, UUID> {

   List<ProductOrderTicket> findByProductOrderId(UUID productOrderId);
}
