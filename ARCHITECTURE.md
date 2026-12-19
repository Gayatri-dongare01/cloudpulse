# CloudPulse Architecture & Code Walkthrough

This document explains every layer of **CloudPulse** so you can review, extend, and explain each component clearly during technical discussions.

## 1. High-Level System Architecture

```mermaid
flowchart LR
    UI["React 19 + Vite SPA (client/)"] -->|HTTP JSON /api/*| API["Express.js REST API (server/src/app.js)"]
    API --> VAL["Zod Validators & ObjectId Guard"]
    VAL --> CTRL["Controllers (services, incidents, deployments, dashboard)"]
    CTRL --> HELPER["Domain Helper (syncServiceStatusFromIncidents)"]
    CTRL --> ODM["Mongoose ODM Models"]
    ODM --> DB[("MongoDB")]
```

## 2. Backend Layering (`server/src/`)

- **`config/env.js` & `config/db.js`**: Loads environment variables via `dotenv` and manages Mongoose connection/disconnection cleanly for both runtime and automated tests.
- **`models/`**:
  - `Service`: Tracks service metadata (`name`, auto-generated `slug`, `environment`, `region`, `ownerTeam`, `status`, `slaTarget`, `uptimePercent`, `latencyMs`).
  - `Incident`: Tracks operational incidents (`incidentKey`, `title`, `description`, `service` ObjectId reference, `severity`, `status`, `commander`, `impactSummary`, `rootCause`, embedded `timeline` entries, `resolvedAt`, `mttrMinutes`).
  - `Deployment`: Tracks releases (`service` ref, `version`, `commitSha` validated via regex, `environment`, `deployedBy`, `status`, `durationSeconds`, `notes`, `deployedAt`).
- **`validators/schemas.js` & `middleware/validate.js`**: Uses Zod schemas to reject malformed payloads early with field-level error messages, and `validateObjectId` to catch invalid MongoDB IDs before hitting Mongoose.
- **`middleware/errorHandler.js`**: Centralizes error formatting (`ApiError`, Mongoose `ValidationError`, `CastError`, duplicate key `11000`) into a consistent `{ success: false, message, details }` JSON shape.
- **`utils/serviceHealth.js`**: Recomputes a service's `status` (`operational`, `degraded`, `outage`) whenever an incident is created, updated, resolved, or deleted (preserving `maintenance` windows).

## 3. Frontend Layering (`client/src/`)

- **`api/client.js`**: Single fetch wrapper handling base URLs, JSON parsing, and surfacing server-side validation messages cleanly to forms and toasts.
- **`App.jsx`**: Holds view navigation (`dashboard`, `services`, `incidents`, `deployments`), filter states, theme toggle (`dark` / `light`), and modal orchestration.
- **`components/`**:
  - `DashboardView.jsx`: Displays KPI cards, severity distribution, active incident queue, and recent deployments.
  - `ServicesView.jsx`: Searchable/filterable service grid with inline status updates and edit/delete actions.
  - `IncidentsView.jsx`: Split master-detail view with status transitions, root cause documentation, and live investigation timeline updates.
  - `DeploymentsView.jsx`: Filterable release audit table.
  - `Modals.jsx`: Controlled form modals with loading states and inline error banners.
