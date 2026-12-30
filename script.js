document.addEventListener("DOMContentLoaded", () => {

  const API = "https://naqada-api.semonphilip10.workers.dev";

  let products = [];
  let selectedProduct = null;
  let selectedVariant = null;
  let selectedProps = {};
  let quantity = 1;
  let currentImage = 0;

  let cart = [];

  const $ = id => document.getElementById(id);

  const money = value =>
    Number(value || 0).toLocaleString("en-US") + " EGP";

  const safeText = value => String(value ?? "");

  // -----------------------------
  // LOAD PRODUCTS
  // -----------------------------

  async function loadProducts() {

    $("loading").hidden = false;
    $("errorMessage").hidden = true;

    try {

      const response = await fetch(
        API + "/api/products?join=Variations.Props,Variants.VariationProps"
      );

      if (!response.ok) {
        throw new Error("API error: " + response.status);
      }

      const result = await response.json();

      products = Array.isArray(result)
        ? result
        : result.data || result.products || [];

      if (!products.length) {
        throw new Error("No products were returned.");
      }

      renderProducts();

    } catch (error) {

      console.error(error);

      $("errorMessage").textContent =
        "Unable to load products. Please try again.";

      $("errorMessage").hidden = false;

    } finally {

      $("loading").hidden = true;

    }

  }

  // -----------------------------
  // PRODUCT HELPERS
  // -----------------------------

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

  // -----------------------------
  // PRODUCT GRID
  // -----------------------------

  function renderProducts() {

    $("productGrid").innerHTML = "";

    products.forEach(product => {

      const images = productImages(product);

      const card = document.createElement("article");

      card.className = "product-card";

      const image = document.createElement("img");

      image.src = images[0] || "https://placehold.co/600x750";
      image.alt = safeText(product.name);
      image.loading = "lazy";

      const content = document.createElement("div");

      content.className = "product-card-content";

      const name = document.createElement("h3");
      name.textContent = product.name;

      const price = document.createElement("p");
      price.textContent = money(productPrice(product));

      const button = document.createElement("button");
      button.textContent = "VIEW PRODUCT";
      button.className = "view-product";

      button.addEventListener("click", () => openProduct(product));

      image.addEventListener("click", () => openProduct(product));

      content.append(name, price, button);
      card.append(image, content);

      $("productGrid").appendChild(card);

    });

  }

  // -----------------------------
  // OPEN PRODUCT
  // -----------------------------

  function openProduct(product) {

    selectedProduct = product;
    selectedVariant = null;
    selectedProps = {};
    quantity = 1;
    currentImage = 0;

    $("catalogSection").hidden = true;
    $("productSection").hidden = false;

    $("productName").textContent = product.name || "";

    $("productPrice").textContent =
      money(productPrice(product));

    $("oldPrice").textContent =
      product.sale_price > 0
        ? money(product.price)
        : "";

    $("productDescription").textContent =
      (product.description || "").replace(/<[^>]*>/g, " ").trim();

    $("quantity").textContent = "1";

    renderGallery(product);
    renderVariations(product);

    window.scrollTo({ top: 0, behavior: "smooth" });

  }

  // -----------------------------
  // GALLERY
  // -----------------------------

  let activeImages = [];

  function renderGallery(product) {

    activeImages = productImages(product);

    $("thumbnailGallery").innerHTML = "";

    if (!activeImages.length) {
      activeImages = ["https://placehold.co/900x1100"];
    }

    activeImages.forEach((src, index) => {

      const button = document.createElement("button");

      button.className =
        "thumbnail" + (index === 0 ? " active" : "");

      const image = document.createElement("img");

      image.src = src;
      image.alt = product.name || "Product";

      button.appendChild(image);

      button.addEventListener("click", () => showImage(index));

      $("thumbnailGallery").appendChild(button);

    });

    showImage(0);

  }

  function showImage(index) {

    currentImage =
      (index + activeImages.length) % activeImages.length;

    $("mainImage").src = activeImages[currentImage];

    document.querySelectorAll(".thumbnail").forEach((button, i) => {
      button.classList.toggle("active", i === currentImage);
    });

  }

  $("prevImage").addEventListener("click", () => {
    showImage(currentImage - 1);
  });

  $("nextImage").addEventListener("click", () => {
    showImage(currentImage + 1);
  });

  // -----------------------------
  // VARIATIONS
  // -----------------------------

  function renderVariations(product) {

    const container = $("variationContainer");

    container.innerHTML = "";

    const variations = product.variations || [];

    variations.forEach(variation => {

      const group = document.createElement("div");

      group.className = "option-group";

      const label = document.createElement("label");

      label.textContent = variation.name;

      const options = document.createElement("div");

      options.className = "color-options";

      (variation.props || []).forEach(prop => {

        const button = document.createElement("button");

        button.className = "color";
        button.textContent = prop.name;

        button.addEventListener("click", () => {

          selectedProps[variation.name] = prop.name;

          options.querySelectorAll("button").forEach(item => {
            item.classList.remove("active");
          });

          button.classList.add("active");

          updateSelectedVariant();

        });

        options.appendChild(button);

      });

      group.append(label, options);
      container.appendChild(group);

    });

    if (!variations.length) {
      selectedVariant = null;
    }

  }

  function updateSelectedVariant() {

    const variations = selectedProduct.variations || [];

    if (
      Object.keys(selectedProps).length !== variations.length
    ) {
      selectedVariant = null;
      return;
    }

    selectedVariant = (selectedProduct.variants || []).find(variant => {

      return (variant.variation_props || []).every(prop => {

        return selectedProps[prop.variation] === prop.variation_prop;

      });

    }) || null;

  }

  // -----------------------------
  // QUANTITY
  // -----------------------------

  $("plus").addEventListener("click", () => {

    quantity++;

    $("quantity").textContent = quantity;

  });

  $("minus").addEventListener("click", () => {

    if (quantity > 1) quantity--;

    $("quantity").textContent = quantity;

  });

  // -----------------------------
  // CART
  // -----------------------------

  $("addButton").addEventListener("click", () => {

    if (!selectedProduct) return;

    if (
      selectedProduct.variations?.length &&
      !selectedVariant
    ) {

      alert("Please select all product options first.");
      return;

    }

    const key = selectedProduct.id +
      "-" + (selectedVariant?.id || "default");

    const existing = cart.find(item => item.key === key);

    if (existing) {

      existing.quantity += quantity;

    } else {

      cart.push({

        key,
        product: selectedProduct,
        variant: selectedVariant,
        quantity

      });

    }

    updateCart();

    alert("Product added to your bag.");

  });

  function updateCart() {

    $("cartCount").textContent =
      cart.reduce((sum, item) => sum + item.quantity, 0);

    $("cartItems").innerHTML = "";

    let total = 0;

    cart.forEach(item => {

      const price = item.variant
        ? Number(item.variant.sale_price || item.variant.price || 0)
        : productPrice(item.product);

      total += price * item.quantity;

      const row = document.createElement("div");

      row.className = "cart-item";

      const title = document.createElement("strong");

      title.textContent = item.product.name;

      const details = document.createElement("p");

      details.textContent =
        "Quantity: " + item.quantity;

      if (item.variant) {

        details.textContent += " | " +
          item.variant.variation_props.map(
            prop => prop.variation_prop
          ).join(", ");

      }

      const remove = document.createElement("button");

      remove.textContent = "Remove";

      remove.addEventListener("click", () => {

        cart = cart.filter(cartItem => cartItem.key !== item.key);

        updateCart();

      });

      row.append(title, details, remove);

      $("cartItems").appendChild(row);

    });

    $("cartTotal").textContent = money(total);

  }

  $("cartButton").addEventListener("click", () => {
    $("cartOverlay").hidden = false;
  });

  $("closeCart").addEventListener("click", () => {
    $("cartOverlay").hidden = true;
  });

  $("backButton").addEventListener("click", showCatalog);

  $("homeLink").addEventListener("click", event => {

    event.preventDefault();
    showCatalog();

  });

  function showCatalog() {

    $("productSection").hidden = true;
    $("catalogSection").hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });

  }

  // Checkout will be connected after verifying
  // the exact EasyOrders order payload.

  $("checkoutButton").addEventListener("click", () => {

    alert(
      "Your bag is ready. Checkout connection is the next step."
    );

  });

  loadProducts();

});
