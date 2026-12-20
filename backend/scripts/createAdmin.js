const mongoose = require("mongoose");
require("dotenv").config();

const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected!");

        const adminEmail = process.env.ADMIN_EMAIL.toLowerCase();

        const existingAdmin = await User.findOne({
            email: adminEmail
        });

        if (existingAdmin) {
            console.log("This email is already registered!");
            return;
        }

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        await User.create({
            name: process.env.ADMIN_NAME,
            email: adminEmail,
            phone: process.env.ADMIN_PHONE,
            password: hashedPassword,
            role: "admin",
            isActive: true
        });

        console.log("Admin Account Created Successfully!");

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();