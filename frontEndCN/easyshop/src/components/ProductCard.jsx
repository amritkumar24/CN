import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";

import { addToCart } from "../redux/cartSlice";
import { deleteProduct, editProduct } from "../redux/productSlice";

import ProductForm from "./ProductForm";
import ProductImage from "./ProductImage";

function ProductCard({ product, notify }) {
  const dispatch = useDispatch();

  // Track whether the product is being edited or deleted.
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Save the edited product.
  async function saveProduct(fields) {
    try {
      const updatedProduct = {
        ...fields,
        id: product.id,
      };

      await dispatch(editProduct(updatedProduct)).unwrap();

      setEditing(false);
      notify("Product updated successfully.");
    } catch (error) {
      notify("Could not update the product. " + error.message, "error");
    }
  }

  // Delete the product.
  async function removeProduct() {
    setDeleting(true);

    try {
      await dispatch(deleteProduct(product.id)).unwrap();
      notify("Product deleted successfully.");
    } catch (error) {
      notify("Could not delete the product. " + error.message, "error");
      setDeleting(false);
    }
  }

  // Add the product to the cart.
  function addItem() {
    dispatch(addToCart(product));
    notify("Product added to cart.");
  }

  return (
    <article className="product-card">
      <ProductImage product={product} />

      <div className="card-content">
        {editing ? (
          // Show the form when the Edit button is clicked.
          <ProductForm
            product={product}
            onSave={saveProduct}
            onCancel={() => setEditing(false)}
            notify={notify}
          />
        ) : (
          // Show the product details and buttons.
          <>
            <p className="category">{product.category}</p>
            <h2>{product.title}</h2>
            <p className="price">
              ${Number(product.price).toFixed(2)}
            </p>

            <div className="actions card-actions">
              <Link
                className="button secondary"
                to={"/products/" + product.id}
              >
                View Details
              </Link>

              <button type="button" disabled={deleting} onClick={addItem}>
                Add to Cart
              </button>
            </div>

            <div className="actions edit-actions">
              <button
                type="button"
                className="secondary"
                disabled={deleting}
                onClick={() => setEditing(true)}
              >
                <span aria-hidden="true">✎</span> Edit
              </button>

              <button
                type="button"
                className="danger"
                disabled={deleting}
                onClick={removeProduct}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  );
}

export default ProductCard;