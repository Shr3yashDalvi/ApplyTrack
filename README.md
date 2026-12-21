# ApplyTrack

ApplyTrack is a full-stack job application management platform for students, graduates and professionals. It centralizes applications, status history, interviews, deadlines, follow-up reminders and search analytics in one private workspace.

## Problem statement

Job searches are often scattered across email threads, spreadsheets and notes. That makes it hard to see pipeline progress, remember interview times, notice approaching deadlines and measure conversion from application to interview or offer.

## Proposed solution

ApplyTrack stores each user's job search data in MongoDB and exposes it through a secured REST API and a React dashboard. Users can register, manage applications, move roles across a status board, schedule interviews, create in-app reminders and review live analytics.

## Features and functionality

- Registration, login, logout, session cookies and protected routes
- Application CRUD with duplicate warnings, status history, search, filters, sorting and pagination
- Kanban-style application board with drag-and-drop and an accessible status menu
- Interview scheduling, editing, deletion, upcoming and past views
- In-app reminders with upcoming, overdue and completed states
- Dashboard metrics and charts calculated from stored data
- Profile, password and theme settings
- CSV export of the authenticated user's applications
- Light and dark themes with responsive desktop, tablet and mobile layouts

## Technologies used

**Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Recharts, Lucide React

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Zod, Helmet, CORS

**Testing:** Vitest, Supertest, React Testing Library, MongoDB Memory Server

**Tooling:** npm workspaces, ESLint, Prettier, GitHub Actions

## Application architecture

```mermaid
flowchart LR
  Browser[React SPA] -->|HTTPS + cookies| API[Express API]
  API --> Auth[JWT auth and CSRF]
  API --> Services[Service layer]
  Services --> Mongo[(MongoDB)]
```

The repository is a monorepo:

- `client/` contains the Vite React application
- `server/` contains the Express API, models, validators and tests
- `docs/` contains architecture, API, testing and assessment notes

Controllers stay thin. Business rules live in services. Validation is centralized with Zod. Every protected query is scoped by the authenticated user ID. Route pages are loaded lazily so the analytics chart library is not part of the initial bundle.

## Core user workflows

1. Register or sign in.
2. Add an application and optionally review a duplicate warning.
3. Update status from the list, detail page or board.
4. Schedule interviews and create follow-up reminders.
5. Review dashboard metrics and analytics.
6. Export applications or update profile settings.
7. Sign out.

## Repository structure

```text
ApplyTrack/
  client/
  server/
  docs/
  .github/workflows/ci.yml
  package.json
  README.md
```

## Environment variables

Copy the example files and replace secrets before running against a real database.

`server/.env`

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/applytrack
JWT_SECRET=replace-with-a-long-random-secret-at-least-32-chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
TRUST_PROXY=false
```

Use a local MongoDB server or MongoDB Atlas when records must survive API restarts. For local development without MongoDB installed, `MONGODB_URI=memory` starts an in-memory database. Data is not persisted in that mode. Automated tests always use MongoDB Memory Server.

`client/.env`

```env
VITE_API_URL=
```

Leave `VITE_API_URL` empty during local development so Vite can proxy `/api` to the backend. In production, set it to the deployed API origin.

## Setup and installation

```bash
npm install
```

Create local environment files:

```bash
copy server\.env.example server\.env
copy client\.env.example client\.env
```

On macOS or Linux use `cp` instead of `copy`.

If MongoDB is installed locally, start it and keep `MONGODB_URI=mongodb://127.0.0.1:27017/applytrack`. If MongoDB is not installed, set `MONGODB_URI=memory` for a temporary local database.

## Run the application

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend health check: http://localhost:5000/health

Optional development seed, using fictional data only:

```bash
npm run seed
```

The seed script replaces only the fictional demo account and its records. Demo seed login: `demo.applytrack@example.com` / `DemoPass1`

## Testing commands

```bash
npm test
npm run lint
npm run build
```

Workspace-specific commands:

```bash
npm run test:server
npm run test:client
```

## Actual test results

Executed locally on 21 December 2026 after the Activity 4 and Activity 5 changes:

- Backend: 9 test files, 72 tests passed
- Frontend: 11 test files, 23 tests passed
- Lint: passed with 0 errors and 0 warnings
- Production frontend build: succeeded
- `npm audit` and `npm audit --omit=dev`: 0 vulnerabilities

The production build split route pages into separate chunks. The main JavaScript chunk was 427.14 kB and the analytics chunk was 464.51 kB.

Browser and API workflow verified against the local app:

register → password change → create application → update status → schedule interview → create reminder → view analytics → CSV export → delete application → logout → login

A fictional record also remained available after the API process was restarted against local persistent MongoDB. On 21 December 2026 the same persistent database was started again and still contained the previously stored fictional users, applications, interviews and reminders.

## Screenshots

Captured from the running local application with fictional demonstration data:

![Login](docs/screenshots/login.png)
![Registration](docs/screenshots/register.png)
![Dashboard](docs/screenshots/dashboard.png)
![Applications](docs/screenshots/applications.png)
![Application board](docs/screenshots/board.png)
![Interviews](docs/screenshots/interviews.png)
![Reminders](docs/screenshots/reminders.png)
![Analytics](docs/screenshots/analytics.png)
![Settings](docs/screenshots/settings.png)
![Mobile applications](docs/screenshots/applications-mobile.png)

## API overview

Base path: `/api/v1`

- Auth: register, login, logout, current user, CSRF token
- Users: update profile and password
- Applications: CRUD, status updates, duplicate check, CSV export
- Interviews and reminders: CRUD plus filtered lists
- Analytics: overview, status distribution, trends, source distribution

See [docs/api-reference.md](docs/api-reference.md).

## Database design

Collections: `users`, `applications`, `interviews`, `reminders`.

Deleting an application also deletes interviews and reminders linked to that application. See [docs/architecture.md](docs/architecture.md).

```mermaid
erDiagram
  USER ||--o{ APPLICATION : owns
  USER ||--o{ INTERVIEW : owns
  USER ||--o{ REMINDER : owns
  APPLICATION ||--o{ INTERVIEW : has
  APPLICATION ||--o{ REMINDER : optional
```

## Security considerations

- Passwords are hashed with bcrypt and limited to 72 bytes
- JWTs are stored in HTTP-only cookies, signed with HS256, and expire
- Password change and logout increment `tokenVersion`. Logout revokes every session for that user
- Production rejects documented placeholder JWT secrets and insecure cookie settings
- `trust proxy` is enabled by default only in production, or when `TRUST_PROXY=true`
- Mutating cookie-authenticated requests require a CSRF token compared in constant time for equal-length values
- A dummy Bearer header cannot skip CSRF while a session cookie is present
- CORS is restricted to `CLIENT_URL`
- Helmet, rate limiting, a dedicated password-change limiter, body size limits and Zod validation are enabled
- Writable fields are allowlisted
- Cross-user access returns 404 rather than another user's data
- Client 5xx responses hide internal error details and always return `INTERNAL_SERVER_ERROR`
- Mid-session 401 responses clear the React session, CSRF cache and query cache
- CSV export errors parse JSON messages even when the failed response is a Blob
- CSV export prefixes spreadsheet formula characters
- `.env` files are gitignored

## Known limitations

- Live Vercel/Render deployment is pending until hosting credentials are provided
- `MONGODB_URI=memory` does not persist data across restarts
- Reminders are in-app only; email and push notifications are not implemented
- Sequential application deletion is not a full transaction
- Logout revokes every session for the account
- Code0 Activity 3 remains a partially preserved review
- The analytics route still loads a chart chunk of about 465 kB

See [docs/known-limitations.md](docs/known-limitations.md).

## Future improvements

- Deploy the frontend, API and Atlas database
- Add saved searches and calendar export
- Add optional email reminders after a real notification provider is implemented and tested

## Deployment instructions

### Database: MongoDB Atlas

1. Create a cluster and database user.
2. Allow the backend host in network access.
3. Set `MONGODB_URI` to the Atlas connection string.

### Backend: Render

1. Create a Web Service from this repository.
2. Root directory: `server`
3. Build command: `npm install`
4. Start command: `npm start`
5. Set `NODE_ENV=production`, `PORT`, `MONGODB_URI`, a unique `JWT_SECRET` of at least 32 characters, `CLIENT_URL`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`, and `TRUST_PROXY=true`

### Frontend: Vercel

1. Import the repository.
2. Root directory: `client`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Set `VITE_API_URL` to the Render API URL
6. SPA rewrites are provided by `client/vercel.json`

Live deployment URLs are not available yet.

## Actual AI development experience using Code0

Genuine Code0 reviews identified the database, security, error-handling and test-coverage findings listed in [docs/code0-development-log.md](docs/code0-development-log.md). Code0 inspected source and did not edit files or run the test suite. Cursor then implemented the accepted recommendations and added regression tests.

Activity 3 remains a partially preserved review because the complete original transcript is unavailable. The surviving Activity 3 findings are documented without reconstructing missing items. Candidate independent verification of the latest changes is still pending.

This implementation pass did not invoke CodeZero or consume additional Code0 credits.

## Code0 development tasks

1. Database architecture and data integrity — implemented from genuine Code0 findings; candidate verification pending
2. API security and authentication — implemented from genuine Code0 findings; candidate verification pending
3. Frontend quality and testing — partial; surviving findings documented and implemented or rejected with evidence
4. Debugging or error-handling improvement — implemented from genuine Code0 findings; candidate verification pending
5. Automated test development and edge-case review — implemented from genuine Code0 findings; candidate verification pending

## Assessment status

The application, tests, documentation and repository configuration are implemented. The assessment is **not fully submission-ready** until the candidate independently verifies the implementation and Code0 changes.
