# ApplyTrack completion report

## 1. Activity 4 implementation outcome

Genuine Code0 Activity 4 findings were validated against commit `e22f157` and implemented by Cursor.

- 5xx responses always return `INTERNAL_SERVER_ERROR`. Operational 4xx codes and validation errors are preserved. Internal details stay in server logs.
- Mid-session 401 responses on protected requests clear the React user, CSRF token and query cache, then the protected route sends the user to login. Login and register 401 responses remain form errors. Repeated 401 responses do not retrigger session expiry until the next successful login or register.
- CSV export still downloads on success. Failed Blob responses are parsed so the API message and code can be shown. Malformed Blob bodies fall back safely. Export 401 responses use the same session-expiry path.

Successful password changes still reissue the current session.

## 2. Activity 5 testing outcome

The four Code0 coverage recommendations were validated against source and documented analytics rules, then added as regression tests. No business-logic bug was found, so analytics and ownership code were left unchanged.

- User B cannot see user A's applications in the list or CSV export.
- `PATCH /applications/:id/status` persists Interview, records Applied → Interview history, and returns 404 for another user without changing the owner's record.
- Upcoming interviews equal 2 for the fixture owner. Completed, past and other-user interviews are excluded. An empty account reports 0.
- Assessment and Withdrawn fixtures matched the documented rules: total 5, submitted 4, active 3, interview conversion 50%, offer conversion 25%, denominator 4.

## 3. Final Code0 activity documentation status

- Activity 1: genuine review documented; implementation complete; candidate verification pending
- Activity 2: genuine review documented; implementation complete; candidate verification pending
- Activity 3: partial; surviving findings documented; missing findings 1 and 2 were not invented
- Activity 4: genuine review documented; implementation complete; candidate verification pending
- Activity 5: genuine review documented; tests added; candidate verification pending

Activities 1, 2, 4 and 5 provide four complete review records. Activity 3 is included as an additional partially preserved review.

## 4. Backend test results

`npm run test:server`: 9 files, 72 tests passed. 0 failed. 0 skipped.

## 5. Frontend test results

`npm run test:client`: 11 files, 23 tests passed. 0 failed. 0 skipped.

## 6. Lint and build results

- `npm run lint`: 0 errors, 0 warnings
- `npm run build`: succeeded. Main chunk 427.14 kB. Analytics chunk 464.51 kB.

## 7. Dependency audit results

- `npm audit`: 0 vulnerabilities
- `npm audit --omit=dev`: 0 vulnerabilities

## 8. Local application URL

Frontend: http://localhost:5173  
API health: http://localhost:5000/health

A focused smoke check confirmed the login page loads, an unauthenticated `/applications` visit redirects to login, and an invalid login stays on the form.

## 9. Persistent MongoDB verification status

Persistent storage was reverified. The cached MongoDB 7.0.14 binary started against the existing `.data/mongodb` directory on `127.0.0.1:27017`. The API connected to `applytrack`, and the previously stored fictional records were still present: 3 users, 6 applications, 1 interview and 12 reminders. Persistent data was not deleted or overwritten.

## 10. README compliance

The README includes the project description, features, technologies, architecture, setup, run instructions, screenshots, genuine Code0 experience and the Code0 activities. No live deployment URL is claimed.

## 11. Latest GitHub commit

- `726d273` — Activity 4 error-handling improvements
- `661cc2c` — Activity 5 regression tests
- `b296a2d` — `docs: record Activities 3 to 5, verification results, and submission notes`
- `7e6fc76` — `docs: record confirmed GitHub commit and Actions result`
- `739215c` — `docs: record latest GitHub commit and successful CI`
- `e42bba6` — `docs: record 739215c GitHub Actions success`
- `a7bf5f4` — `docs: record e42bba6 GitHub Actions success`

Local `HEAD` and `origin/main` both resolved to `a7bf5f4db3f5324b38c2af39ada61191d6d09e9d` after that push. Confirm the current HEAD with `git rev-parse HEAD`.

## 12. GitHub Actions result

- CI for `b296a2d`: completed / success — https://github.com/Shr3yashDalvi/ApplyTrack/actions/runs/50735614678
- CI for `7e6fc76`: completed / success — https://github.com/Shr3yashDalvi/ApplyTrack/actions/runs/50736005917
- CI for `739215c`: completed / success — https://github.com/Shr3yashDalvi/ApplyTrack/actions/runs/50736269418
- CI for `e42bba6`: completed / success — https://github.com/Shr3yashDalvi/ApplyTrack/actions/runs/50736537203
- CI for `a7bf5f4`: completed / success — https://github.com/Shr3yashDalvi/ApplyTrack/actions/runs/50736795071

## 13. Remaining limitations

- Sequential application deletion is not a full transaction.
- Logout revokes every session for the account.
- Registration still returns `EMAIL_IN_USE`.
- Activity 3 remains a partially preserved review.
- Candidate independent verification is pending.
- Live deployment is optional and unavailable.
- Local MongoDB listens on `127.0.0.1` without authentication.

## 14. Exact remaining manual actions

1. Complete the candidate verification checklist.
2. Review the Code0 log and source changes.
3. Re-run tests if any local change is made after that review.
4. Send the submission email only after candidate verification.

## 15. Final candidate verification checklist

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

Implementation decisions in simple words:

- Child records are deleted before the parent so a failed child delete cannot leave interviews or reminders without an application.
- Password change and logout increase a session version number, so old cookies stop working.
- A 500 response never returns the internal database or network error code.
- If the API says the session is gone, the React app forgets the user and returns to login.
- CSV export errors are read out of the Blob so the real API message can be shown.

## 16. Final submission email draft

Do not send this email until candidate verification is complete.

To: career@frigga.cloud  
Subject: Software Developer Intern Assessment Submission | Shreyash Prabhakar Dalvi

Dear Hiring Team,

Thank you for the opportunity to complete the Software Developer Intern assessment.

I built ApplyTrack, a MERN job application management platform. The application uses React, Node.js, Express and MongoDB. It includes registration and login, application tracking, status history, a Kanban board, interview scheduling, reminders, analytics, CSV export, automated tests and documentation.

Repository: https://github.com/Shr3yashDalvi/ApplyTrack

I used Code0 for genuine source reviews of database deletion, API security, frontend quality, error handling and test coverage. Code0 inspected the code and returned findings. I then implemented and verified the accepted changes. Activity 3 is documented as a partial review because the complete original transcript is unavailable. Activities 1, 2, 4 and 5 have complete review records.

Final automated results:

- Backend: 72 tests passed
- Frontend: 23 tests passed
- Lint: 0 errors, 0 warnings
- Production build: passed
- Dependency audits: 0 vulnerabilities

The README includes local setup instructions and screenshots captured from the running application. A live demonstration URL is not available.

Regards,  
Shreyash Prabhakar Dalvi
