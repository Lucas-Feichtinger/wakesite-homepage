# wakesite-homepage backend

Micronaut backend of the wakeboard park website. For setup and running locally, see [../docs/getting-started.md](../docs/getting-started.md).

## Notes

- Booking logic (`booking/domain/service`) is split into `AvailabilityService` (read side, capacity), `SessionAdminService` (admin session management) and `BookingService` (customer bookings). Confirmation mails are sent by `BookingConfirmationMailer` after the booking transaction commits.
- Config `wakesite.rate-limit.trust-forwarded-for` (default `false`): set to `true` only when the app runs behind exactly one trusted proxy, otherwise clients can spoof `X-Forwarded-For` and bypass rate limiting.
- The JVM time zone is fixed to `Europe/Vienna` in `Application.main`.

### Running tests

```bash
export JAVA_HOME="/c/Program Files (x86)/Java/jdk-21.0.10"
./gradlew.bat test
```

`@MicronautTest` tests need `backend/.env.test` containing `TEST_DB_PASSWORD=<your local test DB password>`.

## Micronaut 4.10.16 Documentation

- [User Guide](https://docs.micronaut.io/4.10.16/guide/index.html)
- [API Reference](https://docs.micronaut.io/4.10.16/api/index.html)
- [Configuration Reference](https://docs.micronaut.io/4.10.16/guide/configurationreference.html)
- [Micronaut Guides](https://guides.micronaut.io/index.html)
---

- [Shadow Gradle Plugin](https://gradleup.com/shadow/)
- [Micronaut Gradle Plugin documentation](https://micronaut-projects.github.io/micronaut-gradle-plugin/latest/)
- [GraalVM Gradle Plugin documentation](https://graalvm.github.io/native-build-tools/latest/gradle-plugin.html)
## Feature data-jdbc documentation


- [Micronaut Data JDBC documentation](https://micronaut-projects.github.io/micronaut-data/latest/guide/index.html#jdbc)


## Feature micronaut-aot documentation


- [Micronaut AOT documentation](https://micronaut-projects.github.io/micronaut-aot/latest/guide/)


## Feature validation documentation


- [Micronaut Validation documentation](https://micronaut-projects.github.io/micronaut-validation/latest/guide/)


## Feature openapi documentation


- [Micronaut OpenAPI Support documentation](https://micronaut-projects.github.io/micronaut-openapi/latest/guide/index.html)


- [https://www.openapis.org](https://www.openapis.org)


## Feature serialization-jackson documentation


- [Micronaut Serialization Jackson Core documentation](https://micronaut-projects.github.io/micronaut-serialization/latest/guide/)


## Feature test-resources documentation


- [Micronaut Test Resources documentation](https://micronaut-projects.github.io/micronaut-test-resources/latest/guide/)


## Feature jdbc-hikari documentation


- [Micronaut Hikari JDBC Connection Pool documentation](https://micronaut-projects.github.io/micronaut-sql/latest/guide/index.html#jdbc)


## Feature flyway documentation


- [Micronaut Flyway Database Migration documentation](https://micronaut-projects.github.io/micronaut-flyway/latest/guide/index.html)


- [https://flywaydb.org/](https://flywaydb.org/)


