import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import Notification from "./components/Notification";
import Products from "./pages/Products";
import CreateProduct from "./pages/CreateProduct";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import { fetchProducts } from "./redux/productSlice";

function App() {
  const dispatch = useDispatch();
  const [notification, setNotification] = useState(null);

  // Load products when the app opens.
  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  // Hide the notification after five seconds.
  useEffect(() => {
    if (!notification) {
      return;
    }

    const timer = setTimeout(() => {
      setNotification(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [notification]);

  // Show a success or error message.
  function notify(message, type = "success") {
    setNotification({ message, type });
  }

  return (
    <>
      <Navbar />

      <main className="container main-content">
        <Notification
          notification={notification}
          close={() => setNotification(null)}
        />

        {/* Show the page that matches the URL. */}
        <Routes>
          <Route path="/" element={<Products notify={notify} />} />
          <Route path="/create" element={<CreateProduct notify={notify} />} />
          <Route
            path="/products/:id"
            element={<ProductDetails notify={notify} />}
          />
          <Route path="/cart" element={<Cart notify={notify} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

export default App;