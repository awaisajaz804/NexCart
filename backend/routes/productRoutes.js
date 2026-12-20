const express = require("express");
const router = express.Router();

const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

const { protect, admin } = require("../middleware/authMiddleware");

// PUBLIC: GET ALL ACTIVE PRODUCTS
router.get("/", getProducts);

// PUBLIC: GET SINGLE ACTIVE PRODUCT
router.get("/:id", getProductById);

// ADMIN: GET ALL PRODUCTS (ACTIVE + INACTIVE)
router.get("/admin/all", protect, admin, getProducts);

// ADMIN: GET SINGLE PRODUCT
router.get("/admin/:id", protect, admin, getProductById);

// ADMIN: CREATE PRODUCT
router.post("/", protect, admin, createProduct);

// ADMIN: UPDATE PRODUCT
router.put("/:id", protect, admin, updateProduct);

// ADMIN: DELETE PRODUCT
router.delete("/:id", protect, admin, deleteProduct);

module.exports = router;