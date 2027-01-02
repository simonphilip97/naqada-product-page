document.addEventListener("DOMContentLoaded", () => {

  const API = "https://naqada-api.semonphilip10.workers.dev";

  let cart = JSON.parse(
    localStorage.getItem("naqadaCart") || "[]"
  );

  const itemsContainer = document.getElementById("checkoutItems");
  const subtotalElement = document.getElementById("checkoutSubtotal");
  const shippingElement = document.getElementById("checkoutShipping");
  const totalElement = document.getElementById("checkoutTotal");
  const governorateSelect = document.getElementById("customerGovernorate");
  const form = document.getElementById("checkoutForm");
  const submitButton = form.querySelector('[type="submit"]');

  const shippingRates = {
    "Cairo": 120,
    "Giza": 120,
    "Alexandria": 125,
    "Beheira": 125,
    "Sharqia": 135,
    "Dakahlia": 135,
    "Gharbia": 135,
    "Port Said": 135,
    "Damietta": 135,
    "Ismailia": 135,
    "Kafr El Sheikh": 135,
    "Monufia": 135,
    "Qalyubia": 135,
    "Suez": 135,
    "North Coast": 175,
    "Matrouh": 175,
    "New Valley": 190,
    "North Sinai": 190,
    "South Sinai": 190,
    "Fayoum": 150,
    "Beni Suef": 150,
    "Minya": 150,
    "Red Sea": 165,
    "Assiut": 150,
    "Sohag": 150,
    "Qena": 165,
    "Luxor": 165,
    "Aswan": 165
  };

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

  function getShippingCost() {
    return shippingRates[governorateSelect.value] || 0;
  }

  function renderCheckout() {
    itemsContainer.innerHTML = "";

    let subtotal = 0;

    if (!cart.length) {
      itemsContainer.textContent = "Your bag is empty.";
      subtotalElement.textContent = money(0);
      shippingElement.textContent = money(0);
      totalElement.textContent = money(0);
      submitButton.disabled = true;
      return;
    }

    submitButton.disabled = false;

    cart.forEach(item => {
      const price = getItemPrice(item);
      subtotal += price * item.quantity;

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

    const shipping = getShippingCost();

    subtotalElement.textContent = money(subtotal);
    shippingElement.textContent = money(shipping);
    totalElement.textContent = money(subtotal + shipping);
  }

  governorateSelect.addEventListener("change", renderCheckout);

  renderCheckout();

  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!cart.length) {
      alert("Your bag is empty.");
      return;
    }

    const government = governorateSelect.value;

    if (!government || !shippingRates[government]) {
      alert("Please select a valid governorate.");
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
      government: government,
      address:
        document.getElementById("customerCity").value.trim() +
        " - " +
        document.getElementById("customerAddress").value.trim(),
      payment_method: "cod",
      shipping_cost: shippingRates[government],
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

      if (!response.ok || response.status !== 201) {
  console.error("EasyOrders Status:", response.status);
  console.error("EasyOrders Full Response:", result);

  alert(
    "Order Error:\n" +
    JSON.stringify(result, null, 2)
  );

  submitButton.disabled = false;
  submitButton.textContent = "PLACE ORDER";

  return;
}

      localStorage.removeItem("naqadaCart");

      alert("Thank you! Your order has been submitted successfully.");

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
