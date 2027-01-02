document.addEventListener("DOMContentLoaded", () => {

  const API = "https://naqada-api.semonphilip10.workers.dev";

  let cart = JSON.parse(
    localStorage.getItem("naqadaCart") || "[]"
  );

  const itemsContainer = document.getElementById("checkoutItems");
  const totalElement = document.getElementById("checkoutTotal");
  const form = document.getElementById("checkoutForm");
  const submitButton = form.querySelector('[type="submit"]');

  const money = value =>
    Number(value || 0).toLocaleString("en-US") + " EGP";

  function productImages(product) {
    let images = [];

    if (Array.isArray(product.images)) {
      images = product.images.map(image =>
        typeof image === "string" ? image : image.url
      );
    }

    if (product.thumb) images.unshift(product.thumb);

    return [...new Set(images.filter(Boolean))];
  }

  function productPrice(product) {
    return Number(
      product.sale_price > 0
        ? product.sale_price
        : product.price || 0
    );
  }

  function getItemPrice(item) {
    return item.variant
      ? Number(
          item.variant.sale_price ||
          item.variant.price ||
          0
        )
      : productPrice(item.product);
  }

  function renderCheckout() {
    itemsContainer.innerHTML = "";

    let total = 0;

    if (!cart.length) {
      itemsContainer.textContent = "Your bag is empty.";
      totalElement.textContent = money(0);
      submitButton.disabled = true;
      return;
    }

    submitButton.disabled = false;

    cart.forEach(item => {
      const price = getItemPrice(item);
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
        ? (item.variant.variation_props || [])
            .map(prop => prop.variation_prop)
            .join(", ")
        : "";

      const quantity = document.createElement("p");
      quantity.textContent = "Quantity: " + item.quantity;

      const itemTotal = document.createElement("p");
      itemTotal.textContent = money(price * item.quantity);

      info.append(name, details, quantity, itemTotal);
      row.append(image, info);
      itemsContainer.appendChild(row);
    });

    totalElement.textContent = money(total);
  }

  renderCheckout();

  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!cart.length) {
      alert("Your bag is empty.");
      return;
    }

    const orderProducts = cart.map(item => {
      if (!item.product.id) {
        throw new Error("A product ID is missing.");
      }

      if (item.product.variations?.length && !item.variant?.id) {
        throw new Error(
          "Please select a valid option for " + item.product.name
        );
      }

      return {
        product_id: item.product.id,
        ...(item.variant ? { variant_id: item.variant.id } : {}),
        quantity: Number(item.quantity)
      };
    });

    const orderData = {
      full_name: document.getElementById("customerName").value.trim(),
      phone: document.getElementById("customerPhone").value.trim(),
      phone_alt: document.getElementById("customerWhatsApp").value.trim(),
      country: "Egypt",
      government: document.getElementById("customerGovernorate").value.trim(),
      address:
        document.getElementById("customerCity").value.trim() +
        " - " +
        document.getElementById("customerAddress").value.trim(),
      payment_method: "cod",
      note: document.getElementById("orderNotes").value.trim(),
      products: orderProducts
    };

    submitButton.disabled = true;
    submitButton.textContent = "PLACING ORDER...";

    try {
      const response = await fetch(API + "/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(orderData)
      });

      const result = await response.json();

      if (!response.ok) {
        console.error("EasyOrders error:", result);
        throw new Error(
          result.message ||
          result.error ||
          "Unable to create your order."
        );
      }

      localStorage.removeItem("naqadaCart");

      alert(
        "Thank you! Your order has been submitted successfully."
      );

      window.location.href = "index.html";

    } catch (error) {
      console.error("Checkout error:", error);

      alert(
        error.message ||
        "Something went wrong. Please try again."
      );

      submitButton.disabled = false;
      submitButton.textContent = "PLACE ORDER";
    }
  });

});
