# VEYORA

### Premium Credit Card Management System

**A modern digital platform for credit card applications, eligibility
assessment, approval, and card management.**

------------------------------------------------------------------------

## Overview

**VEYORA** is a premium credit card management system designed to
simplify the customer journey from account registration to credit card
application and digital card management.

The platform brings together customer authentication, application
submission, credit assessment, approval mapping, card information, and
customer profile management in one experience.

> **Project note:** The six card products described below are product
> offerings; they are not six separate credit-assessment approval tiers.
> Confirm feature availability against the current implementation.

## Key Features

-   User registration and sign-in.
-   Customer profile management with user-specific information.
-   Digital credit card application.
-   Credit assessment based on configured project rules.
-   Approval mapping and assessment outcomes.
-   Six card product presentations: Platinum, Gold, Visa, Travel,
    Lifestyle, and Business.
-   Card information and management experience.
-   PIN setup for supported workflows.
-   Customer dashboard for profile, application, and card information.
-   Responsive interface with light and dark themes.

## Credit Assessment and Approval Mapping

    Assessment score Outcome                           Credit limit
  ------------------ ------------------------------- --------------
                 500 Platinum                              \$40,000
                 300 Gold                                  \$20,000
                 150 Visa                                  \$10,000
                  50 Additional documents required              ---

The score-to-outcome mapping is separate from the six card products
displayed in the user interface. Travel, Lifestyle, and Business are not
additional approval tiers unless the business rules are explicitly
extended.

## Technology Stack

The project has been described using the following technologies. Confirm
versions and exact frontend libraries against the repository before
publishing a release.

  Area                Technology
  ------------------- ---------------------------------------------------
  Backend language    Java
  Backend framework   Spring Boot
  API style           REST APIs
  Persistence         Spring Data JPA / Hibernate
  Security            Spring Security and JWT (where configured)
  Database            MySQL
  Build tool          Maven
  API testing         Postman
  Source control      Git and GitHub
  Frontend            Existing project frontend framework and libraries

## Architecture

VEYORA follows a layered backend design. The typical request flow is:

``` text
Frontend
   |
   v
REST Controller
   |
   v
Service Layer
   |
   v
Repository Layer
   |
   v
Relational Database
   |
   v
API Response -> Frontend
```

### Backend package responsibilities

  Package / layer   Responsibility
  ----------------- --------------------------------------------------
  `config`          Application and framework configuration
  `controller`      REST endpoint definitions and request handling
  `dto`             API request and response models
  `entity`          Database-mapped domain entities
  `enums`           Fixed domain values and statuses
  `exception`       Custom exceptions and centralized error handling
  `mapper`          Conversion between entities and DTOs
  `repository`      Database access through Spring Data
  `security`        Authentication and authorization components
  `service`         Application and business logic
  `util`            Reusable helper functions
  `validation`      Input validation rules

The actual package names and classes in the repository are the source of
truth.

## Main User Workflow

``` text
Create Account
     |
     v
Sign In
     |
     v
Complete Credit Card Application
     |
     v
Submit Applicant Information
     |
     v
Credit Assessment
     |
     v
Approval Outcome
     |
     +---- Score 500 -> Platinum
     |
     +---- Score 300 -> Gold
     |
     +---- Score 150 -> Visa
     |
     +---- Score 50  -> Additional Documents Required
     |
     v
Card Issuance (when approved and supported)
     |
     v
PIN Setup (when supported)
     |
     v
Customer Dashboard
```

## Repository Structure

A typical repository layout is shown below. Adjust this tree to match
the checked-in repository.

``` text
VEYORA/
├── frontend/                 # Frontend application
├── backend/                  # Spring Boot application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/         # Application source code
│   │   │   └── resources/    # Configuration and resources
│   │   └── test/             # Backend tests
│   ├── pom.xml               # Maven configuration
│   └── mvnw / mvnw.cmd       # Maven wrapper, if included
├── README.md
└── .gitignore
```

Do not commit generated build output, local environment files,
credentials, or personal data.

## Prerequisites

Install the tools required by the actual project:

-   Git
-   Java Development Kit (JDK) version configured by the backend project
-   Maven, or use the included Maven Wrapper
-   MySQL Server
-   Node.js and npm only if the frontend uses a Node-based toolchain

Check `pom.xml`, frontend package manifests, and project configuration
for exact versions.

## Getting Started

### 1. Clone the repository

``` bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>
```

Replace the placeholders with the actual repository URL and directory
name.

### 2. Configure the database

1.  Start your MySQL server.
2.  Create the database configured by the backend.
3.  Set the database URL, username, and password in local configuration
    or environment variables.
4.  Confirm the configured database name and credentials match your
    local setup.

Example configuration shape (use your actual property names):

``` properties
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
```

Never commit real database passwords, API keys, JWT signing secrets, or
other credentials.

### 3. Configure and run the backend

Open a terminal in the backend directory.

Using the Maven Wrapper on Windows:

``` powershell
.\mvnw.cmd spring-boot:run
```

Using the Maven Wrapper on macOS/Linux:

``` bash
./mvnw spring-boot:run
```

If the project does not include the Maven Wrapper, use installed Maven:

``` bash
mvn spring-boot:run
```

The backend port is determined by application configuration. Check
`application.properties` or `application.yml`; do not assume it is
`8080`.

### 4. Configure and run the frontend

Open a separate terminal in the frontend directory.

Use the commands defined by the frontend project's package manifest. For
a Node-based frontend, the common sequence is:

``` bash
npm install
npm run dev
```

If the project uses a different frontend setup, follow its existing
scripts and setup instructions.

### 5. Verify the application

-   Confirm the backend starts without errors.
-   Confirm the database connection succeeds.
-   Confirm the frontend starts successfully.
-   Verify that the frontend API base URL points to the running backend.
-   Register a test account and sign in.
-   Submit a test application using non-real test data.
-   Verify the assessment result and approval mapping.
-   Confirm the profile belongs to the currently authenticated account.
-   Test logout and sign in with a second test account.
-   Verify protected endpoints reject unauthenticated requests.

## API Documentation

VEYORA uses REST APIs for frontend-backend communication.

If OpenAPI / Springdoc is configured, the documentation is commonly
available at:

``` text
http://localhost:<BACKEND_PORT>/swagger-ui/index.html
```

The OpenAPI specification is commonly available at:

``` text
http://localhost:<BACKEND_PORT>/v3/api-docs
```

Replace `<BACKEND_PORT>` with the configured port. These routes are
available only when the corresponding dependency and configuration are
present.

For each endpoint, document its HTTP method and route, purpose,
authentication requirement, request parameters and body, successful
response, error responses, and example requests and responses.

## Security Notes

-   Store passwords using secure password hashing; never store
    plain-text passwords.
-   Keep JWT signing secrets and database credentials outside source
    control.
-   Enforce authorization on the backend, not only in the frontend.
-   Derive the current user from the authenticated security context for
    user-specific data.
-   Ensure users can access only their own profile, applications, and
    cards.
-   Do not expose full identity-document numbers, passwords, PINs, or
    tokens in API responses or logs.
-   Use fictional test data during development and demonstrations.
-   Use HTTPS in deployed environments.

## Testing Checklist

-   [ ] Backend builds successfully.
-   [ ] Backend starts and connects to the database.
-   [ ] Frontend builds and starts successfully.
-   [ ] Registration works.
-   [ ] Login and logout work.
-   [ ] Each account sees only its own profile.
-   [ ] Application submission is persisted.
-   [ ] Credit assessment returns the expected configured outcome.
-   [ ] Approval mapping matches the table in this README.
-   [ ] Approved-card workflow works as implemented.
-   [ ] PIN setup works, if enabled.
-   [ ] Six card product presentations render correctly.
-   [ ] Card detail navigation works for each supported product.
-   [ ] Protected APIs reject unauthenticated requests.
-   [ ] No known browser-console or backend runtime errors remain.

## Troubleshooting

  -----------------------------------------------------------------------
  Problem                             Checks
  ----------------------------------- -----------------------------------
  Backend does not start              Check JDK version, Maven output,
                                      application configuration, and port
                                      conflicts.

  Database connection fails           Check MySQL status, database name,
                                      credentials, URL, and driver
                                      dependency.

  Frontend cannot reach backend       Check backend status, API base URL,
                                      CORS configuration, and browser
                                      network errors.

  Unauthorized API response           Check token creation, token expiry,
                                      Authorization header, and security
                                      filter configuration.

  Incorrect profile appears           Check authenticated-user
                                      identification, profile API
                                      response, and stale frontend
                                      state/cache.

  Swagger page is unavailable         Check whether Springdoc is included
                                      and whether the configured
                                      documentation route is correct.
  -----------------------------------------------------------------------

## Development Guidelines

-   Preserve the existing architecture and API contracts unless a
    deliberate change is required.
-   Keep controllers focused on HTTP request handling.
-   Place business rules in services.
-   Use repositories for persistence.
-   Use DTOs for API input and output.
-   Validate incoming data on the backend.
-   Handle errors consistently.
-   Add tests when changing business logic or security-sensitive code.
-   Update this README when setup commands, endpoints, or workflows
    change.

## Contributing

1.  Create a feature branch.
2.  Make focused changes.
3.  Run relevant backend and frontend checks.
4.  Review the diff and ensure no secrets or generated files are
    included.
5.  Commit with a clear message.
6.  Open a pull request describing the change and its tests.

## Project Information

  Field              Details
  ------------------ ---------------------------------------
  Project            VEYORA
  Description        Premium Credit Card Management System
  Project category   FinTech / Financial Technology
  Event              HCL Hackathon
  Repository         Add GitHub repository URL
  Maintainers        Add team or contributor names

------------------------------------------------------------------------

```{=html}
<p align="center">
```
`<strong>`{=html}VEYORA`</strong>`{=html}`<br/>`{=html}
`<em>`{=html}Simplifying the digital credit card
experience.`</em>`{=html}
```{=html}
</p>
```
