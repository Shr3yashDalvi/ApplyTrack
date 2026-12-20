# Known limitations

- The application has not been deployed to Vercel or Render. Deployment configuration is included, but no live URL is claimed.
- `MONGODB_URI=memory` is a local convenience mode. Data disappears when the API process stops.
- Reminders are in-app only. Email and push notifications are not implemented.
- CSV export is implemented; other import formats are not.
- Code0 activities required by the assessment remain pending developer verification.
- The production frontend bundle is larger than 500 kB because charts are included in the main chunk.
- Kanban drag-and-drop uses the browser HTML5 API. The status menu remains the accessible alternative.
