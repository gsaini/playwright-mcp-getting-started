/**
 * @file Wishlist scenarios — save/unsave from the catalogue, header badge sync,
 * the wishlist page (list, remove, add-to-cart), out-of-stock saving, and
 * cross-reload persistence.
 *
 * Runs last in the suite. The group resets its own storage (wishlist + cart)
 * so it does not depend on the end state of earlier groups; auth lives under a
 * separate key (`nimbus.user`) and is left untouched, so the session stays
 * logged in across the reloads below.
 */

import { assert, assertEqual, group, scenario } from "../lib/harness.mjs";
import {
  clickByRole,
  currentUrl,
  evaluate,
  navigate,
  waitForRender,
  waitForText,
} from "../lib/helpers.mjs";

/** Header wishlist badge text, or null when absent. */
const wishlistBadge = (mcp) =>
  evaluate(
    mcp,
    () => document.querySelector('[data-testid="wishlist-badge"]')?.textContent ?? null,
  );

/** Header cart badge text, or null when absent. */
const cartBadge = (mcp) =>
  evaluate(mcp, () => document.querySelector('[data-testid="cart-badge"]')?.textContent ?? null);

/** Product ids currently listed on the wishlist page. */
const savedIds = (mcp) =>
  evaluate(mcp, () =>
    Array.from(document.querySelectorAll('[data-testid="wishlist-item"]')).map(
      (li) => li.dataset.productId,
    ),
  );

/**
 * @param {import("../lib/mcp-client.mjs").PlaywrightMcp} mcp
 * @param {string} APP_URL
 */
export async function wishlistScenarios(mcp, APP_URL) {
  group("wishlist");

  // Self-contained start: clear the wishlist + cart keys (not auth) so counts
  // are deterministic regardless of what earlier groups left behind. The next
  // full navigation re-initialises both providers from the cleared storage.
  await navigate(mcp, APP_URL);
  await evaluate(mcp, () => {
    localStorage.removeItem("nimbus.wishlist");
    sessionStorage.removeItem("nimbus.cart");
  });

  await scenario("empty wishlist shows a message", async () => {
    await navigate(mcp, `${APP_URL}wishlist`);
    await waitForText(mcp, "Your wishlist is empty");
    assertEqual(await savedIds(mcp), [], "no items listed when empty");
    assertEqual(await wishlistBadge(mcp), null, "no wishlist badge when empty");
  });

  await scenario("saving a product from the catalogue", async () => {
    await navigate(mcp, APP_URL);
    await waitForText(mcp, "Catalogue");
    await clickByRole(mcp, "button", "Save Aurora Wireless Headphones to wishlist");
    await waitForRender(mcp);

    const pressed = await evaluate(mcp, () =>
      document
        .querySelector('[data-product-id="headphones-aurora"] [data-testid="wishlist-toggle"]')
        ?.getAttribute("aria-pressed"),
    );
    assertEqual(pressed, "true", "toggle should be pressed after saving");
    assertEqual(await wishlistBadge(mcp), "1", "badge reads 1 after first save");
  });

  await scenario("badge reflects the saved count", async () => {
    await clickByRole(mcp, "button", "Save Polaris Mechanical Keyboard to wishlist");
    await waitForRender(mcp);
    assertEqual(await wishlistBadge(mcp), "2", "badge reads 2 after second save");
  });

  await scenario("toggling the heart does not navigate away", async () => {
    await clickByRole(mcp, "button", "Save Vega Wireless Mouse to wishlist");
    await waitForRender(mcp);
    const url = await currentUrl(mcp);
    assert(!url.includes("/product/"), `expected to stay on catalogue, got ${url}`);
    assertEqual(await wishlistBadge(mcp), "3", "badge reads 3 after third save");
  });

  await scenario("out-of-stock products can be saved", async () => {
    await clickByRole(mcp, "button", "Save Orion 4K Webcam to wishlist");
    await waitForRender(mcp);
    assertEqual(await wishlistBadge(mcp), "4", "badge reads 4 after saving out-of-stock item");
  });

  await scenario("wishlist page lists every saved product", async () => {
    await navigate(mcp, `${APP_URL}wishlist`);
    await waitForText(mcp, "Your wishlist");
    const ids = [...(await savedIds(mcp))].sort();
    assertEqual(
      ids,
      ["headphones-aurora", "keyboard-polaris", "mouse-vega", "webcam-orion"],
      "all four saved products listed",
    );
  });

  await scenario("removing a product from the wishlist page", async () => {
    await clickByRole(mcp, "button", "Remove Polaris Mechanical Keyboard from wishlist");
    await waitForRender(mcp);
    const ids = await savedIds(mcp);
    assert(!ids.includes("keyboard-polaris"), "Polaris should be gone from the list");
    assertEqual(ids.length, 3, "three products remain");
    assertEqual(await wishlistBadge(mcp), "3", "badge falls to 3 after removal");
  });

  await scenario("adding a wishlisted product to the cart", async () => {
    await clickByRole(mcp, "button", "Add Aurora Wireless Headphones to cart");
    await waitForRender(mcp);
    assertEqual(await cartBadge(mcp), "1", "cart badge reads 1 after add-to-cart");
  });

  await scenario("saved products persist across a reload", async () => {
    await navigate(mcp, `${APP_URL}wishlist`);
    await waitForText(mcp, "Your wishlist");
    assertEqual(await wishlistBadge(mcp), "3", "badge persists after reload");
    assertEqual((await savedIds(mcp)).length, 3, "three products persist after reload");
  });
}
