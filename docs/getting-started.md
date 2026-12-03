# Getting started

How to run the wakeboard park website on your own machine (Windows 11, PowerShell).

## 1. Overview

| Part       | Folder      | Technology                    | Local address           |
| ---------- | ----------- | ----------------------------- | ----------------------- |
| Database   | -           | PostgreSQL                    | `localhost:5432`        |
| Backend    | `backend/`  | Micronaut, Java 21, Gradle    | `http://localhost:8080` |
| Frontend   | `frontend/` | React, TypeScript, Vite       | `http://localhost:5173` |

The backend connects to PostgreSQL and creates the schema itself with Flyway when it starts. The frontend talks to the backend at `http://localhost:8080` when run with `npm run dev`.

The folder `database/` at the repo root contains only a leftover Micronaut project skeleton (Gradle files and a README, no source code). It is not used. The `deploy.sh` script at the repo root is for production deployment and is not part of local development.

## 2. Prerequisites

1. Java 21 JDK. Check:

   ```powershell
   java -version
   ```

   The build is set to Java 21. The Gradle wrapper in this repo is Gradle 8.14.3, which runs on Java 21.

2. Node.js. Use a current LTS release. The installed Vite version requires Node `^20.19.0` or `>=22.12.0`. Check:

   ```powershell
   node -v
   ```

3. PostgreSQL, with the `psql` command line tool. Check:

   ```powershell
   psql --version
   ```

## 3. One-time setup

1. Create the database. The name used in the example configuration is `wakesite_homepage`.

   ```powershell
   psql -U postgres -c "CREATE DATABASE wakesite_homepage;"
   ```

   Enter your PostgreSQL password when asked. You do not need to create any tables. Flyway does that.

2. Create the backend configuration file from the example:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

   Open `backend\.env` and fill in the values. The file is ignored by git. Never commit it.

   | Variable             | Required | Meaning                                                                                              |
   | -------------------- | -------- | ---------------------------------------------------------------------------------------------------- |
   | `DB_URL`             | yes      | JDBC URL of the database, for example `jdbc:postgresql://localhost:5432/wakesite_homepage`.          |
   | `DB_USERNAME`        | yes      | PostgreSQL user, for example `postgres`.                                                             |
   | `DB_PASSWORD`        | yes      | Password of that user: `<your-postgres-password>`.                                                   |
   | `JWT_SECRET`         | yes      | Secret used to sign login tokens. Use a long random string: `<long-random-string>`.                  |
   | `ALLOW_CORS`         | yes      | The one origin the browser is allowed to call the backend from. Locally `http://localhost:5173`.     |
   | `GALLERY_UPLOAD_DIR` | no       | Folder for gallery image uploads. Default `uploads/gallery`, relative to the folder the backend is started from. |
   | `FRONTEND_URL`       | no       | Public frontend URL, used to build links in emails such as password reset. Default `http://localhost:5173`. |

3. Install the frontend dependencies:

   ```powershell
   cd ..\frontend
   npm install
   ```

## 4. Running

Use two PowerShell windows.

1. Backend. Start it from the `backend` folder. The backend reads `.env` from the current working directory.

   ```powershell
   cd C:\Users\lucas\Desktop\wakesite-homepage\backend
   .\gradlew.bat run
   ```

   The first start downloads Gradle and dependencies and takes a while. On every start Flyway applies any missing migrations from `backend/src/main/resources/db/migration` (V1 to V19). The backend listens on port 8080 (no other port is configured).

2. Frontend:

   ```powershell
   cd C:\Users\lucas\Desktop\wakesite-homepage\frontend
   npm run dev
   ```

3. Open `http://localhost:5173` in the browser.

Other local URLs:

- Gallery uploads are stored in `uploads/gallery` (relative to `backend/`, unless `GALLERY_UPLOAD_DIR` is set) and served at `http://localhost:8080/uploads/gallery/...`.
- Swagger UI is under `http://localhost:8080/swagger-ui/`. It is restricted to the ADMIN role, so a request needs an admin bearer token.

## 5. Logging in locally

The Flyway migrations also insert demo data, including demo accounts: an admin, an employee and customers. They are defined in `backend/src/main/resources/db/migration/V1__create_users.sql`. Look there for the logins.

These accounts are for local development only and must not exist in production.

Password reset: the only email implementation is `LoggingEmailService`. It does not send mail. It writes the full message (recipient, subject, body) to the backend log in the terminal where `gradlew.bat run` is running. To get a password reset link locally, request the reset in the frontend and copy the link from that log output. The link is built from `FRONTEND_URL`. Booking confirmations are handled the same way.

## 6. Useful commands

Backend tests (JUnit 5 and Mockito), from `backend`:

```powershell
.\gradlew.bat test
```

See "Running backend tests" below for the test database the context tests need.

### Running backend tests

Most tests are plain unit tests and need nothing. The `@MicronautTest` classes start the whole
application and need a PostgreSQL database. They use a separate database `wakesite_test`, never
the dev database. Config: `backend/src/test/resources/application-test.properties`.

One-time setup (PostgreSQL must be installed, see section 2):

```powershell
psql -U postgres -c "CREATE ROLE wakesite_test LOGIN PASSWORD '<choose one>';"
psql -U postgres -c "CREATE DATABASE wakesite_test OWNER wakesite_test;"
```

Then create `backend\.env.test` (gitignored, never commit it) with one line:

```
TEST_DB_PASSWORD=<the password>
```

Optional keys: `TEST_DB_URL` (default `jdbc:postgresql://localhost:5432/wakesite_test`) and
`TEST_DB_USERNAME` (default `wakesite_test`). Quotes around values are allowed. Real environment
variables win over the file.

Java must be reachable. If `java -version` fails or `JAVA_HOME` is not set, point `JAVA_HOME` at a
JDK 21. The path differs per machine; on one dev laptop it is, for example,
`C:\Program Files (x86)\Java\jdk-21.0.10`.

- Permanently: Windows Settings, search "environment variables", "Edit environment variables for
  your account", add a user variable `JAVA_HOME` with the JDK folder, then reopen the terminal.
- Per PowerShell session:

  ```powershell
  $env:JAVA_HOME = "C:\Program Files (x86)\Java\jdk-21.0.10"
  $env:Path = "$env:JAVA_HOME\bin;$env:Path"
  .\gradlew.bat test
  ```

- Per command in Git Bash:

  ```bash
  JAVA_HOME="/c/Program Files (x86)/Java/jdk-21.0.10" ./gradlew.bat test
  ```

The PostgreSQL binaries (`psql`, `pg_isready`) are not on `PATH` by default. For PostgreSQL 17 they
are, for example, in `C:\Program Files\PostgreSQL\17\bin`; add that folder to `PATH`. Then
`pg_isready` checks whether the server is accepting connections.

Gradle skips tests that are up to date. To force a rerun use:

```powershell
.\gradlew.bat cleanTest test
```

Notes:

- Symptom to recognise: without `backend\.env.test` (containing `TEST_DB_PASSWORD=...`) the 6
  `@MicronautTest` classes fail with `Could not resolve placeholder ${TEST_DB_PASSWORD}` while the
  83 unit tests pass. Gradle also prints `WARNING: TEST_DB_PASSWORD is not set`.
- `Connection to localhost:5432 refused` means PostgreSQL is not running.
- Flyway applies all migrations to `wakesite_test` at start. The schema is never wiped automatically,
  so data stays between runs.
- Micronaut test-resources (Docker/Testcontainers) is switched off in `build.gradle`.

Frontend tests (Vitest, jsdom), from `frontend`:

```powershell
npm test
npm run test:watch
```

Test files sit next to their components as `*.test.tsx`. Global setup is in
`frontend/src/test/setup.ts`, the render helper is `frontend/src/test/render.tsx`. Details are in
the "Tests" section of [frontend/README.md](../frontend/README.md).

Other frontend checks, from `frontend`:

```powershell
npm run build
npm run lint
```

`npm run build` runs the TypeScript check and then the Vite build. In a production build the frontend calls the API at `/api` instead of `http://localhost:8080`.

## 7. Troubleshooting

- **Backend fails at start with an unresolved placeholder such as `${DB_URL}`.** The `.env` file was not found or a variable is missing. The file is only loaded from the current working directory, so start the backend from `backend\`, and check that `backend\.env` exists and defines `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` and `ALLOW_CORS`. Alternatively set the variables in the PowerShell environment.
- **Database connection error, `database "wakesite_homepage" does not exist`, or password authentication failed.** Create the database (section 3) and check that `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` match your PostgreSQL. Check that PostgreSQL is running.
- **Port 8080 or 5173 already in use.** Find the process and stop it:

  ```powershell
  Get-NetTCPConnection -LocalPort 8080 | Select-Object OwningProcess
  Get-Process -Id <process-id>
  ```

  Vite picks the next free port if 5173 is taken. Then the frontend origin no longer matches `ALLOW_CORS` (next item). The frontend always calls port 8080, so the backend port cannot simply be changed.
- **Browser shows a CORS error.** `ALLOW_CORS` must be exactly the origin of the frontend, for example `http://localhost:5173` (no trailing slash, same host name and port). Restart the backend after changing `.env`.
- **`java` not found, or the build complains about the Java version.** Install a Java 21 JDK, reopen PowerShell, and check `java -version`. Check that `JAVA_HOME` points to it if you have several JDKs.
- **Changes to `.env` have no effect.** `.env` is read only when the backend starts. Restart it.
