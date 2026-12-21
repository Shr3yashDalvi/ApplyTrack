# ApplyTrack API reference

Base URL: `/api/v1`

Successful responses:

```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

Error responses:

```json
{
  "success": false,
  "message": "Human-readable error",
  "code": "MACHINE_READABLE_ERROR"
}
```

Authentication uses an HTTP-only cookie named `applytrack_token`. Mutating requests also require the `applytrack_csrf` cookie and `X-CSRF-Token` header.

## Health

`GET /health` — public

## Authentication

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/auth/csrf` | No | Issue a CSRF token |
| POST | `/auth/register` | No | Create an account |
| POST | `/auth/login` | No | Sign in |
| POST | `/auth/logout` | Yes | Revoke all sessions for the user and clear cookies |
| GET | `/auth/me` | Yes | Current user |

Register body: `name`, `email`, `password`  
Login body: `email`, `password`

## Profile

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| PATCH | `/users/me` | Yes | Update name and theme |
| PATCH | `/users/me/password` | Yes | Change password, revoke other sessions, and reissue the current session |

## Applications

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/applications` | Yes | List with search, filters, sort and pagination |
| POST | `/applications` | Yes | Create an application |
| GET | `/applications/duplicates` | Yes | Warn about matching company and job title |
| GET | `/applications/export` | Yes | CSV export |
| GET | `/applications/:id` | Yes | Application details |
| PATCH | `/applications/:id` | Yes | Update fields |
| PATCH | `/applications/:id/status` | Yes | Update status and history |
| DELETE | `/applications/:id` | Yes | Delete application and linked records |

List query parameters: `search`, `status`, `jobType`, `priority`, `workMode`, `dateFrom`, `dateTo`, `sort`, `page`, `limit`

## Interviews

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/interviews` | Yes | List interviews |
| POST | `/interviews` | Yes | Schedule an interview |
| GET | `/interviews/:id` | Yes | Interview details |
| PATCH | `/interviews/:id` | Yes | Update an interview |
| DELETE | `/interviews/:id` | Yes | Delete an interview |

List query parameters: `applicationId`, `status`, `timeframe=upcoming|past|all`, `page`, `limit`

## Reminders

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/reminders` | Yes | List reminders |
| POST | `/reminders` | Yes | Create a reminder |
| PATCH | `/reminders/:id` | Yes | Update or complete a reminder |
| DELETE | `/reminders/:id` | Yes | Delete a reminder |

List query parameters: `status=upcoming|overdue|completed|all`, `applicationId`, `page`, `limit`

## Analytics

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/analytics/overview` | Yes | Counts and conversion rates |
| GET | `/analytics/status-distribution` | Yes | Counts by status |
| GET | `/analytics/application-trends` | Yes | Counts by date |
| GET | `/analytics/source-distribution` | Yes | Counts by source |

## Common status codes

- `200` successful read or update
- `201` resource created
- `204` resource deleted
- `400` validation error or invalid identifier
- `401` missing or invalid session
- `403` CSRF failure
- `404` missing or inaccessible resource
- `409` duplicate email
- `429` rate limited
- `500` unexpected server error
