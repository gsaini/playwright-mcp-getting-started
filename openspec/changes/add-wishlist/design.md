## Context

Nimbus Gear is a React 19 + React Router 7 demo store. Client state lives in
three context providers (`useAuth`, `useCart`, `useTheme`) wired in
`app/src/main.jsx`. Two established patterns are directly relevant:

- **`useCart`** — `useReducer` + Context, canonical state is a plain object,
  derived views (`lines`, `itemCount`, `subtotal`) via `useMemo`, persisted to
  **sessionStorage** (`nimbus.cart`) in a `useEffect`. Lines join ids against
  the in-memory catalogue and `filter(Boolean)` out unknown ids.
- **`useTheme`** — Context persisted to **localStorage** (`nimbus.theme`).

The validator addresses UI through stable hooks: `data-testid`, `data-product-id`,
named ARIA roles, and `aria-label`/`aria-pressed`. The wishlist must follow the
same conventions so scenarios can be written deterministically.

One layout subtlety: `ProductCard` makes the **whole card clickable** via the
title link's `after:absolute after:inset-0` overlay. Any interactive control on
the card must stack above that overlay or clicks will navigate instead.

## Goals / Non-Goals

**Goals:**

- Save/unsave any product from the card and the detail page, with visible
  toggle state.
- A `/wishlist` page listing saved products with remove + add-to-cart shortcuts
  and an empty state.
- A header saved-count badge mirroring the cart badge.
- Cross-session persistence.
- Full coverage by the deterministic Playwright-MCP suite.

**Non-Goals:**

- Server-side or cross-device sync, sharing, or auth-scoped wishlists (state is
  device-local, like the cart).
- Per-item quantities or notes (a wishlist is a set of ids, not line items).
- Price-drop notifications or "move all to cart".

## Decisions

**1. Mirror the `useCart` shape: reducer + Context, persisted to localStorage.**
Canonical state is an **ordered array of product ids** (`string[]`); newest
saved appears first in the wishlist view. Actions: `TOGGLE`, `REMOVE`, `CLEAR`.
`TOGGLE` adds if absent, removes if present. Exposed value:
`{ ids, count, has(id), toggle(id), remove(id), clear() }` plus a derived
`items` array joined with `getProduct` and `filter(Boolean)`-ed.
*Why an array over a `Set`:* JSON round-trips cleanly, preserves insertion
order for the view, and matches React's immutable-update idiom. *Why localStorage
over sessionStorage (cart's choice):* a wishlist is a longer-lived intent than a
cart; `useTheme` already proves the localStorage pattern. Key: `nimbus.wishlist`.

**2. Provider placement: `WishlistProvider` nested inside `CartProvider`.**
The wishlist page's "Add to cart" shortcut calls `useCart`, so the wishlist tree
must sit inside the cart provider. Order:
`Theme > Auth > Cart > Wishlist > App`. Wishlist is otherwise independent.

**3. Heart toggle stacks above the card overlay.** The toggle is an absolutely
positioned `<button>` in the thumbnail's top-right with `z-10`, so it sits above
the card's `::after` link overlay (which has auto z-index). It is a sibling of
the link, not nested, so no `stopPropagation` is needed. Hooks:
`data-testid="wishlist-toggle"`, `aria-pressed={saved}`, and a dynamic
`aria-label` (`Save <name> to wishlist` / `Remove <name> from wishlist`).
Out-of-stock products **can** be wishlisted — that is a primary use case.

**4. Reuse cart's test-hook conventions.** Header badge:
`data-testid="wishlist-badge"` (rendered only when `count > 0`). Wishlist rows:
`data-testid="wishlist-item"` with `data-product-id`. Remove control:
`aria-label="Remove <name> from wishlist"`. Add-to-cart shortcut: a button
named "Add to cart" per row. Empty state: a recognizable message (e.g. "Your
wishlist is empty") the validator can wait on.

**5. Toggle state is its own feedback.** Unlike "Add to cart" (which shows a
toast), the heart's `aria-pressed` flip is sufficient confirmation; no toast.

## Risks / Trade-offs

- **Orphaned ids** (a saved product later removed from the catalogue) → the
  derived `items` list `filter(Boolean)`s unknown ids, exactly as `useCart.lines`
  does; the badge counts raw ids, so the view and badge are reconciled by
  pruning on load is unnecessary — the view simply skips them.
- **Click target collision** between heart and full-card link → mitigated by the
  `z-10` stacking decision; a dedicated scenario asserts toggling the heart does
  **not** navigate to the detail page.
- **StrictMode double-invocation** of effects/reducers in dev → the reducer is
  pure and the localStorage write is idempotent, same as `useCart`.
- **Corrupt/legacy localStorage value** → the initializer wraps `JSON.parse` in
  try/catch and falls back to `[]`, mirroring `useCart.initial()`.

## Migration Plan

Purely additive; no data migration. Deploy is a normal build. Rollback is a
straight revert of the change — the leftover `nimbus.wishlist` localStorage key
is inert and ignored once the code is gone.

## Open Questions

None blocking. (Considered: should the header badge cap at "9+"? Deferred —
the cart badge does not cap, so the wishlist badge matches it for consistency.)
