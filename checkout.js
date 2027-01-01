document.addEventListener("DOMContentLoaded", () => {

  const cart = JSON.parse(
    localStorage.getItem("naqadaCart") || "[]"
  );

  const itemsContainer = document.getElementById("checkoutItems");
  const totalElement = document.getElementById("checkoutTotal");

  const money = value =>
    Number(value || 0).toLocaleString("en-US") + " EGP";

  function productImages(product) {
    let images = [];

    if (Array.isArray(product.images)) {
      images = product.images.map(image =>
        typeof image === "string" ? image : image.url
      );
    }

    if (product.thumb) {
      images.unshift(product.thumb);
    }

    return [...new Set(images.filter(Boolean))];
  }

  function productPrice(product) {
    return Number(
      product.sale_price > 0
        ? product.sale_price
        : product.price || 0
    );
  }

  function renderCheckout() {

    itemsContainer.innerHTML = "";

    let total = 0;

    if (!cart.length) {
      itemsContainer.innerHTML =
        "<p>Your bag is empty.</p>";

      totalElement.textContent = money(0);
      return;
    }

    cart.forEach(item => {

      const price = item.variant
        ? Number(
            item.variant.sale_price ||
            item.variant.price ||
            0
          )
        : productPrice(item.product);

      total += price * item.quantity;

      const row = document.createElement("div");
      row.className = "checkout-product";

      const image = document.createElement("img");

      image.src =
        productImages(item.product)[0] ||
        "https://placehold.co/120x150";

      image.alt = item.product.name;

      const info = document.createElement("div");
      info.className = "checkout-product-info";

      const name = document.createElement("strong");
      name.textContent = item.product.name;

      const details = document.createElement("p");

      details.textContent = item.variant
        ? item.variant.variation_props.map(
            prop => prop.variation_prop
          ).join(", ")
        : "";

      const quantity = document.createElement("p");
      quantity.textContent = "Quantity: " + item.quantity;

      const itemTotal = document.createElement("p");
      itemTotal.textContent =
        money(price * item.quantity);

      info.append(name, details, quantity, itemTotal);

      row.append(image, info);

      itemsContainer.appendChild(row);

    });

    totalElement.textContent = money(total);
  }

  renderCheckout();

  document.getElementById("checkoutForm")
    .addEventListener("submit", event => {

      event.preventDefault();

      if (!cart.length) {
        alert("Your bag is empty.");
        return;
      }

      alert("Checkout form is ready. Order connection is the next step.");

    });

});
