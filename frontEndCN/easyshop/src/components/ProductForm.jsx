import { useState } from "react";

function ProductForm({ product, onSave, onCancel, notify }) {
  // Use the existing product values when editing.
  const [title, setTitle] = useState(product?.title || "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [description, setDescription] = useState(product?.description || "");
  const [category, setCategory] = useState(product?.category || "");
  const [image, setImage] = useState(product?.image || "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    // Check that every field has a value.
    if (
      !title.trim() ||
      !price.trim() ||
      !description.trim() ||
      !category.trim() ||
      !image.trim()
    ) {
      notify("Please fill in all the fields.", "error");
      return;
    }

    // Check that the price is valid.
    const amount = Number(price);
    const validPrice = /^\d+(\.\d{1,2})?$/.test(price.trim());

    if (!Number.isFinite(amount) || amount <= 0 || !validPrice) {
      notify(
        "Enter a price greater than zero with up to two decimal places.",
        "error"
      );
      return;
    }

    // Check the image URL when creating a new product.
    if (!product) {
      try {
        const url = new URL(image.trim());

        if (url.protocol !== "https:" && url.protocol !== "http:") {
          throw new Error();
        }
      } catch {
        notify(
          "Enter a valid image URL starting with https:// or http://.",
          "error"
        );
        return;
      }
    }

    const productData = {
      title: title.trim(),
      price: amount,
      description: description.trim(),
      category: category.trim(),
      image: image.trim(),
    };

    // Disable the buttons while the product is being saved.
    setSaving(true);

    try {
      await onSave(productData);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="product-form" onSubmit={handleSubmit} noValidate>
      <label>
        Product title
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </label>

      <label>
        Price ($)
        <input
          inputMode="decimal"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          required
        />
      </label>

      <label>
        Description
        <textarea
          rows="3"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
        />
      </label>

      <label>
        Category
        <input
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          required
        />
      </label>

      {/* The image field is shown when creating a product. */}
      {!product && (
        <label>
          Image URL
          <input
            type="url"
            value={image}
            onChange={(event) => setImage(event.target.value)}
            required
          />
        </label>
      )}

      <div className="actions">
        <button type="submit" disabled={saving}>
          {saving ? "Saving…" : product ? "Save" : "Add Product"}
        </button>

        {/* Show Cancel when editing a product. */}
        {product && (
          <button
            type="button"
            className="secondary"
            disabled={saving}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ProductForm;