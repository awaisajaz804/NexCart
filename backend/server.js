const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

// Import Routes
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");

// Initialize Express
const app = express();


// ==================================
// MIDDLEWARE
// ==================================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));


// ==================================
// FRONTEND STATIC FILES
// ==================================

const frontendPath = path.join(__dirname, "../frontend");

app.use(express.static(frontendPath));


// ==================================
// API ROUTES
// ==================================

app.use("/api/users", userRoutes);

app.use("/api/products", productRoutes);

app.use("/api/orders", orderRoutes);


// ==================================
// HOME ROUTE
// ==================================

app.get("/", (req, res) => {

    res.sendFile(
        path.join(frontendPath, "index.html")
    );

});


// ==================================
// SHOP ROUTE
// ==================================

app.get("/shop", (req, res) => {

    res.sendFile(
        path.join(frontendPath, "shop.html")
    );

});


// ==================================
// ADMIN LOGIN ROUTE
// ==================================

app.get("/admin/login", (req, res) => {

    res.sendFile(
        path.join(frontendPath, "admin", "login.html")
    );

});


// ==================================
// ADMIN DASHBOARD ROUTE
// ==================================

app.get(
    ["/admin/dashboard", "/admin/dashboard.html"],
    (req, res) => {

        res.sendFile(
            path.join(frontendPath, "admin", "dashboard.html"),
            (err) => {

                if (err) {

                    console.error(
                        "Dashboard Error:",
                        err.message
                    );

                    if (!res.headersSent) {

                        res.status(404).send(
                            "Dashboard file not found. Check frontend/admin/dashboard.html"
                        );

                    }

                }

            }
        );

    }
);


// ==================================
// API HEALTH CHECK
// ==================================

app.get("/api", (req, res) => {

    res.json({
        success: true,
        message: "NexCart API is running!"
    });

});


// ==================================
// 404 ERROR HANDLING
// ==================================

app.use((req, res) => {

    res.status(404).json({

        success: false,

        message: "Page or API route not found",

        route: req.originalUrl

    });

});


// ==================================
// GLOBAL ERROR HANDLER
// ==================================

app.use((err, req, res, next) => {

    console.error("Server Error:", err.stack || err);

    res.status(err.status || 500).json({

        success: false,

        message: err.message || "Internal Server Error"

    });

});


// ==================================
// DATABASE CONNECTION
// ==================================

connectDB();


// ==================================
// START SERVER
// ==================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log("--------------------------------");
    console.log("       NexCart Server Started!");
    console.log("--------------------------------");

    console.log(`Server: http://localhost:${PORT}`);

    console.log(`Shop: http://localhost:${PORT}/shop.html`);

    console.log(`Admin Login: http://localhost:${PORT}/admin/login`);

    console.log(`Admin Dashboard: http://localhost:${PORT}/admin/dashboard.html`);

    console.log("--------------------------------");

});