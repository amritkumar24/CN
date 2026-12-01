import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";

import ProductImage from "../components/ProductImage";
import { addToCart } from "../redux/cartSlice";

function ProductDetails({ notify }) {
  const { id } = useParams();
  const dispatch = useDispatch();

  // Get the products and their loading status from Redux.
  const { items, loading, error } = useSelector((state) => state.products);

  // Find the product that matches the ID in the URL.
  const product = items.find((item) => String(item.id) === id);

  // Add this product to the cart.
  function addItem() {
    dispatch(addToCart(product));
    notify("Product added to cart.");
  }

  return (
    <>
      <div className="page-heading">
        <Link className="button secondary" to="/">
          ← Back to Products
        </Link>
      </div>

      {/* Show the loading or error message when needed. */}
      {loading && <p role="status">Loading product…</p>}

      {error && (
        <p role="alert" className="notice error">
          Could not load product details. {error}
        </p>
      )}

      {!loading && !error && !product && (
        <p className="notice">Product not found.</p>
      )}

      {/* Show the product when it is available. */}
      {product && (
        <article className="details">
          <ProductImage product={product} />

          <div className="details-content">
            <p className="category">{product.category}</p>
            <h1>{product.title}</h1>
            <p className="price">${Number(product.price).toFixed(2)}</p>
            <p className="description">{product.description}</p>

            <button type="button" onClick={addItem}>
              Add to Cart
            </button>
          </div>
        </article>
      )}
    </>
  );
}

export default ProductDetails;