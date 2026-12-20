# Code0 development log

Code0 extension ID: `frigga.code0`  
Installed version observed in VS Code: `2.3.5`

## Current verification status

**PENDING.** The five mandatory Code0 activities have not been performed in this environment.

Cursor alone does not satisfy the Code0 requirement. No Code0 prompts, assistance, accepted changes or verification results are claimed below.

## Environment notes

- VS Code is installed and `frigga.code0@2.3.5` is listed by `code --list-extensions --show-versions`.
- Cursor Agent CLI was installed with the official Windows installer and reports `2026.12.15-99da7c2`.
- `cursor-agent status` currently reports `Not logged in`.
- Code0 can also chat through a free OpenRouter account or another supported CLI (`claude`, `codex`, `copilot`). Those alternatives were not configured here.
- Workspace settings include `code0.repoScanRoots` and a `code0.providerPaths.cursor` entry for the local CLI.

## Manual steps still required

1. Open VS Code, not only Cursor, and confirm CodeZero appears in the Activity Bar.
2. Sign in with Frigga from the CodeZero panel. Complete account creation, email OTP verification and organisation selection if prompted.
3. Choose a chat provider:
   - Cursor: run `cursor-agent login`, then select Cursor in the CodeZero provider menu.
   - Or connect a free OpenRouter account from CodeZero Settings.
4. Add this repository in CodeZero with **+** and wait for indexing.
5. Run the five activities below and fill in the actual results.

## Prepared activity 1 — Database schema and index review

- Date: pending
- Actual Code0 prompt: pending. Suggested prompt: `Review the ApplyTrack Mongoose models and indexes. Check ownership fields, enums, unique email handling, compound indexes for list/filter queries, and the application deletion policy for interviews and reminders.`
- Development task: Database schema and index review
- Code0 assistance received: pending
- Changes accepted or rejected: pending
- Independent verification performed: pending
- Test or command executed: pending
- Actual result: pending
- Evidence or screenshot reference: pending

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
