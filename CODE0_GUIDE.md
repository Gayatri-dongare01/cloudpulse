# Code0 Usage & Verification Checklist (For Assessment Submission)

The Frigga Cloud technical assessment requires using **Code0 (`frigga.code0`)** in VS Code and documenting **3–5 specific development activities** along with **what you independently verified** and **the final outcome**.

> **Important:** Run these steps yourself in VS Code with Code0 installed so that every documented observation in `README.md` is genuine and something you can explain confidently in your interview.

## Setup
1. Open this folder (`frigga`) in VS Code.
2. Install the recommended extension **`frigga.code0`** (VS Code will also prompt via `.vscode/extensions.json`).
3. Sign in / activate Code0.

## Suggested 4 Tasks to Run & Verify with Code0

### Task 1: Application & Architecture Understanding
- **Target files**: `server/src/app.js`, `server/src/utils/serviceHealth.js`, `server/src/controllers/incidentController.js`
- **Prompt to try in Code0**: *"Explain how incident creation and resolution automatically synchronize the linked service's health status and compute MTTR."*
- **Independent verification**: Trace `syncServiceStatusFromIncidents` in `server/src/utils/serviceHealth.js` and run `npm --prefix server test` to observe the `SEV-1` -> `outage` -> `resolved` -> `operational` test passing.

### Task 2: API & Validation Review / Enhancement
- **Target files**: `server/src/validators/schemas.js`, `server/src/middleware/errorHandler.js`
- **Prompt to try in Code0**: *"Review these Zod schemas and Express error handler for edge cases in MongoDB duplicate keys, invalid ObjectIds, and partial updates."*
- **Independent verification**: Send a malformed ObjectId and duplicate service name via `curl` or Postman/Thunder Client and confirm HTTP `400` and `409` JSON responses.

### Task 3: React Component Refactoring or UX Improvement
- **Target files**: `client/src/components/IncidentsView.jsx`, `client/src/components/Modals.jsx`
- **Prompt to try in Code0**: *"Review IncidentsView.jsx for state synchronization edge cases when switching between selected incidents and suggest any cleanup."*
- **Independent verification**: Switch between multiple incidents in the UI, edit root cause or post timeline notes, and confirm UI + Vitest tests (`npm --prefix client test`) pass.

### Task 4: Automated Testing & Edge-Case Coverage
- **Target files**: `server/tests/api.test.js`, `client/src/test/App.test.jsx`
- **Prompt to try in Code0**: *"Suggest one additional edge-case test for incident re-opening or service filtering, and help write it."*
- **Independent verification**: Add/run the test with `npm test` and confirm all backend and frontend assertions pass.

## After Running Code0
Update the **"AI Development Experience (Code0)"** section in `README.md` with your real prompts, what Code0 suggested, what you verified or adjusted, and the final outcome!
