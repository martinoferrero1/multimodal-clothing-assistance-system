## Why

Lookeate has a planned “Create a garment” experience, but garment creation is not
available yet. Lookeate Assistant needs a controlled, reusable interface for
guiding a user through a garment design and saving that design without treating
it as a published catalog product.

## What Changes

- Add an authenticated Model Context Protocol (MCP) service for garment design
  drafts.
- Expose tools to read the supported garment taxonomy and options, create and
  update a user's draft, retrieve it, list drafts, and delete a draft.
- Validate and normalize garment attributes against Lookeate's catalog
  taxonomy, while keeping descriptive design details extensible.
- Persist drafts with server-derived ownership. Drafts remain private and are
  not published to or mixed into the product catalog.

## Capabilities

### New Capabilities

- `garment-design-mcp`: Authenticated MCP tools and owned draft lifecycle for
  garments created with Lookeate Assistant.

## Impact

- Python MCP dependency and server integration with the existing FastAPI
  authentication boundary.
- Garment design draft service, API/MCP schemas, SQLAlchemy model, and Alembic
  migration.
- Tests for tool contracts, validation, authentication, ownership, and
  migration behavior.
- Documentation for connecting an MCP client and for the boundary between
  design drafts and published catalog products.
