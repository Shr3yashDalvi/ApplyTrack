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

Controllers stay thin. Business rules live in services. Validation is centralized with Zod. Every protected query is scoped by the authenticated user ID.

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
```

For local development without MongoDB installed, `MONGODB_URI=memory` starts an in-memory database. Data is not persisted in that mode.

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

Demo seed login: `demo.applytrack@example.com` / `DemoPass1`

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

Executed locally on 20 December 2026:

- Backend: 6 test files, 33 tests passed
- Frontend: 5 test files, 9 tests passed
- Lint: passed with 0 errors and 3 non-blocking client warnings
- Production frontend build: succeeded

Browser workflow verified against the local app:

register → create application → update status → schedule interview → create reminder → view analytics → delete application → logout → login

## Screenshots

Captured from the running local application:

![Login](docs/screenshots/login.png)
![Dashboard](docs/screenshots/dashboard.png)
![Applications](docs/screenshots/applications.png)
![Application board](docs/screenshots/board.png)
![Interviews](docs/screenshots/interviews.png)
![Reminders](docs/screenshots/reminders.png)
![Analytics](docs/screenshots/analytics.png)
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

- Passwords are hashed with bcrypt
- JWTs are stored in HTTP-only cookies and expire
- Mutating cookie-authenticated requests require a CSRF token
- CORS is restricted to `CLIENT_URL`
- Helmet, rate limiting, body size limits and Zod validation are enabled
- Writable fields are allowlisted
- Cross-user access returns 404 rather than another user's data
- `.env` files are gitignored

## Known limitations

- Live Vercel/Render deployment is pending until hosting credentials are provided
- Local `MONGODB_URI=memory` does not persist data across restarts
- Reminders are in-app only; email and push notifications are not implemented
- Code0 review activities remain pending developer verification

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
5. Set `NODE_ENV=production`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`

### Frontend: Vercel

1. Import the repository.
2. Root directory: `client`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Set `VITE_API_URL` to the Render API URL
6. SPA rewrites are provided by `client/vercel.json`

Live deployment URLs are not available yet.

## Actual AI development experience using Code0

Code0 (`frigga.code0` 2.3.5) is installed in VS Code. Cursor Agent CLI `2026.12.15-99da7c2` was installed and is detected as `cursor-agent`. The CLI is not signed in yet, and the five mandatory Code0 review activities have **not** been performed.

This section will be updated only after those activities are actually completed in Code0. See [docs/code0-development-log.md](docs/code0-development-log.md).

## Code0 development tasks prepared for verification

These tasks are prepared for later execution. They are not claimed as completed:

1. Database schema and index review
2. API validation and authorization review
3. React component development or refactoring
4. Debugging or error-handling improvement
5. Automated test development and edge-case review

## Assessment status

The application, tests, documentation and repository configuration are implemented. The assessment is **not fully submission-ready** until the developer completes and verifies the mandatory Code0 activities.
