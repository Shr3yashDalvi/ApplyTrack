# Known limitations

- The application has not been deployed to Vercel or Render. Deployment configuration is included, but no live URL is claimed.
- `MONGODB_URI=memory` is a local convenience mode. Data disappears when the API process stops.
- Persistent local MongoDB requires a running `mongod` on the configured URI. MongoDB Atlas is not configured in this repository.
- Reminders are in-app only. Email and push notifications are not implemented.
- CSV export is implemented; other import formats are not.
- Sequential application deletion reduces orphan risk but is not fully atomic and does not eliminate concurrent-write risk. MongoDB transactions that require a replica set are not used.
- Logout revokes every session for the account, including other devices.
- Registration still returns `EMAIL_IN_USE`, so account existence can be inferred from the registration form.
- Dummy bcrypt comparison reduces one unknown-email login timing difference. It does not make every authentication path constant time.
- Mid-session expiry clears the current browser after a protected 401 response. Other tabs clear on their next unauthorized request.
- Code0 Activities 1, 2, 4 and 5 were implemented from genuine review findings. Activity 3 remains a partially preserved review because the complete original transcript is unavailable. Candidate independent verification of the latest changes is pending.
- Route-level lazy loading reduced the main bundle. The analytics page still loads a chart chunk of about 465 kB.
- Kanban drag-and-drop uses the browser HTML5 API. The status menu remains the accessible alternative.
- Local MongoDB used during verification listens on `127.0.0.1` without authentication. That is acceptable only for local development.
