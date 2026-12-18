# Capstone Project Proposal: Campus Clubs API

## 1. Project Concept

The Campus Clubs API is a RESTful back-end application for managing student clubs on a college campus. Students can browse clubs, view upcoming club events, and request to join clubs. Club organizers can manage club details, schedule events, and review membership requests. Administrators manage user roles and have full control over all resources.

I chose this theme because student clubs are a familiar, practical domain with natural relationships between resources. Clubs host events, students belong to clubs through memberships, and role-based permissions fit the real roles found on a campus (student, organizer, and admin). It is also straightforward to model in Firestore, validate with Joi, and demonstrate clearly during milestones.

## 2. Scope and Functionality

### Core Resources and Data Models

The API manages three main Firestore collections beyond the Users resource handled by Firebase Authentication.

**Clubs (`clubs` collection)**
- `id` (string): Firestore document ID
- `name` (string, required, 3 to 100 chars): Club name
- `description` (string, required, max 500 chars): Short overview of the club
- `category` (string, required): One of `academic`, `sports`, `arts`, `technology`, `social`, `other`
- `meetingLocation` (string, optional): Regular meeting room or building
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Events (`events` collection)**
- `id` (string): Firestore document ID
- `clubId` (string, required): ID of the club hosting the event (must reference an existing club)
- `title` (string, required, 3 to 100 chars): Event title
- `description` (string, required, max 500 chars): Event details
- `date` (Date, required, ISO future date): Scheduled event date and time
- `location` (string, required): Event location
- `capacity` (integer, required, 1 to 1000): Maximum number of attendees
- `status` (string, default `scheduled`): One of `scheduled`, `cancelled`, `completed`
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

**Memberships (`memberships` collection)**
- `id` (string): Firestore document ID
- `clubId` (string, required): ID of the club being joined (must reference an existing club)
- `userId` (string, required): Firebase UID of the student requesting membership
- `status` (string, default `pending`): One of `pending`, `active`, `rejected`
- `createdAt` (Date): Creation timestamp
- `updatedAt` (Date): Last update timestamp

### Planned Endpoints (`/api/v1`)

| Method | Path | Description | Allowed Roles (Milestone 3) |
| --- | --- | --- | --- |
| GET | `/health` | Health check status | Public |
| GET | `/clubs` | List clubs (supports `category`, `sortBy`, `order`) | student, organizer, admin |
| GET | `/clubs/:id` | Get a single club by ID | student, organizer, admin |
| POST | `/clubs` | Create a new club | organizer, admin |
| PUT | `/clubs/:id` | Update a club | organizer, admin |
| DELETE | `/clubs/:id` | Delete a club | admin |
| GET | `/events` | List events (supports `clubId`, `status`, `sortBy`, `order`) | student, organizer, admin |
| GET | `/events/:id` | Get a single event by ID | student, organizer, admin |
| POST | `/events` | Create a new event for a club | organizer, admin |
| PUT | `/events/:id` | Update an event | organizer, admin |
| DELETE | `/events/:id` | Delete an event | organizer, admin |
| GET | `/memberships` | List memberships (supports `clubId`, `status`) | organizer, admin |
| GET | `/memberships/:id` | Get a membership by ID | organizer, admin |
| POST | `/memberships` | Request to join a club | student, organizer, admin |
| PUT | `/memberships/:id` | Approve or reject a membership | organizer, admin |
| DELETE | `/memberships/:id` | Remove a membership | admin |
| GET | `/users/:id` | Get user details from Firebase Auth | admin |
| POST | `/admin/setCustomClaims` | Assign a role (`student`, `organizer`, `admin`) | admin |

### User Roles

- `student`: Can view clubs and events, and submit a membership request to join a club.
- `organizer`: Can create and update clubs, manage events, and view or approve/reject memberships.
- `admin`: Has full access to all endpoints, including deleting clubs, deleting memberships, and assigning user roles.

## 3. Course Content Alignment

| Project Feature | Course Module Alignment |
| --- | --- |
| Express + TypeScript setup, health endpoint, Jest tests, GitHub Actions CI | Module 1 |
| Layered architecture (Routes, Controllers, Services, Repository) and RESTful CRUD | Module 2 |
| Firebase Firestore integration, generic repository pattern, Joi validation middleware | Module 3 |
| Firebase Authentication, custom claims RBAC, custom error classes, global error handler, Morgan logging | Module 4 |
| Environment config with `dotenv`, custom Helmet and CORS configs, OpenAPI/Swagger UI, GitHub Pages docs, `SECURITY.md` | Module 5 |

### New Component and Areas Requiring Approval

- **New Back-End Component (`express-rate-limit`):** Selected from the capstone suggested components list to protect endpoints from abuse and excessive traffic.
  - **Milestone 2:** Add a global rate limiter on `/api/v1` returning a standard `429 Too Many Requests` JSON error response, with unit tests verifying limit enforcement.
  - **Milestone 3:** Add a stricter rate limiter on write endpoints (`POST`, `PUT`, `DELETE`) configured through environment variables (`RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`), documented in Swagger and `SECURITY.md`.
- **Outside Course Scope:** All other technologies stay strictly within the required course stack (Node.js, TypeScript, Express, Firebase Firestore and Auth, Jest, Joi, Swagger/OpenAPI, Helmet, CORS, dotenv, Morgan). No alternative stack approvals are needed.

## 4. GitHub Project Setup and Workflow

- **Repository:** https://github.com/wonderofrrc/COMP-3018-Backend-Capstone
- **Project Board:** https://github.com/users/wonderofrrc/projects/1

### Git Workflow (Simplified Atlassian)

- `main`: Holds polished, milestone-ready code merged from `development` at the end of each milestone.
- `development`: Ongoing integration branch for completed features.
- `feature/<issue-number>-<short-name>`: Each GitHub issue is worked on in its own feature branch, then merged into `development` through a pull request referencing `Closes #<issue-number>`.

### Milestones Planned on the Board

- **Proposal:** Repo setup, project board, issues, and `PROPOSAL.md` (#1 to #4)
- **Milestone 1:** Base app, CI, env/Firebase, error handling, Firestore repository, CRUD for Clubs/Events/Memberships, Helmet/CORS, initial Swagger docs, 65% Jest coverage, and `new-component-plan.md` (#5 to #16)
- **Milestone 2:** Global `express-rate-limit` integration, business rule refinement, and Week 3 sprint demo (#17 to #19)
- **Milestone 3:** Firebase auth and RBAC, filtering/sorting, stricter write rate limits, complete Swagger + GitHub Pages docs, README + `SECURITY.md`, TSDoc/ESLint pass, and expanded test coverage (#20 to #27)
- **Final Demo:** 5 minute screen-recorded demonstration covering CRUD, rate limiting, test coverage, and course alignment (#28)
