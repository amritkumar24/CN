import { createSlice } from "@reduxjs/toolkit";
import { deleteProduct, editProduct } from "./productSlice";

const cartSlice = createSlice({
  name: "cart",
  initialState: [],

  reducers: {
    // Load the cart saved in localStorage.
    restoreCart(state, action) {
      return action.payload;
    },

    // Add a product or increase its quantity if it is already in the cart.
    addToCart(state, action) {
      const product = action.payload;
      const item = state.find((entry) => entry.id === product.id);

      if (item) {
        item.quantity += 1;
      } else {
        state.push({ ...product, quantity: 1 });
      }
    },

    // Increase the quantity of a cart item.
    increaseQuantity(state, action) {
      const item = state.find((entry) => entry.id === action.payload);

      if (item) {
        item.quantity += 1;
      }
    },

    // Keep the quantity at one or more.
    decreaseQuantity(state, action) {
      const item = state.find((entry) => entry.id === action.payload);

      if (item && item.quantity > 1) {
        item.quantity -= 1;
      }
    },

    // Remove a product from the cart.
    removeFromCart(state, action) {
      return state.filter((item) => item.id !== action.payload);
    },
  },

  extraReducers(builder) {
    builder
      // Update the cart item when its product is edited.
      .addCase(editProduct.fulfilled, (state, action) => {
        const product = action.payload;
        const index = state.findIndex((item) => item.id === product.id);

        if (index !== -1) {
          const quantity = state[index].quantity;
          state[index] = { ...product, quantity };
        }
      })

      // Remove the cart item when its product is deleted.
      .addCase(deleteProduct.fulfilled, (state, action) => {
        return state.filter((item) => item.id !== action.payload);
      });
  },
});

// Calculate the total number of items in the cart.
export const selectCartCount = (state) => {
  return state.cart.reduce((count, item) => count + item.quantity, 0);
};

export const {
  restoreCart,
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
} = cartSlice.actions;

export default cartSlice.reducer;