const jwt = require("jsonwebtoken");
const User = require("../models/user");
const redisClient = require("../config/redis");

const userMiddleware = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        
        if (!token) {
            throw new Error("Token is not present");
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const { userId } = payload;

        if (!userId) {
            throw new Error("Invalid Token");
        }

        const user = await User.findById(userId);

        if (!user) {
            throw new Error("User Doesn't Exist");
        }

        const isBlacklisted = await redisClient.exists(`token:${token}`);
        
        if (isBlacklisted) {
            throw new Error("Invalid Token");
        }
        if (!user.isActive) {
            throw new Error("Account is deactivated");
        }
        
        req.user = user;
        req.userId = user._id;
        
        next();
    }
    catch(err) {
        res.status(401).json({ success: false, error: err.message });
    }
};

/**
 * Optional auth - sets req.user if token is valid, but doesn't block if missing.
 * Use on public routes that show extra data for logged-in users.
 */
const optionalAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) return next();

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (!payload?.userId) return next();

        const isBlacklisted = await redisClient.exists(`token:${token}`);
        if (isBlacklisted) return next();

        const user = await User.findById(payload.userId);
        if (user && user.isActive) {
            req.user = user;
            req.userId = user._id;
        }
    } catch {
        // Token invalid/expired — continue as guest
    }
    next();
};

module.exports = userMiddleware;
module.exports.optionalAuth = optionalAuth;