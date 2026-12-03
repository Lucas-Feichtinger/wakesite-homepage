# Backend tests against a local PostgreSQL test database

Date: 2026-11-18
Status: approved by owner (option 1), in progress
Ticket: L-10 green baseline (`2026-11-10-launch-tickets.md`)

## Goal

`gradlew test` in `backend/` runs all tests green on the dev laptop. The 6 `@MicronautTest` classes
(MachineManagementTest, RouteMissTest, OpenApiExposedTest, SwaggerControllerTest,
SwaggerUiGeneratedTest, SwaggerUiTest) start the application context and need a real datasource.
They use a separate local database `wakesite_test`, never the dev database `wakesite_homepage`.

## Current state

- `application.properties` reads `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `ALLOW_CORS`, `JWT_SECRET`
  without defaults. `Application.main` loads `backend/.env` through dotenv, but tests do not go through
  `main`, so no values are present and context start fails on `${DB_PASSWORD}`.
- PostgreSQL is not installed on the laptop (no `psql`). The owner installs it (see Setup).
- `build.gradle` applies the `io.micronaut.test-resources` plugin, which would try to start a Postgres
  container through Docker when no datasource URL is set. Docker is not installed.
- Root `.gitignore` ignores `.env` and `.env.*` (except `.env.example`).

## Design

1. **Test config** `backend/src/test/resources/application-test.properties` (Micronaut activates the
   `test` environment in `@MicronautTest`):
   - `datasources.default.url=${TEST_DB_URL:jdbc:postgresql://localhost:5432/wakesite_test}`
   - `datasources.default.username=${TEST_DB_USERNAME:wakesite_test}`
   - `datasources.default.password=${TEST_DB_PASSWORD}` (no default, never committed)
   - Non-secret test values for the other required placeholders: CORS origin `http://localhost:5173`,
     a fixed dummy JWT secret clearly marked as test-only (long enough for HS256).
2. **Password source:** the Gradle `test` task reads `backend/.env.test` if present (simple
   `KEY=VALUE` lines, `#` comments) and passes the keys as environment variables to the test JVM.
   Real environment variables win over the file. The file is already gitignored by `.env.*`.
   If `TEST_DB_PASSWORD` is missing, the failure message must say which file/variable to set.
3. **No Docker:** test-resources must not try to start a container when the URL is set explicitly.
   If it still does, disable it for the test task (`testResources { enabled = false }` or equivalent).
4. **Flyway** runs all migrations on `wakesite_test` at context start, as in production. No
   `clean-schema`: we do not want any automatic wipe that could hit the wrong database by mistake.
5. **Docs:** `docs/getting-started.md` gets a "Running backend tests" section: install, create
   role + database, `.env.test` content (placeholder password), JAVA_HOME note, exact command.

## Setup (owner, one time)

1. Install PostgreSQL 17 (EDB installer from postgresql.org, or `winget install PostgreSQL.PostgreSQL.17`).
   Remember the `postgres` superuser password. Add `C:\Program Files\PostgreSQL\17\bin` to PATH.
2. Create role and database:
   `psql -U postgres -c "CREATE ROLE wakesite_test LOGIN PASSWORD '<choose one>';"`
   `psql -U postgres -c "CREATE DATABASE wakesite_test OWNER wakesite_test;"`
3. Create `backend/.env.test` with `TEST_DB_PASSWORD=<the password>`.

## Edge cases

- Test data persists between runs. Tests must not depend on an empty database; if one does, fix the test.
- `TEST_DB_URL` pointing to a non-local DB is the owner's responsibility; default is localhost only.
- Unit tests (Mockito, no context) must keep running without any database.

## Test plan

- Without `.env.test`: unit tests pass, context tests fail with the clear message from Design 2.
- With Postgres + `.env.test`: `gradlew test` 89/89 green, run twice in a row (persistence check).
- `gradlew build` still works; `application.properties` for production unchanged.
