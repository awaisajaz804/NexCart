// ==================================
// API CONFIGURATION
// ==================================

const API_BASE = "http://localhost:5000/api";


// ==================================
// ADMIN AUTHENTICATION
// ==================================

const token = localStorage.getItem("token");

let user = null;

try {
    user = JSON.parse(localStorage.getItem("user") || "null");
} catch (error) {
    user = null;
}

if (!token || !user || user.role !== "admin") {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.replace("login.html");

    throw new Error("Unauthorized access");

}


// ==================================
// ADMIN PROFILE
// ==================================

const adminName = user.name || "Administrator";

document.getElementById("adminName").textContent = adminName;

document.querySelector(".profile-avatar").textContent =
    adminName.charAt(0).toUpperCase();

document.getElementById("welcomeMessage").textContent =
    `Welcome Back, ${adminName}! 👋`;


// ==================================
// API REQUEST
// ==================================

async function apiRequest(endpoint) {

    const response = await fetch(API_BASE + endpoint, {

        method: "GET",

        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        }

    });

    if (response.status === 401 || response.status === 403) {

        logout();

        throw new Error("Authentication failed");

    }

    if (!response.ok) {

        throw new Error("API request failed: " + endpoint);

    }

    return await response.json();

}


// ==================================
// LOAD DASHBOARD
// ==================================

async function loadDashboard() {

    const ordersTable = document.getElementById("recentOrders");

    ordersTable.innerHTML = `
        <tr>
            <td colspan="5" class="message">
                Loading dashboard data...
            </td>
        </tr>
    `;

    try {

        const [productData, orderData, userData] =
            await Promise.all([

                apiRequest("/products"),

                apiRequest("/orders"),

                apiRequest("/users")

            ]);


        // PRODUCTS

        const products = productData.products || [];

        document.getElementById("totalProducts").textContent =
            productData.totalProducts ?? products.length;


        // ORDERS

        const orders = orderData.orders || [];

        document.getElementById("totalOrders").textContent =
            orderData.totalOrders ?? orders.length;


        // CUSTOMERS

        const users = userData.users || [];

        const customers = users.filter(
            item => item.role === "user"
        );

        document.getElementById("totalCustomers").textContent =
            customers.length;


        // REVENUE

        const revenue = orders

            .filter(order => order.orderStatus === "Delivered")

            .reduce(
                (total, order) =>
                    total + Number(order.totalAmount || 0),
                0
            );

        document.getElementById("totalRevenue").textContent =
            "Rs. " + revenue.toLocaleString("en-PK");


        // RECENT ORDERS

        const recent = [...orders]

            .sort(
                (a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
            )

            .slice(0, 5);


        if (recent.length === 0) {

            ordersTable.innerHTML = `
                <tr>
                    <td colspan="5" class="message">
                        No orders found.
                    </td>
                </tr>
            `;

            return;

        }


        // DISPLAY ORDERS

        ordersTable.innerHTML = recent.map(order => {

            const customer =
                order.user?.name || "Unknown Customer";

            const amount =
                Number(order.totalAmount || 0)
                .toLocaleString("en-PK");

            const status = order.orderStatus || "Pending";

            const safeStatus = [

                "Pending",
                "Processing",
                "Shipped",
                "Delivered",
                "Cancelled"

            ].includes(status) ? status : "Pending";


            const date = order.createdAt

                ? new Date(order.createdAt)
                    .toLocaleDateString("en-PK")

                : "N/A";


            const orderId =
                String(order._id || "").slice(-8);


            return `

                <tr>

                    <td>#${escapeHTML(orderId)}</td>

                    <td>${escapeHTML(customer)}</td>

                    <td>Rs. ${amount}</td>

                    <td>
                        <span class="status ${safeStatus}">
                            ${safeStatus}
                        </span>
                    </td>

                    <td>${escapeHTML(date)}</td>

                </tr>

            `;

        }).join("");


    } catch (error) {

        console.error("Dashboard Error:", error);

        ordersTable.innerHTML = `

            <tr>

                <td colspan="5" class="message">

                    Unable to load dashboard data.
                    Please check backend server and API routes.

                </td>

            </tr>

        `;

    }

}


// ==================================
// HTML ESCAPE
// ==================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[char]);

}


// ==================================
// LOGOUT
// ==================================

function logout() {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    window.location.replace("login.html");

}


// ==================================
// MOBILE SIDEBAR
// ==================================

const mobileMenu = document.getElementById("mobileMenu");

if (mobileMenu) {

    mobileMenu.addEventListener("click", () => {

        document.querySelector(".sidebar")
            .classList.toggle("mobile-open");

    });

}


// ==================================
// INITIALIZE
// ==================================

loadDashboard();