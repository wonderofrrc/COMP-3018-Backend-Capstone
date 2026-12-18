# New Component Research and Implementation Plan

## Chosen Component: `express-rate-limit`

For my researched back-end component, I have chosen **`express-rate-limit`**, an Express middleware package that limits repeated HTTP requests from the same client IP address within a fixed time window.

## Why This Component Fits the Campus Clubs API

1. **Protects Firestore Quotas:** Every `GET`, `POST`, `PUT`, and `DELETE` call reads from or writes to Firebase Firestore. Without rate limiting, a buggy front-end loop or a spammer could quickly exhaust Firestore free-tier quotas.
2. **Prevents Spam on Write Routes:** Students can submit club membership requests and organizers can create events. Rate limiting stops automated flooding of `POST /api/v1/memberships` or `POST /api/v1/events`.
3. **Complements Course Security:** In Module 5 we added Helmet (security headers) and CORS (origin restrictions). Rate limiting adds a third practical layer by addressing OWASP API4 (Unrestricted Resource Consumption).
4. **Simple to Test and Demo:** It integrates cleanly as standard Express middleware, exposes `RateLimit-*` response headers, and can be verified in automated Jest/Supertest tests and live Postman demos.

## Other Options Considered

- **In-Memory Caching for Firestore:** Useful for speeding up repeated `GET /clubs` reads, but cache invalidation across `POST`/`PUT`/`DELETE` adds complexity and does not protect write endpoints from abuse.
- **`node-cron` Scheduled Tasks:** Useful for periodic cleanup of past events, but harder to demonstrate live in a 5-minute sprint demo compared to an interactive `429 Too Many Requests` response.

`express-rate-limit` delivers the clearest practical security value while staying well scoped for Milestones 2 and 3.

## Integration Plan

### Milestone 2 (Issue #17): Basic Global Rate Limiting

1. Install `express-rate-limit` via `npm install express-rate-limit`.
2. Create `src/api/v1/middleware/rateLimiter.ts` exporting a global API rate limiter (`apiLimiter`):
   - Default window: 15 minutes (`900000` ms)
   - Default max requests: `100` requests per IP per window
   - Enable `standardHeaders: true` and `legacyHeaders: false` so clients receive `RateLimit-*` headers
   - Custom `handler` returning HTTP `429 Too Many Requests` using our existing `errorResponse("Too many requests, please try again later", "RATE_LIMIT_EXCEEDED")` helper so error responses stay consistent across the API
3. Apply `apiLimiter` to `/api/v1` in `src/app.ts` after Helmet and CORS and before route handlers.
4. Add unit/integration tests in `test/rateLimiter.test.ts` verifying:
   - Normal requests succeed and include rate limit headers
   - Requests exceeding the limit return `429` with code `RATE_LIMIT_EXCEEDED`

### Milestone 3 (Issue #23): Advanced Configuration and Per-Route Limits

1. Read rate limit settings from environment variables (`RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`) with safe defaults so limits can be tuned per environment without code changes.
2. Add a stricter `writeLimiter` middleware (for example, 20 requests per 15 minutes) applied to write operations (`POST`, `PUT`, `DELETE`) on clubs, events, and memberships.
3. Document `429 Too Many Requests` responses in OpenAPI/Swagger annotations.
4. Document the rate limiting configuration and rationale in `SECURITY.md`.
5. Expand `test/rateLimiter.test.ts` to cover both the global and write limiters.

## Potential Challenges

- **Jest Test Isolation:** Rate limiters track request counts per IP in memory. If tests share one Express app instance with a low limit, later tests could fail with `429`. Solution: keep a factory function (`createRateLimiter(options)`) so tests can test a tight limit (like max 2) on a small test app without affecting the rest of the test suite.
- **Reverse Proxies:** In cloud hosting, `app.set("trust proxy", 1)` may be needed so `req.ip` reflects the real client IP instead of the proxy IP.

## References

1. `express-rate-limit` Documentation - https://express-rate-limit.mintlify.app/overview
2. OWASP API Security Top 10 (API4: Unrestricted Resource Consumption) - https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/
3. MDN HTTP 429 Too Many Requests - https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429
