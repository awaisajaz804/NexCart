const express = require("express");
const router = express.Router();

const {
    createOrder,
    getMyOrders,
    getAllOrders,
    getBestSellingProducts,
    updateOrderStatus,
    cancelOrder
} = require("../controllers/orderController");

const { protect, admin } = require("../middleware/authMiddleware");


// ==================================
// CREATE ORDER (CUSTOMER)
// ==================================

router.post("/", protect, createOrder);


// ==================================
// GET MY ORDERS (CUSTOMER)
// ==================================

router.get("/my-orders", protect, getMyOrders);


// ==================================
// GET ALL ORDERS (ADMIN)
// ==================================

router.get("/", protect, admin, getAllOrders);


// ==================================
// BEST SELLING PRODUCTS (ADMIN)
// ==================================

router.get(
    "/best-selling",
    protect,
    admin,
    getBestSellingProducts
);


// ==================================
// UPDATE ORDER STATUS (ADMIN)
// ==================================

router.put("/:id/status", protect, admin, updateOrderStatus);


// ==================================
// CANCEL ORDER (CUSTOMER)
// ==================================

router.put("/:id/cancel", protect, cancelOrder);


// ==================================
// EXPORT ROUTER
// ==================================

module.exports = router;