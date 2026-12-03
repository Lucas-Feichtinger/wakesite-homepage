package com.company.booking.domain.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.company.booking.domain.model.SessionType;

import io.micronaut.data.annotation.Query;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface SessionTypeRepository extends CrudRepository<SessionType, UUID> {

   @Query("SELECT * FROM session_types WHERE deleted_at IS NULL AND is_active = TRUE ORDER BY sort_order")
   List<SessionType> findAllOrderBySortOrder();

   @Query("SELECT * FROM session_types WHERE code = :code AND deleted_at IS NULL")
   Optional<SessionType> findByCode(String code);
}
