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

Logout clears the auth and CSRF cookies. A later `/auth/me` request returns 401.

## 10. How is password change verified?

The API compares the current password with the stored bcrypt hash, then stores a new hash. The previous password can no longer sign in.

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

The service confirms ownership, deletes linked interviews and reminders for that user and application, then deletes the application.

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

The five mandatory Code0 activities are not completed. A Code0 session was attempted, but Copilot CLI was missing, so no Code0 review was returned. Live deployment is optional and is not available.
