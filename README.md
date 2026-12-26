# 🚀 TaskForge API

**A RESTful backend API for collaborative project and task management.**

TaskForge is a team collaboration and task management backend that enables users to create projects, collaborate with team members, assign tasks, and track project progress through structured workflows and analytics.

Built with Node.js, Express.js, PostgreSQL, and Prisma, it provides secure authentication, role-based access control, advanced task management, and project-level insights.

---

## ✨ Features

### 🔐 Authentication & Authorization
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected API endpoints.
- Role-based access control.

### 📁 Project Management
- Create and manage projects.
- Retrieve projects associated with the authenticated user.
- Add team members to projects.
- View detailed project information.
- Restrict project operations based on user roles.

### ✅ Task Management
- Create, update, and delete tasks.
- Assign tasks to project members.
- Manage task statuses and priorities.
- Automatically maintain task completion timestamps.
- Enforce task ownership and project membership rules.

### 🔍 Advanced Task Querying
- Pagination and configurable page limits (default `10`, max `50`).
- Filter tasks by status.
- Filter tasks by priority.
- Filter tasks by assignee.
- Filter tasks by specific due date or due date range (`dueDateFrom` / `dueDateTo`).
- Sort tasks by `createdAt` or `dueDate` (`ASC` / `DESC`, case-insensitive).

### 📊 Project Analytics
- Project-level task summaries.
- Task statistics grouped by status.
- Task statistics grouped by priority.
- Track overall project progress.

### 🛡️ Security & Reliability
- Input validation using express-validator.
- Centralized error handling.
- Authentication and authorization middleware.
- Consistent API response structures.
- Database-backed data integrity.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| PostgreSQL | Relational database |
| Supabase | Database hosting |
| Prisma ORM | Database access and migrations |
| JWT | Authentication |
| bcrypt | Password hashing |
| express-validator | Request validation |
| Jest | Automated testing |
| Supertest | API integration testing |
| Swagger / OpenAPI | API documentation |

---

## 📂 Project Structure

```text
TaskForge/
│
├── src/
│   ├── config/
│   │   ├── prisma.js
│   │   └── swagger.js
│   │
│   ├── controllers/
│   │
│   ├── middlewares/
│   │
│   ├── routes/
│   │
│   ├── services/
│   │
│   ├── validators/
│   │
│   ├── utils/
│   │
│   ├── app.js
│   └── server.js
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── tests/
│
├── .env.example
├── .gitignore
├── AI_USAGE.md
├── jest.config.js
├── package.json
├── prisma7.config.ts
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js 24 LTS recommended (Prisma also supports Node 20.19+ and 22.12+ on those release lines)
- npm
- PostgreSQL database or Supabase account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/chaitanyamore003/taskforge-api.git

cd taskforge-api
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` in the root directory. Create an empty PostgreSQL database named `taskforge` using a role that can create tables in it. Set `DATABASE_URL` to the connection string for that database, for example `postgresql://USER:PASSWORD@localhost:5432/taskforge`. Replace the placeholders and use a unique, randomly generated JWT secret.

```env
PORT=3000
CLIENT_URL=http://localhost:3000

DATABASE_URL="your-postgresql-connection-string"

JWT_SECRET_KEY="your-secret-key"
JWT_EXPIRES_IN="1d"
```

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (defaults to `3000`). |
| `CLIENT_URL` | No | Allowed CORS origin for browser clients (e.g., `http://localhost:3000`). |
| `DATABASE_URL` | Yes | PostgreSQL connection string (local PostgreSQL or Supabase). |
| `JWT_SECRET_KEY` | Yes | Secret used to sign and verify JWT access tokens. |
| `JWT_EXPIRES_IN` | Yes | JWT expiration duration (e.g., `1d`). |

Refer to `.env.example` for the complete template.

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Run Database Migrations

This project uses Prisma 7 with `prisma7.config.ts` (automatically loaded by Prisma CLI).

For a clean reproducible setup:

```bash
npx prisma migrate deploy
```

For local development when modifying `prisma/schema.prisma`:

```bash
npx prisma migrate dev
```

### 6. Start the Development Server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:3000
```

Use `npm start` to start the server without the development watcher. Check `GET /api/health` for a 200 response. If you change the port, update the development server URL in `src/config/swagger.js` before trying requests from Swagger UI.

### Try a protected request

Open [Swagger UI](http://localhost:3000/api-docs/). Register with a name, email and password of at least eight characters. Log in with the same email and password, copy `data.token` and paste the token into **Authorize**. Swagger supplies the Bearer prefix.

Create a project with `{"name":"Website Redesign"}`. Copy its `data.id` into the project ID field and create a task with `{"title":"Write API documentation","priority":"HIGH"}`. List tasks with `priority=HIGH` to check the result. Sending that request without a token returns HTTP 401.

---

## 📡 API Reference

All endpoints are organized under the `/api` prefix.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate and receive JWT |

### Projects

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects` | Create a project |
| GET | `/api/projects` | Retrieve user's projects |
| GET | `/api/projects/:projectId` | Get project details |
| POST | `/api/projects/:projectId/members` | Add a project member |
| DELETE | `/api/projects/:projectId` | Delete a project |
| GET | `/api/projects/:projectId/summary` | Retrieve project analytics |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects/:projectId/tasks` | Create a task |
| GET | `/api/projects/:projectId/tasks` | Retrieve project tasks |
| PATCH | `/api/tasks/:taskId` | Update a task |
| DELETE | `/api/tasks/:taskId` | Delete a task |

### Task Query Parameters

The task listing endpoint supports advanced querying:

```http
GET /api/projects/:projectId/tasks?page=1&limit=10&status=TODO&priority=HIGH&assigneeId=USER_ID&dueDateFrom=2026-12-01&dueDateTo=2026-12-31&sortBy=createdAt&sortOrder=DESC
```

Supported parameters:

| Parameter | Description |
|---|---|
| `page` | Page number (integer `>= 1`, default: `1`). |
| `limit` | Number of records per page (integer `1`–`50`, default: `10`). |
| `status` | Filter by task status (`TODO`, `IN_PROGRESS`, `DONE`). |
| `priority` | Filter by task priority (`LOW`, `MEDIUM`, `HIGH`). |
| `assigneeId` | Filter by assigned user UUID. |
| `dueDate` | Filter tasks due on a specific UTC date (ISO-8601 date or datetime). |
| `dueDateFrom` | Filter tasks due on or after this ISO-8601 date or datetime. |
| `dueDateTo` | Filter tasks due on or before this ISO-8601 date or datetime. |
| `sortBy` | Field used for sorting (`createdAt` or `dueDate`, default: `createdAt`). |
| `sortOrder` | Sorting direction (`ASC` or `DESC`, case-insensitive, default: `DESC`). |

### Error Response Format

All error responses return a consistent JSON shape containing both a structured `error` object and top-level fields:

```json
{
  "success": false,
  "message": "Assignee is not a member of this project",
  "error": {
    "code": "ASSIGNEE_NOT_MEMBER",
    "message": "Assignee is not a member of this project"
  }
}
```

Validation errors (`400`) also include an `errors` array detailing each invalid field and message.

---

## 📖 API Documentation

TaskForge provides interactive API documentation through Swagger UI using the OpenAPI specification.

Once the development server is running, visit:

```text
http://localhost:3000/api-docs
```

Swagger UI allows developers to:
- Explore available API endpoints.
- Understand request parameters and response structures.
- Test API endpoints directly from the browser.
- Authorize requests using JWT Bearer authentication.

---

## 🧪 Testing

TaskForge uses Jest and Supertest for automated testing.

Run the complete test suite:

```bash
npm test
```

Jest starts a temporary local PostgreSQL server using `embedded-postgres`. Each suite gets its own database with the SQL migrations applied. Jest removes the cluster after the run. No Supabase credentials, Docker, or `.env.test` file are required.

The test suite covers health checks, registration, duplicate email rejection, login success/failure, task creation and validation, invalid assignee rejection, null field clearing, `completedAt` lifecycle transitions, filtering (status, priority, assignee, due date and due date range), sorting, pagination limits, project summary analytics, authorization rules, and error handling (missing token, invalid UUID, invalid pagination, malformed JSON).

---

## 🔒 Authorization Model

TaskForge implements role-based access control to ensure that project resources are accessed only by authorized users.

- **Project Owners:** Manage projects and control project membership.
- **Project Members:** Collaborate on projects and perform permitted task operations.

The owner and the task creator can delete a task. Any project member can edit it. The service sets `completedAt` when a task enters `DONE`, preserves it through edits while the task stays done, and clears it on reopening.

Access to protected resources requires a valid JWT.

---

## 📌 Assumptions

- **API Prefix:** All REST endpoints are mounted under `/api` (e.g., `/api/auth/register`, `/api/projects`) to separate API routes from documentation (`/api-docs`).
- **Past Due Dates:** Past due dates are **allowed** on task creation and updates so teams can backfill, log, or track overdue tasks. Due dates must still be valid strict ISO-8601 dates or datetimes.
- **Optional Task Fields:** `priority` (defaults to `MEDIUM`), `status` (defaults to `TODO`), `description`, `dueDate`, and `assigneeId` are optional on creation so tasks can be captured quickly and refined later via `PATCH`.
- **Clearing Optional Fields:** Sending `null` for `description`, `dueDate`, or `assigneeId` in `PATCH /api/tasks/:taskId` clears the value.
- **Anti-Enumeration Status Codes:** Non-members accessing a project, its tasks, or its summary — and non-owners attempting owner-only project actions — receive `404 Not Found` instead of `403 Forbidden` to avoid leaking whether a project ID exists. Assigning a task to a non-member returns `404` with `error.code: "ASSIGNEE_NOT_MEMBER"`. Unauthorized task deletion (by a non-owner, non-creator project member) returns `403 Forbidden`.
- **Password Policy:** Minimum 8 characters (matching the assignment baseline); emails are trimmed and compared case-insensitively.
- **Date Filtering Timezone:** Date-only filters (`YYYY-MM-DD`) for `dueDate`, `dueDateFrom`, and `dueDateTo` are evaluated as UTC day boundaries (`00:00:00.000Z` to `23:59:59.999Z`).

---

## ⚠️ Known Limitations

- **No Refresh Tokens / Revocation / Rate Limiting:** Authentication uses stateless JWTs only; there is no token blacklist, refresh token flow, or request rate limiting.
- **No Audit Log or Notifications:** Task updates overwrite fields directly without keeping a change history table or sending notifications.
- **No Secondary Task Indexes:** Only the primary keys and unique `User.email` index are defined; adding composite indexes on `Task(projectId, status)`, `Task(projectId, priority)`, and `Task(projectId, dueDate)` would improve query performance at larger scale.
- **No Containerization / CI Pipeline Yet:** Docker Compose and a GitHub Actions workflow are not currently included.

---

## 🗺️ Future Improvements

Potential enhancements include:

- Real-time task updates using WebSockets.
- Email notifications and activity tracking.
- Task deadlines and reminders.
- File attachments.
- More advanced project analytics.
- Docker-based deployment.
- CI/CD integration.

---

## 📄 License

This project is licensed under the ISC License.

---

**TaskForge API** — Building a structured foundation for better team collaboration and project management.
