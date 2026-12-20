const API_URL = "http://localhost:5000/api/orders";

const token = localStorage.getItem("token");

let user = null;

try {
    user = JSON.parse(localStorage.getItem("user") || "null");
} catch (error) {
    user = null;
}

const ordersTable = document.getElementById("ordersTable");

if (!token || !user || user.role !== "admin") {
    alert("Admin login required!");
    window.location.href = "../login.html";
} else {
    loadOrders();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}

async function loadOrders() {
    if (!ordersTable) {
        console.error("ordersTable element not found.");
        return;
    }

    ordersTable.innerHTML = `
        <tr>
            <td colspan="7">Loading orders...</td>
        </tr>
    `;

    try {
        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Orders could not be loaded.");
        }

        const orders = data.orders || [];

        updateOrderStats(orders);
        displayOrders(orders);

    } catch (error) {
        console.error("Orders Error:", error);

        ordersTable.innerHTML = `
            <tr>
                <td colspan="7">${escapeHTML(error.message)}</td>
            </tr>
        `;
    }
}

function updateOrderStats(orders) {
    const total = document.getElementById("totalOrders");
    const pending = document.getElementById("pendingOrders");
    const delivered = document.getElementById("deliveredOrders");
    const cancelled = document.getElementById("cancelledOrders");

    if (total) {
        total.textContent = orders.length;
    }

    if (pending) {
        pending.textContent = orders.filter(
            order => order.orderStatus === "Pending"
        ).length;
    }

    if (delivered) {
        delivered.textContent = orders.filter(
            order => order.orderStatus === "Delivered"
        ).length;
    }

    if (cancelled) {
        cancelled.textContent = orders.filter(
            order => order.orderStatus === "Cancelled"
        ).length;
    }
}

function getProductDetails(order) {
    if (!order.items || order.items.length === 0) {
        return "No products";
    }

    return order.items.map(function(item) {
        const name = item.name || item.product?.name || "Product";
        const quantity = Number(item.quantity) || 0;

        return escapeHTML(name) + " (x" + quantity + ")";
    }).join("<br>");
}

function displayOrders(orders) {
    ordersTable.innerHTML = "";

    if (orders.length === 0) {
        ordersTable.innerHTML = `
            <tr>
                <td colspan="7">No orders found.</td>
            </tr>
        `;
        return;
    }

    orders.forEach(function(order) {
        const row = document.createElement("tr");

        const orderId = order._id || "";

        const customerName = order.user?.name || "Customer";
        const customerEmail = order.user?.email || "No Email";
        const customerPhone = order.user?.phone || order.phone || "No Phone";

        const payment = order.paymentMethod || "COD";
        const paymentStatus = order.paymentStatus || "Pending";

        const status = order.orderStatus || "Pending";
        const statusClass = status.toLowerCase();

        const amount = Number(order.totalAmount || 0);

        row.innerHTML = `
            <td>${escapeHTML(orderId.slice(-8))}</td>

            <td>
                <strong>${escapeHTML(customerName)}</strong>
                <br>
                ${escapeHTML(customerEmail)}
                <br>
                ${escapeHTML(customerPhone)}
            </td>

            <td>${getProductDetails(order)}</td>

            <td>Rs. ${amount.toLocaleString()}</td>

            <td>
                ${escapeHTML(payment)}
                <br>
                <small>${escapeHTML(paymentStatus)}</small>
            </td>

            <td>
                <span class="status-badge ${escapeHTML(statusClass)}">
                    ${escapeHTML(status)}
                </span>
            </td>

            <td>
                <select class="status-select">
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                </select>

                <button class="update-btn">Update</button>
            </td>
        `;

        const select = row.querySelector(".status-select");
        const button = row.querySelector(".update-btn");

        select.value = status;

        if (status === "Cancelled") {
            select.disabled = true;
            button.disabled = true;
        }

        button.addEventListener("click", function() {
            updateOrderStatus(orderId, select, button);
        });

        ordersTable.appendChild(row);
    });
}

async function updateOrderStatus(id, select, button) {
    const orderStatus = select.value;

    const confirmed = confirm(
        "Are you sure you want to change order status to " + orderStatus + "?"
    );

    if (!confirmed) {
        return;
    }

    button.disabled = true;
    button.textContent = "Updating...";

    try {
        const response = await fetch(
            API_URL + "/" + encodeURIComponent(id) + "/status",
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    orderStatus: orderStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Status update failed.");
        }

        alert("Order status updated successfully!");

        await loadOrders();

    } catch (error) {
        console.error("Update Error:", error);

        alert(error.message);

        button.disabled = false;
        button.textContent = "Update";
    }
}