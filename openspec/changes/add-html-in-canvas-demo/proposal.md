## Why

Google announced the **HTML-in-Canvas API** at Google I/O 2026 (Chrome origin
trial, M148–M151). It lets a page paint live DOM elements into a `<canvas>` via
`ctx.drawElementImage(element, x, y)` while preserving accessibility,
find-in-page, translation, autofill, and dark mode — ending the 20-year DOM-vs-
canvas tradeoff. Nimbus Gear is a natural place to showcase it: a small,
self-contained demo that doubles as a teaching artifact and as a test of how the
deterministic Playwright-MCP suite handles a **bleeding-edge, not-yet-shipped**
browser API.

The interesting constraint — and the reason this is a good demo — is that the
validator's bundled Chromium does **not** enable the origin-trial flag. So the
feature must be built as **progressive enhancement**: the DOM works everywhere,
and the canvas rendering is layered on only where the API exists. That makes the
behavior fully testable without depending on an experimental flag.

## What Changes

- Add a **Canvas demo** page at `/canvas` (protected, like the rest of the app)
  that renders a live "order receipt" card as real DOM inside a
  `<canvas layoutsubtree>`, and — when supported — paints it into the canvas
  with `ctx.drawElementImage(...)`, applying the returned transform back to the
  DOM so input still lines up.
- Add **runtime feature detection** for the HTML-in-Canvas API, surfaced as a
  visible status ("supported" / "unavailable") with a short explanation and a
  link to the origin trial.
- Ensure **graceful degradation**: where the API is absent, the live DOM card
  remains fully visible and interactive (the accessibility win the API is built
  to preserve), and a notice explains how to enable it (Chrome Canary +
  `chrome://flags/#canvas-draw-element`).
- Add a **header nav link** to the Canvas demo.
- Add a **`canvas` validator scenario group** and a `canvas.feature` spec
  covering feature-detection reporting and the always-interactive DOM fallback.

No breaking changes — purely additive and independent of auth, cart, wishlist,
and checkout.

## Capabilities

### New Capabilities

- `html-in-canvas-demo`: the `/canvas` page, HTML-in-Canvas feature detection
  and status reporting, the canvas-render-when-supported behavior, and the
  always-interactive DOM fallback with enablement guidance.

### Modified Capabilities

<!-- None. The header gains a nav link, but no existing capability has a spec
     under openspec/specs/ whose requirements change. -->

## Impact

- **New app code**: `app/src/routes/CanvasDemo.jsx` (the page), and a small
  `app/src/hooks/useHtmlInCanvas.js` helper (feature detection + draw effect).
- **Modified app code**: `app/src/App.jsx` (add the `/canvas` protected route),
  `app/src/components/Header.jsx` (nav link).
- **New tests**: `validator/features/canvas.feature`,
  `validator/scenarios/canvas.mjs`; wired through
  `validator/scenarios/index.mjs` and `validator/run.mjs`.
- **Dependencies**: none added — the API is a browser primitive, feature-detected
  at runtime.
- **Compatibility**: relies on no experimental flag for correctness; the canvas
  paint path is enhancement-only. Target API is Chrome-only, same-origin, and
  may reshape before standardization (origin trial).
- **Reference**: HTML-in-Canvas origin trial / Google I/O 2026 announcement
  (linked from the page and recorded in design.md).
