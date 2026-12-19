# CloudPulse — Cloud Service Health, Incident & Deployment Console

**CloudPulse** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) operations console designed for SRE, DevOps, and platform engineering teams to track microservice health, manage incident lifecycles with automated MTTR calculation, and audit service deployments in one unified workspace.

![CloudPulse Operations Overview](docs/screenshots/overview.png)

---

## Problem Statement

During production incidents, engineering teams often lose time switching between disconnected spreadsheets, chat threads, and release logs to answer three critical questions:
1. *Which services are currently degraded or down, and who owns them?*
2. *What is the live timeline of investigation and mitigation steps for an active incident?*
3. *Did a recent deployment precede the outage?*

**CloudPulse** solves this by linking **Services**, **Incidents**, and **Deployments** in MongoDB so incident severity changes automatically synchronize service health status and resolution automatically computes Mean Time to Resolve (MTTR).

---

## Features & Functionality

### 1. Operations Overview Dashboard
- Live KPI cards: **Services Operational**, **Active Incidents**, **Fleet Uptime %**, **Average Latency (ms)**, and **Mean Time to Resolve (MTTR)**.
- Severity breakdown across `SEV-1` through `SEV-4`.
- Active Incident Queue and Recent Deployments feed with quick navigation.

### 2. Service Catalog
- Register, edit, filter, and delete microservices across `production`, `staging`, and `development`.
- Track owner team, cloud region, SLA target, uptime %, latency, and active incident count.
- Inline quick health status switcher (`operational`, `degraded`, `outage`, `maintenance`).

### 3. Incident Response & Automated Health Sync
- Report incidents linked to a service with severity (`SEV-1` to `SEV-4`), commander, and customer impact summary.
- **Automated Service Health Sync**: Opening a `SEV-1` incident automatically flags the linked service as `outage` (or `degraded` for `SEV-2`); resolving all critical incidents automatically restores the service to `operational` (unless intentionally in `maintenance`).
- **Lifecycle & Audit Timeline**: Transition incidents (`open` -> `investigating` -> `mitigated` -> `resolved`), document root cause, and post timestamped timeline updates.
- **Automatic MTTR Calculation**: Resolving an incident computes `mttrMinutes` from creation to resolution.

### 4. Deployment Audit Log
- Log releases with semantic version tag, validated Git commit SHA (7–40 hex characters), deployer, duration, and outcome (`succeeded`, `failed`, `rolled_back`).
- Filter deployments by environment and status.

### 5. UI Polish & Error Handling
- Dark / Light theme toggle, responsive desktop and mobile layouts, toast notifications, loading/empty states, and inline API validation error banners.

---

## Technologies Used

- **Database**: MongoDB + Mongoose ODM (schemas, indexes, pre-validate hooks, aggregation pipelines)
- **Backend**: Node.js + Express.js (`helmet`, `cors`, `morgan`, `dotenv`, `zod` request validation, centralized error handler)
- **Frontend**: React 19 + Vite (`lucide-react` icons, custom responsive CSS variables theme)
- **Testing**: Node.js built-in test runner (`node:test`) + `supertest` (backend API/MongoDB integration tests), Vitest + React Testing Library (frontend component tests)

---

## Application Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for a detailed walkthrough of every module.

```mermaid
flowchart LR
    UI["React + Vite SPA (client/)"] -->|REST JSON /api/*| API["Express.js Server (server/)"]
    API --> VAL["Zod Schema & ObjectId Validation"]
    VAL --> CTRL["Controllers & Health Sync Helper"]
    CTRL --> ODM["Mongoose Models (Service, Incident, Deployment)"]
    ODM --> DB[("MongoDB")]
```

### Project Structure

```text
frigga/
├── .vscode/extensions.json         # Recommends frigga.code0 in VS Code
├── package.json                    # Root scripts (install:all, dev, seed, test)
├── ARCHITECTURE.md                 # Component-by-component engineering walkthrough
├── CODE0_GUIDE.md                  # Checklist for running & verifying Code0 tasks
├── server/
│   ├── .env.example
│   ├── src/
│   │   ├── config/                 # env.js, db.js
│   │   ├── controllers/            # dashboard, service, incident, deployment
│   │   ├── middleware/             # validate.js, errorHandler.js
│   │   ├── models/                 # Service.js, Incident.js, Deployment.js
│   │   ├── routes/                 # Modular Express routers (/api/*)
│   │   ├── scripts/seed.js         # Sample DevOps dataset seeder
│   │   ├── utils/                  # ApiError, asyncHandler, apiResponse, serviceHealth
│   │   ├── validators/schemas.js   # Zod validation schemas
│   │   ├── app.js                  # Express app factory
│   │   └── server.js               # HTTP server entrypoint
│   └── tests/api.test.js           # Backend integration tests
└── client/
    ├── .env.example
    ├── vite.config.js              # Vite dev server + /api proxy + Vitest config
    └── src/
        ├── api/client.js           # Fetch wrapper & API methods
        ├── components/             # DashboardView, ServicesView, IncidentsView, DeploymentsView, Modals, StatusBadge
        ├── styles/global.css       # Dark/light responsive styling
        ├── test/App.test.jsx       # Frontend component tests
        └── App.jsx
```

---

## Setup & Installation

### Prerequisites
- **Node.js** v20+ (tested on Node v24.14.0)
- **npm** v10+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

### 1. Clone and Install Dependencies
```bash
git clone https://github.com/Gayatri-dongare01/cloudpulse.git
cd cloudpulse
npm run install:all
```

### 2. Configure Environment Variables
Copy the example env files:
```bash
# Windows PowerShell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Default `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/cloudpulse
CLIENT_ORIGIN=http://localhost:5173
```

---

## Running the Application

### 1. Seed Sample Data (Optional, Recommended)
Ensure MongoDB is running, then populate realistic cloud services, incidents, and deployments:
```bash
npm run seed
```

### 2. Start Backend & Frontend Together
```bash
npm run dev
```
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000/api`
- **Health Check**: `GET http://localhost:5000/api/health`

### 3. Run Automated Tests & Production Build
```bash
# Run both server integration tests and client Vitest suite
npm test

# Build frontend for production
npm --prefix client run build
```

---

## Testing, Debugging & Known Limitations

### Verified Workflows
- **Backend API Integration Tests** (`server/tests/api.test.js`): 5 tests covering `/api/health`, Zod input validation (`400`), duplicate key handling (`409`), malformed ObjectId rejection (`400`), `SEV-1` incident status sync (`outage` -> `resolved` -> `operational`) with MTTR computation, timeline note creation, deployment commit SHA validation, and dashboard KPI aggregation.
- **Frontend Component Tests** (`client/src/test/App.test.jsx`): 2 tests verifying KPI/incident/deployment rendering and tab navigation using Vitest + React Testing Library.
- **End-to-End Browser Verification**: Tested live against Express + MongoDB across Overview, Services, Incidents (posting a live timeline update), and Deployments views at both desktop (`1280×800`) and mobile (`390×844`) viewports; identified and fixed a CSS Grid `min-width: 0` overflow issue on narrow screens.

### Known Limitations
- **Authentication / RBAC**: Operator and commander names are entered directly without user login/JWT accounts to keep assessment evaluation frictionless.
- **Real-Time Transport**: Dashboard updates on user actions and manual Refresh rather than WebSocket/SSE push streams.
- **MTTR Granularity**: `mttrMinutes` is rounded up to a minimum of `1` minute for incidents resolved immediately during quick workflows.

---

## AI Development Experience (Code0)

During development in VS Code, **CodeZero AI (`frigga.code0`)** was used across four targeted review and verification workflows:

1. **Architecture & Business Logic Walkthrough (`server/src/utils/serviceHealth.js`, `server/src/controllers/incidentController.js`)**
   - *How Code0 helped*: Used CodeZero to trace `syncServiceStatusFromIncidents` and `updateIncident`, summarizing how unresolved `SEV-1`/`SEV-2` incidents drive service `outage`/`degraded` states, how `maintenance` windows are preserved, and how `mttrMinutes` is rounded to at least `1` minute on resolution.
   - *Independently verified*: Inspected `syncServiceStatusFromIncidents` (`server/src/utils/serviceHealth.js`) and `updateIncident` (`server/src/controllers/incidentController.js`) line-by-line, and ran `npm --prefix server test` to confirm `SEV-1` creation → `outage` → `resolved` → `operational` with `mttrMinutes >= 1`.
   - *Outcome*: Confirmed service health sync and MTTR lifecycle behavior work as designed with no code changes required.

2. **API Input Validation & Error Handling (`server/src/validators/schemas.js`, `server/src/middleware/errorHandler.js`)**
   - *How Code0 helped*: Reviewed Zod request schemas and centralized Express error handling; CodeZero noted that `createIncidentSchema` checks `service` as a non-empty string while `validateObjectId` / Mongoose `CastError` handles malformed IDs, and `errorHandler.js` maps `ValidationError` (`400`), `CastError` (`400`), and duplicate index `11000` (`409`).
   - *Independently verified*: Verified `api.test.js` integration tests for short service names (`400`), duplicate service names (`409`), malformed ObjectIds (`400` on `GET /api/services/not-a-valid-id`), and invalid commit SHAs (`400`).
   - *Outcome*: Confirmed consistent structured `{ success: false, message, details }` error responses across invalid inputs and database constraints.

3. **React State & UI Component Review (`client/src/components/IncidentsView.jsx`, `client/src/components/Modals.jsx`)**
   - *How Code0 helped*: Reviewed `IncidentsView.jsx` state handling when switching incidents, confirming derived `selected` state (`incidents.find(...) || incidents[0]`) and the `useEffect` hook syncing `rootCauseDraft` on `selected?._id` / `selected?.rootCause` changes, plus modal form validation and error banners in `Modals.jsx`.
   - *Independently verified*: Ran `npm --prefix client test` (Vitest 2/2 passing) and tested incident selection, root cause saving, and timeline note posting live in the browser.
   - *Outcome*: Verified clean UI state synchronization across incident transitions without regressions.

4. **Test Coverage & Verification Plan (`server/tests/api.test.js`, `client/src/test/App.test.jsx`)**
   - *How Code0 helped*: Used CodeZero to review existing backend (`5` integration tests) and frontend (`2` component tests) coverage and prepare a verification plan; CodeZero also suggested testing incident re-opening (`resolved` → `open`) and service filtering.
   - *Independently verified*: Caught a discrepancy in CodeZero's summary where it attributed re-opening cleanup (`previousStatus === 'resolved'`) to `api.test.js` when that logic actually lives in `server/src/controllers/incidentController.js` (`L114-L118`), while `api.test.js` tests `open` → `resolved`. Also hit OpenRouter's 50/day free request limit during CodeZero's automated plan-execution step (`Run all`), so final verification (`npm --prefix server test`, `npm --prefix client test`, and `npm --prefix client run build`) was executed and confirmed directly in the workspace.
   - *Outcome*: Documented verified test coverage accurately and confirmed all automated tests and production builds pass.
