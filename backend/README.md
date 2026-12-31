# VEYLORA – Premium Digital Credit Card Platform (Backend)

Built by **Team NOVAS** using **Java 21 LTS**, **Spring Boot 3.4**, **Apache Maven**, **MySQL 8.0**, **Flyway**, **JWT Security**, **OpenAPI / Swagger UI**, and **Docker Compose**.

> **Hackathon Demonstration Notice:** Eligibility rules, approval tiers (`PLATINUM` $40,000 / 500, `GOLD` $20,000 / 300, `VISA` $10,000 / 150), virtual credit cards, transactions, and rewards are demonstration features for hackathon evaluation—not real banking or payment-network integrations.

---

## 1. Technology Stack

| Layer | Technology |
|---|---|
| Language & Runtime | Java 21 LTS |
| Framework | Spring Boot 3.4.3 (Web, Data JPA, Security, Validation, Actuator) |
| Build Tool | Apache Maven (with Maven Wrapper `mvnw` / `mvnw.cmd`) |
| Database | MySQL 8.0 + Flyway migrations + Hibernate (`ddl-auto: validate`) |
| Auth & Security | Spring Security, Stateless JWT (`jjwt` 0.12.6), BCrypt (cost 12), Token Revocation, Auth Rate Limiting |
| API Docs | Springdoc OpenAPI / Swagger UI |
| Testing | JUnit 5, Mockito, Spring Boot Test, MockMvc, H2 (test profile) |
| Containerization | Docker (multi-stage build) & Docker Compose |

---

## 2. Project Structure

```text
veyora-backend/
├── .mvn/wrapper/                  # Maven wrapper properties
├── mvnw / mvnw.cmd                # Maven wrapper scripts
├── pom.xml                        # Dependencies & plugins
├── Dockerfile                     # Multi-stage Java 21 build & runtime image
├── docker-compose.yml             # MySQL 8.0 + Spring Boot backend orchestration
├── .dockerignore
├── .env.example                   # Environment variable template
└── src/
    ├── main/
    │   ├── java/com/veylora/
    │   │   ├── config/            # SecurityConfig, CorsConfig, OpenApiConfig, DataInitializer
    │   │   ├── controller/        # REST controllers (/api/v1/**)
    │   │   ├── dto/               # Request/Response DTOs per domain module
    │   │   ├── entity/            # Normalized JPA entities
    │   │   ├── enums/             # Domain enums
    │   │   ├── exception/         # GlobalExceptionHandler & custom exceptions
    │   │   ├── mapper/            # Entity ↔ DTO mapper
    │   │   ├── repository/        # Spring Data JPA repositories
    │   │   ├── security/          # JWT filter, service, rate limiter, auth handlers
    │   │   ├── service/           # Business logic & transactional workflows
    │   │   ├── util/              # Hashing, masking, reference generators
    │   │   └── validation/        # Shared regex & validation utilities
    │   └── resources/
    │       ├── application.yml
    │       ├── application-test.yml
    │       └── db/migration/
    │           ├── V1__init_schema.sql
    │           └── V2__seed_data.sql
    └── test/java/com/veylora/
        ├── EligibilityServiceUnitTest.java
        └── VeyloraApiIntegrationTest.java
```

---

## 3. Official Hackathon Approval Tiers

| Tier | Min Score | Demo Credit Limit | Reward Points / $ | Cashback % |
|---|---:|---:|---:|---:|
| **PLATINUM** | 500 | $40,000 | 3x | 3% |
| **GOLD** | 300 | $20,000 | 2x | 2% |
| **VISA** | 150 | $10,000 | 1x | 1% |
| Below 150 | 50 | None (`DOCUMENTS_REQUIRED`) | — | — |

### Configurable Eligibility Rules (Priority Order)
1. `SALARY_GT_200K` (priority 10): Annual income > $200,000 USD → **500** (`PLATINUM`)
2. `EXISTING_CARDS_GTE_2` (priority 20): Existing credit cards ≥ 2 → **300** (`GOLD`)
3. `SALARY_50K_TO_200K` (priority 30): Annual income $50,000–$200,000 USD → **150** (`VISA`)
4. `SALARY_LT_50K` (priority 40): Annual income < $50,000 USD → **50** (`DOCUMENTS_REQUIRED`)

---

## 4. Database Design (`veylora_db`)

Tables managed via Flyway (`V1__init_schema.sql` & `V2__seed_data.sql`):
- `roles`, `users`, `user_roles`
- `password_reset_tokens`, `revoked_tokens`
- `credit_cards` (seeded with 5 lifestyle categories: `LIFESTYLE`, `SHOPPING`, `TRAVEL`, `CASHBACK`, `BUSINESS`)
- `approval_tiers` (seeded with `PLATINUM`, `GOLD`, `VISA`)
- `eligibility_rules`, `eligibility_assessments`
- `credit_applications` (unique reference format `VEYLORA-APP-YYYY-0001`)
- `virtual_cards` (masked display, SHA-256 token, BCrypt-hashed CVV & PIN)
- `transactions` (simulated `PURCHASE`, `REFUND`, `PAYMENT` with pessimistic locking on balances)
- `rewards`, `reward_rules`, `reward_transactions` (unique constraint prevents duplicate points per transaction)
- `notifications`, `audit_logs`

All monetary fields use `DECIMAL` / `BigDecimal` (no floating-point arithmetic).

---

## 5. REST API Endpoints (`/api/v1`)

### Auth
- `POST /api/v1/auth/register` — Register a new user account
- `POST /api/v1/auth/login` — Authenticate and receive JWT access token
- `POST /api/v1/auth/logout` — Revoke current JWT token
- `POST /api/v1/auth/forgot-password` — Generate reset token
- `POST /api/v1/auth/reset-password` — Reset password using token
- `POST /api/v1/auth/change-password` — Change password (authenticated)
- `POST /api/v1/auth/pin/validate` — Validate first-time card PIN & document ID
- `POST /api/v1/auth/pin/setup` — Configure permanent 4-digit PIN & activate virtual card

### User
- `GET /api/v1/users/me` — Get logged-in user profile
- `PUT /api/v1/users/me` — Update logged-in user profile

### Credit Card Catalog (Public)
- `GET /api/v1/cards` — Paginated list & search (`?q=...&page=0&size=20`)
- `GET /api/v1/cards/featured` — Featured cards
- `GET /api/v1/cards/{id}` — Card details
- `GET /api/v1/cards/{id}/benefits` — Card benefits
- `GET /api/v1/cards/category/{category}` — Filter by category (`TRAVEL`, `SHOPPING`, `CASHBACK`, `LIFESTYLE`, `BUSINESS`)

### Applications
- `POST /api/v1/applications` — Submit new application (runs eligibility engine & auto-provisions virtual card when approved)
- `GET /api/v1/applications` — Paginated application history
- `GET /api/v1/applications/{id}` — Application details (owner only)
- `GET /api/v1/applications/reference/{reference}` — Application details by reference number
- `GET /api/v1/applications/reference/{reference}/approval` — Approval decision summary
- `GET /api/v1/applications/{id}/status` — Status summary
- `PUT /api/v1/applications/{id}` — Update permitted fields on pending applications
- `POST /api/v1/applications/{id}/cancel` — Cancel a pending application

### Eligibility
- `POST /api/v1/eligibility/check` — Run deterministic eligibility check
- `GET /api/v1/eligibility/history` — User's assessment history
- `GET /api/v1/eligibility/assessment/{reference}` — Assessment explanation for an application
- `GET /api/v1/eligibility/rules` — Active configurable rules (public)
- `GET /api/v1/eligibility/tiers` — Active official approval tiers (public)

### Virtual Cards
- `GET /api/v1/virtual-cards` — List user's virtual cards (masked only; never exposes CVV/PIN/PAN)
- `GET /api/v1/virtual-cards/{id}` — Virtual card details
- `GET /api/v1/virtual-cards/reference/{reference}` — Card linked to application reference
- `PATCH /api/v1/virtual-cards/{id}/activate` — Activate virtual card
- `PATCH /api/v1/virtual-cards/{id}/block` — Block virtual card
- `PATCH /api/v1/virtual-cards/{id}/unblock` — Unblock virtual card

### Transactions (Simulated Demo Data)
- `POST /api/v1/transactions` — Record simulated `PURCHASE`, `REFUND`, or `PAYMENT`
- `GET /api/v1/transactions` — Paginated history with `?type=...&from=...&to=...`
- `GET /api/v1/transactions/summary` — Total spending, credits, remaining limit, recent transactions
- `GET /api/v1/transactions/{id}` — Transaction details

### Rewards
- `GET /api/v1/rewards` — Points & cashback balance
- `GET /api/v1/rewards/history` — Paginated rewards ledger
- `POST /api/v1/rewards/redeem` — Redeem points for demonstration cashback credit

### Notifications
- `GET /api/v1/notifications` — Paginated notifications
- `GET /api/v1/notifications/unread` — Unread notifications
- `PATCH /api/v1/notifications/{id}/read` — Mark one read
- `PATCH /api/v1/notifications/read-all` — Mark all read

### Dashboard
- `GET /api/v1/dashboard` — Aggregated user dashboard payload

### Admin (Requires `ROLE_ADMIN`)
- `GET /api/v1/admin/users` & `GET /api/v1/admin/users/{id}`
- `GET /api/v1/admin/applications` & `GET /api/v1/admin/applications/{id}`
- `PATCH /api/v1/admin/applications/{id}/approve`
- `PATCH /api/v1/admin/applications/{id}/reject`
- `PATCH /api/v1/admin/applications/{id}/request-documents`
- `PATCH /api/v1/admin/applications/{id}/status`
- `GET /api/v1/admin/statistics`
- `GET /api/v1/admin/transactions`
- `POST /api/v1/admin/cards`, `PUT /api/v1/admin/cards/{id}`, `DELETE /api/v1/admin/cards/{id}`
- `GET /api/v1/admin/eligibility-rules`, `PUT /api/v1/admin/eligibility-rules/{id}`
- `GET /api/v1/admin/approval-tiers`, `PUT /api/v1/admin/approval-tiers/{id}`
- `GET /api/v1/admin/audit-logs`
- `POST /api/v1/admin/notifications`

---

## 6. Running with Docker Compose

From the **repository root** (`Veyora-Premium-Credit-Card-Management-System/`):

1. Copy the root environment template and set strong passwords & a 32+ character `JWT_SECRET`:
   ```bash
   cp .env.example .env
   ```
2. Build and start MySQL 8.0 and the Spring Boot backend:
   ```bash
   docker compose up --build
   ```
3. Useful URLs once healthy:
   - Backend base URL: `http://localhost:8080`
   - Swagger UI: `http://localhost:8080/swagger-ui/index.html`
   - Health Check: `http://localhost:8080/actuator/health`
4. Stop / restart:
   ```bash
   docker compose down
   docker compose up -d
   docker compose down -v   # Also removes the MySQL data volume
   ```

---

## 7. Building & Testing with Maven

```bash
# Run unit & integration tests (uses H2 in MySQL compatibility mode)
./mvnw clean test

# Full build & package
./mvnw clean install
```

On Windows PowerShell:
```powershell
.\mvnw.cmd clean install
```

---

## 8. React Frontend Integration

The frontend in `../frontend` is configured via `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_USE_MOCK_API=false
```

Start the frontend:
```bash
cd ../frontend
npm install
npm run dev
```

CORS is preconfigured for `http://localhost:5173`, `http://127.0.0.1:5173`, and `http://localhost:3000`.
