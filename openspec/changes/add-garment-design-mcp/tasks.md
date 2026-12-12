## 1. Draft Domain And Persistence

- [ ] 1.1 Define bounded request and response schemas for garment designs,
  including taxonomy fields and structured optional details.
- [ ] 1.2 Add the user-owned garment draft model and service with server-derived
  ownership, validation, pagination, and stable errors.
- [ ] 1.3 Add a named Alembic migration and downgrade for the draft table and
  indexes; keep normal API startup free of DDL.
- [ ] 1.4 Add unit and integration tests for taxonomy validation, CRUD behavior,
  limits, owner scoping, and stable not-found behavior.

## 2. MCP Surface And Security

- [ ] 2.1 Add and pin a compatible Python MCP dependency and mount a
  Streamable HTTP endpoint within the FastAPI authentication boundary.
- [ ] 2.2 Implement the six specified tools with explicit input/output schemas
  and stable validation and not-found errors.
- [ ] 2.3 Apply existing authentication, origin, CSRF, and rate-limit controls;
  reject client-supplied actor identity and avoid logging credentials or full
  private design payloads.
- [ ] 2.4 Add MCP protocol tests for initialization, tool discovery, valid and
  invalid calls, unauthenticated access, and cross-user access attempts.

## 3. Migration And Client Documentation

- [ ] 3.1 Verify migration upgrade from blank and current-head disposable
  PostgreSQL and SQLite databases, plus downgrade/re-upgrade and data behavior.
- [ ] 3.2 Document MCP endpoint configuration, supported authentication,
  available tools, field limits, and the private-draft/catalog boundary.
- [ ] 3.3 Run focused backend tests, the backend suite, and frontend lint/build
  if shared proxy or UI files change; record exact verification results.
