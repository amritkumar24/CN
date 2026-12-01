import { createAsyncThunk, createSlice, nanoid } from "@reduxjs/toolkit";

// Use the configured API URL, or the local demo API.
const apiUrl =
  import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "") || "/api";

const productsUrl = apiUrl + "/products";

// Get the initial products from the API.
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async () => {
    const response = await fetch(productsUrl);

    if (!response.ok) {
      throw new Error(
        "Could not load products (HTTP " + response.status + ")."
      );
    }

    const products = await response.json();

    if (!Array.isArray(products)) {
      throw new Error("The product API returned an unexpected response.");
    }

    return products;
  }
);

// Add a new product through the API.
export const addProduct = createAsyncThunk(
  "products/addProduct",
  async (fields) => {
    // The mock API forgets new products, so give each one a local ID.
    const product = {
      ...fields,
      id: "local-" + nanoid(),
    };

    await writeProduct(productsUrl, "POST", product);
    return product;
  }
);

// Update a product through the API.
export const editProduct = createAsyncThunk(
  "products/editProduct",
  async (product) => {
    const url = productsUrl + "/" + encodeURIComponent(product.id);

    await writeProduct(url, "PATCH", product, product.id);
    return product;
  }
);

// Delete a product through the API.
export const deleteProduct = createAsyncThunk(
  "products/deleteProduct",
  async (id) => {
    const url = productsUrl + "/" + encodeURIComponent(id);

    await writeProduct(url, "DELETE", undefined, id);
    return id;
  }
);

// Send a request to add, edit, or delete a product.
async function writeProduct(url, method, product, id) {
  const options = { method };

  if (product) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(product);
  }

  const response = await fetch(url, options);

  // The mock API may return 404 for a product created in this browser.
  const isLocalProduct = String(id).startsWith("local-");
  const isLocalNotFound = response.status === 404 && isLocalProduct;

  if (!response.ok && !isLocalNotFound) {
    throw new Error("The product API returned HTTP " + response.status + ".");
  }
}

const productSlice = createSlice({
  name: "products",

  initialState: {
    items: [],
    changes: {
      added: [],
      edited: {},
      deleted: [],
    },
    loading: true,
    error: "",
    sorted: false,
  },

  reducers: {
    // Restore product changes saved in localStorage.
    restoreChanges(state, action) {
      state.changes = action.payload;
    },

    // Turn price sorting on or off.
    setSorted(state, action) {
      state.sorted = action.payload;
    },
  },

  extraReducers(builder) {
    builder
      // Show loading while products are being fetched.
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = "";
      })

      // Apply saved changes to the products from the API.
      .addCase(fetchProducts.fulfilled, (state, action) => {
        const { added, edited, deleted } = state.changes;

        const products = action.payload
          .filter((product) => !deleted.includes(product.id))
          .map((product) => edited[product.id] || product);

        state.items = [...products, ...added];
        state.loading = false;
      })

      // Save the error if products cannot be loaded.
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })

      // Add the new product to the list and saved changes.
      .addCase(addProduct.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.changes.added.push(action.payload);
      })

      // Update the product in the list and saved changes.
      .addCase(editProduct.fulfilled, (state, action) => {
        const product = action.payload;
        const index = state.items.findIndex((item) => item.id === product.id);

        if (index !== -1) {
          state.items[index] = product;
        }

        const addedIndex = state.changes.added.findIndex(
          (item) => item.id === product.id
        );

        if (addedIndex !== -1) {
          state.changes.added[addedIndex] = product;
        } else {
          state.changes.edited[product.id] = product;
        }
      })

      // Remove the product and remember the deletion.
      .addCase(deleteProduct.fulfilled, (state, action) => {
        const id = action.payload;

        state.items = state.items.filter((product) => product.id !== id);

        if (String(id).startsWith("local-")) {
          state.changes.added = state.changes.added.filter(
            (product) => product.id !== id
          );
        } else {
          state.changes.deleted.push(id);
          delete state.changes.edited[id];
        }
      });
  },
});

export const { restoreChanges, setSorted } = productSlice.actions;
export default productSlice.reducer;