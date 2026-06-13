## Why

Shoppers routinely want to save products to consider later without committing
them to the cart. Nimbus Gear has no way to do this today — the only way to
"keep" a product is to add it to the cart, which conflates intent-to-buy with
intent-to-remember. A wishlist closes that gap and, for this demo, adds a
self-contained feature that exercises the full spec → implement → validate loop
end to end.

## What Changes

- Add a **wishlist (favorites)** capability: shoppers can save and unsave any
  product and review everything they have saved on a dedicated page.
- Add a **heart toggle** to each product card and to the product detail page.
  The control reflects saved state (`aria-pressed`) and toggles it on click.
- Add a **wishlist view** at `/wishlist` (protected, like the rest of the app)
  listing saved products with a remove control, an "Add to cart" shortcut, and
  an empty state.
- Add a **wishlist badge** in the header showing the saved count, mirroring the
  existing cart badge, plus a header link to the wishlist.
- Persist the wishlist to **localStorage** so favorites survive across sessions
  (deliberately longer-lived than the cart, which uses sessionStorage).
- Add a **`wishlist` validator scenario group** and a `wishlist.feature` spec so
  the behavior is covered by the deterministic Playwright-MCP suite.

No breaking changes — the wishlist is purely additive and independent of the
cart, auth, and checkout flows.

## Capabilities

### New Capabilities

- `wishlist`: saving/unsaving products, the saved-count badge, the wishlist
  page (list, remove, add-to-cart shortcut, empty state), and cross-session
  persistence.

### Modified Capabilities

<!-- None. The catalog/header/product-detail surfaces gain a wishlist control,
     but no existing capability has a spec under openspec/specs/ yet, so there
     are no spec-level requirements to modify. -->

## Impact

- **New app code**: `app/src/hooks/useWishlist.jsx` (context + reducer +
  localStorage), `app/src/routes/Wishlist.jsx`.
- **Modified app code**: `app/src/main.jsx` (mount `WishlistProvider`),
  `app/src/App.jsx` (add the `/wishlist` protected route),
  `app/src/components/ProductCard.jsx` and `app/src/routes/ProductDetail.jsx`
  (heart toggle), `app/src/components/Header.jsx` (wishlist link + badge).
- **New tests**: `validator/features/wishlist.feature`,
  `validator/scenarios/wishlist.mjs`; wired through
  `validator/scenarios/index.mjs` and `validator/run.mjs`.
- **Dependencies**: none added — built entirely from React + the existing
  patterns (`useCart`, `useTheme`).
- **Storage**: new `localStorage` key `nimbus.wishlist`.
