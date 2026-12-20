# Known limitations

- The application has not been deployed to Vercel or Render. Deployment configuration is included, but no live URL is claimed.
- `MONGODB_URI=memory` is a local convenience mode. Data disappears when the API process stops.
- Persistent local MongoDB requires a running `mongod` on the configured URI. MongoDB Atlas is not configured in this repository.
- Reminders are in-app only. Email and push notifications are not implemented.
- CSV export is implemented; other import formats are not.
- Code0 activities required by the assessment remain pending. A Code0 session was opened, but the configured Copilot provider failed because Copilot CLI is not installed.
- Route-level lazy loading reduced the main bundle. The analytics page still loads a chart chunk of about 465 kB.
- Kanban drag-and-drop uses the browser HTML5 API. The status menu remains the accessible alternative.
- Local MongoDB used during verification listens on `127.0.0.1` without authentication. That is acceptable only for local development.
