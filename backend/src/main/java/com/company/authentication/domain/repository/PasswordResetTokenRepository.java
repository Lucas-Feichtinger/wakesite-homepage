package com.company.authentication.domain.repository;

import java.util.Optional;
import java.util.UUID;

import com.company.authentication.domain.model.PasswordResetToken;

import io.micronaut.data.annotation.Query;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface PasswordResetTokenRepository
      extends CrudRepository<PasswordResetToken, UUID> {

   Optional<PasswordResetToken> findByTokenHash(String tokenHash);

   @Query("DELETE FROM password_reset_tokens WHERE user_id = :userId AND used_at IS NULL")
   void invalidateActiveTokensForUser(UUID userId);
}
