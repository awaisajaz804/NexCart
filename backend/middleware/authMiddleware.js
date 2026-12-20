const jwt = require("jsonwebtoken");

// ==================================
// PROTECT ROUTES
// ==================================

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (
            !authHeader ||
            !authHeader.startsWith("Bearer ")
        ) {
            return res.status(401).json({
                success: false,
                message: "Not authorized, no token provided"
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Invalid authorization format"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (!decoded.id || !decoded.role) {
            return res.status(401).json({
                success: false,
                message: "Invalid token payload"
            });
        }

        req.user = decoded;

        next();

    } catch (error) {

        if (error.message === "JWT_SECRET is not configured") {
            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error"
            });
        }

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};


// ==================================
// ADMIN AUTHORIZATION
// ==================================

const admin = (req, res, next) => {

    if (req.user && req.user.role === "admin") {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Access denied! Admin only."
    });
};


// ==================================
// EXPORT MIDDLEWARE
// ==================================

module.exports = {
    protect,
    admin
};