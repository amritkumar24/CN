function ProductImage({ product, className = "" }) {
  const { image, title } = product;

  // Use the full URL for online images and the base path for local images.
  let imagePath = image;

  if (!/^https?:\/\//i.test(image)) {
    imagePath = import.meta.env.BASE_URL + image;
  }

  // Hide the image if it cannot be loaded.
  function handleImageError(event) {
    event.currentTarget.hidden = true;
  }

  return (
    <div className={"product-image " + className}>
      <span aria-hidden="true">Image unavailable</span>

      <img
        key={imagePath}
        src={imagePath}
        alt={title}
        onError={handleImageError}
      />
    </div>
  );
}

export default ProductImage;