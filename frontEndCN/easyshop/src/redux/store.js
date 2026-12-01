import { configureStore } from "@reduxjs/toolkit";

import products, { restoreChanges } from "./productSlice";
import cart, { restoreCart } from "./cartSlice";

// Keep separate saved data for the demo API and each configured API.
const apiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
const storageKey = "easyshop:" + (apiUrl || "demo");

// Add the product and cart reducers to the store.
const store = configureStore({
  reducer: {
    products,
    cart,
  },
});

// Load saved product changes and cart items from localStorage.
try {
  const savedData = JSON.parse(localStorage.getItem(storageKey));

  if (savedData?.changes && Array.isArray(savedData.cart)) {
    store.dispatch(restoreChanges(savedData.changes));
    store.dispatch(restoreCart(savedData.cart));
  }
} catch {
  // Start with the initial state if saved data cannot be read.
}

let previousChanges = store.getState().products.changes;
let previousCart = store.getState().cart;

// Save changes whenever the product changes or cart items change.
store.subscribe(() => {
  const state = store.getState();
  const changes = state.products.changes;
  const cartItems = state.cart;

  // Skip saving if neither part has changed.
  if (changes === previousChanges && cartItems === previousCart) {
    return;
  }

  try {
    const dataToSave = {
      changes: changes,
      cart: cartItems,
    };

    localStorage.setItem(storageKey, JSON.stringify(dataToSave));

    previousChanges = changes;
    previousCart = cartItems;
  } catch (error) {
    console.warn("EasyShop could not save to localStorage.", error);
  }
});

export default store;