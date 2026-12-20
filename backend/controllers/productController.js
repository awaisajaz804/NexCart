const Product = require("../models/Product");
const mongoose = require("mongoose");

// ==================================
// CREATE PRODUCT
// ==================================

const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            category,
            image,
            stock
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof description !== "string" ||
            !description.trim() ||
            price === undefined ||
            typeof category !== "string" ||
            !category.trim() ||
            stock === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        if (
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid price or stock"
            });
        }

        if (
            image !== undefined &&
            typeof image !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid image"
            });
        }

        const product = await Product.create({
            name: name.trim(),
            description: description.trim(),
            price: Number(price),
            category: category.trim(),
            image: image || "",
            stock: Number(stock)
        });

        return res.status(201).json({
            success: true,
            message: "Product created successfully!",
            product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// GET ALL PRODUCTS
// ==================================

const getProducts = async (req, res) => {
    try {

        const isAdminRequest =
            req.query.all === "true" &&
            req.user &&
            req.user.role === "admin";

        const filter = isAdminRequest
            ? {}
            : { isActive: true };

        const products = await Product.find(filter)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalProducts: products.length,
            products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// GET SINGLE PRODUCT
// ==================================

const getProductById = async (req, res) => {
    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const isAdminRequest =
            req.user && req.user.role === "admin";

        const filter = {
            _id: req.params.id
        };

        if (!isAdminRequest) {
            filter.isActive = true;
        }

        const product = await Product.findOne(filter);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// UPDATE PRODUCT
// ==================================

const updateProduct = async (req, res) => {
    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const allowedFields = [
            "name",
            "description",
            "price",
            "category",
            "image",
            "stock"
        ];

        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }

        if (
            updates.name !== undefined &&
            (
                typeof updates.name !== "string" ||
                !updates.name.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product name"
            });
        }

        if (
            updates.description !== undefined &&
            typeof updates.description !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid description"
            });
        }

        if (
            updates.category !== undefined &&
            (
                typeof updates.category !== "string" ||
                !updates.category.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid category"
            });
        }

        if (
            updates.price !== undefined &&
            (
                !Number.isFinite(Number(updates.price)) ||
                Number(updates.price) < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid price"
            });
        }

        if (
            updates.stock !== undefined &&
            (
                !Number.isInteger(Number(updates.stock)) ||
                Number(updates.stock) < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid stock"
            });
        }

        if (
            updates.image !== undefined &&
            typeof updates.image !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid image"
            });
        }

        if (updates.price !== undefined) {
            updates.price = Number(updates.price);
        }

        if (updates.stock !== undefined) {
            updates.stock = Number(updates.stock);
        }

        if (updates.name !== undefined) {
            updates.name = updates.name.trim();
        }

        if (updates.category !== undefined) {
            updates.category = updates.category.trim();
        }

        if (updates.description !== undefined) {
            updates.description = updates.description.trim();
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully!",
            product
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// DELETE PRODUCT (SOFT DELETE)
// ==================================

const deleteProduct = async (req, res) => {
    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            {
                isActive: false
            },
            {
                new: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully!"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// EXPORT
// ==================================

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
};