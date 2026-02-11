# IMPLEMENTATION_PLAN.md

## Goal
Complete all required tasks and both nice-to-have tasks, with a frontend dashboard that visibly demonstrates the completed backend and UI work.

## Delivery Plan by Assessment Section

### Task 1: Backend Query Filter (`GET /api/projects?status=...`)
- [x] Add `status` query parsing in `projectController.listProjects`.
- [x] Filter by normalized status (`active`, `in-progress`, `archived`).
- [x] Keep default behavior unchanged when `status` is not provided.
- [x] Verify with:
  - `GET /api/projects`
  - `GET /api/projects?status=active`
  - `GET /api/projects?status=in-progress`

### Task 2: Wallet Transactions Endpoint (`GET /api/wallets/:address/transactions`)
- [x] Add route in `walletRoutes`.
- [x] Add controller logic:
  - `400` for invalid address format.
  - `404` for unknown wallet address.
  - `200` with transaction list for known wallet.
  - `200` with empty array if wallet exists but has no matching txs.
- [x] Verify with:
  - valid known address in mock data
  - valid unknown address
  - invalid address format

### Task 3: Smart Contract Security Review (`SECURITY_REVIEW.md`)
- [x] Review `contracts/SimpleToken.sol`.
- [x] Document 2–3 findings with severity and remediation.
- [x] Include approval-race and zero-address validation issues.

### Task 4 (Nice-to-Have): Transaction List by Wallet
- [x] Add UI table sourced from `GET /api/transactions`.
- [x] When wallet is connected, filter rows where address is sender or receiver.
- [x] Truncate addresses and transaction hashes for readability.

### Task 5 (Nice-to-Have): UI Polish
- [x] Replace plain loading text with spinner state.
- [x] Improve cards, spacing, typography, and responsive behavior.
- [x] Add clear success/error messaging for async API calls.

## Frontend Dashboard Scope
- [x] Header with wallet connect controls.
- [x] Task cards showing completion across required + extra sections.
- [x] Project status filter UI backed by `GET /api/projects?status=...`.
- [x] Wallet transaction lookup form backed by `GET /api/wallets/:address/transactions`.
- [x] Transaction table from `GET /api/transactions`, filtered by connected wallet.

## Validation Checklist
- [x] `npm run install:all` (equivalent install commands run successfully)
- [ ] `npm start`
- [x] Manual endpoint checks from curl
- [x] Frontend build check (`npm run build`)
- [ ] Frontend behavior checks in browser:
  - status dropdown changes project results
  - wallet connect updates transaction filtering
  - wallet lookup form handles 200/400/404 correctly
