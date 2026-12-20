const Order = require("../models/Order");
const Product = require("../models/Product");

// ==================================
// CREATE ORDER
// ==================================

const createOrder = async (req, res) => {
    try {
        const {
            items,
            shippingAddress,
            phone,
            paymentMethod
        } = req.body;

        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            !shippingAddress ||
            !phone
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        if (
            paymentMethod &&
            paymentMethod !== "COD"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        let totalAmount = 0;
        const orderItems = [];
        const quantities = new Map();

        // VALIDATE ITEMS

        for (const item of items) {

            if (
                !item.product ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product or quantity"
                });
            }

            const id = item.product.toString();

            quantities.set(
                id,
                (quantities.get(id) || 0) + item.quantity
            );
        }

        // FETCH PRODUCTS

        for (const [productId, quantity] of quantities) {

            const product = await Product.findOne({
                _id: productId,
                isActive: true
            });

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found"
                });
            }

            if (product.stock < quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${product.name}`
                });
            }

            totalAmount += product.price * quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity
            });
        }

        // DEDUCT STOCK

        const deductedItems = [];

        for (const item of orderItems) {

            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: item.product,
                    isActive: true,
                    stock: {
                        $gte: item.quantity
                    }
                },
                {
                    $inc: {
                        stock: -item.quantity
                    }
                },
                {
                    new: true
                }
            );

            if (!updatedProduct) {

                for (const deducted of deductedItems) {
                    await Product.findByIdAndUpdate(
                        deducted.product,
                        {
                            $inc: {
                                stock: deducted.quantity
                            }
                        }
                    );
                }

                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${item.name}`
                });
            }

            deductedItems.push(item);
        }

        try {

            const order = await Order.create({
                user: req.user.id,
                items: orderItems,
                totalAmount,
                shippingAddress,
                phone,
                paymentMethod: "COD",
                stockRestored: false
            });

            return res.status(201).json({
                success: true,
                message: "Order placed successfully!",
                order
            });

        } catch (error) {

            for (const item of deductedItems) {
                await Product.findByIdAndUpdate(
                    item.product,
                    {
                        $inc: {
                            stock: item.quantity
                        }
                    }
                );
            }

            throw error;
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// GET MY ORDERS
// ==================================

const getMyOrders = async (req, res) => {
    try {

        const orders = await Order.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalOrders: orders.length,
            orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// GET ALL ORDERS
// ==================================

const getAllOrders = async (req, res) => {
    try {

        const orders = await Order.find()
            .populate("user", "name email phone")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalOrders: orders.length,
            orders
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// BEST SELLING PRODUCTS
// ==================================

const getBestSellingProducts = async (req, res) => {
    try {

        const products = await Order.aggregate([
            {
                $match: {
                    orderStatus: "Delivered"
                }
            },
            {
                $unwind: "$items"
            },
            {
                $group: {
                    _id: "$items.product",
                    productName: {
                        $first: "$items.name"
                    },
                    totalSold: {
                        $sum: "$items.quantity"
                    },
                    totalRevenue: {
                        $sum: {
                            $multiply: [
                                "$items.price",
                                "$items.quantity"
                            ]
                        }
                    }
                }
            },
            {
                $sort: {
                    totalSold: -1
                }
            },
            {
                $limit: 5
            }
        ]);

        return res.status(200).json({
            success: true,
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
// RESTORE STOCK HELPER
// ==================================

const restoreOrderStock = async (order) => {

    // Claim restoration before updating products
    const claimedOrder = await Order.findOneAndUpdate(
        {
            _id: order._id,
            stockRestored: false
        },
        {
            $set: {
                stockRestored: true
            }
        },
        {
            new: true
        }
    );

    if (!claimedOrder) {
        return false;
    }

    for (const item of claimedOrder.items) {

        await Product.findByIdAndUpdate(
            item.product,
            {
                $inc: {
                    stock: item.quantity
                }
            }
        );
    }

    return true;
};


// ==================================
// UPDATE ORDER STATUS (ADMIN)
// ==================================

const updateOrderStatus = async (req, res) => {
    try {

        const { orderStatus } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (
            order.orderStatus === "Cancelled" ||
            order.orderStatus === "Delivered"
        ) {
            return res.status(400).json({
                success: false,
                message: "Order cannot be updated now"
            });
        }

        if (orderStatus === "Cancelled") {

            const restored = await restoreOrderStock(order);

            if (!restored) {
                return res.status(400).json({
                    success: false,
                    message: "Stock has already been restored"
                });
            }
        }

        order.orderStatus = orderStatus;

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully!",
            order
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// CANCEL ORDER (CUSTOMER)
// ==================================

const cancelOrder = async (req, res) => {
    try {

        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (
            order.orderStatus !== "Pending" &&
            order.orderStatus !== "Processing"
        ) {
            return res.status(400).json({
                success: false,
                message: "Order cannot be cancelled now"
            });
        }

        const claimedOrder = await Order.findOneAndUpdate(
            {
                _id: order._id,
                user: req.user.id,
                orderStatus: {
                    $in: ["Pending", "Processing"]
                },
                stockRestored: false
            },
            {
                $set: {
                    orderStatus: "Cancelled",
                    stockRestored: true
                }
            },
            {
                new: true
            }
        );

        if (!claimedOrder) {
            return res.status(400).json({
                success: false,
                message: "Order already cancelled or cannot be cancelled"
            });
        }

        for (const item of claimedOrder.items) {

            await Product.findByIdAndUpdate(
                item.product,
                {
                    $inc: {
                        stock: item.quantity
                    }
                }
            );
        }

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully!"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// EXPORT FUNCTIONS
// ==================================

module.exports = {
    createOrder,
    getMyOrders,
    getAllOrders,
    getBestSellingProducts,
    updateOrderStatus,
    cancelOrder
};