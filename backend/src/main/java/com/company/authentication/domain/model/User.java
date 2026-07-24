package com.company.authentication.domain.model;

import io.micronaut.core.annotation.NonNull;
import io.micronaut.data.annotation.*;

import java.time.LocalDateTime;

import java.util.UUID;

@MappedEntity("users")
public class User {

   @Id
   @GeneratedValue
   private UUID id;

   private String email;
   @MappedProperty("password_hash")
   private String passwordHash;
   private Boolean enabled;
   private String role;
   @MappedProperty("first_name")
   private String firstName;
   @MappedProperty("last_name")
   private String lastName;
   private String phone;
   @MappedProperty("preferred_language")
   private String preferredLanguage;
   @MappedProperty("created_at")
   private LocalDateTime createdAt;
   @MappedProperty("updated_at")
   private LocalDateTime updatedAt;
   @MappedProperty("deleted_at")
   private LocalDateTime deletedAt;

   public UUID getId() {
      return id;
   }

   public void setId(UUID id) {
      this.id = id;
   }

   public String getEmail() {
      return email;
   }

   public void setEmail(String email) {
      this.email = email;
   }

   public String getPasswordHash() {
      return passwordHash;
   }

   public void setPasswordHash(String passwordHash) {
      this.passwordHash = passwordHash;
   }

   public Boolean getEnabled() {
      return enabled;
   }

   public void setEnabled(Boolean enabled) {
      this.enabled = enabled;
   }

   public LocalDateTime getCreatedAt() {
      return createdAt;
   }

   public void setCreatedAt(LocalDateTime createdAt) {
      this.createdAt = createdAt;
   }

   public @NonNull String getRole() {
      return role;
   }

   public void setRole(String role) {
      this.role = role;
   }

   public String getFirstName() {
      return firstName;
   }

   public void setFirstName(String firstName) {
      this.firstName = firstName;
   }

   public String getLastName() {
      return lastName;
   }

   public void setLastName(String lastName) {
      this.lastName = lastName;
   }

   public String getPhone() {
      return phone;
   }

   public void setPhone(String phone) {
      this.phone = phone;
   }

   public String getPreferredLanguage() {
      return preferredLanguage;
   }

   public void setPreferredLanguage(String preferredLanguage) {
      this.preferredLanguage = preferredLanguage;
   }

   public LocalDateTime getUpdatedAt() {
      return updatedAt;
   }

   public void setUpdatedAt(LocalDateTime updatedAt) {
      this.updatedAt = updatedAt;
   }

   public LocalDateTime getDeletedAt() {
      return deletedAt;
   }

   public void setDeletedAt(LocalDateTime deletedAt) {
      this.deletedAt = deletedAt;
   }

}