# ApplyTrack completion report

## 1. Project completion status

Core application development, the Activity 1 and Activity 2 implementations, focused frontend fixes, automated tests and documentation updates are complete.

The assessment is **not fully submission-ready** because:

- Activity 3 remains partial
- Activities 4 and 5 are not completed
- Candidate independent review of the latest changes is not documented
- Live deployment is optional and is not available

## 2. Implemented features

Authentication, password change, profile settings, application CRUD, status history, duplicate warnings, board, interviews, reminders, analytics, search/filter/sort/pagination, CSV export, light/dark themes and responsive layout.

This pass also added sequential cascade deletion, JWT session revocation, production secret and cookie checks, environment-specific trust proxy, password-change rate limiting, hidden 5xx details, and focused frontend empty/error/accessibility fixes.

## 3. Architecture summary

React/Vite client, Express API, MongoDB/Mongoose, JWT cookies, CSRF protection, service layer and centralized validation. Route pages are lazy loaded.

## 4. Database models

User, Application, Interview, Reminder. Users now store `tokenVersion` for session revocation.

Local configuration still uses persistent MongoDB on `127.0.0.1:27017` with data under gitignored `.data/mongodb`. During this verification pass, `mongod` was not listening on port 27017, so persistence after an API restart was not rechecked. Automated tests continue to use MongoDB Memory Server. `MONGODB_URI=memory` remains available for temporary local development.

## 5. API endpoint summary

See `docs/api-reference.md`.

## 6. Backend test results

9 files, 65 tests passed. 0 failed. 0 skipped.

## 7. Frontend test results

9 files, 14 tests passed. 0 failed. 0 skipped.

## 8. Lint results

0 errors. 0 warnings.

## 9. Production build results

Client production build succeeded. Main JavaScript chunk: 426.45 kB. Analytics chunk: 464.51 kB.

## 10. Security checks performed

- bcrypt hashing and 72-byte password limits
- HTTP-only JWT cookies, HS256 signing and verification, CSRF with timing-safe comparison
- CSRF bypass blocked when a dummy Bearer header is sent with a session cookie
- Production placeholder JWT secrets rejected
- Production Secure cookies required
- Environment-specific trust proxy
- Password-change rate limiter
- JWT revocation after password change and logout
- Logout documented as revoking all sessions
- Helmet, CORS, rate limiting, body limits
- Zod validation and ownership checks
- 5xx responses hide internal details
- CSV formula neutralization
- `npm audit` and `npm audit --omit=dev` reported 0 vulnerabilities
- `.env` files are gitignored

## 11. Git commit history

This report is updated before the latest commits. See `git log` for the final history after push.

## 12. GitHub repository URL

https://github.com/Shr3yashDalvi/ApplyTrack

## 13. Deployment URL

Not deployed.

## 14. Known limitations

See `docs/known-limitations.md`.

## 15. Pending human activities

- Independently verify Activities 1 and 2
- Recover or paste the complete Activity 3 Code0 report if the employer still requires it
- Complete Activities 4 and 5 if they remain mandatory
- Start local `mongod` if persistent development data must be rechecked
- Provide Atlas/Render/Vercel credentials if live deployment is required
- Review and send the submission email only after the remaining assessment requirements are satisfied

## 16. Exact commands to run locally

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

## 17. Code0 activities that still require verification

- Activity 1: implemented, candidate verification pending
- Activity 2: implemented, candidate verification pending
- Activity 3: partial
- Activity 4: not completed
- Activity 5: not completed

See `docs/code0-development-log.md`.

## 18. Interview preparation summary

See `docs/interview-preparation.md`.

## 19. Submission email draft

See the draft below. Do not send it until the remaining assessment requirements and candidate verification are complete.

To: career@frigga.cloud  
Subject: Software Developer Intern Assessment Submission | Shreyash Prabhakar Dalvi

Dear Hiring Team,

Thank you for the opportunity to complete the Software Developer Intern assessment.

I built ApplyTrack, a MERN job application management platform. The application uses React, Node.js, Express and MongoDB, and includes authentication, application tracking, a status board, interview scheduling, reminders, analytics, automated tests and documentation.

Repository: https://github.com/Shr3yashDalvi/ApplyTrack

A live demonstration URL is not available yet. The repository README includes local setup instructions and screenshots captured from the running application.

I will describe Code0 usage only after completing and verifying the required extension activities.

Regards,  
Shreyash Prabhakar Dalvi
