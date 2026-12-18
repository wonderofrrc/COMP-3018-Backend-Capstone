# Week 3 Sprint Demo Outline (5 to 8 Minutes)

## 1. Current Progress (2 minutes)
- Layered Express + TypeScript architecture (Routes, Controllers, Services, Firestore Repository)
- Full CRUD with Joi validation and global error handling for all 3 resources:
  - Clubs (`/api/v1/clubs`)
  - Events (`/api/v1/events`) with club existence validation
  - Memberships (`/api/v1/memberships`) with club existence and duplicate prevention
- Helmet and CORS security headers configured
- Initial Swagger UI docs live at `http://localhost:3000/api/v1` (`/api-docs`)

## 2. Live Demo Flow (2 to 3 minutes)
1. Start the server with `npm start` and open `http://localhost:3000/api-docs`.
2. Show `GET /api/v1/health` and point out `RateLimit-Limit` and `RateLimit-Remaining` headers.
3. Demo CRUD in Postman or Swagger:
   - `POST /api/v1/clubs` to create a club
   - `POST /api/v1/events` linked to that `clubId`
   - `POST /api/v1/memberships` once (201) and a second time with the same user and club (409 `DUPLICATE_MEMBERSHIP`)
4. Run `npm run test:coverage` to show all 58 unit/route tests passing above the 65% coverage threshold, including the `429 RATE_LIMIT_EXCEEDED` test.

## 3. New Component Highlights (`express-rate-limit`) (1 to 2 minutes)
- **Purpose:** Protects Firestore quotas and stops spam on club/event/membership endpoints.
- **Progress:** Global `/api/v1` rate limiter is active, returning standardized `429 Too Many Requests` JSON errors using `errorResponse`.
- **Challenge Solved:** In-memory IP counters can break Jest tests if shared across suites. Using a `createRateLimiter(windowMs, max)` factory lets tests verify low limits in isolation without tripping other test suites.

## 4. Next Steps for Milestone 3 (1 minute)
- Add Firebase Authentication middleware (`authenticate`) and role-based access (`student`, `organizer`, `admin`) via custom claims (#20, #21).
- Add Joi-validated filtering and sorting query parameters on list routes (#22).
- Add stricter environment-configured rate limits for write routes (`POST`, `PUT`, `DELETE`) (#23).
- Complete Swagger docs with Bearer auth and deploy static docs to GitHub Pages (#24).
- Finalize `README.md`, `SECURITY.md`, TSDoc pass, and expanded test coverage (#25 to #27).
