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
- password change keeps the current session and revokes other sessions
- logout revokes every session for the user
- unauthenticated protected route
- invalid and expired tokens
- tokens signed with an algorithm other than HS256
- login password length limited to the bcrypt-compatible maximum
- unknown-email login returns the same invalid-credentials response
- database failures during authentication return 500 rather than 401
- password hash not exposed
- CSRF rejection when a cookie session also sends a dummy Bearer header
- production placeholder JWT secrets and insecure production cookies rejected
- 5xx responses hide internal error details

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
- parent application remains when interview or reminder deletion fails
- reminder create and update reject another user's application ID
- collection-level list and CSV isolation between users
- dedicated status endpoint persistence, history and cross-user 404
- CSV export and spreadsheet formula neutralization

Interviews, reminders and analytics include ownership checks, pagination, empty-state handling, upcoming deadline counts, upcoming interview counts and conversion-rate calculations, including Assessment and Withdrawn fixtures.

Frontend tests cover login, registration and application form validation, invalid login remaining a form error, list rendering, loading, empty and error states, pagination, CSV export success and error messages, session-expiry redirects, status updates, board filtered empty state, interview application-option load failure, protected-route redirects, blank salary payload mapping and UTC date-only formatting.

## Actual results

Run on 21 December 2026 after the Activity 4 and Activity 5 changes:

```text
Backend:  Test Files  9 passed (9)   Tests  72 passed (72)
Frontend: Test Files  11 passed (11) Tests  23 passed (23)
Lint:     0 errors, 0 warnings
Build:    client production build succeeded
Audit:    0 vulnerabilities
Audit omit=dev: 0 vulnerabilities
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
- Independently verify the Activity 1, 2, 4 and 5 implementations
- Review the surviving Activity 3 findings and their documented limitations
- Have the candidate independently review the implementation
