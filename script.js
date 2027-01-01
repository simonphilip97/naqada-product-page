document.addEventListener("DOMContentLoaded", () => {

  const API = "https://naqada-api.semonphilip10.workers.dev";
const CATEGORY_IDS = {
  "luxury-shawls": "8bf6f4e7-8561-475a-a7af-b8de640bed96",
  "heritage-shawls": "db197973-2cdb-4265-95f2-f56a45da287a",
  "pure-cotton-shawls": "7747c9c3-3648-49d0-8b65-6508969a570c",
  "pure-silk-shawls": "27ec2068-116b-4f6d-9bc9-59ab46df0dfd",
  "artisan-scarves": "63112377-f1e8-434b-a99b-a0b176d9f735",
  "mens-scarves": "aff3552b-46d8-40db-a259-39a0d54d695b",
  "home-textiles": "831758eb-0ead-4adc-9722-ce7c67cd1fe8"
};

let currentCategory = "all";
  let products = [];
  let selectedProduct = null;
  let selectedVariant = null;
  let selectedProps = {};
  let quantity = 1;
  let currentImage = 0;

  let cart = JSON.parse(localStorage.getItem("naqadaCart") || "[]");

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
    let allProducts = [];
    let currentPage = 1;
    let totalPages = 1;

    do {
      const response = await fetch(
        API + "/api/products?join=categories,Variations.Props,Variants.VariationProps&page=" + currentPage
      );

      if (!response.ok) {
        throw new Error("API error: " + response.status);
      }

      const result = await response.json();

      const pageProducts = Array.isArray(result)
        ? result
        : result.data || result.products || [];

      allProducts = allProducts.concat(pageProducts);

      totalPages = Number(result.totalPages || 1);
      currentPage++;

    } while (currentPage <= totalPages);

    products = allProducts;

    if (!products.length) {
      throw new Error("No products were returned.");
    }

    console.log("Total products loaded:", products.length);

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

function renderProducts(list = products) {

  $("productGrid").innerHTML = "";

  if (!list.length) {
    $("productGrid").innerHTML =
      '<p class="message">No products found in this collection.</p>';
    return;
  }

  list.forEach(product => {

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
async function showCategory(category) {
  currentCategory = category;

  $("homeSections").hidden = true;
  $("productSection").hidden = true;
  $("catalogSection").hidden = false;

  $("loading").hidden = false;
  $("errorMessage").hidden = true;
  $("productGrid").innerHTML = "";

  try {
    let list = [];

    if (category === "all") {
      list = [...products];

    } else if (category === "latest-creations") {

      list = [...products].sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();

        return dateB - dateA;
      });

    } else if (category === "limited-edition") {

      list = products.filter(product =>
        (product.variants || []).some(variant =>
          Number(variant.quantity) === 1
        )
      );

    } else {

      const categoryId = CATEGORY_IDS[category];

      if (!categoryId) {
        throw new Error("Unknown category: " + category);
      }

      list = products.filter(product =>
        Array.isArray(product.categories) &&
        product.categories.some(cat =>
          String(cat.id) === String(categoryId)
        )
      );
    }

    renderProducts(list);

    const titles = {
      "all": "All Products",
      "luxury-shawls": "Luxury Shawls",
      "heritage-shawls": "Heritage Shawls",
      "pure-cotton-shawls": "Pure Cotton Shawls",
      "pure-silk-shawls": "Pure Silk Shawls",
      "artisan-scarves": "Artisan Scarves",
      "mens-scarves": "Men's Scarves & Wraps",
      "home-textiles": "Home Textiles",
      "latest-creations": "Latest Creations",
      "limited-edition": "Limited Edition"
    };

    document.querySelector(".catalog-heading h1").textContent =
      titles[category] || "NAQADA COLLECTION";

    window.scrollTo({ top: 0, behavior: "smooth" });

  } catch (error) {
    console.error("Collection error:", error);

    $("errorMessage").textContent =
      "Unable to load this collection. Please try again.";

    $("errorMessage").hidden = false;

  } finally {
    $("loading").hidden = true;
  }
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

  $("homeSections").hidden = true;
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
  localStorage.setItem("naqadaCart", JSON.stringify(cart));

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

    const image = document.createElement("img");
    image.src = productImages(item.product)[0] || "https://placehold.co/120x150";
    image.alt = item.product.name;
    image.className = "cart-item-image";

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const title = document.createElement("strong");
    title.textContent = item.product.name;

    const details = document.createElement("p");

    details.textContent = item.variant
      ? item.variant.variation_props.map(
          prop => prop.variation_prop
        ).join(", ")
      : "";

    const itemPrice = document.createElement("p");
    itemPrice.textContent = money(price);

    const controls = document.createElement("div");
    controls.className = "cart-quantity-controls";

    const minus = document.createElement("button");
    minus.textContent = "−";

    minus.addEventListener("click", () => {
      if (item.quantity > 1) {
        item.quantity--;
      } else {
        cart = cart.filter(cartItem => cartItem.key !== item.key);
      }
      updateCart();
    });

    const quantityText = document.createElement("span");
    quantityText.textContent = item.quantity;

    const plus = document.createElement("button");
    plus.textContent = "+";

    plus.addEventListener("click", () => {
      item.quantity++;
      updateCart();
    });

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.className = "cart-remove";

    remove.addEventListener("click", () => {
      cart = cart.filter(cartItem => cartItem.key !== item.key);
      updateCart();
    });

    controls.append(minus, quantityText, plus);

    info.append(title, details, itemPrice, controls, remove);
    row.append(image, info);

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

// BACK BUTTON
$("backButton").addEventListener("click", showCatalog);


// HEADER LOGO
$("homeLink").addEventListener("click", event => {
  event.preventDefault();
  showHome();
});


// FOOTER LOGO
$("footerHomeLink").addEventListener("click", event => {
  event.preventDefault();
  showHome();
});


// CATEGORY MENU
document.querySelectorAll("[data-category]").forEach(link => {

  link.addEventListener("click", event => {

    event.preventDefault();

    showCategory(link.dataset.category);

  });

});


// HOME MENU
document.querySelectorAll('[data-page="home"]').forEach(link => {

  link.addEventListener("click", event => {

    event.preventDefault();

    showHome();

  });

});


// SHOW HOME PAGE
function showHome() {

  $("homeSections").hidden = false;
  $("catalogSection").hidden = true;
  $("productSection").hidden = true;

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}


// SHOW ALL PRODUCTS
function showCatalog() {

  $("homeSections").hidden = true;
  $("productSection").hidden = true;
  $("catalogSection").hidden = false;

  showCategory("all");

}
  // Checkout will be connected after verifying
  // the exact EasyOrders order payload.

  $("checkoutButton").addEventListener("click", () => {

  if (!cart.length) {
    alert("Your bag is empty.");
    return;
  }

  window.location.href = "checkout.html";

});
  updateCart();
  loadProducts();

});
