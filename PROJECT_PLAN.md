# Project Plan — Grant Management Portal

This document outlines the project's scope using Agile epics and user stories, each with concrete acceptance criteria, to guide implementation and serve as a roadmap.

---

## Epic 1: User Authentication

### User Story 1.1
**As a** new user, **I want to** sign up with my Google account **so that** I don't have to remember another password.

**Acceptance Criteria:**
- ✓ A `GET /api/auth/google` endpoint redirects the user to Google's OAuth 2.0 consent screen.
- ✓ Clicking through the consent screen returns control to `GET /api/auth/google/callback` with an authorization code.
- ✓ On first login, a new user record is created in the database with the GRANTEE role by default.
- ✓ The user is issued a JWT containing their `userId` and `roles`.

### User Story 1.2
**As a** returning user, **I want to** log in with my email and password **so that** I can access my dashboard without using a third-party provider.

**Acceptance Criteria:**
- ✓ `POST /api/auth/login` accepts `email` and `password` and returns a `200` with an `accessToken` on success.
- ✓ Invalid credentials return a `401 Unauthorized` without leaking whether the email exists.
- ✓ Passwords are never stored or returned in plaintext; only bcrypt hashes are persisted.

---

## Epic 2: Role-Based Access Control

### User Story 2.1
**As an** ADMIN, **I want to** assign roles to any user **so that** I can promote a GRANTEE to a GRANTOR when an organization signs up to offer grants.

**Acceptance Criteria:**
- ✓ `POST /api/users/{userId}/roles` is accessible only to users with the ADMIN role.
- ✓ Calling it with a valid `roleName` creates a new row in `user_roles` linking the target user to that role.
- ✓ Non-admin callers receive a `403 Forbidden`.

### User Story 2.2
**As a** developer maintaining this API, **I want to** enforce role checks centrally via middleware **so that** every protected route consistently rejects unauthorized access.

**Acceptance Criteria:**
- ✓ Requests to protected routes without a JWT return `401 Unauthorized`.
- ✓ Requests with a valid JWT but an insufficient role return `403 Forbidden`.
- ✓ The same `authorize(...)` middleware factory is reused across all route files (grants, applications, users) with no duplicated logic.

---

## Epic 3: Grant Management

### User Story 3.1
**As a** GRANTOR, **I want to** create, update, and delete my own grants **so that** I can manage funding opportunities I'm offering without affecting other grantors' postings.

**Acceptance Criteria:**
- ✓ `POST /api/grants` creates a grant owned by the authenticated GRANTOR.
- ✓ `PUT /api/grants/{id}` succeeds only when the requester is the grant's owner; otherwise returns `403`.
- ✓ `DELETE /api/grants/{id}` succeeds for the owning GRANTOR or any ADMIN; otherwise returns `403`.

### User Story 3.2
**As a** GRANTEE, **I want to** browse all available grants **so that** I can find funding opportunities relevant to me.

**Acceptance Criteria:**
- ✓ `GET /api/grants` returns a list of all grants to any authenticated user (GRANTEE, GRANTOR, or ADMIN).
- ✓ `GET /api/grants/{id}` returns the full detail of a single grant, including the grantor's public info.

---

## Epic 4: Application Submission

### User Story 4.1
**As a** GRANTEE, **I want to** submit a proposal to a grant **so that** I can be considered for funding.

**Acceptance Criteria:**
- ✓ `POST /api/grants/{id}/apply` creates an Application record linking the grantee to the grant, with status `submitted`.
- ✓ Only users with the GRANTEE role can call this endpoint; GRANTORS and ADMINs receive `403`.
- ✓ A missing `proposal` field returns `400 Bad Request`.

### User Story 4.2
**As a** GRANTOR, **I want to** view all applications submitted to my grants **so that** I can review proposals and make funding decisions.

**Acceptance Criteria:**
- ✓ `GET /api/grants/{id}/applications` returns all applications for that grant only to the GRANTOR who owns it.
- ✓ A different GRANTOR requesting the same endpoint receives `403`.
- ✓ `GET /api/applications/{appId}` is accessible to either the submitting GRANTEE or the owning GRANTOR, and `403` for anyone else.

---

## Definition of Done

For each story above, the feature is considered done when:
1. The endpoint is implemented following the MVC separation (Controller → Service → Model).
2. RBAC middleware is applied with the correct role restrictions.
3. Integration tests cover the success path, the unauthorized (401) path, and the forbidden (403) path.
4. The behavior is documented in the README.
