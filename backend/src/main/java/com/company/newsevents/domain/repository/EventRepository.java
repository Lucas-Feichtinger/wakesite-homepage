package com.company.newsevents.domain.repository;

import io.micronaut.data.annotation.Query;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

import com.company.newsevents.domain.model.Event;

import java.util.List;
import java.util.UUID;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface EventRepository extends CrudRepository<Event, UUID> {

    @Query("SELECT * FROM events WHERE deleted_at IS NULL ORDER BY sort_order")
    List<Event> findAllOrderBySortOrder();
}
