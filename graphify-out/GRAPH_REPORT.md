# Graph Report - .  (2026-07-24)

## Corpus Check
- 217 files · ~119,959 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1224 nodes · 2538 edges · 62 communities (57 shown, 5 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 270 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- UI Component Library
- Booking API DTOs
- Event Entity
- Gear/Equipment Booking UI
- Frontend Runtime Deps
- Frontend Lint/Build Deps
- Booking Entity
- Scheduled Session Entity
- Booking Confirmation UI
- Product Order Entity
- Session Type Entity
- User Entity & Account
- Booking Session Controller
- Booking Ticket Fields
- Product Entity
- Payment Entity
- Language/Account Settings UI
- TypeScript Config (app)
- Registration Service
- Account Controller
- Booking Ticket Validation
- Booking Ticket Entity
- Coupon Entity
- TypeScript Config (app variant)
- Notification Entity
- TypeScript Config (node)
- Authentication Repository
- Audit/Order Repositories
- Coupon Redemption Entity
- Product Order Ticket Entity
- Audit Log Entity
- Coupon Controller
- Price DTOs & Controller
- Booking Details Page
- Scheduled Session Repository
- Session Type & Product Repositories
- App Shell & Auth Context
- Price Order DTOs & Controller
- Price Order Booking UI
- Coupon Repository & Service
- Auth Service (frontend)
- Authentication Provider
- Swagger Controller Tests
- Password Encoder Factory
- Coupon Discount Logic
- Coupon Response/Query
- Machine Management Test
- OpenAPI Exposure Test
- Swagger UI Generated Test
- Swagger UI Test
- Backend Gradle Wrapper
- Application Entrypoint
- Database Gradle Wrapper
- Lift Rental Time Picker
- Hash Generator Utility
- Error Response DTO
- Deploy Script

## God Nodes (most connected - your core abstractions)
1. `ScheduledSession` - 59 edges
2. `User` - 48 edges
3. `ProductOrder` - 39 edges
4. `Booking` - 37 edges
5. `SessionType` - 37 edges
6. `BookingSessionService` - 33 edges
7. `Coupon` - 33 edges
8. `Product` - 32 edges
9. `Event` - 28 edges
10. `useAuth()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `LanguageSelector()` --calls--> `useAuth()`  [EXTRACTED]
  frontend/src/layout/language-selector.tsx → frontend/src/pages/authentication/auth-context.tsx
- `RegisterPage()` --calls--> `useAuth()`  [EXTRACTED]
  frontend/src/pages/authentication/register-page.tsx → frontend/src/pages/authentication/auth-context.tsx
- `AuthenticationRepository` --references--> `User`  [EXTRACTED]
  backend/src/main/java/com/company/authentication/domain/repository/AuthenticationRepository.java → backend/src/main/java/com/company/authentication/domain/model/User.java
- `ScheduledSession` --references--> `User`  [EXTRACTED]
  backend/src/main/java/com/company/booking/domain/model/ScheduledSession.java → backend/src/main/java/com/company/authentication/domain/model/User.java
- `RegisterService` --references--> `AuthenticationRepository`  [EXTRACTED]
  backend/src/main/java/com/company/authentication/domain/service/RegisterService.java → backend/src/main/java/com/company/authentication/domain/repository/AuthenticationRepository.java

## Import Cycles
- None detected.

## Communities (62 total, 5 thin omitted)

### Community 0 - "UI Component Library"
Cohesion: 0.06
Nodes (46): Badge(), BadgeProps, Button(), ButtonProps, ButtonRounded, ButtonStyleProps, ButtonVariant, ROUNDED_STYLES (+38 more)

### Community 1 - "Booking API DTOs"
Cohesion: 0.07
Nodes (45): AssignEmployeesRequest, BookingHistoryEntry, DayAvailability, HourAvailability, LiftRentalRequest, SessionBookingRequest, SessionCreateRequest, SessionStatus (+37 more)

### Community 2 - "Event Entity"
Cohesion: 0.07
Nodes (22): Event, MappedEntity, Serdeable, EventRepository, JdbcRepository, Query, NewsEventResponse, Singleton (+14 more)

### Community 3 - "Gear/Equipment Booking UI"
Cohesion: 0.08
Nodes (35): BoardIcon(), EquipmentPoolProps, Props, BoardChoice, GEAR_PRICES, LIFT_PRICES, LiftPref, PriceKind (+27 more)

### Community 4 - "Frontend Runtime Deps"
Cohesion: 0.05
Nodes (42): axios, @emotion/react, @emotion/styled, framer-motion, dependencies, axios, @emotion/react, @emotion/styled (+34 more)

### Community 5 - "Frontend Lint/Build Deps"
Cohesion: 0.05
Nodes (37): autoprefixer, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, devDependencies, autoprefixer, eslint (+29 more)

### Community 6 - "Booking Entity"
Cohesion: 0.10
Nodes (5): Booking, MappedEntity, Serdeable, BookingRepository, JdbcRepository

### Community 7 - "Scheduled Session Entity"
Cohesion: 0.14
Nodes (4): MappedEntity, Serdeable, ScheduledSession, Transactional

### Community 8 - "Booking Confirmation UI"
Cohesion: 0.13
Nodes (23): Card(), AuthRequiredCard(), Props, BookingConfirmation(), Props, SummaryRow, CheckoutHero(), Props (+15 more)

### Community 9 - "Product Order Entity"
Cohesion: 0.10
Nodes (4): MappedEntity, Serdeable, ProductOrder, PriceOrderResponse

### Community 10 - "Session Type Entity"
Cohesion: 0.07
Nodes (3): MappedEntity, Serdeable, SessionType

### Community 11 - "User Entity & Account"
Cohesion: 0.12
Nodes (4): AccountResponse, MappedEntity, User, NonNull

### Community 12 - "Booking Session Controller"
Cohesion: 0.13
Nodes (15): BookingSessionController, Authentication, Consumes, Controller, Get, Post, Produces, Put (+7 more)

### Community 13 - "Booking Ticket Fields"
Cohesion: 0.10
Nodes (9): BookingConfirmationMailer, Singleton, BookingHistoryEntry, EmailMessage, EmailService, Override, Singleton, LoggingEmailService (+1 more)

### Community 14 - "Product Entity"
Cohesion: 0.11
Nodes (4): MappedEntity, Serdeable, Product, PriceResponse

### Community 15 - "Payment Entity"
Cohesion: 0.09
Nodes (5): MappedEntity, Serdeable, Payment, JdbcRepository, PaymentRepository

### Community 16 - "Language/Account Settings UI"
Cohesion: 0.15
Nodes (17): LanguageOption, languageOptions, LanguageSelector(), accountApi, AccountResponse, AccountUpdateRequest, PasswordUpdateRequest, AccountPage() (+9 more)

### Community 17 - "TypeScript Config (app)"
Cohesion: 0.08
Nodes (24): compilerOptions, allowImportingTsExtensions, esModuleInterop, jsx, lib, module, moduleResolution, noEmit (+16 more)

### Community 18 - "Registration Service"
Cohesion: 0.13
Nodes (16): PasswordEncoder, Singleton, Transactional, RegisterService, Serdeable, RegisterRequest, Serdeable, RegisterResponse (+8 more)

### Community 19 - "Account Controller"
Cohesion: 0.14
Nodes (15): AccountController, Authentication, Consumes, Controller, Get, Produces, Put, Secured (+7 more)

### Community 20 - "Booking Ticket Validation"
Cohesion: 0.12
Nodes (15): Singleton, AssignEmployeesRequest, Serdeable, DayAvailability, Serdeable, Serdeable, LiftRentalRequest, Serdeable (+7 more)

### Community 21 - "Booking Ticket Entity"
Cohesion: 0.13
Nodes (5): BookingTicket, MappedEntity, Serdeable, BookingTicketRepository, JdbcRepository

### Community 22 - "Coupon Entity"
Cohesion: 0.12
Nodes (3): Coupon, MappedEntity, Serdeable

### Community 23 - "TypeScript Config (app variant)"
Cohesion: 0.09
Nodes (22): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection, moduleResolution (+14 more)

### Community 24 - "Notification Entity"
Cohesion: 0.11
Nodes (5): MappedEntity, Serdeable, Notification, JdbcRepository, NotificationRepository

### Community 25 - "TypeScript Config (node)"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+12 more)

### Community 26 - "Authentication Repository"
Cohesion: 0.19
Nodes (9): AuthenticationRepository, JdbcRepository, Query, AccountService, PasswordEncoder, Singleton, Transactional, Serdeable (+1 more)

### Community 27 - "Audit/Order Repositories"
Cohesion: 0.18
Nodes (10): AuditLogRepository, JdbcRepository, JdbcRepository, ProductOrderRepository, JdbcRepository, ProductOrderTicketRepository, Singleton, Transactional (+2 more)

### Community 28 - "Coupon Redemption Entity"
Cohesion: 0.14
Nodes (3): CouponRedemption, MappedEntity, Serdeable

### Community 29 - "Product Order Ticket Entity"
Cohesion: 0.15
Nodes (3): MappedEntity, Serdeable, ProductOrderTicket

### Community 30 - "Audit Log Entity"
Cohesion: 0.12
Nodes (3): AuditLog, MappedEntity, Serdeable

### Community 31 - "Coupon Controller"
Cohesion: 0.19
Nodes (13): CouponController, Authentication, Consumes, Controller, Get, Post, Produces, Secured (+5 more)

### Community 32 - "Price DTOs & Controller"
Cohesion: 0.17
Nodes (12): Serdeable, PriceResponse, Serdeable, PriceUpdateRequest, Consumes, Controller, Get, Produces (+4 more)

### Community 33 - "Booking Details Page"
Cohesion: 0.24
Nodes (13): useAuth(), bookingSessionApi, BookingDetailsPage(), BookingPricePreview(), AppliedCoupon, Props, TicketCountStepper(), VipTicketBookingPage() (+5 more)

### Community 34 - "Scheduled Session Repository"
Cohesion: 0.21
Nodes (6): JdbcRepository, Query, ScheduledSessionRepository, BookingSessionService, DayAvailability, HourAvailability

### Community 35 - "Session Type & Product Repositories"
Cohesion: 0.21
Nodes (9): JdbcRepository, Query, SessionTypeRepository, JdbcRepository, Query, ProductRepository, Singleton, Transactional (+1 more)

### Community 36 - "App Shell & Auth Context"
Cohesion: 0.17
Nodes (10): router, AdminPage(), AuthContext, AuthContextType, AuthProvider(), AuthUser, LoginInput, readPersistedUser() (+2 more)

### Community 37 - "Price Order DTOs & Controller"
Cohesion: 0.22
Nodes (12): Serdeable, PriceOrderRequest, Serdeable, PriceOrderResponse, Authentication, Consumes, Controller, Post (+4 more)

### Community 38 - "Price Order Booking UI"
Cohesion: 0.21
Nodes (10): TicketGearRequest, priceOrderApi, PriceOrderRequest, PriceOrderResponse, TicketType, Props, VipGiftRecipient(), Props (+2 more)

### Community 39 - "Coupon Repository & Service"
Cohesion: 0.23
Nodes (7): CouponRedemptionRepository, JdbcRepository, CouponRepository, JdbcRepository, CouponService, Singleton, SecureRandom

### Community 40 - "Auth Service (frontend)"
Cohesion: 0.21
Nodes (8): login(), register(), LoginRequest, LoginResponse, RegisterPage(), RegisterRequest, RegisterResponse, getErrorMessage()

### Community 41 - "Authentication Provider"
Cohesion: 0.27
Nodes (8): AuthenticationRequest, AuthenticationResponse, AuthenticationProvider, Override, PasswordEncoder, Singleton, HttpRequest, HttpRequestAuthenticationProvider

### Community 42 - "Swagger Controller Tests"
Cohesion: 0.46
Nodes (5): HttpClient, MicronautTest, Test, SwaggerControllerTest, Property

### Community 43 - "Password Encoder Factory"
Cohesion: 0.48
Nodes (5): PasswordEncoder, Singleton, PasswordEncoderFactory, Bean, Factory

### Community 45 - "Coupon Response/Query"
Cohesion: 0.33
Nodes (4): CouponResponse, Transactional, CouponResponse, Serdeable

### Community 46 - "Machine Management Test"
Cohesion: 0.53
Nodes (4): MicronautTest, Test, MachineManagementTest, EmbeddedApplication

### Community 47 - "OpenAPI Exposure Test"
Cohesion: 0.53
Nodes (4): HttpClient, MicronautTest, Test, OpenApiExposedTest

### Community 48 - "Swagger UI Generated Test"
Cohesion: 0.53
Nodes (4): MicronautTest, Test, SwaggerUiGeneratedTest, ResourceLoader

### Community 49 - "Swagger UI Test"
Cohesion: 0.53
Nodes (4): HttpClient, MicronautTest, Test, SwaggerUiTest

### Community 50 - "Backend Gradle Wrapper"
Cohesion: 0.83
Nodes (3): gradlew script, die(), warn()

### Community 52 - "Database Gradle Wrapper"
Cohesion: 0.83
Nodes (3): gradlew script, die(), warn()

### Community 53 - "Lift Rental Time Picker"
Cohesion: 0.67
Nodes (3): formatHourLabel(), Props, RentalTimePicker()

## Knowledge Gaps
- **170 isolated node(s):** `ErrorResponse`, `deploy.sh script`, `name`, `private`, `version` (+165 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ScheduledSession` connect `Scheduled Session Entity` to `Scheduled Session Repository`, `Booking Entity`, `User Entity & Account`, `Booking Session Controller`, `Booking Ticket Fields`, `Booking Ticket Validation`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Why does `AuthenticationRepository` connect `Authentication Repository` to `Scheduled Session Repository`, `Coupon Repository & Service`, `Authentication Provider`, `User Entity & Account`, `Registration Service`, `Booking Ticket Validation`, `Audit/Order Repositories`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Why does `User` connect `User Entity & Account` to `Booking Entity`, `Scheduled Session Entity`, `Authentication Provider`, `Booking Ticket Fields`, `Registration Service`, `Account Controller`, `Booking Ticket Validation`, `Authentication Repository`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Booking` (e.g. with `.book()` and `.createExclusiveBooking()`) actually correct?**
  _`Booking` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ErrorResponse`, `deploy.sh script`, `name` to the rest of the system?**
  _170 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `UI Component Library` be split into smaller, more focused modules?**
  _Cohesion score 0.05842259006815969 - nodes in this community are weakly interconnected._
- **Should `Booking API DTOs` be split into smaller, more focused modules?**
  _Cohesion score 0.07199032062915911 - nodes in this community are weakly interconnected._