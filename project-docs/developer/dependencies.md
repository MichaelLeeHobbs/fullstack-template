# Dependency Documentation

Complete reference of every dependency across all workspaces, with explanations of what each package does and why it's included.

---

## Root (`package.json`)

Root-level tooling shared across the entire monorepo.

### devDependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@eslint/js` | 10.0.1 | ESLint core JavaScript rules for the flat config format |
| `eslint` | 10.16.0 | JavaScript/TypeScript linter — enforces code quality and consistency |
| `eslint-plugin-jsx-a11y` | ^6.10.2 | Accessibility lint rules for JSX (ARIA roles, alt text, focus management) |
| `eslint-plugin-react-hooks` | ^7.1.1 | Enforces React Hooks rules (dependency arrays, call order) |
| `prettier` | 3.10.2 | Opinionated code formatter — handles all formatting so ESLint focuses on logic |
| `typescript` | 6.0.3 | TypeScript compiler — provides static type checking across all packages |
| `typescript-eslint` | 8.74.0 | Monorepo package that coordinates the TS-ESLint parser and plugin versions |

---

## API (`apps/api/package.json`)

Express backend with Drizzle ORM, PostgreSQL, and background job processing.

### dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@aws-sdk/client-s3` | 3.1184.0 | S3-compatible object storage client — used with RustFS locally for file uploads |
| `@aws-sdk/client-ses` | 3.1184.0 | AWS Simple Email Service client — sends transactional emails in production |
| `@aws-sdk/s3-request-presigner` | 3.1184.0 | Generates pre-signed S3 URLs for secure direct browser uploads/downloads |
| `@node-saml/node-saml` | ^5.2.0 | SAML 2.0 service provider — validates IdP responses for SAML single sign-on |
| `@fullstack-template/shared` | workspace:* | Shared types, constants, and Zod validation schemas used by both API and web |
| `@sentry/node` | ^11.23.0 | Error tracking and performance monitoring for the Node.js backend |
| `argon2` | ^0.45.2 | Password hashing algorithm (Argon2id) — more resistant to GPU attacks than bcrypt |
| `bcrypt` | 6.0.0 | Legacy password hashing — used for verifying existing bcrypt-hashed passwords |
| `compression` | 1.8.2 | Gzip/deflate response compression middleware for Express |
| `cookie-parser` | 1.4.7 | Parses Cookie headers into `req.cookies` — used for refresh token cookies |
| `cors` | 2.8.6 | Cross-Origin Resource Sharing middleware — allows the web frontend to call the API |
| `dotenv` | 18.0.10 | Loads `.env` files into `process.env` for local development configuration |
| `drizzle-orm` | 0.45.4 | Type-safe SQL ORM — schema definitions, query builder, and migrations |
| `express` | 5.3.0 | HTTP server framework — handles routing, middleware, and request/response lifecycle |
| `express-rate-limit` | 8.7.5 | Rate limiting middleware — protects against brute-force and DoS attacks |
| `helmet` | 8.3.0 | Sets security-related HTTP headers (CSP, HSTS, X-Frame-Options, etc.) |
| `jsonwebtoken` | 9.0.3 | Signs and verifies JWTs for authentication (access + refresh tokens) |
| `node-forge` | ^1.4.4 | PKI toolkit — generates X.509 certificates and handles crypto operations |
| `nodemailer` | 10.6.3 | Sends emails via SMTP — used in development with a local mail server |
| `openid-client` | ^6.9.1 | OpenID Connect relying party — runs the authorization code flow for OIDC single sign-on |
| `otpauth` | 9.6.0 | TOTP/HOTP implementation for two-factor authentication |
| `pg` | 8.23.1 | PostgreSQL client driver — underlying connection layer used by Drizzle |
| `pg-boss` | 12.40.1 | PostgreSQL-backed job queue — handles background tasks (emails, cleanup) |
| `pino` | 10.4.0 | High-performance structured JSON logger (replaces console.log) |
| `pino-http` | 11.0.0 | Express middleware that logs every HTTP request/response via Pino |
| `qrcode` | 1.5.4 | Generates QR code images — used for TOTP 2FA setup |
| `socket.io` | 4.8.4 | WebSocket server — provides real-time events (notifications, live updates) |
| `stderr-lib` | 2.2.0 | Result pattern utilities (`tryCatch`, `Result<T>`) — used for error handling in all services |
| `swagger-jsdoc` | 6.3.0 | Generates OpenAPI spec from JSDoc annotations in route files |
| `swagger-ui-express` | 5.0.1 | Serves interactive Swagger UI at `/api-docs` for API exploration |
| `zod` | 4.6.7 | Runtime schema validation — validates all request bodies and query params |

### devDependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@types/bcrypt` | 6.0.0 | TypeScript type definitions for bcrypt |
| `@types/compression` | 1.8.1 | TypeScript type definitions for compression middleware |
| `@types/cookie-parser` | 1.4.10 | TypeScript type definitions for cookie-parser |
| `@types/cors` | 2.8.19 | TypeScript type definitions for cors |
| `@types/express` | 5.0.6 | TypeScript type definitions for Express |
| `@types/jsonwebtoken` | 9.0.10 | TypeScript type definitions for jsonwebtoken |
| `@types/node` | 26.6.11 | TypeScript type definitions for Node.js built-in modules |
| `@types/node-forge` | ^1.3.14 | TypeScript type definitions for node-forge |
| `@types/nodemailer` | 8.0.2 | TypeScript type definitions for nodemailer |
| `@types/pg` | 8.23.1 | TypeScript type definitions for the pg driver |
| `@types/qrcode` | 1.5.6 | TypeScript type definitions for qrcode |
| `@types/supertest` | 7.2.1 | TypeScript type definitions for supertest |
| `@types/swagger-jsdoc` | 6.0.4 | TypeScript type definitions for swagger-jsdoc |
| `@types/swagger-ui-express` | 4.1.8 | TypeScript type definitions for swagger-ui-express |
| `@vitest/coverage-v8` | 5.1.2 | V8-based code coverage provider for Vitest |
| `drizzle-kit` | 0.31.11 | Drizzle CLI — generates SQL migrations from schema changes, runs Drizzle Studio |
| `pino-pretty` | 13.2.0 | Pretty-prints Pino JSON logs in development for readability |
| `rimraf` | 6.1.4 | Cross-platform `rm -rf` — used in the `clean` script to remove `dist/` |
| `supertest` | 7.3.2 | HTTP assertion library — makes requests against Express in integration tests |
| `tsc-alias` | 1.9.12 | Resolves TypeScript path aliases in compiled output |
| `tsx` | 4.23.15 | TypeScript execution engine — runs `.ts` files directly in dev (`tsx watch`) |
| `typescript` | 6.0.3 | TypeScript compiler (workspace-local copy for build scripts) |
| `vitest` | 5.1.2 | Test framework — runs unit and integration tests with native ESM support |

---

## Web (`apps/web/package.json`)

React SPA with Material UI, TanStack Query for data fetching, and Zustand for state.

### dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@emotion/react` | 11.14.0 | CSS-in-JS runtime — required by Material UI for styling |
| `@emotion/styled` | 11.14.1 | Styled component API for Emotion — required by Material UI |
| `@fullstack-template/shared` | workspace:* | Shared types, constants, and Zod validation schemas |
| `@hookform/resolvers` | 7.0.10 | Connects Zod schemas to React Hook Form for form validation |
| `@mui/icons-material` | 9.6.0 | Material Design icon components (500+ icons) |
| `@mui/material` | 9.6.0 | Material UI component library — buttons, dialogs, tables, etc. |
| `@sentry/react` | ^11.23.0 | Error tracking and performance monitoring for the React frontend |
| `@tanstack/react-query` | 5.108.4 | Server state management — handles data fetching, caching, and synchronization |
| `notistack` | 3.0.2 | Snackbar/toast notification system built on Material UI |
| `react` | 19.3.1 | UI rendering library |
| `react-dom` | 19.3.1 | React DOM renderer for browser environments |
| `react-hook-form` | 7.92.0 | Performant form library — manages form state without re-rendering entire forms |
| `react-router` | 8.5.3 | Client-side routing core |
| `socket.io-client` | 4.8.4 | WebSocket client — connects to the API's Socket.IO server for real-time events |
| `stderr-lib` | 2.2.0 | Result pattern utilities — used for error handling in API client layer |
| `zod` | 4.6.7 | Runtime schema validation — validates API responses and form inputs |
| `zustand` | 5.1.0 | Lightweight state management — stores auth state, theme preferences, etc. |

### devDependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@testing-library/jest-dom` | 8.0.0 | Custom DOM matchers for tests (toBeInTheDocument, toHaveTextContent) |
| `@testing-library/react` | 16.3.3 | React component testing utilities — renders components and queries the DOM |
| `@testing-library/user-event` | 14.6.14 | Simulates realistic user interactions (click, type, tab) in tests |
| `@types/react` | 19.3.3 | TypeScript type definitions for React |
| `@types/react-dom` | 19.3.0 | TypeScript type definitions for React DOM |
| `@vitejs/plugin-react` | 6.3.1 | Vite plugin for React — enables fast refresh and JSX transform |
| `@vitest/coverage-v8` | 5.1.2 | V8-based code coverage provider for Vitest |
| `jsdom` | 31.0.1 | Browser DOM implementation for Node.js — test environment for component tests |
| `rimraf` | 6.1.4 | Cross-platform `rm -rf` — used in the `clean` script |
| `typescript` | 6.0.3 | TypeScript compiler (workspace-local copy) |
| `vite` | 8.4.1 | Build tool and dev server — fast HMR, optimized production bundles |
| `vitest` | 5.1.2 | Test framework — runs component and unit tests |

---

## Shared (`packages/shared/package.json`)

Shared types, constants, and Zod schemas consumed by both API and web.

### dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `zod` | ^4.6.7 | Runtime schema validation — shared schemas validate on both frontend and backend |

### devDependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `rimraf` | 6.1.4 | Cross-platform `rm -rf` — used in the `clean` script |
| `typescript` | 6.0.3 | TypeScript compiler — builds the shared package to `dist/` |

---

## E2E (`apps/e2e/package.json`)

End-to-end tests that run against the full stack (API + web + database).

### devDependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@playwright/test` | ^1.65.2 | Browser automation framework — drives Chromium to test complete user flows |

---

## Release Age Floor

Installs refuse any npm release younger than 3 days (`minimumReleaseAge: 4320`, in minutes, in `pnpm-workspace.yaml`). If no version in the requested range is at least 3 days old, resolution fails instead of falling back to a younger one.

## pnpm Overrides

Overrides force specific dependency versions across the entire dependency tree to patch security vulnerabilities or fix compatibility issues. These are defined under `overrides` in `pnpm-workspace.yaml`.

| Override | Target | Reason |
|----------|--------|--------|
| `ws@<8.23.0` | `^8.23.0` | `socket.io-client` → `engine.io-client` pins `ws ~8.18`; 8.23.0 fixes a memory-exhaustion DoS via unbounded pong responses |
| `swagger-jsdoc>glob` | `^14.0.6` | `swagger-jsdoc` 6.3.0 pins `glob` 11.1.0, which `pnpm audit` flags (GHSA-3g3m-2fjr-6pw4, GHSA-c6wh-w8c3-cv3g, and `minimatch` advisories); glob 14 keeps the `sync()` export swagger-jsdoc calls |
| `@esbuild-kit/core-utils>esbuild` | `^0.25.0` | `drizzle-kit`'s legacy loader pins `esbuild ~0.18`, which lets any website read dev-server responses (GHSA-67mh-4wv8-2f99) |

Drop an override once its parent ships a fixed range: `pnpm audit` with the line removed shows whether it is still needed.

## Peer Dependency Rules

`eslint-plugin-jsx-a11y` 6.10.2 declares ESLint up to 9 as its peer. It calls none of the rule-context APIs ESLint 10 removed, so `peerDependencyRules.allowedVersions` in `pnpm-workspace.yaml` accepts ESLint 10 for it. Remove the rule once the plugin declares ESLint 10.

### Note on GHSA-p5wg-g6qr-c7cg (eslint)

This advisory was **withdrawn** by GitHub — the advisory page shows "WITHDRAWN" status. It does not appear in `pnpm audit` output and no override is needed.
