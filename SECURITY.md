# Security model — represent

A multi-user markdown viewer/editor for demo scripts, meant for a private
network. Durable state is **one SQLite database** (`REPRESENT_DB_PATH`:
profiles, projects, documents). The only upstream it ever talks to is the
optional OIDC issuer.

## Trust boundaries & identity

Three credential paths, in extractor precedence (`backend/src/auth.rs`):

1. **Own OIDC session** (when `OIDC_*` is configured): authorization-code +
   PKCE. The browser never sees provider tokens — after ID-token validation
   only `sub|email` goes into the signed `represent_session` cookie
   (`SESSION_KEY` ≥64 bytes hex; prod refuses to boot without it; `http_only`,
   `SameSite=Lax`, `Secure` in prod). Handshake values (csrf/nonce/PKCE/next)
   round-trip in a separate 10-minute signed cookie, deleted on first use;
   `next` is sanitized against open redirects (`/…` only, no `//host`).
2. **Forward-auth headers** (`X-Auth-Request-User`/`-Email`) from a proxy that
   signs people in, such as oauth2-proxy; the app then needs no own login.
   Headers are PII and **never logged**. **They are trusted on every request
   without a session cookie, also when OIDC is configured**, so anyone who can
   send them can act as any user. Only the proxy may reach the port, and it must
   remove these headers from incoming requests (see
   [Self-hosting](docs/self-hosting.md#keep-other-people-out-of-the-port)).
3. **`DEV_AUTH=1`**: synthetic dev identity + `?username=` dev sessions for
   multi-user testing. Never set in production (boot warning).

Every identity resolves to a `profile` row and **all project/document queries
are keyed by profile id** — users cannot see or touch each other's data
(tested in `store::tests::profiles_are_isolated` + e2e).

## Unauthenticated surface

- **`GET /status`** is intentionally auth-free (service name, version, whether
  the database and the OIDC issuer can be reached, and a project count — no
  content, no names of projects) so a health check can probe it. Behind an auth
  proxy, let this one path through and keep everything else gated.

## Input surface

- **All SQL is parameterized** (`rusqlite params!`); the store never
  interpolates user input into a query.
- **Name allowlist still applies** (`backend/src/store.rs`) even though
  names no longer touch the filesystem — they end up in zip entry names,
  `Content-Disposition` headers and URLs: ASCII alphanumerics plus
  `. _ - space`, and any non-ASCII non-control character (ö/ä/å valid;
  everything header/path-dangerous is ASCII and excluded). ≤128 bytes, no
  leading dot/space, no trailing dot/space. Files must end in `.md`. Writes
  to a missing project are 404, never implicit creation. Non-ASCII project
  names reach the bundle `Content-Disposition` only RFC 5987-encoded
  (`filename*`), never raw.
- **Static file serving** resolves the requested path and rejects anything
  that escapes `STATIC_DIR` after canonicalisation (path-traversal guard);
  unmatched routes return the SPA shell, never an arbitrary file.

## Content (stored markdown is untrusted input)

- Markdown is rendered **client-side only** and every rendered block passes
  through **DOMPurify** before `{@html}` — script/iframe/event-handler payloads
  in an uploaded `.md` are stripped. Mermaid diagrams are the exception: Mermaid
  draws them with `securityLevel: 'strict'`, which strips scripts and handlers,
  and its SVG is inserted without passing through DOMPurify.
- **CSP** set in-code on every response: same-origin except Google Fonts;
  `img-src` additionally allows `https:` (scripts embed remote screenshots);
  no inline scripts (build-hashed bootstrap only), inline styles allowed,
  `frame-ancestors 'none'`, `object-src 'none'`. HSTS / X-Frame-Options /
  X-Content-Type-Options are left to the proxy in front.

## Hardening

- **Container**: non-root user, `scratch` base (no shell/userland). The `/data`
  mount (the SQLite database) is the only path the app writes to. Keeping the
  container on the LAN and capping its memory are up to the deployment.
- **Fail closed**: the binary refuses to boot if the DB can't be opened, or
  if `SESSION_KEY` is missing/weak while `DEV_AUTH` is off.
- **OIDC HTTP client** disables redirects (SSRF guard per openidconnect-rs
  guidance) and uses short timeouts; discovery is lazy with single-flight
  retry, so a down issuer degrades login to a retryable 503, never a boot
  loop.

## Reporting

Personal project. Open an issue, or just fix it.
