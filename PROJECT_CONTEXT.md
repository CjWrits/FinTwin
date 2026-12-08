# PROJECT_CONTEXT.md

## 1. Project Objective and Scope
Build a genuinely working **Personal Financial Digital Twin – An Intelligent Dynamic Expense Tracking and Purchase Decision System** MVP using the MERN stack (`MongoDB` + `Mongoose`, `Express.js`, `React.js`, `Node.js`) suitable for live faculty demonstration.

Core capabilities:
- JWT-based user authentication with password hashing (`bcryptjs`) and strict per-user data isolation.
- Dynamic Financial Profile recalculated authoritatively on the backend in integer paise from stored records.
- Full Transaction CRUD with search, filtering, and source tracking (`manual`, `simulated`, `purchase_simulator`, `demo_seed`).
- Monthly Category Budgets with real-time utilization, warning (`>= 80%`), and exceeded (`> 100%`) states.
- Savings Goals with idempotent contribution tracking (`clientRequestId`) and safe zero-target handling.
- Recurring Monthly Commitments management.
- Simulated Financial Data Source ingestion API with strict validation and duplicate `eventId` rejection (`409 Conflict`).
- Deterministic, rule-based **Purchase Decision Simulator** (`SAFE`, `CONSIDER`, `NOT RECOMMENDED`) that evaluates without mutating balances, plus an explicit idempotent **Confirm Purchase** action.
- Interactive Recharts visualizations and responsive dashboard UI.

## 2. Current Repository Structure
```text
Expense-Manager/
├── .gitignore
├── package.json
├── PROJECT_CONTEXT.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── api/client.js
│       ├── components/Layout.jsx
│       ├── context/AuthContext.jsx
│       ├── pages/
│       │   ├── AuthPage.jsx
│       │   ├── BudgetsPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── ProfilePage.jsx
│       │   ├── PurchaseSimulatorPage.jsx
│       │   ├── SavingsPage.jsx
│       │   └── TransactionsPage.jsx
│       └── utils/format.js
└── server/
    ├── .env (gitignored)
    ├── .env.example
    ├── package.json
    ├── src/
    │   ├── app.js
    │   ├── server.js
    │   ├── config/
    │   │   ├── constants.js
    │   │   └── db.js
    │   ├── middleware/
    │   │   ├── auth.js
    │   │   └── errorHandler.js
    │   ├── models/
    │   │   ├── Budget.js
    │   │   ├── Commitment.js
    │   │   ├── SavingsGoal.js
    │   │   ├── Transaction.js
    │   │   └── User.js
    │   ├── routes/
    │   │   ├── authRoutes.js
    │   │   ├── budgetRoutes.js
    │   │   ├── profileRoutes.js
    │   │   ├── purchaseRoutes.js
    │   │   ├── savingsRoutes.js
    │   │   ├── simulateRoutes.js
    │   │   └── transactionRoutes.js
    │   ├── services/
    │   │   ├── demoDataService.js
    │   │   ├── financialProfileService.js
    │   │   └── purchaseEvaluator.js
    │   └── utils/money.js
    └── tests/
        └── api.test.js
```

## 3. Technology Stack and Versions
- **Runtime**: Node.js `v24.11.0`, npm `11.6.1`
- **Backend**: Express `^4.21.2`, Mongoose `^8.9.5`, `mongodb-memory-server` `^10.1.4`, `bcryptjs` `^2.4.3`, `jsonwebtoken` `^9.0.2`, `cors` `^2.8.5`, `helmet` `^8.0.0`, `morgan` `^1.10.0`, `dotenv` `^16.4.7`
- **Frontend**: React `^18.3.1`, React Router DOM `^6.28.1`, Vite `^6.0.6`, `@vitejs/plugin-react` `^4.3.4`, Tailwind CSS `^4.0.0`, Recharts `^2.15.0`, Lucide React `^0.468.0`

## 4. Important Implementation Decisions
1. **Integer Paise Representation**: All monetary fields (`amountPaise`, `limitPaise`, `openingBalancePaise`, `monthlyIncomePaise`, `targetAmountPaise`, `currentAmountPaise`) are stored as integer paise in MongoDB to prevent IEEE-754 floating-point rounding bugs.
2. **Database Connection Strategy**: Since no system `mongod` service was running on Windows port `27017`, `server/src/config/db.js` connects to `MONGODB_URI` if configured and reachable, and otherwise launches an embedded MongoDB (`mongod` 7.0.24) with `storageEngine: 'wiredTiger'` backed by disk at `server/.mongodb-data` (with `fsync: 1` on shutdown and `doCleanup: false`) so all user data persists across backend restarts.
3. **Authoritative Backend Calculations**: `computeFinancialProfile` and `evaluatePurchase` execute exclusively on the server; mutation endpoints return the refreshed `profile` so the React UI stays synchronized.
4. **Idempotency & Duplicate Guards**:
   - Simulated events enforce a partial unique index `(userId, externalEventId)` and return `409 Conflict` on duplicate `eventId`.
   - Purchase confirmation requires/attaches an `idempotencyKey` (`purchase:<key>`) so confirming creates at most one expense transaction.
   - Savings goal contributions enforce duplicate `clientRequestId` detection and recompute `currentAmountPaise` from the `contributions` array.

## 5. Completed Features and Verification Evidence
- **Backend Integration Suite (`server/tests/api.test.js`)**: 10/10 tests passing (`npm test` inside `server/`):
  - Auth protection (`401`), registration (`201`), login (`200`)
  - Income & expense add, edit, delete with real-time profile recalculation
  - Budget creation and utilization tracking (`warning` / `exceeded` / `ok`)
  - Savings goals (including zero-target safety and `409` duplicate contribution guard)
  - Simulated transaction validation (`400` on negative amounts) and duplicate event rejection (`409`)
  - Purchase evaluation outcomes (`SAFE`, `CONSIDER`, `NOT RECOMMENDED`), non-mutation guarantee, and single-record `Confirm Purchase` (`409` on replay)
  - Cross-user record isolation (`404` on cross-user access)
  - Persistence across full MongoDB + Express restart
  - Demo login (`52,200` available balance) and user isolation
- **Live Full-Stack Smoke Probe**: Verified Express (`port 5000`) + Vite dev server (`port 5173`) proxy, demo login, and live `SAFE`, `CONSIDER`, and `NOT RECOMMENDED` evaluations returning HTTP 200.
- **Frontend Production Build**: `npm run build` in `client/` succeeded cleanly (`dist/` generated).

## 6. Current Git State
- Initialized local Git repository in `C:\Users\Chirag\Desktop\Expense-Manager`.
- All project files (`package.json`, `.gitignore`, `client/`, `server/`, `PROJECT_CONTEXT.md`) are currently untracked/uncommitted on the working tree.

## 7. Database Configuration & Initialization State
- Default `server/.env` configures `USE_EMBEDDED_MONGO=true` (persisted in `server/.mongodb-data`).
- Set `MONGODB_URI` in `server/.env` to switch to an external local MongoDB or MongoDB Atlas instance at any time.
- On startup, `ensureDemoUserExists()` seeds the demo account (`demo@fintwin.app`) if not already present.

## 8. Known Issues / Notes
- Vite bundle emits a standard chunk-size notice (>500 kB due to Recharts); does not affect functionality.
- No headless browser (Playwright/Cypress) UI click-through was executed; UI verification relies on successful Vite production bundling, API integration tests, and live proxy smoke checks.

## 9. Exact Commands to Install, Start, and Test
```powershell
# Install dependencies (if fresh clone)
npm run install:all

# Start BOTH backend API and React frontend in one terminal
npm run dev

# Or run separately in two terminals:
npm run dev:server
npm run dev:client

# Run backend end-to-end tests
npm run test:server

# Build frontend production bundle
npm run build:client
```

## 10. Remaining Work and Next Authorized Step
- Optionally commit the initial MVP files to Git (`git add . && git commit -m "Implement Personal Financial Digital Twin MVP"`).
- Demonstrate live in the browser at `http://localhost:5173`.
