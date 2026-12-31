 
<div align="center">

# VEYORA

### Premium Credit Card Management System

A digital platform for credit card applications, eligibility assessment, approval, and card management.

</div>

---

## Overview

**VEYORA** is a premium credit card management system designed to simplify the customer journey from account registration to credit card application and digital card management.

The platform brings together customer authentication, application submission, credit assessment, approval mapping, card information, and customer profile management in one experience.

> **Important distinction:** VEYORA presents six card products. These are product offerings, not six separate credit-assessment approval tiers.

## Key Features

- User registration and sign-in.
- Customer profile management with account-specific information.
- Digital credit card application.
- Credit assessment based on configured project rules.
- Approval mapping and assessment outcomes.
- Six card products:
  - VEYORA Platinum
  - VEYORA Gold
  - VEYORA Visa
  - VEYORA Travel
  - VEYORA Lifestyle
  - VEYORA Business
- Card information and management.
- PIN setup for supported workflows.
- Customer dashboard.
- Responsive interface with light and dark themes.

## Technology Stack

Confirm exact versions and frontend libraries against the project repository before publishing a release.

| Area | Technology |
|---|---|
| Backend Language | Java |
| Backend Framework | Spring Boot |
| API Style | REST APIs |
| Persistence | Spring Data JPA / Hibernate |
| Security | Spring Security and JWT (where configured) |
| Database | MySQL |
| Build Tool | Maven |
| API Testing | Postman |
| Version Control | Git and GitHub |
| Frontend | Existing project frontend framework and libraries |

## Credit Assessment and Approval Mapping

The following score-to-outcome mapping is specified for the project:

| Assessment Score | Outcome | Credit Limit |
|---:|---|---:|
| 500 | Platinum | $40,000 |
| 300 | Gold | $20,000 |
| 150 | Visa | $10,000 |
| 50 | Additional Documents Required | Not applicable |

Travel, Lifestyle, and Business are product presentations, not additional approval tiers unless the business rules are explicitly extended.

## System Architecture

VEYORA follows a layered backend architecture. A typical request travels from the frontend through the REST controller and service layer to the repository and database. The response then travels back to the frontend.

```mermaid
flowchart TD
    A["Frontend Application"] -->|"HTTP Request"| B["REST Controller"]
    B --> C["Service Layer"]
    C --> D["Repository Layer"]
    D --> E[("MySQL Database")]
    E --> D
    D --> C
    C --> B
    B -->|"JSON Response"| A
```

### Backend Package Responsibilities

| Package | Responsibility |
|---|---|
| `config` | Application and framework configuration |
| `controller` | REST endpoints and HTTP request handling |
| `dto` | API request and response models |
| `entity` | Database-mapped domain entities |
| `enums` | Fixed domain values and statuses |
| `exception` | Custom exceptions and centralized error handling |
| `mapper` | Conversion between entities and DTOs |
| `repository` | Database access through Spring Data |
| `security` | Authentication and authorization components |
| `service` | Application and business logic |
| `util` | Reusable helper functions |
| `validation` | Input validation rules |

The actual package names, classes, configuration, and dependencies in the repository are the source of truth.

## Application Workflow

The following diagram represents the high-level customer journey. Card issuance and PIN setup depend on the features enabled in the implementation.

```mermaid
flowchart TD
    A([Start]) --> B["Create Account"]
    B --> C["Sign In"]
    C --> D["Complete Credit Card Application"]
    D --> E["Submit Applicant Information"]
    E --> F["Credit Assessment"]
    F --> G{"Assessment Outcome"}

    G -->|"Score 500"| H["Platinum"]
    G -->|"Score 300"| I["Gold"]
    G -->|"Score 150"| J["Visa"]
    G -->|"Score 50"| K["Additional Documents Required"]

    H --> L["Card Issuance, If Supported"]
    I --> L
    J --> L

    K --> M["Provide Requested Documents"]
    M --> N["Further Review, If Supported"]

    L --> O["PIN Setup, If Supported"]
    O --> P["Customer Dashboard"]
    N --> P

    P --> Q([End])
```

## Credit Assessment Decision Flow

```mermaid
flowchart TD
    A["Application Submitted"] --> B["Read Applicant Information"]
    B --> C["Run Configured Credit Assessment"]
    C --> D{"Assessment Score"}

    D -->|"500"| E["Platinum Outcome"]
    D -->|"300"| F["Gold Outcome"]
    D -->|"150"| G["Visa Outcome"]
    D -->|"50"| H["Additional Documents Required"]

    E --> I["$40,000 Credit Limit"]
    F --> J["$20,000 Credit Limit"]
    G --> K["$10,000 Credit Limit"]
    H --> L["No Credit Limit Assigned in Mapping"]
```

> This diagram documents the score mapping supplied for the project. It does not imply a particular scoring formula, external credit bureau integration, or automated document-review process.

## Six Card Products

The user interface presents six card products:

| No. | Product |
|---:|---|
| 1 | VEYORA Platinum |
| 2 | VEYORA Gold |
| 3 | VEYORA Visa |
| 4 | VEYORA Travel |
| 5 | VEYORA Lifestyle |
| 6 | VEYORA Business |

These six products should not be confused with the four credit assessment outcomes.

## Repository Structure

The following is an illustrative layout. Update it to match the actual checked-in repository.

```text
VEYORA/
├── frontend/                  # Frontend application
├── backend/                   # Spring Boot application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/          # Application source code
│   │   │   └── resources/     # Configuration and resources
│   │   └── test/              # Backend tests
│   ├── pom.xml                # Maven configuration
│   └── mvnw / mvnw.cmd        # Maven wrapper, if included
├── README.md
└── .gitignore
```

Do not commit generated build output, local environment files, credentials, or personal data.

## Getting Started

### Prerequisites

Install the tools required by the actual project:

- Git
- Java Development Kit (JDK) version configured by the backend project
- Maven, or use the included Maven Wrapper
- MySQL Server
- Node.js and npm only if the frontend uses a Node-based toolchain

Check `pom.xml`, frontend package manifests, and project configuration for exact versions and scripts.

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>
```

Replace the placeholders with your actual repository URL and directory name.

### 2. Configure the Database

1. Start your MySQL server.
2. Create the database configured by the backend.
3. Set the database URL, username, and password in local configuration or environment variables.
4. Confirm that the configured database name and credentials match your local setup.

Example configuration shape (use the actual property names in your project):

```properties
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
```

**Security reminder:** Never commit real database passwords, API keys, JWT signing secrets, or other credentials.

### 3. Run the Backend

Open a terminal in the backend directory.

**Windows (Maven Wrapper):**

```powershell
.\mvnw.cmd spring-boot:run
```

**macOS / Linux (Maven Wrapper):**

```bash
./mvnw spring-boot:run
```

**If the Maven Wrapper is not included:**

```bash
mvn spring-boot:run
```

The backend port is determined by application configuration. Check `application.properties` or `application.yml`; do not assume it is `8080`.

### 4. Run the Frontend

Open a separate terminal in the frontend directory. Use the commands defined by the frontend project's package manifest.

For a Node-based frontend, the common sequence is:

```bash
npm install
npm run dev
```

If the project uses a different frontend setup, follow its existing scripts and setup instructions.

### 5. Verify the Application

- [ ] Backend starts without errors.
- [ ] Database connection succeeds.
- [ ] Frontend starts successfully.
- [ ] Frontend API base URL points to the running backend.
- [ ] A test account can be registered and signed in.
- [ ] A test application can be submitted using fictional test data.
- [ ] Assessment result and approval mapping are correct.
- [ ] Profile information belongs to the currently authenticated account.
- [ ] A second test account sees its own profile, not another user's data.
- [ ] Logout works.
- [ ] Protected endpoints reject unauthenticated requests.

## API Documentation

VEYORA uses REST APIs for frontend-backend communication.

If OpenAPI / Springdoc is configured, the documentation is commonly available at:

```text
http://localhost:<BACKEND_PORT>/swagger-ui/index.html
```

The OpenAPI specification is commonly available at:

```text
http://localhost:<BACKEND_PORT>/v3/api-docs
```

Replace `<BACKEND_PORT>` with the configured port. These routes are available only when the corresponding dependency and configuration are present.

For each endpoint, document:

- HTTP method and route.
- Purpose.
- Authentication requirement.
- Request parameters and body.
- Successful response.
- Error responses.
- Example request and response.

## Security Notes

- Store passwords using secure password hashing; never store plain-text passwords.
- Keep JWT signing secrets and database credentials outside source control.
- Enforce authorization on the backend, not only in the frontend.
- Derive the current user from the authenticated security context for user-specific data.
- Ensure users can access only their own profiles, applications, and cards.
- Do not expose full identity-document numbers, passwords, PINs, or tokens in API responses or logs.
- Use fictional test data during development and demonstrations.
- Use HTTPS in deployed environments.

## Testing Checklist

- [ ] Backend builds successfully.
- [ ] Backend starts and connects to the database.
- [ ] Frontend builds and starts successfully.
- [ ] Registration works.
- [ ] Login and logout work.
- [ ] Each account sees only its own profile.
- [ ] Application submission is persisted.
- [ ] Credit assessment returns the expected configured outcome.
- [ ] Approval mapping matches the table in this README.
- [ ] Approved-card workflow works as implemented.
- [ ] PIN setup works, if enabled.
- [ ] All six card product presentations render correctly.
- [ ] Card detail navigation works for each supported product.
- [ ] Protected APIs reject unauthenticated requests.
- [ ] No known browser-console or backend runtime errors remain.

## Troubleshooting

| Problem | Checks |
|---|---|
| Backend does not start | Check JDK version, Maven output, application configuration, and port conflicts. |
| Database connection fails | Check MySQL status, database name, credentials, URL, and driver dependency. |
| Frontend cannot reach backend | Check backend status, API base URL, CORS configuration, and browser network errors. |
| Unauthorized API response | Check token creation, token expiry, Authorization header, and security filter configuration. |
| Incorrect profile appears | Check authenticated-user identification, profile API response, and stale frontend state/cache. |
| Swagger page is unavailable | Check whether Springdoc is included and whether the configured documentation route is correct. |

## Development Guidelines

- Preserve the existing architecture and API contracts unless a deliberate change is required.
- Keep controllers focused on HTTP request handling.
- Place business rules in services.
- Use repositories for persistence.
- Use DTOs for API input and output.
- Validate incoming data on the backend.
- Handle errors consistently.
- Add tests when changing business logic or security-sensitive code.
- Update this README when setup commands, endpoints, or workflows change.

## Contributing

1. Create a feature branch.
2. Make focused changes.
3. Run relevant backend and frontend checks.
4. Review the diff and ensure no secrets or generated files are included.
5. Commit with a clear message.
6. Open a pull request describing the change and its tests.

## Project Information

| Field | Details |
|---|---|
| Project | VEYORA |
| Description | Premium Credit Card Management System |
| Project Category | FinTech / Financial Technology |
| Event | HCL Hackathon |
| Repository | Add GitHub repository URL |
| Maintainers | Add team or contributor names |

---

<div align="center">

**VEYORA**

*Simplifying the digital credit card experience.*

</div>
