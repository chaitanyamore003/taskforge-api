# AI Usage

## Overview
I used ChatGPT during initial development and Antigravity (AI coding assistant) during the final alignment review as coding assistants, mentors, and code reviewers for TaskForge. I did not rely on AI to blindly generate the entire project; instead, I used it to learn, debug, verify requirements, and refine features step-by-step.

## Tools Used
- **OpenAI Codex:** Compared the assignment with the implementation, checked Prisma and the automated tests, corrected the Node.js prerequisite and removed an unused runtime import of the development dependency Morgan. Codex also helped edit the recorded demo, time subtitles, reduce noise and mix original background music generated with Sound.
- **ChatGPT:** Used during initial design and feature implementation.
- **Antigravity:** Used for auditing the codebase against the assignment handoff, fixing validation/filtering edge cases, aligning Swagger/README docs, and expanding automated tests.

## Example Prompts & Use Cases
- **Submission review:** Codex ran a clean dependency install, applied the migration to temporary PostgreSQL, ran Jest and checked the API with local HTTP requests. The demo includes formatted excerpts from that separate run, with credentials omitted, and on-screen notes about access control and completion tracking.
- **Architecture & Schema Review:** *"Review a Prisma schema for User, Project, ProjectMember (with OWNER/MEMBER roles), and Task with cascade/restrict delete rules and completedAt tracking."*
- **Task Transition Logic:** *"How should completedAt behave on PATCH updates when a task moves into DONE, stays DONE while editing the title, or is reopened to IN_PROGRESS?"*
- **Test Setup & Edge Cases:** *"Help set up Jest + Supertest with Prisma cleanup and review what edge cases are missing for filtering, authorization, and validation."*
- **Handoff Audit:** *"Generate a complete summary of the project and check whether it is aligned with the assignment instructions."*
- **Fixes & Verification:** *"Fix the remaining gaps and test everything to make sure it works smoothly."*

## What Was Generated & Manually Verified / Changed
- **Architecture Design:** Discussed best practices for a layered MVC + Service architecture; implemented controllers, services, validators, middlewares, and routes across `src/`.
- **Database Schema:** Reviewed Prisma relations (`User`, `Project`, `ProjectMember`, `Task`) and migration SQL.
- **Business Logic:** Implemented and verified `completedAt` transition logic in `src/services/task.service.js`, transactional owner membership creation in `src/services/project.service.js`, and due-date range filtering.
- **Error Handling & Docs:** Added structured `error: { code, message }` payloads alongside Prisma error mapping (`P2002`, `P2003`, `P2023`, `P2025`), updated Swagger annotations to match actual status codes and query parameters, and documented assumptions/limitations in `README.md`.
- **Automated Testing:** Configured Jest and Supertest in `tests/` and expanded coverage to include invalid assignee rejection, due-date range filtering, priority/assignee filters, sorting, pagination limits, `null` clearing, and malformed JSON handling.
- **Manual Verification:** Tested endpoints manually using Postman and verified generated code follows project conventions and security requirements.

## Instances Where AI Suggestions Were Incorrect or Insufficient
1. **Single-Day `dueDate` Handling & Missing Range Filter:** The initial AI-assisted implementation only supported a single `dueDate` query parameter and blindly appended `T00:00:00.000Z` / `T23:59:59.999Z` to the query value. This omitted the required due-date *range* filter and broke whenever a caller passed a full ISO-8601 datetime string (producing `Invalid Date`). This was replaced with `parseBoundaryDate()` plus `dueDateFrom` / `dueDateTo` range support and validation rejecting inverted ranges.
2. **Nullable `PATCH` Fields Rejected by Validator:** While the service layer intentionally handled `dueDate: null` and `assigneeId: null` to clear optional fields, the initial `express-validator` rules used `.optional()` instead of `.optional({ values: "null" })`, causing valid clear requests to fail with `400`. Updated the validator and added an automated test to verify clearing with `null`.
3. **Pagination String-to-Number Conversion & Runtime Import:** AI review flagged converting string pagination parameters via `Number()`/`.toInt()` to prevent Prisma type errors, and the final audit caught `morgan` still imported at runtime in `src/app.js` even though it was listed in `devDependencies` and commented out.

## Independent Decisions
- Chose to return `404 Not Found` instead of `403 Forbidden` for unauthorized project access to prevent resource enumeration attacks.
- Structured centralized error handling middleware so Prisma errors and unexpected server failures do not expose stack traces or internal details to the client.
- Chose to allow past due dates (documented in `README.md`) so overdue or historical tasks can be logged and tracked.
