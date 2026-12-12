```javascript
document.addEventListener("DOMContentLoaded", function () {

  // Product quantity
  const quantityElement = document.getElementById("quantity");
  const minusButton = document.getElementById("minus");
  const plusButton = document.getElementById("plus");

  let quantity = 1;

  plusButton.addEventListener("click", function () {
    quantity++;
    quantityElement.textContent = quantity;
  });

  minusButton.addEventListener("click", function () {
    if (quantity > 1) {
      quantity--;
      quantityElement.textContent = quantity;
    }
  });

  // Color selection
  const colorButtons = document.querySelectorAll(".color");

  colorButtons.forEach(function (button) {
    button.addEventListener("click", function () {

      colorButtons.forEach(function (item) {
        item.classList.remove("active");
      });

      button.classList.add("active");

      console.log("Selected color:", button.dataset.color);
    });
  });

  // Add to cart demo
  const addButton = document.getElementById("addButton");

  addButton.addEventListener("click", function () {

    const selectedColor = document.querySelector(".color.active");

    const product = {
      name: document.getElementById("productName").textContent,
      price: document.getElementById("productPrice").textContent,
      color: selectedColor ? selectedColor.dataset.color : "",
      quantity: quantity
    };

    console.log("Product added:", product);

    alert("Product added successfully!");
  });

});
```
