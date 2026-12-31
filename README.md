# VEYLORA – Premium Digital Credit Card Platform

Unified monorepo for **Team NOVAS**, combining the **React + Vite + TypeScript** frontend and the **Java 21 + Spring Boot 3.4 + MySQL 8.0** backend in a single GitHub repository.

> **Hackathon Demonstration Notice:** Approval tiers (`PLATINUM` \$40,000 / 500, `GOLD` \$20,000 / 300, `VISA` \$10,000 / 150), eligibility rules, virtual credit cards, transactions, and rewards are demonstration features for hackathon evaluation—not real banking or payment-network integrations.

---

## Project Structure

```text
Veyora-Premium-Credit-Card-Management-System/
├── frontend/                     # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/             # Axios/fetch API services wired to /api/v1
│   │   ├── styles/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/                      # Java 21 + Spring Boot 3.4 + Maven + Flyway
│   ├── .mvn/wrapper/
│   ├── src/
│   │   ├── main/java/com/veylora/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── enums/
│   │   │   ├── exception/
│   │   │   ├── mapper/
│   │   │   ├── repository/
│   │   │   ├── security/
│   │   │   ├── service/
│   │   │   ├── util/
│   │   │   └── validation/
│   │   ├── main/resources/
│   │   │   ├── application.yml
│   │   │   ├── application-test.yml
│   │   │   └── db/migration/
│   │   │       ├── V1__init_schema.sql
│   │   │       └── V2__seed_data.sql
│   │   └── test/java/com/veylora/
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── mvnw / mvnw.cmd
│   ├── pom.xml
│   └── README.md                 # Detailed backend API & database reference
│
├── docker-compose.yml            # Starts MySQL 8.0 + Spring Boot backend
├── .env.example                  # Root Docker Compose env template
├── .gitignore                    # Unified frontend + backend ignore rules
└── README.md
```

---

## Quick Start

### 1. Start Backend & MySQL with Docker Compose

From the repository root:

```bash
cp .env.example .env
# Edit .env and set strong passwords and a 32+ character JWT_SECRET
docker compose up --build
```

Verify services:
- **Backend API:** `http://localhost:8080/api/v1`
- **Swagger UI:** `http://localhost:8080/swagger-ui/index.html`
- **Actuator Health:** `http://localhost:8080/actuator/health`

Stop / restart:
```bash
docker compose down
docker compose up -d
docker compose down -v   # Also removes the MySQL data volume
```

### 2. Run the React Frontend

In a separate terminal:

```bash
cd frontend
cp .env.example .env     # Sets VITE_API_BASE_URL=http://localhost:8080/api/v1 and VITE_USE_MOCK_API=false
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` (already allowed by backend CORS).

---

## Independent Build & Test Commands

### Frontend
```bash
cd frontend
npm run build            # TypeScript check (tsc -b) + Vite production build
```

### Backend
```bash
cd backend
./mvnw clean test        # Runs JUnit 5 + Mockito + Spring Boot MockMvc tests (H2 profile)
./mvnw clean install     # Builds executable JAR (backend/target/veylora-backend-1.0.0.jar)
```

On Windows PowerShell:
```powershell
cd backend
.\mvnw.cmd clean install
```

---

## Documentation

For complete REST endpoint listings, database schema tables, official approval tiers, and security details, see [backend/README.md](backend/README.md).
