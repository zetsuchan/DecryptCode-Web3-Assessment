# Dashboard Breakdown for DecryptCode Assessment

## Purpose
This dashboard is designed to prove completion of the assessment in a single UI:
- Required tasks (Task 1, 2, 3)
- Nice-to-have tasks (Task 4, 5)

## What the Dashboard Includes

### 1) Header + Wallet Controls
- Shows assessment context and completion intent.
- Includes `Connect Wallet` button (used for optional wallet-aware filtering in Task 4).
- Includes `Use Connected Wallet` shortcut for endpoint lookup input.

### 2) Task Cards
- Five cards summarize implementation status:
  - Task 1: Projects status filter API
  - Task 2: Wallet transactions endpoint
  - Task 3: Security review document
  - Task 4: Wallet-aware transaction list
  - Task 5: UI polish and loading states

### 3) Projects by Status Panel
- UI control: status dropdown (`all`, `active`, `in-progress`, `archived`)
- API used: `GET /api/projects` and `GET /api/projects?status=<value>`
- Confirms Task 1 behavior directly in UI by changing returned project list.

### 4) Wallet Transactions Lookup Panel
- UI control: address input + submit
- API used: `GET /api/wallets/:address/transactions`
- Demonstrates Task 2 response handling:
  - `400` invalid address format
  - `404` unknown wallet in mock wallet records
  - `200` with matching transactions
  - `200` with empty list for known wallet with no transaction matches

### 5) Transactions Table (Task 4)
- API used: `GET /api/transactions`
- Default behavior: shows all transactions.
- When wallet is connected: filters rows where connected address is `from` or `to`.
- Addresses/hashes are truncated for readability.

### 6) UI Polish + Loading States (Task 5)
- Loading spinner component while fetching projects and transactions.
- Improved layout/styling:
  - dashboard cards and panels
  - spacing/typography
  - responsive behavior (mobile + desktop)
  - clearer error and success messages

## Task-by-Task Mapping

### Task 1 (Required): Backend Query Filter
- Implemented backend filter using `?status=`.
- Surfaced in dashboard via Projects status dropdown.
- Result: user can visually verify filtered project responses.

### Task 2 (Required): Wallet Transactions Endpoint
- Implemented endpoint `GET /api/wallets/:address/transactions`.
- Surfaced in dashboard via Wallet Transactions Lookup form.
- Result: user can validate all required status-code scenarios from UI.

### Task 3 (Required): Smart Contract Security Review
- Deliverable created: `SECURITY_REVIEW.md`.
- Dashboard task card marks this as implemented (documentation deliverable, no smart contract code change required).

### Task 4 (Nice-to-have): Transaction List by Wallet
- Implemented transactions list panel using `/api/transactions`.
- Connected wallet automatically filters sender/receiver matches.

### Task 5 (Nice-to-have): UI Polish
- Spinner + visual polish implemented across the dashboard.
- Includes practical UX improvements and responsive structure.

## Wallet Requirement Clarification
- Wallet connection is **not required** for the required assessment tasks.
- Wallet connection is used for the optional Task 4 filtering experience.
- The dashboard works without connecting a wallet; wallet connect only adds filtering behavior.

## Related Files
- Frontend logic: `frontend/src/components/Projects.js`
- Frontend styling: `frontend/src/App.css`
- Backend Task 1: `backend/controllers/projectController.js`
- Backend Task 2: `backend/controllers/walletController.js`, `backend/routes/walletRoutes.js`
- Security review deliverable: `SECURITY_REVIEW.md`
- Implementation plan checklist: `IMPLEMENTATION_PLAN.md`
