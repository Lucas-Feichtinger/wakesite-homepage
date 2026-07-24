package com.company.authentication.application;

import io.micronaut.context.annotation.Bean;
import io.micronaut.context.annotation.Factory;
import jakarta.inject.Singleton;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Factory
public class PasswordEncoderFactory {

   @Bean
   @Singleton
   PasswordEncoder passwordEncoder() {
      return new BCryptPasswordEncoder(12);
   }
}