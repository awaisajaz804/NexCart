const API_URL = "http://localhost:5000/api";

let allProducts = [];

// ==================================
// LOAD PRODUCTS FROM BACKEND
// ==================================

async function loadProducts() {

    const productContainer = document.getElementById("product-container");

    try {

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.products)) {

            productContainer.innerHTML = "<p>Unable to load products.</p>";
            return;
        }

        allProducts = data.products;

        displayProducts(allProducts.slice(0, 4));

    } catch (error) {

        console.error("Products Error:", error);

        productContainer.innerHTML =
            "<p>Unable to load products. Check backend server.</p>";
    }
}


// ==================================
// DISPLAY PRODUCTS
// ==================================

function displayProducts(products) {

    const productContainer = document.getElementById("product-container");

    productContainer.innerHTML = "";

    if (products.length === 0) {

        productContainer.innerHTML =
            "<p>No matching products found.</p>";

        return;
    }

    products.forEach(product => {

        const card = document.createElement("div");

        card.className = "product-card";

        const image = product.image || "";

        card.innerHTML = `
            <img
                src="${escapeHTML(image)}"
                alt="${escapeHTML(product.name)}"
                onerror="this.style.display='none'"
            >

            <h3>${escapeHTML(product.name)}</h3>

            <p>${escapeHTML(product.category)}</p>

            <p class="product-price">
                Rs. ${Number(product.price).toLocaleString("en-PK")}
            </p>

            <button
                class="add-cart-btn"
                data-id="${escapeHTML(product._id)}"
            >
                Add to Cart
            </button>
        `;

        productContainer.appendChild(card);

    });
}


// ==================================
// HTML SECURITY
// ==================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });
}


// ==================================
// SEARCH PRODUCTS
// ==================================

function searchProducts(event) {

    event.preventDefault();

    const searchInput = document.getElementById("search-input");

    const searchMessage = document.getElementById("search-message");

    const searchValue = searchInput.value.trim().toLowerCase();

    if (searchValue === "") {

        searchMessage.textContent = "Please enter a product name.";

        displayProducts(allProducts.slice(0, 4));

        return;
    }

    const filteredProducts = allProducts.filter(product => {

        const name = String(product.name || "").toLowerCase();

        const category = String(product.category || "").toLowerCase();

        return name.includes(searchValue) ||
               category.includes(searchValue);

    });

    searchMessage.textContent =
        `${filteredProducts.length} product(s) found.`;

    displayProducts(filteredProducts);

}


// ==================================
// CLEAR SEARCH
// ==================================

function clearSearch() {

    const searchInput = document.getElementById("search-input");

    const searchMessage = document.getElementById("search-message");

    searchInput.value = "";

    searchMessage.textContent = "";

    displayProducts(allProducts.slice(0, 4));

}


// ==================================
// ADD TO CART
// ==================================

function addToCart(productId) {

    const product = allProducts.find(
        item => item._id === productId
    );

    if (!product) return;

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = cart.find(
        item => item._id === productId
    );

    if (existingProduct) {

        existingProduct.quantity += 1;

    } else {

        cart.push({

            _id: product._id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1

        });

    }

    localStorage.setItem("cart", JSON.stringify(cart));

    updateCartCount();

    alert("Product added to cart!");

}


// ==================================
// UPDATE CART COUNT
// ==================================

function updateCartCount() {

    const cartCount = document.getElementById("cart-count");

    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    const totalItems = cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    if (cartCount) {

        cartCount.textContent = totalItems;

    }

}


// ==================================
// INITIALIZE WEBSITE
// ==================================

document.addEventListener("DOMContentLoaded", function () {

    const searchForm = document.getElementById("search-form");

    const searchInput = document.getElementById("search-input");

    const productContainer = document.getElementById("product-container");

    // Search Form
    if (searchForm) {

        searchForm.addEventListener("submit", searchProducts);

    }

    // Search Input
    if (searchInput) {

        searchInput.addEventListener("input", function () {

            if (this.value.trim() === "") {

                clearSearch();

            }

        });

    }

    // Add To Cart
    if (productContainer) {

        productContainer.addEventListener("click", function (event) {

            const button = event.target.closest(".add-cart-btn");

            if (!button) return;

            addToCart(button.dataset.id);

        });

    }

    updateCartCount();

    loadProducts();

});