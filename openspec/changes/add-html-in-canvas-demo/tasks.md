## 1. Feature-detection hook

- [ ] 1.1 Create `app/src/hooks/useHtmlInCanvas.js` exporting `supported`
      (`"drawElementImage" in CanvasRenderingContext2D.prototype`, guarded by a
      `typeof CanvasRenderingContext2D` check) computed synchronously
- [ ] 1.2 Add a `draw(canvasEl, elementEl)` helper that resolves the 2D context,
      calls `ctx.drawElementImage(elementEl, 0, 0)`, applies the returned CSS
      transform to `elementEl`, all wrapped in try/catch so a throwing API
      degrades to DOM-only

## 2. Canvas demo page

- [ ] 2.1 Create `app/src/routes/CanvasDemo.jsx` with page root
      `data-testid="canvas-demo"` and a shared order-receipt card component
      (`data-testid="canvas-card"`) — heading, a couple of line items, an order
      number, and an editable gift-message input
      (`aria-label="Gift message"`, `data-testid="canvas-gift-input"`)
- [ ] 2.2 Render a support-status element `data-testid="canvas-support"` with
      `data-supported="true|false"` and human-readable text
- [ ] 2.3 Branch on `supported`: when false, render the card as plain DOM plus an
      enablement note (`data-testid="canvas-unsupported-note"`, mentioning Chrome
      Canary and `chrome://flags/#canvas-draw-element`)
- [ ] 2.4 When true, render the card inside `<canvas>` with `layoutsubtree` set
      imperatively via ref, and call `draw(...)` in an effect (re-running on
      resize); link out to the origin-trial reference

## 3. Routing and navigation

- [ ] 3.1 Register a protected `/canvas` route in `app/src/App.jsx` (wrap in
      `<ProtectedRoute>` like the other routes)
- [ ] 3.2 Add a "Canvas" nav link to `app/src/components/Header.jsx`

## 4. Tests

- [ ] 4.1 Write `validator/features/canvas.feature` covering: page renders,
      support status reported, card visible + interactive on the fallback path,
      and enablement guidance shown
- [ ] 4.2 Author `validator/scenarios/canvas.mjs` exporting
      `canvasScenarios(mcp, APP_URL)`; assert `data-supported="false"` (the
      validator's stable Chromium lacks the origin-trial API), the card is
      visible, the gift input is editable, and the note is shown
- [ ] 4.3 Re-export `canvasScenarios` from `validator/scenarios/index.mjs` and
      call it from `validator/run.mjs`

## 5. Verify

- [ ] 5.1 `pnpm check` passes (Biome + markdownlint)
- [ ] 5.2 `pnpm demo` runs green, including the new canvas scenarios, with no new
      failures versus the pre-change baseline
- [ ] 5.3 `pnpm exec openspec validate add-html-in-canvas-demo --strict` passes
