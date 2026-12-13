# OrderFlow

A modular, event-driven order processing system built with Next.js, TypeScript, Inngest, and Neon PostgreSQL.

OrderFlow demonstrates how modern applications can combine synchronous APIs, durable background workflows, transactional business logic, and responsive management interfaces within a maintainable architecture.

## Overview

OrderFlow manages the order lifecycle from creation and inventory reservation to payment approval, order completion, notifications, and scheduled reporting.

The project focuses on practical workflow engineering, data consistency, failure recovery, and separation of concerns.

## Features

- Order creation, management, search, and status filtering
- Transactional inventory reservation and restoration
- Simulated payment approval with human-in-the-loop workflows
- Durable background execution with Inngest
- Automatic retries and final failure recovery
- Concurrency control, throttling, and event deduplication
- Persistent order confirmations and payment reminders
- Scheduled daily reports with timezone configuration
- Database-backed dashboard and revenue visualization
- Responsive workspace with light, dark, and system themes
- Reusable components and centralized design tokens
- Loading states, empty states, and error handling

## Technology Stack

| Technology         | Responsibility                           |
|--------------------|------------------------------------------|
| Next.js App Router | Application framework                    |
| TypeScript         | Static type safety                       |
| Inngest            | Durable workflow orchestration           |
| Neon PostgreSQL    | Persistent cloud database                |
| Drizzle ORM        | Type-safe database access and migrations |
| node-postgres      | PostgreSQL connectivity                  |
| Zod                | Runtime input and event validation       |
| Tailwind CSS v4    | Application styling                      |
| shadcn/ui          | Reusable UI components                   |
| next-themes        | Theme management                         |
| Lucide React       | Interface icons                          |
| Recharts           | Data visualization                       |
| Vitest             | Testing infrastructure                   |
| GitHub             | Version control and collaboration        |

## System Architecture

OrderFlow follows a modular monolith architecture with feature-based organization and clearly defined responsibilities.

```mermaid
flowchart TD
    UI[Workspace UI]
    API[Next.js API Routes]
    SERVER[Server Components]
    SERVICES[Business Services]
    REPO[Data Access Layer]
    DB[(Neon PostgreSQL)]
    EVENTS[Typed Events]
    INNGEST[Inngest Workflow Engine]

    UI --> API
    UI --> SERVER
    SERVER --> SERVICES
    SERVER --> REPO
    API --> SERVICES
    SERVICES --> REPO
    REPO --> DB
    API --> EVENTS
    EVENTS --> INNGEST
    INNGEST --> SERVICES
```

### Architecture Responsibilities

| Layer          | Responsibility                                 |
|----------------|------------------------------------------------|
| Presentation   | Pages, forms, navigation, and user interaction |
| Application    | HTTP requests, validation, and responses       |
| Business       | Order, payment, and inventory rules            |
| Workflow       | Background execution, scheduling, and recovery |
| Data Access    | Database queries and transactions              |
| Infrastructure | PostgreSQL and workflow runtime                |

Business services are shared between API routes and background workflows to avoid duplicated business logic.

## Order Processing Workflow

```mermaid
flowchart TD
    A[Create Order] --> B[Persist Pending Order]
    B --> C[Publish order/created]
    C --> D[Reserve Inventory]
    D --> E[Prepare Payment]
    E --> F[Await Payment Approval]

    F -->|Approved| G[Complete Order]
    F -->|Timeout| H[Restore Inventory]

    G --> I[Create Confirmation]
    H --> J[Mark Order Expired]

    D -->|Final Failure| K[Recovery Handler]
    E -->|Final Failure| K
    K --> L[Reconcile Order and Inventory]
```

### Order Lifecycle

| Status           | Description                  |
|------------------|------------------------------|
| PENDING          | Order created                |
| PROCESSING       | Inventory reserved           |
| AWAITING_PAYMENT | Waiting for payment approval |
| COMPLETED        | Order successfully finalized |
| EXPIRED          | Payment window expired       |
| FAILED           | Processing failed            |
| CANCELLED        | Order cancelled              |

The database remains the source of truth for order and payment state.

## Inngest Workflows

| Function           | Trigger             | Responsibility                     |
|--------------------|---------------------|------------------------------------|
| health-check       | system/health-check | Verify database connectivity       |
| process-order      | order/created       | Manage the order lifecycle         |
| payment-reminder   | payment/requested   | Generate delayed payment reminders |
| order-notification | order/completed     | Persist order confirmations        |
| daily-report       | Cron schedule       | Generate daily order reports       |

### Workflow Engineering Concepts

- Event-driven architecture
- Type-safe event contracts
- Durable execution and step memoization
- Sequential and parallel operations
- Human-in-the-loop approval
- Delayed execution and event waiting
- Automatic retries and error classification
- Queuing, concurrency, and throttling
- Event and function idempotency
- Transactional inventory compensation
- Scheduled workflows and timezone management

## Database Architecture

```mermaid
erDiagram
    PRODUCTS ||--o{ ORDER_ITEMS : contains
    ORDERS ||--|{ ORDER_ITEMS : includes
    ORDERS ||--o| PAYMENTS : has
    ORDERS ||--o{ NOTIFICATIONS : generates

    PRODUCTS {
        uuid id PK
        varchar name
        varchar sku UK
        integer price_cents
        integer stock
    }

    ORDERS {
        uuid id PK
        varchar customer_email
        enum status
        integer total_cents
        timestamp created_at
        timestamp updated_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        integer quantity
        integer unit_price_cents
    }

    PAYMENTS {
        uuid id PK
        uuid order_id FK
        integer amount_cents
        enum status
    }

    NOTIFICATIONS {
        uuid id PK
        uuid order_id FK
        varchar type
        text message
        varchar dedupe_key UK
    }

    DAILY_REPORTS {
        uuid id PK
        date report_date UK
        integer total_orders
        integer completed_orders
        bigint revenue_cents
    }
```

### Data Integrity

- UUID-based record identifiers
- Foreign key constraints
- Unique constraints and duplicate prevention
- Non-negative inventory constraints
- Integer-based monetary values
- Atomic inventory updates
- Transactional order creation
- Row-level locking during critical operations
- Status-based recovery protection

## Project Structure

```text
orderflow/
├── src/
│   ├── app/
│   │   ├── (workspace)/
│   │   │   ├── orders/
│   │   │   ├── products/
│   │   │   ├── payments/
│   │   │   ├── reports/
│   │   │   ├── notifications/
│   │   │   ├── layout.tsx
│   │   │   ├── loading.tsx
│   │   │   ├── error.tsx
│   │   │   └── page.tsx
│   │   ├── api/
│   │   │   ├── inngest/
│   │   │   ├── orders/
│   │   │   ├── products/
│   │   │   └── payments/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── providers/
│   │   ├── shared/
│   │   └── ui/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── orders/
│   │   ├── products/
│   │   ├── inventory/
│   │   ├── payments/
│   │   ├── notifications/
│   │   └── reports/
│   │
│   ├── inngest/
│   │   ├── client.ts
│   │   ├── events.ts
│   │   └── functions/
│   │       ├── health-check.ts
│   │       ├── process-order.ts
│   │       ├── payment-reminder.ts
│   │       ├── order-notification.ts
│   │       └── daily-report.ts
│   │
│   ├── db/
│   │   ├── index.ts
│   │   ├── schema.ts
│   │   └── seed.ts
│   │
│   ├── config/
│   │   └── navigation.ts
│   │
│   ├── styles/
│   │   ├── tokens.css
│   │   └── typography.css
│   │
│   └── lib/
│       ├── errors.ts
│       ├── format.ts
│       └── utils.ts
│
├── drizzle/
├── .env.example
├── .gitignore
├── drizzle.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Application Routes

| Route            | Description                      |
|------------------|----------------------------------|
| `/`              | Business overview                |
| `/orders`        | Order management                 |
| `/orders/new`    | Create a new order               |
| `/products`      | Products and inventory           |
| `/payments`      | Simulated payment management     |
| `/reports`       | Daily reports and revenue charts |
| `/notifications` | Order activity and reminders     |

## API Reference

| Method         | Endpoint                | Description                    |
|----------------|-------------------------|--------------------------------|
| GET            | `/api/products`         | List available product records |
| GET            | `/api/orders`           | List recorded orders           |
| POST           | `/api/orders`           | Create an order                |
| POST           | `/api/payments/approve` | Approve a simulated payment    |
| GET, POST, PUT | `/api/inngest`          | Inngest integration handler    |

### Create an Order

`POST /api/orders`

```json
{
  "customerEmail": "customer@example.com",
  "items": [
    {
      "productId": "PRODUCT_UUID",
      "quantity": 2
    }
  ]
}
```

Replace `PRODUCT_UUID` with a valid product identifier from the products API.

The server validates the request, retrieves authoritative prices, persists the order transactionally, and publishes the order creation event.

### Approve a Payment

`POST /api/payments/approve`

```json
{
  "orderId": "ORDER_UUID"
}
```

Payment approvals are simulated and do not transfer real money.

## Design System

OrderFlow uses the Deep Sea Blue brand identity, designed for a minimal enterprise workspace.

| Token         | Value     |
|---------------|-----------|
| Primary       | `#0466C8` |
| Brand accent  | `#0353A4` |
| Primary hover | `#023E7D` |
| Brand navy    | `#001233` |
| Muted text    | `#5C677D` |
| Background    | `#F8FAFC` |
| Surface       | `#FFFFFF` |
| Border        | `#E2E8F0` |
| Success       | `#15803D` |
| Warning       | `#B45309` |
| Destructive   | `#DC2626` |

The design system includes centralized CSS variables, semantic color tokens, Geist typography, responsive layouts, accessible status indicators, and persistent theme preferences.

WCAG 2.2 AA is the accessibility target, pending formal verification.

## Getting Started

### Prerequisites

- Supported Node.js LTS release
- npm
- Git
- Neon PostgreSQL account

### 1. Clone the Repository

```bash
git clone https://github.com/MahdiDevSo/orderflow.git
cd orderflow
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Create `.env.local` using `.env.example`.

```env
DATABASE_URL=
DIRECT_DATABASE_URL=
INNGEST_DEV=1
```

| Variable            | Description                      |
|---------------------|----------------------------------|
| DATABASE_URL        | Pooled Neon database connection  |
| DIRECT_DATABASE_URL | Direct connection for migrations |
| INNGEST_DEV         | Enable local Inngest development |

Obtain database connection strings from the Neon Console.

Never commit database credentials or production secrets.

### 4. Apply Database Migrations

```bash
npm run db:migrate
```

### 5. Seed Development Data

```bash
npm run db:seed
```

### 6. Start the Application

```bash
npm run dev
```

### 7. Start Inngest

In a separate terminal:

```bash
npx inngest-cli@latest dev
```

If automatic discovery fails:

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

### Local Services

| Service           | URL                   |
|-------------------|-----------------------|
| Application       | http://localhost:3000 |
| Inngest Dashboard | http://localhost:8288 |

## Available Scripts

| Command               | Description                  |
|-----------------------|------------------------------|
| `npm run dev`         | Start the development server |
| `npm run build`       | Create a production build    |
| `npm run start`       | Start the production server  |
| `npm run lint`        | Run ESLint                   |
| `npm run typecheck`   | Validate TypeScript          |
| `npm run test`        | Run configured Vitest tests  |
| `npm run db:generate` | Generate database migrations |
| `npm run db:migrate`  | Apply database migrations    |
| `npm run db:seed`     | Seed development products    |
| `npm run db:studio`   | Open Drizzle Studio          |

## Reliability Engineering

OrderFlow uses multiple mechanisms to improve workflow reliability.

| Mechanism            | Purpose                                  |
|----------------------|------------------------------------------|
| Retries              | Recover from temporary failures          |
| Non-retriable errors | Stop unnecessary retry attempts          |
| Concurrency control  | Protect execution capacity               |
| Throttling           | Control workflow admission rate          |
| Idempotency          | Reduce duplicate processing              |
| Transactions         | Maintain database consistency            |
| Row locking          | Prevent conflicting state transitions    |
| Compensation         | Restore reserved inventory after failure |
| Failure handlers     | Reconcile failed workflows               |
| Unique constraints   | Prevent duplicate persistent records     |

These mechanisms improve reliability but do not guarantee exactly-once execution or eliminate every distributed system failure scenario.

## Testing

The application supports manual verification through the workspace UI, Postman, Neon Console, and Inngest Dashboard.

### Verification Scenarios

- Successful order creation and completion
- Invalid request rejection
- Insufficient inventory handling
- Payment approval and expiration
- Inventory restoration
- Duplicate event handling
- Workflow retry and recovery
- Scheduled report generation
- Notification deduplication
- Responsive layouts and theme persistence

### Code Quality

```bash
npm run typecheck
npm run lint
npm run build
npm audit
```

Comprehensive automated unit, integration, concurrency, and end-to-end testing is part of the final production engineering phase.

## Project Roadmap

| Phase | Scope                                   |
|-------|-----------------------------------------|
| 1     | Project foundation                      |
| 2     | Real APIs and business logic            |
| 3     | Core Inngest workflows                  |
| 4     | Reliability and scalability             |
| 5     | Scheduling and dashboard                |
| 5.10  | Brand identity and complete UI redesign |
| 6     | Testing and production engineering      |

The current development scope covers Phases 1 through 5.10. Final implementation verification and production hardening remain pending.

## Current Limitations

OrderFlow is an educational, production-oriented workflow engineering project.

- Payments are simulated.
- Notifications are stored in PostgreSQL rather than delivered through email or SMS.
- Reports summarize completed order value and are not accounting-grade settlement reports.
- Dashboard data is refreshed manually.
- Authentication and administrative authorization require implementation.
- Persistent request idempotency, transactional outbox, and reconciliation require further hardening.
- Production deployment and comprehensive automated testing remain pending.

Do not expose the application publicly with real customer information before security hardening is complete.

## Author

**Mahdi Iltireh**

Full-Stack Developer · AI Engineering

[GitHub](https://github.com/MahdiDevSo)

## Engineering Philosophy

Build systems with a focus on simplicity, reliability, maintainability, and clear architectural boundaries.