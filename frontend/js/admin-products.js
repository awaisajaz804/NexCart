```javascript
const API_URL = "http://localhost:5000/api/products";

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

const productForm = document.getElementById("productForm");
const productsTable = document.getElementById("productsTable");

let allProducts = [];


// ==================================
// AUTHENTICATION
// ==================================

if (!token || !user || user.role !== "admin") {
    window.location.href = "login.html";
}

document.getElementById("adminName").textContent =
    user?.name || "Admin";


// ==================================
// API HEADERS
// ==================================

function getHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };
}


// ==================================
// ESCAPE HTML
// ==================================

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// ==================================
// LOAD PRODUCTS
// ==================================

async function loadProducts() {

    try {

        productsTable.innerHTML = `
            <tr>
                <td colspan="7">Loading products...</td>
            </tr>
        `;

        const response = await fetch(API_URL);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load products");
        }

        allProducts = Array.isArray(data)
            ? data
            : data.products || [];

        displayProducts(allProducts);

    } catch (error) {

        productsTable.innerHTML = `
            <tr>
                <td colspan="7">${escapeHTML(error.message)}</td>
            </tr>
        `;

    }

}


// ==================================
// DISPLAY PRODUCTS
// ==================================

function displayProducts(products) {

    if (!products.length) {

        productsTable.innerHTML = `
            <tr>
                <td colspan="7">No products found.</td>
            </tr>
        `;

        return;
    }

    productsTable.innerHTML = products.map(product => {

        const image = product.image
            ? escapeHTML(product.image)
            : "https://placehold.co/60x60?text=No+Image";

        return `

            <tr>

                <td>
                    <img
                        src="${image}"
                        class="product-image"
                        alt="Product"
                    >
                </td>

                <td>${escapeHTML(product.name)}</td>

                <td>${escapeHTML(product.category)}</td>

                <td>Rs. ${Number(product.price).toLocaleString("en-PK")}</td>

                <td>${Number(product.stock)}</td>

                <td>
                    <span class="status-badge ${
                        product.isActive ? "active-badge" : "inactive-badge"
                    }">
                        ${product.isActive ? "Active" : "Inactive"}
                    </span>
                </td>

                <td>

                    <button
                        class="action-btn edit-btn"
                        onclick="editProduct('${product._id}')"
                    >
                        Edit
                    </button>

                    <button
                        class="action-btn delete-btn"
                        onclick="deleteProduct('${product._id}')"
                    >
                        Delete
                    </button>

                </td>

            </tr>

        `;

    }).join("");

}


// ==================================
// ADD / UPDATE PRODUCT
// ==================================

productForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const productId = document.getElementById("productId").value;

    const productData = {

        name: document.getElementById("name").value.trim(),

        category: document.getElementById("category").value.trim(),

        price: Number(document.getElementById("price").value),

        stock: Number(document.getElementById("stock").value),

        image: document.getElementById("image").value.trim(),

        description: document.getElementById("description").value.trim(),

        isActive: document.getElementById("isActive").checked

    };


    if (
        !productData.name ||
        !productData.category ||
        !Number.isFinite(productData.price) ||
        productData.price < 0 ||
        !Number.isInteger(productData.stock) ||
        productData.stock < 0
    ) {

        showFormMessage("Please enter valid product information.", "red");
        return;

    }


    const submitBtn = document.getElementById("submitBtn");

    submitBtn.disabled = true;
    submitBtn.textContent = productId ? "Updating..." : "Adding...";


    try {

        const url = productId
            ? `${API_URL}/${productId}`
            : API_URL;

        const method = productId ? "PUT" : "POST";


        const response = await fetch(url, {

            method,

            headers: getHeaders(),

            body: JSON.stringify(productData)

        });


        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Operation failed");
        }


        showFormMessage(
            productId
                ? "Product updated successfully!"
                : "Product added successfully!",
            "green"
        );


        resetForm();

        await loadProducts();


    } catch (error) {

        showFormMessage(error.message, "red");

    } finally {

        submitBtn.disabled = false;
        submitBtn.textContent = "Add Product";

    }

});


// ==================================
// EDIT PRODUCT
// ==================================

function editProduct(id) {

    const product = allProducts.find(item => item._id === id);

    if (!product) {
        alert("Product not found!");
        return;
    }


    document.getElementById("productId").value = product._id;

    document.getElementById("name").value = product.name || "";

    document.getElementById("category").value = product.category || "";

    document.getElementById("price").value = product.price ?? "";

    document.getElementById("stock").value = product.stock ?? 0;

    document.getElementById("image").value = product.image || "";

    document.getElementById("description").value =
        product.description || "";

    document.getElementById("isActive").checked =
        product.isActive !== false;


    document.getElementById("formTitle").textContent = "Edit Product";

    document.getElementById("submitBtn").textContent = "Update Product";

    document.getElementById("cancelEdit").style.display = "inline-block";


    document.querySelector(".product-form-card").scrollIntoView({
        behavior: "smooth"
    });

}


// ==================================
// DELETE PRODUCT
// ==================================

async function deleteProduct(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;


    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: "DELETE",

            headers: getHeaders()

        });


        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Delete failed");
        }


        alert("Product deleted successfully!");

        await loadProducts();


    } catch (error) {

        alert(error.message);

    }

}


// ==================================
// RESET FORM
// ==================================

function resetForm() {

    productForm.reset();

    document.getElementById("productId").value = "";

    document.getElementById("formTitle").textContent = "Add New Product";

    document.getElementById("submitBtn").textContent = "Add Product";

    document.getElementById("cancelEdit").style.display = "none";

    document.getElementById("isActive").checked = true;

}


// ==================================
// CANCEL EDIT
// ==================================

document.getElementById("cancelEdit").addEventListener("click", resetForm);


// ==================================
// SEARCH PRODUCTS
// ==================================

document.getElementById("searchProduct").addEventListener("input", function() {

    const searchValue = this.value.toLowerCase().trim();

    const filteredProducts = allProducts.filter(product => {

        return (

            product.name?.toLowerCase().includes(searchValue) ||

            product.category?.toLowerCase().includes(searchValue)

        );

    });


    displayProducts(filteredProducts);

});


// ==================================
// FORM MESSAGE
// ==================================

function showFormMessage(message, color) {

    const element = document.getElementById("formMessage");

    element.textContent = message;

    element.style.color = color;

}


// ==================================
// LOGOUT
// ==================================

function logout() {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    window.location.href = "login.html";

}


// ==================================
// MOBILE SIDEBAR
// ==================================

const mobileMenu = document.getElementById("mobileMenu");

if (mobileMenu) {

    mobileMenu.addEventListener("click", function() {

        document.querySelector(".sidebar").classList.toggle("mobile-open");

    });

}


// ==================================
// INITIAL LOAD
// ==================================

loadProducts();
```