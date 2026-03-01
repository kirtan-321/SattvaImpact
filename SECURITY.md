# Security Standards

- **Helmet**: Security headers (CSP in production, X-Frame-Options, etc.); applied in `main.ts`.
- **CORS**: Allowed origins from `FRONTEND_URL` (comma-separated), credentials, explicit methods/headers; configured in `main.ts`.
- **Global validation pipe**: `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, `transform`; `disableErrorMessages` in production. All DTOs use class-validator.
- **Bcrypt**: Password hashing (12 rounds) in auth service; no plaintext storage.
- **JWT**: Access (short-lived) + refresh tokens; refresh uses separate secret; issued and validated via strategies.
- **Cookies**: Access/refresh tokens in HttpOnly cookies; `secure` in production; `sameSite: strict` in production, `lax` in dev; `clearCookie` uses same options.
- **Global exception filter**: `AllExceptionsFilter`; stack traces only in non-production.
- Rate limiting (to be added).
- Audit logging required.
- All protected routes require guards.