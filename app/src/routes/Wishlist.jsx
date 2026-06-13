/**
 * @file Wishlist route — saved products with a per-row "Add to cart" shortcut
 * and a remove control. Empty state deep-links back to the catalogue.
 */

import { Link } from "react-router-dom";

import { useCart } from "../hooks/useCart.jsx";
import { useWishlist } from "../hooks/useWishlist.jsx";

export default function Wishlist() {
  const { items, remove } = useWishlist();
  const { add } = useCart();

  if (items.length === 0) {
    return (
      <section className="rounded-(--radius-card) border border-dashed border-border bg-surface-2 p-12 text-center">
        <h1 className="text-2xl font-semibold">Your wishlist is empty</h1>
        <p className="mt-2 text-sm text-muted">
          Tap the heart on any product to save it for later.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-1 rounded-full bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Browse the catalogue
        </Link>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Your wishlist</h1>
        <span className="text-sm text-muted">{items.length} saved</span>
      </header>

      <ul data-testid="wishlist-items" className="flex flex-col divide-y divide-border">
        {items.map((product) => (
          <li
            key={product.id}
            data-testid="wishlist-item"
            data-product-id={product.id}
            className="flex items-center gap-4 py-4"
          >
            <div
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-50 to-brand-200 text-2xl dark:from-brand-700/30 dark:to-brand-500/10"
            >
              {product.emoji}
            </div>

            <div className="min-w-0 flex-1">
              <Link
                to={`/product/${product.id}`}
                className="block text-sm font-semibold text-fg hover:text-brand-600"
              >
                {product.name}
              </Link>
              <p className="text-xs text-muted">{product.category}</p>
            </div>

            <div className="w-20 text-right text-sm font-semibold tabular-nums">
              ${product.price}
            </div>

            <button
              type="button"
              aria-label={`Add ${product.name} to cart`}
              onClick={() => add(product.id, 1)}
              disabled={product.stock <= 0}
              className="rounded-full bg-brand-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add to cart
            </button>

            <button
              type="button"
              aria-label={`Remove ${product.name} from wishlist`}
              onClick={() => remove(product.id)}
              className="ml-1 rounded-full p-1.5 text-muted hover:bg-danger/10 hover:text-danger"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
