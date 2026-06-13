Feature: Wishlist
  Save products for later from the catalogue or detail page, review them on a
  dedicated page, and move them into the cart. A heart toggle on each product
  card reflects saved state; the header shows a live saved-count badge.

  Group: wishlist
  Exports: wishlistScenarios(mcp, APP_URL)

  Background
    Runs after the cart/checkout flow. The wishlist and cart storage keys are
    reset at the start so the group is self-contained; the demo session stays
    logged in (auth lives under a separate storage key).

  Scenario: an empty wishlist shows a message
    With nothing saved, /wishlist shows "Your wishlist is empty" and lists no
    items, and the header shows no wishlist badge.

  Scenario: saving a product from the catalogue
    Clicking the heart on the Aurora Wireless Headphones card marks it saved
    (the toggle becomes pressed) and the header wishlist badge reads "1".

  Scenario: the badge reflects the saved count
    Saving Polaris Mechanical Keyboard as well bumps the badge to "2".

  Scenario: toggling the heart does not navigate away
    Clicking the heart on the Vega Wireless Mouse card saves it and bumps the
    badge to "3", but the browser stays on the catalogue (no navigation to the
    product detail page).

  Scenario: out-of-stock products can be saved
    The Orion 4K Webcam is out of stock but can still be wishlisted; saving it
    bumps the badge to "4".

  Scenario: the wishlist page lists every saved product
    Visiting /wishlist lists exactly the four saved products by id.

  Scenario: removing a product from the wishlist page
    Removing Polaris Mechanical Keyboard drops it from the list and the badge
    falls to "3".

  Scenario: adding a wishlisted product to the cart
    Clicking "Add to cart" for the Aurora Wireless Headphones adds it to the
    cart; the header cart badge reads "1".

  Scenario: saved products persist across a reload
    After reloading the page, the wishlist badge still reads "3" and the
    wishlist page still lists the three remaining products.
