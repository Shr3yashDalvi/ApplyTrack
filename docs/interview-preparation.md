# ApplyTrack interview preparation

These answers describe the current implementation. They should be reviewed by the candidate before any interview.

## 1. What problem does ApplyTrack solve?

It gives one private workspace for job applications, status history, interviews, deadlines, reminders and conversion analytics.

## 2. Why is this a MERN application?

The browser UI is React, the API is Express on Node.js, and application data is stored in MongoDB through Mongoose.

## 3. How is the repository structured?

`client/` contains the Vite React app. `server/` contains routes, controllers, services, models, validators and tests. `docs/` contains architecture and assessment notes.

## 4. Why are controllers kept thin?

Controllers translate HTTP requests into service calls. Business rules such as ownership, status history and analytics live in services.

## 5. How does registration work?

The API validates name, email and password with Zod, rejects duplicate emails, hashes the password with bcrypt and returns a public user object without the password hash.

## 6. How is a session stored?

After login or registration, the API sets an HTTP-only JWT cookie named `applytrack_token` and a readable CSRF cookie named `applytrack_csrf`.

## 7. Why are JWT cookies and CSRF used together?

The cookie authenticates the browser automatically, so mutating requests also need a CSRF token that another site cannot read and replay.

## 8. What happens if a caller sends a dummy Bearer header with a session cookie?

CSRF is still required. Bearer-only API clients can skip CSRF only when no session cookie is present.

## 9. How does logout work?

Logout increments the user's `tokenVersion` and clears the auth and CSRF cookies. Because every JWT carries that version, logout revokes **all** sessions for the account, including other devices. A later `/auth/me` request with an old token returns 401.

## 10. How is password change verified?

The API compares the current password with the stored bcrypt hash, stores a new hash, increments `tokenVersion`, and issues a new session cookie for the current browser. Other devices keep their old tokens and are signed out. The previous password can no longer sign in.

## 11. How is user isolation enforced?

Protected queries include the authenticated `userId`. A request for another user's application, interview or reminder returns 404.

## 12. Why return 404 instead of 403 for cross-user access?

It avoids confirming that another user's record exists.

## 13. Which application fields can a client write?

Only the allowlisted fields in `pickWritable`. Client-supplied `userId` and `statusHistory` are ignored.

## 14. How does status history avoid duplicate entries?

A history row is added only when the new status differs from the current status.

## 15. How are duplicate applications handled?

The API returns a warning when the same company and job title already exist. The user can still save the application.

## 16. How does the board update status?

A card can be dragged onto a status column, or the status menu on the card can be used. Both call the status update API.

## 17. What happens when an application is deleted?

The service confirms ownership, deletes linked interviews, then linked reminders, then the application. Children are deleted before the parent so a failed child deletion does not remove the application. This is sequential, not a MongoDB transaction, so it is not fully atomic.

## 18. How are blank salaries handled?

An empty string or null salary is stored as `null`. A real zero salary is stored as `0`.

## 19. How are date-only fields displayed?

Application dates and deadlines are stored at UTC midnight and rendered as that UTC calendar day so the date does not shift in local timezones.

## 20. How is interview conversion calculated?

Applications currently in Interview, Offer or Accepted are divided by submitted applications. Saved applications are excluded. A zero denominator returns 0.

## 21. How is offer conversion calculated?

Applications currently in Offer or Accepted are divided by submitted applications. Saved applications are excluded.

## 22. How does upcoming deadline counting work?

The overview counts open applications whose deadline is today or later in UTC. Rejected, Withdrawn and Accepted applications are excluded.

## 23. How do interviews and reminders pages avoid the 50-item cap?

The client requests every page from the API and combines the results. The API itself still paginates with a maximum page size of 50.

## 24. How do tests isolate the database?

Backend tests start MongoDB Memory Server. They do not use the local persistent development database or production data.

## 25. What is still incomplete for the assessment?

Activities 1, 2, 4 and 5 were implemented from genuine Code0 findings, but the candidate has not independently verified them. Activity 3 is a partially preserved review because the complete original transcript is unavailable. Live deployment is optional and is not available.

## 26. How does CSRF comparison work?

The API requires the CSRF cookie and `X-CSRF-Token` header to match. Equal-length tokens are compared with `crypto.timingSafeEqual`.

## 27. Why is `trust proxy` not always enabled?

Local development does not sit behind a reverse proxy, so trusting `X-Forwarded-For` would let a client spoof its address. Production hosting such as Render does sit behind a proxy, so trust proxy defaults on there and can be overridden with `TRUST_PROXY`.

## 28. Why do 5xx responses always use INTERNAL_SERVER_ERROR?

Internal Node.js or MongoDB codes can reveal infrastructure details. The API logs the real error on the server and returns a generic 500 payload to the client.

## 29. What happens if a session expires while the app is open?

A protected API 401 clears the React user, CSRF token and query cache. The protected route then sends the user to login. Login and register 401 responses stay on the form.

## 30. Why did CSV export errors lose the API message?

Export requests ask for a Blob. Failed responses can still contain JSON inside that Blob, so the client now reads the Blob text before showing the error.

## Candidate verification checklist

Complete these yourself in about 10 to 15 minutes. Do not treat this list as already verified.

1. Start the app with `npm run dev` and open http://localhost:5173.
2. Register or sign in, then create an application and change its status.
3. Delete an application and confirm linked interviews and reminders disappear.
4. Change a password in one browser and confirm another session is signed out.
5. Log out and confirm a protected page returns to login.
6. Confirm another user cannot see your applications or CSV rows.
7. Export CSV and confirm the download works.
8. Open analytics and confirm the counts match your fictional records.
9. Read `deleteApplication`, `errorHandler.js` and the session-expiry client code.
10. Review `docs/code0-development-log.md` and distinguish Code0 findings from Cursor implementation.
11. Run `npm run test:server`, `npm run test:client`, `npm run lint` and `npm run build`.

