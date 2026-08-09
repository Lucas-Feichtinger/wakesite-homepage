package com.company.authentication.domain.model;

import io.micronaut.data.annotation.GeneratedValue;
import io.micronaut.data.annotation.Id;
import io.micronaut.data.annotation.MappedEntity;
import io.micronaut.data.annotation.MappedProperty;

import java.time.LocalDateTime;
import java.util.UUID;

@MappedEntity("password_reset_tokens")
public class PasswordResetToken {

   @Id
   @GeneratedValue
   private UUID id;

   @MappedProperty("user_id")
   private UUID userId;

   @MappedProperty("token_hash")
   private String tokenHash;

   @MappedProperty("expires_at")
   private LocalDateTime expiresAt;

   @MappedProperty("used_at")
   private LocalDateTime usedAt;

   @MappedProperty("created_at")
   private LocalDateTime createdAt;

   public UUID getId() {
      return id;
   }

   public void setId(UUID id) {
      this.id = id;
   }

   public UUID getUserId() {
      return userId;
   }

   public void setUserId(UUID userId) {
      this.userId = userId;
   }

   public String getTokenHash() {
      return tokenHash;
   }

   public void setTokenHash(String tokenHash) {
      this.tokenHash = tokenHash;
   }

   public LocalDateTime getExpiresAt() {
      return expiresAt;
   }

   public void setExpiresAt(LocalDateTime expiresAt) {
      this.expiresAt = expiresAt;
   }

   public LocalDateTime getUsedAt() {
      return usedAt;
   }

   public void setUsedAt(LocalDateTime usedAt) {
      this.usedAt = usedAt;
   }

   public LocalDateTime getCreatedAt() {
      return createdAt;
   }

   public void setCreatedAt(LocalDateTime createdAt) {
      this.createdAt = createdAt;
   }
}
