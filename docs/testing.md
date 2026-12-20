# Testing

## Strategy

Backend tests use Vitest, Supertest and MongoDB Memory Server. Frontend tests use Vitest, jsdom and React Testing Library. Tests never use production data or the local persistent development database.

## Commands

```bash
npm test
npm run test:server
npm run test:client
npm run lint
npm run build
```

## Coverage of required scenarios

Backend authentication:

- successful registration
- duplicate email rejection
- invalid registration input
- successful login
- incorrect password
- password change and rejection of the previous password
- unauthenticated protected route
- invalid and expired tokens
- password hash not exposed
- CSRF rejection when a cookie session also sends a dummy Bearer header

Applications:

- create, retrieve, update, delete
- blank salary stored as empty rather than zero
- invalid data and invalid ObjectId
- nonexistent application
- status update and history persistence
- search, filtering, sorting, pagination
- missing deadlines sorted after dated deadlines
- cross-user read, update and delete prevention
- cascade deletion of linked interviews and reminders
- CSV export and spreadsheet formula neutralization

Interviews, reminders and analytics include ownership checks, pagination, empty-state handling, upcoming deadline counts and conversion-rate calculations.

Frontend tests cover login, registration and application form validation, list rendering, loading, empty and error states, status updates, protected-route redirects, blank salary payload mapping and UTC date-only formatting.

## Actual results

Run on 20 December 2026:

```text
Backend:  Test Files  6 passed (6)   Tests  46 passed (46)
Frontend: Test Files  7 passed (7)   Tests  11 passed (11)
Lint:     0 errors, 0 warnings
Build:    client production build succeeded
Audit:    0 vulnerabilities
```

## Browser and API verification

The following workflow was executed against the local app:

1. Register
2. Change password and sign in with the new password
3. Create an application with a blank salary
4. Update status and confirm status history
5. Drag a board card to another status column
6. Schedule an interview
7. Create a reminder
8. Confirm interview and reminder lists load beyond the first page of 10
9. View analytics
10. Export CSV
11. Delete an application and confirm linked records are removed
12. Logout and login again
13. Restart the API and confirm a fictional record remained in local persistent MongoDB

## Manual checks still useful before submission

- Confirm production deployment after Vercel, Render and Atlas are configured
- Complete the five Code0 review activities in VS Code
- Have the candidate independently review the implementation
