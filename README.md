# Campus Clubs API

## Project Overview

Campus Clubs API is a REST API built with Express, TypeScript, and Firebase for managing student clubs, club events, and club memberships on campus.

It provides CRUD operations backed by Cloud Firestore, request validation with Joi, Firebase Authentication with role-based access control (`student`, `organizer`, `admin`), query parameter filtering and sorting, security middleware with Helmet and CORS, HTTP request logging with Morgan, and request rate limiting using `express-rate-limit`.

## Features

- Three core Firestore resources: **Clubs**, **Events**, and **Memberships**
- Firebase Authentication with ID token verification and custom claims RBAC (`student`, `organizer`, `admin`)
- Request validation with Joi for request bodies, path parameters, and query strings
- Query filtering and sorting on list endpoints (`GET /clubs`, `GET /events`, `GET /memberships`)
- Referential integrity checks (events and memberships require an existing club) and duplicate membership prevention (`409 Conflict`)
- Rate limiting with `express-rate-limit` (general API limit plus stricter limits on write routes configured via environment variables)
- Security headers with Helmet, allow-list CORS, centralized error handling, and Morgan logging
- OpenAPI 3.0 documentation served locally at `/api-docs` and published to GitHub Pages

## Installation

### Prerequisites

- Node.js 20.x or later
- npm
- A Firebase project with Authentication and Cloud Firestore enabled

### Setup Steps

1. Clone the repository:

```bash
git clone https://github.com/wonderofrrc/COMP-3018-Backend-Capstone.git
cd COMP-3018-Backend-Capstone
```

2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env` and fill in your values:

```bash
copy .env.example .env
```

Environment variables:

| Variable | Description | Example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment (`development` or `production`) | `development` |
| `PORT` | Port the Express server listens on | `3000` |
| `FIREBASE_PROJECT_ID` | Firebase project ID | `your-firebase-project-id` |
| `FIREBASE_CLIENT_EMAIL` | Firebase Admin service account email | `service@project.iam.gserviceaccount.com` |
| `FIREBASE_PRIVATE_KEY` | Firebase Admin service account private key | `"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"` |
| `ALLOWED_ORIGINS` | Comma-separated allowed CORS origins | `http://localhost:3000,http://localhost:5173` |
| `SWAGGER_SERVER_URL` | Base URL shown in OpenAPI docs | `http://localhost:3000/api/v1` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in milliseconds | `900000` |
| `RATE_LIMIT_MAX` | Maximum general API requests per IP per window | `100` |
| `WRITE_RATE_LIMIT_MAX` | Maximum write (`POST`, `PUT`, `DELETE`) requests per IP per window | `20` |

4. Start the server:

```bash
npm start
```

The API runs at `http://localhost:3000` by default.

## Scripts

- `npm start` runs the TypeScript server with `ts-node`
- `npm run build` compiles TypeScript to `dist/`
- `npm test` runs the Jest test suite
- `npm run test:coverage` runs Jest with code coverage reporting
- `npm run generate-docs` builds `openapi.json` and `docs/index.html`

## API Endpoints and Roles

All protected routes require an `Authorization: Bearer <firebase-id-token>` header.

| Method | Endpoint | Allowed Roles | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | Health check |
| `GET` | `/api/v1/clubs` | `student`, `organizer`, `admin` | List clubs (supports `category`, `sortBy`, `order`) |
| `POST` | `/api/v1/clubs` | `organizer`, `admin` | Create a club |
| `GET` | `/api/v1/clubs/:id` | `student`, `organizer`, `admin` | Get a club by ID |
| `PUT` | `/api/v1/clubs/:id` | `organizer`, `admin` | Update a club |
| `DELETE` | `/api/v1/clubs/:id` | `admin` | Delete a club |
| `GET` | `/api/v1/events` | `student`, `organizer`, `admin` | List events (supports `clubId`, `status`, `sortBy`, `order`) |
| `POST` | `/api/v1/events` | `organizer`, `admin` | Create an event |
| `GET` | `/api/v1/events/:id` | `student`, `organizer`, `admin` | Get an event by ID |
| `PUT` | `/api/v1/events/:id` | `organizer`, `admin` | Update an event |
| `DELETE` | `/api/v1/events/:id` | `organizer`, `admin` | Delete an event |
| `GET` | `/api/v1/memberships` | `organizer`, `admin` | List memberships (supports `clubId`, `status`) |
| `POST` | `/api/v1/memberships` | `student`, `organizer`, `admin` | Create a membership request |
| `GET` | `/api/v1/memberships/:id` | `organizer`, `admin` | Get a membership by ID |
| `PUT` | `/api/v1/memberships/:id` | `organizer`, `admin` | Update membership status |
| `DELETE` | `/api/v1/memberships/:id` | `admin` | Delete a membership |
| `GET` | `/api/v1/users/:id` | `admin` or same user | Get Firebase user details |
| `POST` | `/api/v1/admin/setCustomClaims` | `admin` | Assign custom role claims to a user |

## API Request Examples

### 1. Health check

```bash
curl --location "http://localhost:3000/api/v1/health"
```

Expected response:

```json
{
  "status": "OK",
  "uptime": 12.345,
  "timestamp": "2026-12-17T18:00:00.000Z",
  "version": "1.0.0"
}
```

### 2. List clubs with filtering and sorting

```bash
curl --location "http://localhost:3000/api/v1/clubs?category=technology&sortBy=name&order=asc" \
  --header "Authorization: Bearer <YOUR_FIREBASE_ID_TOKEN>"
```

Expected response:

```json
{
  "status": "success",
  "data": [
    {
      "id": "club1",
      "name": "Coding Club",
      "description": "Weekly coding sessions",
      "category": "technology",
      "meetingLocation": "Room 204",
      "createdAt": "2026-12-17T18:00:00.000Z",
      "updatedAt": "2026-12-17T18:00:00.000Z"
    }
  ],
  "message": "Clubs retrieved"
}
```

### 3. Create a club

```bash
curl --location "http://localhost:3000/api/v1/clubs" \
  --header "Content-Type: application/json" \
  --header "Authorization: Bearer <YOUR_FIREBASE_ID_TOKEN>" \
  --data '{"name":"Chess Club","description":"Weekly campus chess matches","category":"social","meetingLocation":"Room 201"}'
```

Expected response (`201 Created`):

```json
{
  "status": "success",
  "data": {
    "id": "club2",
    "name": "Chess Club",
    "description": "Weekly campus chess matches",
    "category": "social",
    "meetingLocation": "Room 201",
    "createdAt": "2026-12-17T18:05:00.000Z",
    "updatedAt": "2026-12-17T18:05:00.000Z"
  },
  "message": "Club created"
}
```

## Documentation and Security

- Local Swagger UI: `http://localhost:3000/api-docs`
- Published API Documentation (GitHub Pages): `https://wonderofrrc.github.io/COMP-3018-Backend-Capstone/`
- Security details (Helmet, CORS, Auth/RBAC, Rate Limiting): see [SECURITY.md](./SECURITY.md)
