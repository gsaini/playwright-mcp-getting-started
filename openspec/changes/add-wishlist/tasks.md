## 1. State and persistence

- [x] 1.1 Create `app/src/hooks/useWishlist.jsx` mirroring `useCart`: a reducer
      over an ordered `string[]` of product ids with `TOGGLE`, `REMOVE`, `CLEAR`
      actions (`TOGGLE` adds if absent, removes if present; newest first)
- [x] 1.2 Initialize state from `localStorage` key `nimbus.wishlist`, wrapping
      `JSON.parse` in try/catch with a `[]` fallback (mirror `useCart.initial()`)
- [x] 1.3 Persist state to `localStorage` in a `useEffect` on every change
- [x] 1.4 Expose `{ ids, count, has, toggle, remove, clear, items }` via context,
      where `items` joins ids through `getProduct` and `filter(Boolean)`s unknowns
- [x] 1.5 Export a `useWishlist()` hook that throws outside its provider

## 2. Provider wiring

- [x] 2.1 Wrap `<App />` in `<WishlistProvider>` inside `<CartProvider>` in
      `app/src/main.jsx` (order: Theme > Auth > Cart > Wishlist > App)

## 3. Heart toggle control

- [x] 3.1 Add a wishlist toggle `<button>` to `app/src/components/ProductCard.jsx`,
      absolutely positioned top-right of the thumbnail with `z-10` so it sits
      above the card's `after:absolute after:inset-0` link overlay
- [x] 3.2 Give the toggle `data-testid="wishlist-toggle"`, `aria-pressed={saved}`,
      and a dynamic `aria-label` ("Save <name> to wishlist" / "Remove <name> from
      wishlist"); reflect saved state visually (filled vs outline heart)
- [x] 3.3 Add the same toggle to `app/src/routes/ProductDetail.jsx` near the
      add-to-cart controls, reusing the same hooks and ARIA conventions

## 4. Header badge and link

- [x] 4.1 Add a wishlist link/icon to `app/src/components/Header.jsx` pointing to
      `/wishlist`, alongside the existing cart icon
- [x] 4.2 Render a `data-testid="wishlist-badge"` count, shown only when
      `count > 0`, mirroring the cart badge markup

## 5. Wishlist page and route

- [x] 5.1 Create `app/src/routes/Wishlist.jsx` listing saved products; each row is
      `data-testid="wishlist-item"` with `data-product-id`
- [x] 5.2 Add a remove control per row (`aria-label="Remove <name> from wishlist"`)
      and an "Add to cart" button per row wired to `useCart`
- [x] 5.3 Show an empty-state message (e.g. "Your wishlist is empty") when there
      are no saved products
- [x] 5.4 Register a protected `/wishlist` route in `app/src/App.jsx` (wrap in
      `<ProtectedRoute>` like the other routes)

## 6. Tests

- [x] 6.1 Write `validator/features/wishlist.feature` covering: save from card,
      badge count, no-navigation on toggle, wishlist page list, remove, add-to-cart,
      persistence across reload, and saving an out-of-stock product
- [x] 6.2 Author `validator/scenarios/wishlist.mjs` exporting
      `wishlistScenarios(mcp, APP_URL)` (mirror `cart.mjs`: `evaluate` on
      `data-testid` hooks, `clickByRole`, `assertEqual`)
- [x] 6.3 Re-export `wishlistScenarios` from `validator/scenarios/index.mjs` and
      call it from `validator/run.mjs`

## 7. Verify

- [x] 7.1 `pnpm check` passes (Biome + markdownlint)
- [x] 7.2 All 9 wishlist scenarios pass under `pnpm demo`; the change adds no new
      failures (clean tree: 31/32 → with change: 40/41). The lone remaining
      failure — `auth › redirects to the catalogue after a successful sign-in` —
      is pre-existing on `main` and out of scope for this change
- [x] 7.3 `pnpm exec openspec validate add-wishlist --strict` still passes
