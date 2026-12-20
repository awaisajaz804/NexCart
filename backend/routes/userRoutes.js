const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getUsers,
    getMyProfile,
    updateMyProfile,
    updateUserStatus
} = require("../controllers/userController");

const { protect, admin } = require("../middleware/authMiddleware");

// ==================================
// REGISTER
// ==================================

router.post("/register", registerUser);

// ==================================
// LOGIN
// ==================================

router.post("/login", loginUser);

// ==================================
// MY PROFILE
// ==================================

router.get("/profile", protect, getMyProfile);

router.put("/profile", protect, updateMyProfile);

// ==================================
// ALL USERS (ADMIN)
// ==================================

router.get("/", protect, admin, getUsers);

// ==================================
// UPDATE USER STATUS (ADMIN)
// ==================================

router.put("/:id/status", protect, admin, updateUserStatus);

// ==================================
// EXPORT
// ==================================

module.exports = router;