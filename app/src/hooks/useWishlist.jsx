/**
 * @file Wishlist context — an ordered list of saved product ids, persisted to
 * localStorage so favorites survive across sessions.
 *
 * Deliberately longer-lived than the cart: the cart lives in sessionStorage
 * (scoped to a single demo run), whereas a wishlist is an intent to remember,
 * so it follows {@link useTheme}'s localStorage pattern instead.
 *
 * Canonical state is a `string[]` of product ids, newest first. The saved
 * count, a membership test, and the joined product list are all derived from
 * that array plus the {@link products} data.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import { getProduct } from "../data/products.js";

const STORAGE_KEY = "nimbus.wishlist";

/** @typedef {string[]} WishlistState — ordered product ids, newest first. */

/**
 * @typedef {(
 *   | { type: "TOGGLE", id: string }
 *   | { type: "REMOVE", id: string }
 *   | { type: "CLEAR" }
 * )} WishlistAction
 */

/**
 * @param {WishlistState} state
 * @param {WishlistAction} action
 * @returns {WishlistState}
 */
function reducer(state, action) {
  switch (action.type) {
    case "TOGGLE":
      return state.includes(action.id)
        ? state.filter((id) => id !== action.id)
        : [action.id, ...state];
    case "REMOVE":
      return state.filter((id) => id !== action.id);
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

/** @returns {WishlistState} */
function initial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((id) => typeof id === "string");
    }
  } catch {
    /* fall through */
  }
  return [];
}

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, dispatch] = useReducer(reducer, undefined, initial);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }, [ids]);

  const toggle = useCallback((id) => dispatch({ type: "TOGGLE", id }), []);
  const remove = useCallback((id) => dispatch({ type: "REMOVE", id }), []);
  const clear = useCallback(() => dispatch({ type: "CLEAR" }), []);
  const has = useCallback((id) => ids.includes(id), [ids]);

  /** Saved products joined with catalogue data; unknown ids are skipped. */
  const items = useMemo(() => ids.map((id) => getProduct(id)).filter(Boolean), [ids]);

  const value = useMemo(
    () => ({ ids, items, count: ids.length, has, toggle, remove, clear }),
    [ids, items, has, toggle, remove, clear],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
