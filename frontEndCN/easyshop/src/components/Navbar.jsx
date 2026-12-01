import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import { selectCartCount } from "../redux/cartSlice";

function Navbar() {
  // Get the total number of items in the cart.
  const cartCount = useSelector(selectCartCount);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Website name */}
        <Link className="brand" to="/">
          EasyShop
        </Link>

        {/* Navigation links */}
        <nav aria-label="Main navigation">
          <NavLink to="/" end>
            All Products
          </NavLink>

          <NavLink to="/create">
            Create Product
          </NavLink>

          <NavLink to="/cart">
            Cart <span className="cart-count">{cartCount}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;