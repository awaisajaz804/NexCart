const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(

    {
        // ==================================
        // USER NAME
        // ==================================

        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"],
            maxlength: [50, "Name cannot exceed 50 characters"]
        },


        // ==================================
        // USER EMAIL
        // ==================================

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                "Please enter a valid email address"
            ]
        },


        // ==================================
        // USER PHONE
        // ==================================

        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true
        },


        // ==================================
        // USER PASSWORD
        // ==================================

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must be at least 6 characters"]
        },


        // ==================================
        // USER ROLE
        // ==================================

        role: {
            type: String,
            enum: {
                values: ["customer", "seller", "admin"],
                message: "Invalid user role"
            },
            default: "customer"
        },


        // ==================================
        // ACCOUNT STATUS
        // ==================================

        isActive: {
            type: Boolean,
            default: true
        }

    },

    {
        timestamps: true
    }

);


// ==================================
// REMOVE PASSWORD FROM JSON OUTPUT
// ==================================

userSchema.set("toJSON", {
    transform: (document, returnedObject) => {

        delete returnedObject.password;

        return returnedObject;

    }
});


// ==================================
// EXPORT USER MODEL
// ==================================

module.exports = mongoose.model("User", userSchema);