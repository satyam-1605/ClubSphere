const mongoose = require('mongoose');
const User= require("../models/user")
const userMiddleware= require("../middleware/userMiddleware")

const adminMiddleware = async (req, res, next) => {
    try {

        // userMiddleware must run first
        const user = req.user;

        if (!user) {
            throw new Error("User not authenticated");
        }

        if (user.role !== "college_admin") {
            throw new Error("Access denied. Admin only.");
        }

        next();

    }
    catch (err) {
        res.status(403).json({ success: false, error: err.message });
    }
};

module.exports = adminMiddleware;