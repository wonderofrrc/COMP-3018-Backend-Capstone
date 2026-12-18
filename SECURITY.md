# Security Configuration

This document explains the security controls used by the Campus Clubs API, including Helmet.js headers, CORS policy, Firebase Authentication and RBAC, and `express-rate-limit` rate limiting.

## Helmet.js Configuration

### Configuration Applied

```ts
return helmet({
    contentSecurityPolicy: false,
    hidePoweredBy: true,
    noSniff: true,
    ieNoOpen: true,
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
    },
    frameguard: {
        action: "deny",
    },
    referrerPolicy: {
        policy: "no-referrer",
    },
});
```

### Justification

1. `contentSecurityPolicy: false` - This API returns JSON responses and serves Swagger UI at `/api-docs`. Helmet's default CSP blocks inline scripts needed by Swagger UI.
2. `hidePoweredBy: true` - Removes the `X-Powered-By` header so responses do not advertise Express.
3. `noSniff: true` - Sets `X-Content-Type-Options: nosniff` so browsers do not guess a different MIME type.
4. `ieNoOpen: true` - Sets `X-Download-Options: noopen` for legacy Internet Explorer download handling.
5. `hsts` (`maxAge: 31536000`, `includeSubDomains: true`, `preload: true`) - Sets `Strict-Transport-Security` so HTTPS clients continue using HTTPS for one year across subdomains.
6. `frameguard` (`action: "deny"`) - Sets `X-Frame-Options: DENY` to prevent clickjacking in iframes.
7. `referrerPolicy` (`policy: "no-referrer"`) - Prevents leaking referrer URLs when following links.

### Sources

1. Helmet.js Documentation: https://helmetjs.github.io/
2. OWASP Secure Headers Project: https://owasp.org/www-project-secure-headers/
3. MDN Strict-Transport-Security: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security

## CORS Configuration

### Configuration Applied

```ts
return {
    origin: allowedOrigins,
    credentials: false,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
};
```

`allowedOrigins` is loaded from the `ALLOWED_ORIGINS` environment variable (a comma-separated list).

### Justification

1. Explicit `origin` allow list - Only configured frontend URLs receive `Access-Control-Allow-Origin` instead of allowing `*`.
2. `credentials: false` - Authentication uses Bearer tokens in the `Authorization` header rather than cookies.
3. Limited `methods` and `allowedHeaders` - Matches only the HTTP methods and headers required by the API.
4. `maxAge: 86400` - Lets browsers cache preflight responses for 24 hours to reduce unnecessary `OPTIONS` requests.

### Sources

1. MDN CORS: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
2. Express `cors` middleware documentation: https://expressjs.com/en/resources/middleware/cors.html

## Authentication and Role-Based Access Control

- All resource routes require a valid Firebase ID token in the `Authorization: Bearer <token>` header, verified by `authenticate` middleware (`src/api/v1/middleware/authenticate.ts`).
- Role checks are enforced by `isAuthorized` middleware (`src/api/v1/middleware/authorize.ts`) using Firebase custom claims (`student`, `organizer`, `admin`).
- Missing or invalid tokens return `401 Unauthorized`. Valid tokens without the required role return `403 Forbidden`.
- Only `admin` users can delete clubs, delete memberships, or assign roles through `POST /api/v1/admin/setCustomClaims`.

## Rate Limiting (`express-rate-limit`)

To protect the API from abuse and brute-force requests, `express-rate-limit` is configured in `src/api/v1/middleware/rateLimiter.ts` with two tiers:

1. **General API Limiter (`apiLimiter`)** - Mounted on `/api/v1`, allowing `RATE_LIMIT_MAX` requests (default `100`) per IP per `RATE_LIMIT_WINDOW_MS` window (default `900000` ms / 15 minutes).
2. **Write Route Limiter (`writeLimiter`)** - Applied to all `POST`, `PUT`, and `DELETE` endpoints on clubs, events, memberships, and admin claims, allowing `WRITE_RATE_LIMIT_MAX` requests (default `20`) per IP per window.

Both limiters send standard `RateLimit-*` headers (`standardHeaders: true`, `legacyHeaders: false`) and return a consistent `429 Too Many Requests` JSON error with code `RATE_LIMIT_EXCEEDED` when exceeded.

### Sources

1. `express-rate-limit` Documentation: https://express-rate-limit.mintlify.app/
2. OWASP API Security Top 10 (API4 Unrestricted Resource Consumption): https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/
