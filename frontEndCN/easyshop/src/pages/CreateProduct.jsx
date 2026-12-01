import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import ProductForm from "../components/ProductForm";
import { addProduct } from "../redux/productSlice";

function CreateProduct({ notify }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Add the new product and return to the products page.
  async function saveProduct(fields) {
    try {
      await dispatch(addProduct(fields)).unwrap();

      notify("Product added successfully.");
      navigate("/");
    } catch (error) {
      notify("Could not add the product. " + error.message, "error");
    }
  }

  return (
    <>
      <div className="page-heading">
        <h1>Create Product</h1>
      </div>

      {/* Show the form for the new product. */}
      <div className="form-panel">
        <ProductForm onSave={saveProduct} notify={notify} />
      </div>
    </>
  );
}

export default CreateProduct;