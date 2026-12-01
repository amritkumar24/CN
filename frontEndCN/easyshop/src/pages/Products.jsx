import { useDispatch, useSelector } from "react-redux";

import ProductCard from "../components/ProductCard";
import { fetchProducts, setSorted } from "../redux/productSlice";

function Products({ notify }) {
  const dispatch = useDispatch();

  // Get the products and their status from Redux.
  const { items, loading, error, sorted } = useSelector(
    (state) => state.products
  );

  // Sort a copy so the original product order stays unchanged.
  let products = items;

  if (sorted) {
    products = [...items].sort((a, b) => a.price - b.price);
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>All Products</h1>

          {!loading && !error && (
            <p className="muted">
              {items.length} {items.length === 1 ? "product" : "products"}
            </p>
          )}
        </div>

        {/* Show sorting buttons when products are available. */}
        {!loading && !error && items.length > 0 && (
          <div className="actions">
            <button
              type="button"
              className={sorted ? "" : "secondary"}
              aria-pressed={sorted}
              onClick={() => dispatch(setSorted(true))}
            >
              Sort by Price
            </button>

            {sorted && (
              <button
                type="button"
                className="secondary"
                aria-label="Clear price sort"
                onClick={() => dispatch(setSorted(false))}
              >
                ×
              </button>
            )}
          </div>
        )}
      </div>

      {loading && <p role="status">Loading products…</p>}

      {/* Show an error and a button to try loading again. */}
      {error && (
        <div className="notice error">
          <p role="alert">
            {error.startsWith("Could not load products")
              ? error
              : "Could not load products. " + error}
          </p>

          <button
            type="button"
            className="secondary"
            onClick={() => dispatch(fetchProducts())}
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <p className="notice">There are no products yet.</p>
      )}

      {/* Display the product cards. */}
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            notify={notify}
          />
        ))}
      </div>
    </>
  );
}

export default Products;