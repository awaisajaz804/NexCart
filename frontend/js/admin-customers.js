const API_URL = "http://localhost:5000/api/users";

const token = localStorage.getItem("token");

let user = null;

try {
    user = JSON.parse(localStorage.getItem("user") || "null");
} catch (error) {
    user = null;
}

const customersTable = document.getElementById("customersTable");

// ==================================
// ADMIN AUTHENTICATION
// ==================================

if (!token || !user || user.role !== "admin") {

    alert("Admin login required!");
    window.location.href = "../login.html";

} else {

    // ==================================
    // HTML SECURITY
    // ==================================

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    }

    // ==================================
    // LOAD CUSTOMERS
    // ==================================

    async function loadCustomers() {

        customersTable.innerHTML = `
            <tr>
                <td colspan="6">Loading customers...</td>
            </tr>
        `;

        try {

            const response = await fetch(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load customers"
                );
            }

            const users = Array.isArray(data)
                ? data
                : data.users || [];

            displayCustomers(users);

        } catch (error) {

            console.error("Customers Error:", error);

            customersTable.innerHTML = `
                <tr>
                    <td colspan="6">
                        Error: ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;

        }
    }

    // ==================================
    // DISPLAY CUSTOMERS
    // ==================================

    function displayCustomers(users) {

        const customers = users.filter(
            customer => customer.role === "customer"
        );

        if (!customers.length) {

            customersTable.innerHTML = `
                <tr>
                    <td colspan="6">No customers found.</td>
                </tr>
            `;

            return;
        }

        customersTable.innerHTML = customers.map(
            (customer, index) => {

                const status = customer.isActive
                    ? "Active"
                    : "Inactive";

                return `
                    <tr>

                        <td>${index + 1}</td>

                        <td>
                            ${escapeHTML(customer.name || "N/A")}
                        </td>

                        <td>
                            ${escapeHTML(customer.email || "N/A")}
                        </td>

                        <td>
                            ${escapeHTML(customer.phone || "N/A")}
                        </td>

                        <td>
                            ${escapeHTML(customer.role)}
                        </td>

                        <td>
                            <span class="status ${status.toLowerCase()}">
                                ${status}
                            </span>
                        </td>

                    </tr>
                `;

            }
        ).join("");

    }

    // ==================================
    // INITIAL LOAD
    // ==================================

    loadCustomers();

    // AUTO REFRESH EVERY 30 SECONDS

    setInterval(loadCustomers, 30000);

}