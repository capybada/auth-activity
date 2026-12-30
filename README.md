
# Auth Activity

A full-stack authentication web application built with **Next.js (App Router, TypeScript, Tailwind CSS)**, **Prisma 8 (`@prisma/orm-sqlite`)**, **SQLite**, **Zod**, **bcryptjs**, **jsonwebtoken** (HTTP-only cookies), and **Nodemailer**.

**Live Demo:** [apala-auth.vercel.app](https://apala-auth.vercel.app)

---

## Key Features

- **User Registration (`/register`)** — Zod schema validation, bcrypt password hashing, duplicate email protection (`409`), and 6-digit OTP generation with a 10-minute expiry.
- **Email OTP Verification (`/verify`)** — Verifies 6-digit codes with expiration checks, supports resending fresh OTPs (invalidating previous ones), and sends real emails via SMTP (with automatic console/`devOtp` fallback in local development when SMTP is unset).
- **Login & Logout (`/login`)** — Blocks unverified accounts (`403`), updates `lastLoginAt`, and issues a signed JWT inside an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production).
- **Forgot & Reset Password (`/forgot-password`, `/reset-password`)** — Stores only the SHA-256 hash of the reset token in the database with a 15-minute expiry and single-use invalidation.
- **Protected Dashboard (`/dashboard`)** — Server-side JWT verification with dynamic request-time rendering; excludes sensitive fields (`passwordHash`, `otpCode`, `resetToken`).
- **UI & Experience** — Minimalist light/dark design system (`Geist` & `Quicksand`), animated `motion/react` transitions, and interactive OTP/form states.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, TypeScript, Turbopack) |
| Styling & Motion | Tailwind CSS, `motion/react`, `lucide-react` |
| Validation | Zod |
| Auth & Security | `bcryptjs`, `jsonwebtoken` (HTTP-only cookies), SHA-256 reset tokens |
| Database & ORM | SQLite (`dev.db`), Prisma 8 (`@prisma/orm-sqlite`) |
| Email | Nodemailer (Gmail SMTP in production / console fallback in development) |
| Testing | Vitest (11/11 lifecycle tests) |

---

## API Reference

| Method | Endpoint | Purpose | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Create user, hash password, generate and send 6-digit OTP | No |
| `POST` | `/api/auth/verify-otp` | Validate OTP and expiry, mark user verified | No |
| `POST` | `/api/auth/resend-otp` | Generate fresh OTP and invalidate old code | No |
| `POST` | `/api/auth/login` | Authenticate verified user, set `auth_token` cookie | No |
| `POST` | `/api/auth/logout` | Clear `auth_token` cookie | No |
| `POST` | `/api/auth/forgot-password` | Generate SHA-256-hashed reset token and email reset link | No |
| `POST` | `/api/auth/reset-password` | Verify token, update password hash, clear token | No |
| `GET` | `/api/user/me` | Return authenticated user profile (without sensitive fields) | Yes (JWT cookie) |

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

**Environment Variables:**

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Path to the SQLite database file (e.g., `./dev.db`) |
| `JWT_SECRET` | Secret key for signing JWTs (32+ characters) |
| `APP_URL` | Base URL used in password reset links (e.g., `http://localhost:3000`) |
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP server port |
| `SMTP_SECURE` | Whether to use a secure SMTP connection |
| `SMTP_USER` | SMTP authentication username |
| `SMTP_PASS` | SMTP authentication password |
| `SMTP_FROM` | Sender email address |

SMTP variables are optional during local development. When `SMTP_HOST` is omitted, OTPs and reset links are printed to the server console and returned as `devOtp` / `devResetToken` hints outside production.

### 3. Initialize the SQLite database

```bash
npx prisma contract emit
npx prisma db init
```

### 4. Seed test users

```bash
npx tsx src/prisma/seed.ts
```

Fallback if `tsx` is not installed globally:

```bash
node --import tsx src/prisma/seed.ts
```

### 5. Run automated tests

```bash
npm test
```

Tests run against an isolated `test.db` with SMTP disabled, allowing all 11 lifecycle checks to complete offline.

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 7. Production build

```bash
npx next build
npm start
```

---

## Seeded Test Credentials

| Status | Full Name | Email | Password | OTP |
| --- | --- | --- | --- | --- |
| Verified | Alice Johnson | `alice.student@example.com` | `Password123` | — |
| Unverified | Bob Patel | `bob.pending@example.com` | `Password123` | `123456` |

---

## System Architecture

```mermaid
flowchart LR
    Client["Browser / Client"] --> Next["Next.js App Router & API Routes"]
    Next --> Auth["Auth Layer (Zod, bcryptjs, JWT Cookie)"]
    Auth --> Prisma["Prisma 8 ORM (@prisma/orm-sqlite)"]
    Prisma --> DB[("SQLite DB (dev.db)")]
    Next --> Mail["Nodemailer (SMTP / Dev Console)"]
```

---

## Scaling to 10,000 Concurrent Users

> **Question:** If this application needs to serve 10,000 concurrent users, what changes would you recommend to its existing architecture? How could cloud computing help?

To reliably serve 10,000 concurrent users, the single-node SQLite setup should evolve into a horizontally scalable, cloud-native architecture.

### Proposed Scalable Architecture

```mermaid
flowchart LR
    Users["10k Concurrent Users"] --> CDN["CDN / Edge (CloudFront / Cloudflare)"]
    CDN --> LB["Load Balancer (ALB)"]
    LB --> App1["Next.js Container 1"]
    LB --> App2["Next.js Container N"]

    App1 & App2 --> Redis[("Redis (Rate Limit / OTP TTL / Revocation)")]
    App1 & App2 --> Pool["PgBouncer Connection Pool"]
    Pool --> PG[("Managed PostgreSQL Primary + Read Replicas")]

    App1 & App2 --> Queue["Message Queue (SQS / BullMQ)"]
    Queue --> Worker["Email Worker"]
    Worker --> SES["Transactional Email (SES / Resend)"]
```

### Recommended Improvements

**1. Migrate SQLite to Managed PostgreSQL**

SQLite uses file-level write locking and cannot handle concurrent writes across multiple application servers effectively.

- Migrate to managed PostgreSQL (AWS RDS, Google Cloud SQL, or Neon).
- Introduce **PgBouncer** for database connection pooling.
- Use read replicas to distribute read-heavy workloads.
- Enable automated backups and database monitoring.

**2. Stateless Horizontal Scaling**

Containerize the Next.js application and deploy multiple replicas behind a load balancer.

- Run multiple application instances to distribute incoming traffic.
- Use JWT-based authentication rather than in-memory sessions.
- Ensure all instances share the same signing secret and authentication configuration.
- Enable automatic scaling based on CPU utilization, memory consumption, and request load.

Because sessions use signed JWT cookies rather than in-memory state, any application instance can process an authenticated request.

**3. Distributed State with Redis**

Introduce a managed Redis cluster for shared, low-latency state management.

Use cases include:

- **Rate Limiting:** Prevent login and OTP brute-force attacks using distributed counters.
- **OTP Storage:** Store temporary OTP data with native TTL expiration.
- **JWT Revocation:** Maintain a token denylist for immediate logout or compromised-session invalidation.

Redis allows multiple application instances to coordinate without depending on local memory.

**4. Asynchronous Email Delivery**

Decouple SMTP operations from HTTP request handlers by introducing a message queue.

- Push OTP and password-reset email jobs into SQS, RabbitMQ, or BullMQ.
- Background workers process email jobs independently.
- Use transactional email providers such as Amazon SES, Resend, or Postmark.
- Implement automatic retries, failure handling, and dead-letter queues.

This reduces API response latency and prevents slow SMTP operations from blocking authentication requests.

**5. CDN & Edge Caching**

Serve static assets, fonts, JavaScript bundles, and other cacheable resources through a CDN.

- Use CloudFront or Cloudflare.
- Reduce requests reaching the application origin.
- Improve response times for geographically distributed users.
- Apply appropriate cache-control policies to prevent caching private or authenticated responses.

**6. How Cloud Computing Helps**

| Capability | Benefit |
| --- | --- |
| Auto-scaling | Dynamically increases or decreases application replicas based on traffic demand. |
| Managed Databases | Provides automated backups, monitoring, replication, and failover. |
| High Availability | Multi-AZ deployments reduce downtime during infrastructure failures. |
| Secret Management | Services such as AWS Secrets Manager securely manage credentials and application secrets. |
| Observability | CloudWatch, Datadog, and OpenTelemetry provide centralized logs, metrics, and distributed tracing. |
| Global Delivery | CDN and edge infrastructure improve performance for users across different regions. |

**Important:** 10,000 concurrent users does not automatically mean 10,000 simultaneous database connections. Actual capacity depends on request rate, database workload, connection pooling, query efficiency, and application resource consumption. Load testing and bottleneck analysis should determine the final infrastructure configuration.

---

## Security Notes

- Passwords are never stored in plaintext; they are hashed using `bcryptjs`.
- Session tokens are stored in `HttpOnly`, `SameSite=Lax` cookies with `Secure` enabled in production.
- Password reset tokens are stored strictly as SHA-256 hashes with a 15-minute expiration.
- API responses and `/dashboard` queries explicitly exclude `passwordHash`, `otpCode`, and `resetToken`.
- OTPs expire after 10 minutes, and resending an OTP invalidates the previous code.
- Never commit `.env` or include it in submission archives. Only share `.env.example`.

---
