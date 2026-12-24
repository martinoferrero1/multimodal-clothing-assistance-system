## Purpose

Defines the authenticated MCP interface and private draft lifecycle used by
Lookeate Assistant to guide a user through garment design.

## Requirements

### Requirement: MCP endpoint authenticates the actor
The system SHALL expose garment design tools through the Lookeate API's
Streamable HTTP MCP endpoint and SHALL resolve the actor using the existing
server-side authentication boundary.

#### Scenario: Unauthenticated MCP client initializes
- **WHEN** a client initializes an MCP session without valid authentication
- **THEN** the endpoint SHALL reject the request without exposing user data or
  draft tools

#### Scenario: Authenticated client invokes a state-changing tool
- **WHEN** an authenticated client invokes a state-changing tool
- **THEN** the request SHALL pass the existing origin and CSRF protections when
  cookie authentication is used
- **AND** tool input SHALL NOT determine the actor identity

### Requirement: MCP exposes garment design options
The system SHALL provide a tool that returns supported garment taxonomy values
and design fields suitable for draft creation.

#### Scenario: Assistant asks for available design options
- **WHEN** an authenticated client invokes `list_garment_design_options`
- **THEN** the tool SHALL return normalized category, subcategory, and article
  type options from Lookeate's taxonomy
- **AND** the result SHALL describe supported optional design details

### Requirement: Users can create and retrieve private garment drafts
The system SHALL let an authenticated actor create garment design drafts and
retrieve only drafts owned by that actor.

#### Scenario: User creates a valid garment draft
- **WHEN** the client invokes `create_garment_design_draft` with a valid design
- **THEN** the system SHALL validate and normalize its taxonomy fields
- **AND** persist the draft with a server-generated ID and server-derived owner
- **AND** return its structured draft representation

#### Scenario: User retrieves an owned draft
- **WHEN** the client invokes `get_garment_design_draft` with an ID owned by the
  authenticated actor
- **THEN** the system SHALL return the structured draft and timestamps

#### Scenario: User lists drafts
- **WHEN** the client invokes `list_garment_design_drafts`
- **THEN** the system SHALL return only that actor's drafts using bounded
  pagination

### Requirement: Users can revise and delete private garment drafts
The system SHALL let an authenticated actor update or delete only drafts owned
by that actor.

#### Scenario: User partially updates an owned draft
- **WHEN** the client invokes `update_garment_design_draft` with valid changed
  fields
- **THEN** the system SHALL validate the merged design, persist the update, and
  return the updated draft

#### Scenario: User deletes an owned draft
- **WHEN** the client invokes `delete_garment_design_draft` for an owned draft
- **THEN** the system SHALL delete that draft and return a structured success
  result

### Requirement: Draft ownership cannot be crossed
The system SHALL prevent an actor from reading, listing, updating, or deleting
another actor's garment drafts.

#### Scenario: Actor supplies another user's draft ID
- **WHEN** a client requests, updates, or deletes a draft owned by another user
- **THEN** the system SHALL return the same not-found result used for an
  unknown draft ID
- **AND** SHALL leave the other user's draft unchanged

#### Scenario: Client supplies an owner identifier
- **WHEN** tool input includes an owner or user identifier
- **THEN** the system SHALL reject the unsupported field or ignore it without
  changing the server-derived owner

### Requirement: Draft data is validated and bounded
The system SHALL reject invalid taxonomy values, malformed design details, and
inputs exceeding documented size or field limits with stable validation errors.

#### Scenario: Assistant submits a taxonomy value outside the catalog taxonomy
- **WHEN** a draft contains an unsupported category, subcategory, or article
  type
- **THEN** the system SHALL return a validation error identifying the invalid
  field without saving or changing the draft

#### Scenario: Assistant submits oversized design details
- **WHEN** a draft exceeds configured field or payload limits
- **THEN** the system SHALL reject the request before persistence

### Requirement: Garment drafts remain separate from the product catalog
The system SHALL store garment drafts separately from published catalog
products.

#### Scenario: Assistant creates a garment design
- **WHEN** a draft is created or updated through MCP
- **THEN** it SHALL NOT create, modify, or publish a product catalog record
