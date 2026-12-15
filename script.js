document.addEventListener("DOMContentLoaded", function () {

  // Product Gallery
  const images = [
    "Korsy-Double-blue-shawl.webp",
    "Four-Way-Blue-Shawl-Side.png",
    "Four-Way Blue Shawl Fashion Study Back.png"
  ];

  const mainImage = document.getElementById("mainImage");
  const thumbnails = document.querySelectorAll(".thumbnail");

  let currentImage = 0;

  function showImage(index) {
    currentImage = (index + images.length) % images.length;

    mainImage.src = images[currentImage];

    thumbnails.forEach((thumbnail, i) => {
      thumbnail.classList.toggle("active", i === currentImage);
    });
  }

  thumbnails.forEach((thumbnail, index) => {
    thumbnail.addEventListener("click", function () {
      showImage(index);
    });
  });

  document.getElementById("prevImage").addEventListener("click", function () {
    showImage(currentImage - 1);
  });

  document.getElementById("nextImage").addEventListener("click", function () {
    showImage(currentImage + 1);
  });

  // Quantity
  const quantityElement = document.getElementById("quantity");
  let quantity = 1;

  document.getElementById("plus").addEventListener("click", function () {
    quantity++;
    quantityElement.textContent = quantity;
  });

  document.getElementById("minus").addEventListener("click", function () {
    if (quantity > 1) {
      quantity--;
      quantityElement.textContent = quantity;
    }
  });

  // Color Selection
  const colorButtons = document.querySelectorAll(".color");

  colorButtons.forEach(button => {
    button.addEventListener("click", function () {
      colorButtons.forEach(item => item.classList.remove("active"));
      button.classList.add("active");
    });
  });

  // Demo Add to Cart
  document.getElementById("addButton").addEventListener("click", function () {

    const selectedColor = document.querySelector(".color.active");

    alert(
      "Product: " +
      document.getElementById("productName").textContent +
      "\nColor: " + (selectedColor ? selectedColor.dataset.color : "") +
      "\nQuantity: " + quantity
    );

  });

});
