import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import ProductImage from "../components/ProductImage";
import {
  decreaseQuantity,
  increaseQuantity,
  removeFromCart,
  selectCartCount,
} from "../redux/cartSlice";

function Cart({ notify }) {
  const dispatch = useDispatch();

  // Get the cart items and total item count from Redux.
  const cart = useSelector((state) => state.cart);
  const count = useSelector(selectCartCount);

  // Calculate the total price of the cart.
  const total = cart.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  // Remove a product from the cart.
  function removeItem(id) {
    dispatch(removeFromCart(id));
    notify("Product removed from cart.");
  }

  return (
    <>
      <div className="page-heading">
        <h1>Cart</h1>
      </div>

      <div className="cart-layout">
        {cart.length === 0 ? (
          // Show a message when the cart is empty.
          <div className="notice empty-cart">
            <p>Your cart is empty.</p>

            <Link className="button secondary" to="/">
              Browse Products
            </Link>
          </div>
        ) : (
          // Show each product in the cart.
          <div className="cart-list">
            {cart.map((item) => (
              <article className="cart-item" key={item.id}>
                <ProductImage product={item} />

                <div>
                  <h2>{item.title}</h2>
                  <p className="price">
                    ${Number(item.price).toFixed(2)}
                  </p>
                </div>

                {/* Buttons to change the quantity */}
                <div className="actions quantity">
                  <button
                    type="button"
                    className="secondary"
                    aria-label="Decrease quantity"
                    disabled={item.quantity === 1}
                    onClick={() => dispatch(decreaseQuantity(item.id))}
                  >
                    −
                  </button>

                  <span aria-label={"Quantity " + item.quantity}>
                    {item.quantity}
                  </span>

                  <button
                    type="button"
                    className="secondary"
                    aria-label="Increase quantity"
                    onClick={() => dispatch(increaseQuantity(item.id))}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="danger"
                  onClick={() => removeItem(item.id)}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
        )}

        {/* Show the total items and price. */}
        <section className="cart-summary">
          <h2>Cart Summary</h2>

          <p>
            <span>Total items</span>
            <strong>{count}</strong>
          </p>

          <p className="total">
            <span>Total price</span>
            <strong>${total.toFixed(2)}</strong>
          </p>
        </section>
      </div>
    </>
  );
}

export default Cart;