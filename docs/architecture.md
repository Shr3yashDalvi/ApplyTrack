# ApplyTrack architecture

## Overview

ApplyTrack is a MERN monorepo. The React client talks to a versioned Express API. The API authenticates users, validates input, enforces ownership and persists data in MongoDB.

```mermaid
flowchart TB
  subgraph Client
    Pages[Pages and layouts]
    Query[TanStack Query]
    Forms[React Hook Form + Zod]
  end

  subgraph Server
    Routes[REST routes]
    Middleware[Auth, CSRF, validation, rate limits]
    Services[Domain services]
    Models[Mongoose models]
  end

  Pages --> Query
  Query --> Routes
  Forms --> Query
  Routes --> Middleware
  Middleware --> Services
  Services --> Models
  Models --> DB[(MongoDB)]
```

## Backend layers

- `config/` loads environment variables and shared enums
- `models/` define schemas, indexes and timestamps
- `validators/` reject invalid request bodies, params and query strings
- `middleware/` handles authentication, CSRF, sanitization and errors
- `services/` contain business rules such as status history and analytics
- `controllers/` translate HTTP requests into service calls
- `routes/` register static paths before parameterized paths

## Authentication

1. The client requests `GET /api/v1/auth/csrf`.
2. Login or registration returns the user and sets an HTTP-only JWT cookie plus a readable CSRF cookie.
3. Mutating requests send `X-CSRF-Token`. CSRF tokens are compared with a length check and `timingSafeEqual`.
4. Protected routes verify an HS256 JWT, load the user, and reject tokens whose `tokenVersion` no longer matches the user record.
5. Password change increments `tokenVersion`, which revokes other sessions, then issues a new cookie for the current browser.
6. Logout increments `tokenVersion` and clears cookies. That revokes every outstanding session for the user, including other devices.

## Data isolation

Every application, interview, reminder and analytics query includes `userId` from the authenticated session. Requests for another user's records return `404`.

## Deletion policy

Deleting an application:

1. Confirms the application belongs to the current user
2. Deletes interviews with the same `userId` and `applicationId`
3. Deletes reminders with the same `userId` and `applicationId`
4. Deletes the application

This avoids orphaned interview and reminder records. The deletes run sequentially rather than in `Promise.all`. Sequential deletion reduces orphan risk if a child delete fails, but it is not a MongoDB transaction. It is not fully atomic and does not eliminate concurrent-write risk. Replica-set transactions are not required by this project.

## Date handling

Dates are stored as MongoDB `Date` values in UTC. The API accepts ISO dates and datetimes. Date-only fields such as application date and deadline are rendered as the stored UTC calendar day. Datetime fields such as interviews and reminders are rendered in the browser locale. The client converts `datetime-local` inputs to ISO strings before submit.

Local development can use a persistent MongoDB URI or `MONGODB_URI=memory`. Memory mode is for convenience and automated tests. It does not persist data after the API process stops. Production rejects memory mode.

## Analytics definitions

- Submitted applications exclude `Saved`
- Interview conversion = applications currently in `Interview`, `Offer` or `Accepted` / submitted applications
- Offer conversion = applications currently in `Offer` or `Accepted` / submitted applications
- Zero denominators return `0`
