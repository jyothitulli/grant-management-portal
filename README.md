# Grant Management Portal

A secure, multi-user backend API for managing grant applications, built to demonstrate **Role-Based Access Control (RBAC)**, **OAuth 2.0** authentication, and a clean **MVC** architecture — fully containerized with Docker.

## Tech Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js 20 + Express |
| Database | PostgreSQL 16 (via Sequelize ORM) |
| Cache | Redis 7 |
| Auth | JWT (local) + OAuth 2.0 (Google) |
| Testing | Jest + Supertest |
| Containerization | Docker + Docker Compose (multi-stage build) |

## Architecture (MVC)

```
src/
├── models/        # Sequelize models + associations (the "M")
├── controllers/    # Request handlers (the "C")
├── routes/         # Express routers wiring URLs → middleware → controllers
├── services/       # Business logic layer used by controllers
├── middleware/      # authenticate (JWT) + authorize (RBAC)
├── config/          # DB/Redis connections, migrate.js, seed.js
└── app.js / server.js
```
The JSON responses returned by controllers act as the "View" layer for this REST API.

## Roles & Permissions

| Action | ADMIN | GRANTOR | GRANTEE |
|---|---|---|---|
| Create grant | ❌ | ✅ | ❌ |
| List / view grants | ✅ | ✅ | ✅ |
| Update own grant | ❌ | ✅ (owner only) | ❌ |
| Delete grant | ✅ | ✅ (owner only) | ❌ |
| Apply to a grant | ❌ | ❌ | ✅ |
| View applications for own grant | ❌ | ✅ (owner only) | ❌ |
| Assign roles to users | ✅ | ❌ | ❌ |

## Getting Started

### Prerequisites
- Docker & Docker Compose installed.

### 1. Configure environment
```bash
cp .env.example .env
# Edit .env and fill in real OAUTH_CLIENT_ID / OAUTH_CLIENT_SECRET if testing Google login
```

### 2. Start everything with one command
```bash
docker-compose up --build
```
This spins up three services — `app`, `db` (Postgres), and `cache` (Redis) — each with health checks. The `app` container waits for `db` and `cache` to report healthy, then automatically runs migrations and seeds the database (roles + a default ADMIN user) before starting the server.

The API will be available at `http://localhost:3000`.

**Default seeded admin:** `admin@grantportal.com` / `ChangeMe123!` (see `.env` to change).

### 3. Verify it's running
```bash
curl http://localhost:3000/health
# {"status":"ok"}
```

## Running Tests Locally (without Docker)

```bash
npm install
npm run test:coverage
```
This requires a reachable Postgres instance matching your `.env` — easiest is to run `docker-compose up db cache -d` first, then run tests against `localhost`.

Coverage report is generated at `coverage/lcov-report/index.html`. Target: **≥70% statement coverage**.

## API Reference

### Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | none | Register with email/password |
| POST | `/api/auth/login` | none | Log in, returns `{ accessToken }` |
| GET | `/api/auth/google` | none | Redirects to Google's OAuth consent screen |
| GET | `/api/auth/google/callback` | none | OAuth callback; exchanges code, issues JWT |

### Users (Admin)
| Method | Path | Role required | Description |
|---|---|---|---|
| POST | `/api/users/:userId/roles` | ADMIN | Assign a role to a user |

### Grants
| Method | Path | Role required | Description |
|---|---|---|---|
| POST | `/api/grants` | GRANTOR | Create a grant |
| GET | `/api/grants` | any authenticated | List all grants |
| GET | `/api/grants/:id` | any authenticated | Get one grant |
| PUT | `/api/grants/:id` | GRANTOR (owner) | Update a grant |
| DELETE | `/api/grants/:id` | GRANTOR (owner) or ADMIN | Delete a grant |
| POST | `/api/grants/:id/apply` | GRANTEE | Submit an application |
| GET | `/api/grants/:id/applications` | GRANTOR (owner) | View applications to your grant |

### Applications
| Method | Path | Role required | Description |
|---|---|---|---|
| GET | `/api/applications/:appId` | submitting GRANTEE or owning GRANTOR | View one application |

## Authentication Flow

1. **Local:** `POST /api/auth/register` → `POST /api/auth/login` → receive `accessToken`.
2. **OAuth 2.0:** Browser hits `GET /api/auth/google` → redirected to Google → user consents → Google redirects to `GET /api/auth/google/callback?code=...` → server exchanges the code for a token, fetches the profile, creates the user if new (default role `GRANTEE`), and returns a JWT.
3. For every subsequent request to a protected route, send the header:
   ```
   Authorization: Bearer <accessToken>
   ```

## JWT Payload Shape
```json
{
  "userId": "uuid",
  "roles": ["GRANTEE"],
  "iat": 1616239022,
  "exp": 1616242622
}
```

## Testing with Postman/curl

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"Secret123!"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"Secret123!"}'

# Use the returned accessToken
curl http://localhost:3000/api/grants \
  -H "Authorization: Bearer <accessToken>"
```

## Troubleshooting

- **App can't connect to the database:** Inside Docker, use the service name (`db`), not `localhost`, as the DB host — already configured via `DB_HOST=db` in `docker-compose.yml`.
- **Containers not healthy after 3 minutes:** run `docker-compose logs app` to inspect startup errors (often a missing/incorrect `.env` value).

## Project Planning

See [`PROJECT_PLAN.md`](./PROJECT_PLAN.md) for the Agile epics, user stories, and acceptance criteria that guided this build.
