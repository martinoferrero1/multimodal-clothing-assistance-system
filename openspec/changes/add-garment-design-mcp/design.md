## Context

Lookeate's roadmap describes garment creation as editing garment types, cuts,
colors, and details. The current frontend marks this experience as coming soon;
the backend has product recommendation and catalog taxonomy code, but no owned
garment-design entity. This change adds an MCP surface for an assistant to guide
draft creation while keeping catalog publishing out of scope.

## Goals / Non-Goals

**Goals:**

- Make garment design capabilities discoverable and callable through MCP.
- Keep the MCP server thin: validate tool input and delegate domain behavior to
  a service also usable by a future Lookeate UI.
- Persist private drafts with ownership derived from the authenticated server
  actor.
- Use existing garment taxonomy values where available and preserve user-entered
  descriptive details such as cut, fit, fabric, and construction notes.
- Support PostgreSQL and the repository's SQLite local/test mode through a
  versioned Alembic migration.

**Non-Goals:**

- Publishing designs as purchasable products or inserting them into the product
  recommendation catalog.
- Generating images, 3D assets, patterns, manufacturing instructions, or
  material/cost estimates.
- Building the Create a garment frontend in this change.
- Exposing arbitrary SQL, filesystem access, or unrestricted catalog mutation
  through MCP.

## Decisions

### Mount a Streamable HTTP MCP endpoint inside the existing API boundary

Expose the MCP server through the existing FastAPI application and frontend
same-origin proxy, using Streamable HTTP. Reuse the application's current
authentication dependency and request protections; do not accept a user ID in
tool arguments. This keeps MCP calls under the same actor-resolution and
ownership rules as the rest of Lookeate. Tool clients must present the
credential supported by the existing API boundary. Cookie-authenticated
state-changing requests must pass the existing CSRF and origin checks.

Alternative considered: a separate stdio process. Rejected for the first
version because it would require a separate credential and lifecycle model and
would not reuse the deployed API trust boundary.

### Model a draft as a private, user-owned design

Add a `garment_design_drafts` table with a server-generated identifier,
`owner_user_id`, name, structured design fields, and created/updated timestamps.
The service sets ownership from the authenticated actor. Reads, updates, and
deletes are always scoped by both draft ID and owner. A foreign or unknown ID
returns the same not-found result. Deleting a user follows the repository's
existing data-retention and foreign-key policy; the migration must not cascade
delete unrelated product catalog records.

Alternative considered: transient-only tool results. Rejected because a
multi-turn design workflow needs a stable draft to retrieve and revise.

### Separate taxonomy fields from free-form design details

Use normalized taxonomy fields for master category, subcategory, and article
type, validating them with the existing taxonomy resolver. Store design details
such as cut, fit, color palette, fabric, closure, and notes in a versioned JSON
payload with explicit schema validation and size limits. Do not add one database
column per optional design attribute in the initial version.

Alternative considered: free-form text only. Rejected because the assistant
needs stable category values and clients need a predictable result shape.

### Keep MCP tools narrow and explicit

Initial tools:

- `list_garment_design_options`: return supported categories and design
  attributes/options without user data.
- `create_garment_design_draft`: validate and save a new owned draft.
- `get_garment_design_draft`: return one draft owned by the current actor.
- `list_garment_design_drafts`: list only the current actor's drafts with
  bounded pagination.
- `update_garment_design_draft`: apply a validated partial update to an owned
  draft.
- `delete_garment_design_draft`: delete an owned draft.

Tools return structured results and stable validation/not-found errors. No tool
accepts an owner ID, executes arbitrary search SQL, or publishes a product.

### Add schema through Alembic with a reversible rollout

Create the new table and required indexes in a versioned migration. No runtime
DDL or data backfill is needed. Provide a downgrade that drops only the new
draft table; document that downgrading removes draft data and should follow an
explicit operational decision. Verify upgrades from both a blank database and
the current Alembic head on disposable PostgreSQL and SQLite databases.

## Risks / Trade-offs

- [MCP transport and auth compatibility] -> Verify the official MCP client
  handshake over Streamable HTTP and ensure unauthenticated calls fail closed.
- [Draft data exposure] -> Derive ownership server-side, scope every query, and
  test cross-user reads, updates, and deletes.
- [Unbounded JSON or draft spam] -> Enforce payload size, field limits,
  pagination, and request rate limits at the shared API boundary.
- [Taxonomy drift] -> Resolve category values through the existing taxonomy
  service and return validation details without silently inventing catalog
  categories.
- [Downgrade discards drafts] -> Make the data-loss effect explicit in the
  migration/release notes and verify normal upgrade compatibility first.

## Migration Plan

1. Implement the draft schema and service, then add the MCP endpoint and tools
   behind existing actor authentication and request protections.
2. Apply the migration to disposable blank and current-head PostgreSQL and
   SQLite databases; exercise downgrade/re-upgrade on disposable data.
3. Verify MCP initialization, tool schemas, valid calls, invalid calls,
   ownership isolation, and request limits without external LLM credentials.
4. Deploy the API migration before enabling MCP clients. Rollback may remove the
   MCP route first; dropping the table requires an explicit decision because it
   deletes saved drafts.

## Open Questions

- Whether a later release should add image generation or product/catalog
  publishing. These remain out of scope and do not block the draft service.
