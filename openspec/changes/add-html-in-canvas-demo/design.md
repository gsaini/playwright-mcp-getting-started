## Context

Nimbus Gear is a React 19 + React Router 7 SPA (Vite, no SSR). Routes live under
`app/src/routes/`, are guarded by `ProtectedRoute`, and the header shows nav
links when a user is signed in. The deterministic validator drives the app
through `@playwright/mcp`, whose bundled Chromium tracks Chrome **stable** and
does **not** enable origin-trial flags.

The HTML-in-Canvas API (Chrome origin trial, M148–M151):

```html
<canvas style="width:200px;height:200px" layoutsubtree>
  <div id="receipt">…live DOM…</div>
</canvas>
```

```js
const transform = ctx.drawElementImage(receipt, 0, 0);
// apply `transform` back to #receipt so input events line up with the pixels
```

`layoutsubtree` tells the browser the canvas's DOM children are live and should
be laid out; `drawElementImage` paints an element into the 2D bitmap and returns
a CSS transform to keep the element's hit-testing aligned. Chrome-only,
same-origin only, behind `chrome://flags/#canvas-draw-element` in Canary 149+.

**The load-bearing fact:** a `<canvas>`'s child DOM is normally *fallback
content* — rendered only when `<canvas>` itself is unsupported. Every modern
browser supports `<canvas>`, so in a browser that does **not** understand
`layoutsubtree` (the validator's Chromium), any DOM nested inside `<canvas>` is
**not rendered and not interactive**. A naive "put the card inside the canvas"
approach would therefore make the demo invisible exactly where we need to test
it. The design works around this by branching on feature detection.

## Goals / Non-Goals

**Goals:**

- Show the HTML-in-Canvas API working where it exists (paint a live, interactive
  receipt card into a `<canvas>` and keep it usable).
- Degrade to a fully visible, fully interactive DOM card where it does not exist
  — the accessibility win the API is built to preserve.
- Be deterministically testable in the validator's stable Chromium, which lacks
  the API, with **no** experimental flag required for correctness.
- Add no dependencies and no network/API keys (fits the offline, no-LLM theme).

**Non-Goals:**

- The WebGL / WebGPU texture draw paths (2D canvas only here).
- Polyfilling or shimming the API.
- Making any test depend on Chrome Canary or the origin-trial flag.

## Decisions

**1. Synchronous prototype feature-detection, surfaced in the UI.**
`const supported = typeof CanvasRenderingContext2D !== "undefined" &&
"drawElementImage" in CanvasRenderingContext2D.prototype`. Computed once in a
`useState` initializer (no flash). Surfaced as a status element
`data-testid="canvas-support"` carrying `data-supported="true|false"` and human
text ("Rendered into &lt;canvas&gt;" / "Live DOM (canvas API unavailable)").
*Why the prototype check:* it is synchronous, side-effect-free, and returns
`false` in stable Chromium — the validator can assert it deterministically.

**2. Branch the tree on `supported` — this is the core of graceful degradation.**

- `supported === false`: render the receipt card as a **plain DOM sibling** (no
  enclosing `<canvas>`), so it is visible and interactive everywhere, plus an
  enablement note. This is the path the validator exercises.
- `supported === true`: render the card **inside** `<canvas layoutsubtree>` and,
  in an effect, call `ctx.drawElementImage(card, 0, 0)` and apply the returned
  transform back to the card.

Because detection is synchronous at mount, the correct branch renders on the
first paint. The card markup is a shared component so both branches stay in sync.

**3. Isolate all API contact in `app/src/hooks/useHtmlInCanvas.js`.** It exports
`{ supported }` plus a `draw(canvasEl, elementEl)` that resolves the 2D context,
calls `drawElementImage`, applies the transform, and is wrapped in try/catch so
an API that is present-but-throwing falls back to DOM-only without breaking the
page. *Why:* the API is an origin trial and may reshape; keeping the surface in
one file makes a future signature change a one-file edit.

**4. Set `layoutsubtree` imperatively via ref**, not as JSX, to avoid React
attribute-handling ambiguity and keep it present exactly when the canvas branch
renders.

**5. The drawn content is a small, interactive "order receipt"** — a heading, a
couple of line items, a live order number, and an editable **Gift message**
input (`aria-label="Gift message"`, `data-testid="canvas-gift-input"`). The
editable field makes the API's headline benefit concrete (a *drawn* element you
can still type into) and gives the validator a deterministic interactivity check
on the fallback path.

**Test hooks:** `data-testid="canvas-demo"` (page root), `canvas-support`
(+`data-supported`), `canvas-card` (the receipt subtree), `canvas-gift-input`,
and `canvas-unsupported-note` (shown only when unsupported).

## Risks / Trade-offs

- **In-canvas DOM is hidden without `layoutsubtree`** → resolved by Decision 2
  (the unsupported branch never nests the card in a canvas).
- **Origin-trial API may change shape** → all contact isolated in one hook
  (Decision 3); the page degrades to DOM-only if `draw` throws.
- **React StrictMode double-invokes effects** → `draw` is idempotent (repainting
  is safe); it also re-runs on resize. No accumulation of state.
- **Can't auto-test the supported paint path** in the validator's Chromium →
  accepted: the spec/tests target feature-detection + the fallback's
  interactivity, which is what is deterministically verifiable. The supported
  path is wired and manually verifiable in Canary.

## Migration Plan

Purely additive; no data migration. Deploy is a normal build. Rollback is a
straight revert; nothing persists.

## Open Questions

None blocking. (Possible follow-up: a second tab demoing the WebGL-texture draw
path once the API stabilizes — explicitly out of scope here.)
