const Product = require("../models/Product");
const Order = require("../models/Order");

// ==================================
// ADMIN INVENTORY DASHBOARD
// ==================================

const getInventoryDashboard = async (req, res) => {
    try {

        // TOTAL PRODUCTS
        const totalProducts = await Product.countDocuments({
            isActive: true
        });

        // TOTAL STOCK
        const stockResult = await Product.aggregate([
            {
                $match: {
                    isActive: true
                }
            },
            {
                $group: {
                    _id: null,
                    totalStock: {
                        $sum: "$stock"
                    },
                    stockValue: {
                        $sum: {
                            $multiply: ["$price", "$stock"]
                        }
                    }
                }
            }
        ]);

        const totalStock = stockResult[0]?.totalStock || 0;

        const stockValue = stockResult[0]?.stockValue || 0;

        // OUT OF STOCK PRODUCTS
        const outOfStock = await Product.countDocuments({
            isActive: true,
            stock: 0
        });

        // LOW STOCK PRODUCTS (1 TO 5)
        const lowStock = await Product.countDocuments({
            isActive: true,
            stock: {
                $gt: 0,
                $lte: 5
            }
        });

        // LOW STOCK PRODUCT LIST
        const lowStockProducts = await Product.find({
            isActive: true,
            stock: {
                $gt: 0,
                $lte: 5
            }
        })
            .select("name price stock image")
            .sort({ stock: 1 });

        // OUT OF STOCK PRODUCT LIST
        const outOfStockProducts = await Product.find({
            isActive: true,
            stock: 0
        })
            .select("name price image stock");

        // TOTAL ORDERS
        const totalOrders = await Order.countDocuments();

        // CANCELLED ORDERS
        const cancelledOrders = await Order.countDocuments({
            orderStatus: "Cancelled"
        });

        // DELIVERED ORDERS
        const deliveredOrders = await Order.countDocuments({
            orderStatus: "Delivered"
        });

        return res.status(200).json({
            success: true,

            dashboard: {
                totalProducts,
                totalStock,
                stockValue,
                outOfStock,
                lowStock,
                totalOrders,
                cancelledOrders,
                deliveredOrders
            },

            lowStockProducts,
            outOfStockProducts
        });

    } catch (error) {

        console.error("Inventory Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load inventory dashboard"
        });
    }
};


// ==================================
// EXPORT FUNCTIONS
// ==================================

module.exports = {
    getInventoryDashboard
};