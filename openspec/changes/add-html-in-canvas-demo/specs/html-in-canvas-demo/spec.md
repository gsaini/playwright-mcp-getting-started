## ADDED Requirements

### Requirement: Canvas demo page

The system SHALL provide a protected `/canvas` page that demonstrates the
HTML-in-Canvas API using a sample "order receipt" rendered from live DOM. The
page SHALL be reachable from the header navigation when signed in.

#### Scenario: Navigating to the canvas demo

- **WHEN** a signed-in shopper opens `/canvas`
- **THEN** the demo page renders, including the order-receipt card

#### Scenario: Reachable from the header

- **WHEN** a signed-in shopper uses the header "Canvas" navigation link
- **THEN** the browser lands on the canvas demo page

### Requirement: Feature detection and status reporting

The system SHALL detect at runtime whether the browser supports the
HTML-in-Canvas API (`drawElementImage`) and SHALL display the detected status to
the user.

#### Scenario: Status reported when the API is unavailable

- **WHEN** the page loads in a browser without HTML-in-Canvas support
- **THEN** the page reports the status as unavailable

#### Scenario: Status reported when the API is available

- **WHEN** the page loads in a browser with HTML-in-Canvas support
- **THEN** the page reports the status as available

### Requirement: Graceful degradation to interactive DOM

When the HTML-in-Canvas API is unavailable, the system SHALL render the
order-receipt card as ordinary, fully visible and interactive DOM (not as hidden
canvas fallback content), and SHALL show guidance on how to enable the API.

#### Scenario: Receipt card is visible without the API

- **WHEN** the page loads without HTML-in-Canvas support
- **THEN** the order-receipt card is visible on the page

#### Scenario: Receipt card remains interactive without the API

- **WHEN** the shopper edits the gift-message field on the receipt card without
  HTML-in-Canvas support
- **THEN** the field accepts and reflects the typed value

#### Scenario: Enablement guidance is shown without the API

- **WHEN** the page loads without HTML-in-Canvas support
- **THEN** the page shows guidance for enabling the API (Chrome Canary and the
  `chrome://flags/#canvas-draw-element` flag)

### Requirement: Canvas rendering when supported

When the HTML-in-Canvas API is available, the system SHALL paint the
order-receipt card into a `<canvas>` via `drawElementImage` and SHALL keep the
painted card interactive by applying the returned transform back to the element.

#### Scenario: Card is painted into the canvas when supported

- **WHEN** the page loads with HTML-in-Canvas support
- **THEN** the order-receipt card is drawn into the canvas
- **AND** the card remains interactive (its gift-message field can be edited)
