# Testing

## Strategy

Backend tests use Vitest, Supertest and MongoDB Memory Server. Frontend tests use Vitest, jsdom and React Testing Library. Tests never use production data.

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
- unauthenticated protected route
- invalid and expired tokens
- password hash not exposed

Applications:

- create, retrieve, update, delete
- invalid data and invalid ObjectId
- nonexistent application
- status update and history persistence
- search, filtering, sorting, pagination
- cross-user read, update and delete prevention

Interviews, reminders and analytics include ownership checks, empty-state handling and conversion-rate calculations.

Frontend tests cover login, registration and application form validation, list rendering, loading, empty and error states, status updates and protected-route redirects.

## Actual results

Run on 20 December 2026:

```text
Backend:  Test Files  6 passed (6)   Tests  33 passed (33)
Frontend: Test Files  5 passed (5)   Tests  9 passed (9)
Lint:     0 errors, 3 client warnings
Build:    client production build succeeded
```

## Browser verification

The following workflow was executed against `http://localhost:5173`:

1. Register
2. Create an application
3. Update status to Interview
4. Schedule an interview
5. Create a reminder
6. View analytics
7. Delete the application
8. Logout
9. Login again

## Manual checks still useful before submission

- Confirm production deployment after Vercel, Render and Atlas are configured
- Complete the five Code0 review activities in VS Code
