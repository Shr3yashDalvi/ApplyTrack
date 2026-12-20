# Code0 development log

Code0 extension ID: `frigga.code0`  
Installed version observed in VS Code: `2.3.5`

## Current verification status

**PENDING.** The five mandatory Code0 activities have not been completed.

Cursor-generated changes and documentation are not Code0 evidence. No completed Code0 assistance, accepted Code0 changes or candidate verification are claimed below.

## Environment notes

- VS Code lists `frigga.code0@2.3.5`.
- The current task reports that the candidate signed into CodeZero. This log does not treat that report as proof that the five activities were completed.
- A Code0 session for this workspace is stored locally with the title `Activity 1 database review. Ins…`.
- The only recorded event in that session is an error: GitHub Copilot CLI is not installed or not on PATH.
- Cursor Agent CLI `2026.12.15-99da7c2` is installed. `cursor-agent status` reports `Not logged in`.
- `claude` and `codex` were not found on PATH.
- The `copilot` command on PATH is a VS Code shim and reports that GitHub Copilot CLI was not found.
- OpenRouter was not confirmed as configured.

## Exact provider blocker

Code0 cannot complete a review until one supported provider works:

1. Install and sign in to GitHub Copilot CLI, then confirm `copilot --version` succeeds in a normal terminal.
2. Or run `cursor-agent login` and select Cursor in the CodeZero provider menu.
3. Or connect a free OpenRouter account from CodeZero Settings.

## Manual steps still required

1. Open VS Code and confirm CodeZero appears in the Activity Bar.
2. Confirm the Frigga/CodeZero sign-in is active.
3. Configure one working provider from the blocker list above.
4. Add this repository in CodeZero and wait for indexing.
5. Run the five activities below and fill in the actual results.
6. Independently verify each Code0 finding before accepting or rejecting it.

## Prepared activity 1 — Database schema and index review

- Date: 20 December 2026 attempt recorded; activity not completed
- Actual Code0 prompt: a session was opened with a title beginning `Activity 1 database review`. The full prompt text was not retained in the session log that was inspected.
- Development task: Database schema and index review
- Code0 assistance received: none. The session ended with the Copilot CLI installation error.
- Changes accepted or rejected: none from Code0
- Independent verification performed: pending
- Test or command executed: pending Code0 review
- Actual result: blocked by missing Copilot CLI
- Evidence or screenshot reference: local Code0 session `s1797769037026316`
- Suggested prompt if the activity is retried: `Review the ApplyTrack Mongoose models and indexes. Check ownership fields, enums, unique email handling, compound indexes for list/filter queries, and the application deletion policy for interviews and reminders.`

## Prepared activity 2 — API validation and authorization review

- Date: pending
- Actual Code0 prompt: pending. Suggested prompt: `Review ApplyTrack API validation and authorization. Confirm Zod allowlists, ObjectId checks, CSRF protection, rate limiting, and that applications, interviews, reminders and analytics cannot be accessed across users.`
- Development task: API validation and authorization review
- Code0 assistance received: pending
- Changes accepted or rejected: pending
- Independent verification performed: pending
- Test or command executed: pending
- Actual result: pending
- Evidence or screenshot reference: pending

## Prepared activity 3 — React component development or refactoring

- Date: pending
- Actual Code0 prompt: pending. Suggested prompt: `Review the ApplyTrack React application pages, especially ApplicationsPage, BoardPage and ApplicationForm. Suggest a focused refactor that improves reuse or accessibility without changing behaviour.`
- Development task: React component development or refactoring
- Code0 assistance received: pending
- Changes accepted or rejected: pending
- Independent verification performed: pending
- Test or command executed: pending
- Actual result: pending
- Evidence or screenshot reference: pending

## Prepared activity 4 — Debugging a real issue or improving error handling

- Date: pending
- Actual Code0 prompt: pending. Suggested prompt: `Inspect ApplyTrack error handling for validation failures, invalid ObjectIds, CSRF errors and cross-user access. Identify one real issue or improvement and propose the smallest safe change.`
- Development task: Debugging a real issue or improving error handling
- Code0 assistance received: pending
- Changes accepted or rejected: pending
- Independent verification performed: pending
- Test or command executed: pending
- Actual result: pending
- Evidence or screenshot reference: pending

## Prepared activity 5 — Automated test development and edge-case review

- Date: pending
- Actual Code0 prompt: pending. Suggested prompt: `Review ApplyTrack backend and frontend tests. Identify missing edge cases around duplicate warnings, unchanged status history, invalid interview dates, overdue reminders and empty analytics denominators, then add or improve tests.`
- Development task: Automated test development and edge-case review
- Code0 assistance received: pending
- Changes accepted or rejected: pending
- Independent verification performed: pending
- Test or command executed: pending
- Actual result: pending
- Evidence or screenshot reference: pending

## Assessment note

The application should not be described as fully submission-ready until these five activities are completed and independently verified by the developer.
