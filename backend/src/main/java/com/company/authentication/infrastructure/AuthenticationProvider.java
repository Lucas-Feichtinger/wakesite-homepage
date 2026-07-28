package com.company.authentication.infrastructure;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;

import io.micronaut.http.HttpRequest;
import io.micronaut.security.authentication.AuthenticationFailureReason;
import io.micronaut.security.authentication.AuthenticationRequest;
import io.micronaut.security.authentication.AuthenticationResponse;
import io.micronaut.security.authentication.provider.HttpRequestAuthenticationProvider;
import jakarta.inject.Singleton;

@Singleton
public class AuthenticationProvider implements HttpRequestAuthenticationProvider<Object> {

   private final AuthenticationRepository authenticationRepository;
   private final PasswordEncoder passwordEncoder;

   public AuthenticationProvider(AuthenticationRepository authenticationRepository,
         PasswordEncoder passwordEncoder) {
      this.authenticationRepository = authenticationRepository;
      this.passwordEncoder = passwordEncoder;
   }

   @Override
   public AuthenticationResponse authenticate(HttpRequest<Object> request,
         AuthenticationRequest<String, String> authRequest) {
      var user = authenticationRepository.findByEmail(authRequest.getIdentity())
            .orElse(null);

      if (user == null) {
         return AuthenticationResponse.failure(AuthenticationFailureReason.CREDENTIALS_DO_NOT_MATCH);
      }

      if (!Boolean.TRUE.equals(user.getEnabled())) {
         return AuthenticationResponse.failure(AuthenticationFailureReason.USER_DISABLED);
      }

      if (validCredentials(authRequest, user)) {
         return AuthenticationResponse.success(
               authRequest.getIdentity(),
               List.of(user.getRole()));
      }

      return AuthenticationResponse.failure(AuthenticationFailureReason.CREDENTIALS_DO_NOT_MATCH);
   }

   private boolean validCredentials(AuthenticationRequest<String, String> authRequest, User user) {
      return passwordEncoder.matches(authRequest.getSecret(), user.getPasswordHash());
   }
}