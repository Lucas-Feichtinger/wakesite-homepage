package com.company.authentication.domain.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.company.authentication.domain.model.User;

import io.micronaut.data.annotation.Query;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.repository.CrudRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface AuthenticationRepository
      extends CrudRepository<User, UUID> {

   @Query("SELECT * FROM users WHERE email = :email AND deleted_at IS NULL")
   Optional<User> findByEmail(String email);

   Iterable<User> findAllById(Iterable<UUID> ids);

   @Query("SELECT * FROM users WHERE deleted_at IS NULL ORDER BY email")
   List<User> findAllOrderByEmail();
}