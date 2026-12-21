# Code0 development log

Code0 extension ID: `frigga.code0`  
Installed version previously observed in VS Code: `2.3.5`

This log records genuine Code0 review findings supplied for implementation, then the Cursor-assisted implementation and verification that followed. Cursor work is not treated as Code0 evidence. Candidate independent verification of the new changes is still pending.

CodeZero was not invoked during this implementation pass, and no additional Code0 credits were consumed.

## Current verification status

| Activity | Status | Notes |
| --- | --- | --- |
| 1. Database architecture and data integrity | Implemented from genuine Code0 findings | Sequential cascade deletion and regression tests added. Candidate verification pending. |
| 2. API security and authentication | Implemented from genuine Code0 findings | Confirmed findings were validated against source, then fixed. Candidate verification pending. |
| 3. Frontend quality and testing | Partial | The complete genuine Activity 3 report is not stored in this repository. Surviving findings from the earlier truncated report were validated. Additional frontend work is labeled Cursor-assisted. |
| 4. Debugging or error-handling improvement | Not completed | Not marked done. |
| 5. Automated test development and edge-case review | Not completed | Not marked done. |

## Activity 1 — Database architecture and data integrity

### Original genuine review

Code0 reviewed the ApplyTrack database architecture and reported that application deletion removed applications, interviews and reminders concurrently with `Promise.all`. Code0 also noted that a failed child deletion could leave orphaned records, that cross-user reminder association lacked dedicated regression coverage, and that the existing models, ownership checks, indexes, status history and test isolation were generally appropriate.

Code0 provided analysis and recommendations. It did not edit files or execute commands.

### Findings

- `deleteApplication` used `Promise.all` for interview deletion, reminder deletion and parent deletion.
- Concurrent deletion could delete the parent even if a child deletion failed.
- Reminder create/update already called `findOwnedApplication` when `applicationId` was present, but there was no dedicated cross-user association test.
- Status history and test database isolation were already in place.

### Recommendations accepted or rejected

Accepted:

- Keep the ownership check.
- Delete linked interviews and reminders before deleting the parent application.
- Keep `userId` scoping.
- Add regression tests for failed child deletion.
- Add tests that block reminder create/update with another user's application ID.
- Preserve status history and test isolation.
- Do not introduce replica-set transactions.

Rejected:

- MongoDB multi-document transactions, because they require a replica set that this project does not assume.

### Technical reasoning

Deleting children first means a failed interview or reminder deletion stops before the parent is removed. That reduces orphan risk. It is still not a transaction: if reminder deletion fails after interviews were already removed, those interviews stay deleted while the parent remains. Concurrent writes can still race with deletion.

### Actual implementation

Cursor implemented the accepted recommendations after the genuine Code0 review.

- `server/src/services/applicationService.js` now deletes interviews, then reminders, then the owned application.
- Ownership still goes through `findOwnedApplication`.
- Child deletes remain scoped by `userId` and `applicationId`.

### Files changed

- `server/src/services/applicationService.js`
- `server/tests/integration/applications.test.js`
- `server/tests/integration/reminders.test.js`
- `docs/architecture.md`
- `docs/known-limitations.md`

### Verification commands

```bash
npm run test:server
```

### Actual results

Backend suite on 21 December 2026: 9 files, 65 tests passed. The new tests confirm:

- a failed interview deletion leaves the parent application
- a failed reminder deletion leaves the parent application
- a user cannot create or update a reminder with another user's application ID
- successful cascade deletion still removes linked interviews and reminders

### Remaining limitations

Sequential deletion is not fully atomic and does not eliminate concurrent-write risk. Replica-set transactions were not added.

### Candidate verification status

Pending. The candidate has not independently confirmed this activity in this implementation pass.

## Activity 2 — API security and authentication

### Original genuine review

Code0 inspected ApplyTrack authentication, cookies, JWT handling, rate limiting, CSRF and error responses. It identified production secret and cookie risks, unconditional `trust proxy`, missing password-change rate limiting, incomplete JWT revocation, algorithm configuration, bcrypt length handling, error leakage, CSRF comparison and login timing/enumeration questions. Code0 did not execute security tests or modify source files.

### Findings validated against source

Confirmed before changes:

- Production JWT validation only rejected secrets containing `change-me`, not the documented placeholder `replace-with-a-long-random-secret-at-least-32-chars`.
- Production could run with `COOKIE_SECURE=false`.
- `app.set('trust proxy', 1)` was unconditional.
- Password change used the general API limiter only.
- Logout cleared cookies but did not revoke JWTs.
- Password change did not invalidate existing tokens.
- `jwt.sign` / `jwt.verify` did not set HS256 explicitly.
- Login accepted passwords of any length.
- Registration and password policy used a 72-character maximum, not a 72-byte bcrypt limit.
- 5xx responses could return internal messages outside a narrow production path.
- 404 responses reflected `req.originalUrl`.
- Auth middleware mapped unexpected failures, including database errors, to 401.
- CSRF compared tokens with `!==`.
- Unknown-email login returned immediately, while a known email paid the bcrypt cost.
- Registration still returns `409 EMAIL_IN_USE`.

### Recommendations accepted or rejected

Accepted:

- Reject documented and other known placeholder JWT secrets in production.
- Require Secure cookies in production and reject `SameSite=none` without Secure.
- Make `trust proxy` environment-specific, defaulting on in production and off otherwise, with `TRUST_PROXY` override.
- Add a dedicated password-change rate limiter.
- Add `tokenVersion` revocation after password change and logout.
- Reissue the current session after password change.
- Document that logout revokes **all** sessions for that user, not only the current browser.
- Restrict JWT signing and verification to HS256.
- Enforce a 72-byte password limit on register, login and password change.
- Hide 5xx messages and details from clients.
- Stop reflecting request paths in 404 messages.
- Pass database failures through as server errors instead of treating them as invalid JWTs.
- Compare CSRF tokens with `crypto.timingSafeEqual` when lengths match.
- Perform a dummy bcrypt compare for unknown login emails.

Rejected or limited:

- Changing registration away from `409 EMAIL_IN_USE`. That would alter the existing registration experience. The remaining registration enumeration path is documented.
- Claiming constant-time login. Dummy bcrypt reduces the unknown-email fast path; it does not make every authentication path identical.

### Technical reasoning

`tokenVersion` is a small server-side revocation mechanism that does not require a token blacklist. Existing tokens without `tv` are treated as version `0`, matching users created before this field existed. After password change, other devices fail authentication and the current browser receives a new cookie. After logout, every outstanding JWT for that user fails, including other devices.

Production defaults keep Render-style proxy hosting working. Local development no longer trusts `X-Forwarded-For` unless `TRUST_PROXY=true`.

### Actual implementation

Cursor implemented the accepted recommendations after validating each finding in source.

### Files changed

- `server/src/config/env.js`
- `server/src/app.js`
- `server/src/models/User.js`
- `server/src/utils/tokens.js`
- `server/src/middleware/auth.js`
- `server/src/middleware/csrf.js`
- `server/src/middleware/errorHandler.js`
- `server/src/middleware/rateLimit.js`
- `server/src/validators/authValidators.js`
- `server/src/services/authService.js`
- `server/src/controllers/authController.js`
- `server/src/routes/userRoutes.js`
- `server/.env.example`
- `render.yaml`
- `client/src/features/auth/schemas.js`
- `client/src/pages/LoginPage.jsx`
- `client/src/pages/RegisterPage.jsx`
- `server/tests/integration/auth.test.js`
- `server/tests/unit/env.test.js`
- `server/tests/unit/tokens.test.js`
- `server/tests/unit/errorHandler.test.js`

### Verification commands

```bash
npm run test:server
npm run test:client
```

### Actual results

- Backend: 9 files, 65 tests passed
- Frontend: 9 files, 14 tests passed

New security coverage includes placeholder-secret rejection, production cookie rejection, trust-proxy defaults, login password length, unknown-email login response, logout of all sessions, password-change revocation of other sessions, HS256 enforcement, database-failure versus JWT-failure distinction, hidden 5xx details, path-free 404s, and CSRF comparison helpers.

### Remaining limitations

- Registration still reveals whether an email is already in use.
- Logout is global for the account, not single-session.
- Rate-limit tests raise limits in `NODE_ENV=test`, so the numeric production caps are not asserted by the automated suite.
- Dummy bcrypt reduces one login timing difference; it is not a full constant-time authentication pipeline.

### Candidate verification status

Pending. The candidate previously observed 46 passing backend tests on the earlier baseline. That observation does not cover this security pass.

## Activity 3 — Frontend quality and testing

### Original genuine review

Activity 3 was performed through CodeZero, but the complete report is not stored in the project documentation. An earlier prompt contained a truncated Activity 3 report. The surviving text included these findings and recommendations:

- Board empty state ignores active search/priority filters.
- Interview scheduling hides application-list load failures.
- Applications list tests omit pagination. The same finding also said status-update tests were unconfirmed.
- Associate every `FieldError` with its control.
- Align interview empty/error handling with the applications list.

The missing opening findings were not reconstructed.

### Findings validated against source

Confirmed from the surviving report:

- `BoardPage` always showed “No applications on the board”, even when filters were active.
- `InterviewsPage` did not render `applicationsQuery` loading or error state, and still opened the schedule dialog.
- `applicationsPage.test.jsx` did not click Next/Previous.

Rejected as already covered:

- Status updates from the applications list are already tested in `client/src/tests/statusUpdate.test.jsx`.

### Recommendations accepted or rejected

Accepted from the surviving Code0 report:

- Filtered board empty state.
- Surface application-option failures and disable scheduling until options load.
- Add an applications pagination test.
- Associate form errors with controls, because that recommendation survived even though the finding body was truncated.
- Do not show the interviews empty state when the interviews query failed.

Rejected:

- Treating the incomplete report as a complete Activity 3 review.
- Redesigning the UI.

### Cursor-assisted improvements

These were identified during a focused Cursor review and are not claimed as Code0 findings:

- Reminders page now surfaces application-option load failures.
- Dashboard interview, deadline and reminder cards now show query errors instead of empty-state copy.
- Login and registration password fields now use the same 72-character client maximum as the API.

### Actual implementation

Cursor implemented the validated surviving Code0 recommendations and the separately labeled Cursor-assisted improvements.

### Files changed

- `client/src/pages/BoardPage.jsx`
- `client/src/pages/InterviewsPage.jsx`
- `client/src/pages/RemindersPage.jsx`
- `client/src/pages/DashboardPage.jsx`
- `client/src/pages/LoginPage.jsx`
- `client/src/pages/RegisterPage.jsx`
- `client/src/components/ui/input.jsx`
- `client/src/features/applications/ApplicationForm.jsx`
- `client/src/features/auth/schemas.js`
- `client/src/tests/applicationsPage.test.jsx`
- `client/src/tests/boardPage.test.jsx`
- `client/src/tests/interviewsPage.test.jsx`

### Verification commands

```bash
npm run test:client
npm run lint
npm run build
```

### Actual results

- Frontend: 9 files, 14 tests passed
- Lint: 0 errors, 0 warnings
- Production build: succeeded

### Remaining limitations

Activity 3 remains partial because the complete genuine Code0 report is unavailable. Register, dialog focus trapping and several other frontend files were listed as uninspected in the surviving report. Browser verification of the new empty/error states was not repeated in this pass.

### Candidate verification status

Pending.

## Activity 4 — Debugging or error-handling improvement

Not completed. No genuine Activity 4 Code0 report is recorded here.

## Activity 5 — Automated test development and edge-case review

Not completed. Tests added in this pass support Activities 1–3 and Cursor-assisted fixes. They are not claimed as a completed Activity 5 Code0 review.

## Assessment note

The application should not be described as fully submission-ready until the remaining Code0 requirements, Activities 4 and 5 if still required, and candidate independent verification are satisfied.
