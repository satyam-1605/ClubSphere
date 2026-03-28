const express = require("express");
const adminRouter = express.Router();

const userMiddleware = require("../middleware/userMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
    getAllUsers,
    updateUserRole,
    toggleUserStatus,
    getAllClubs,
    updateClubStatus,
    deleteClub,
    getPlatformStats,
    getEventAnalytics,
    getClubAnalytics

} = require("../controllers/adminController");


// ================= USER MANAGEMENT =================

// Get all users
adminRouter.get(
    "/users",
    userMiddleware,
    adminMiddleware,
    getAllUsers
);

// Update user role
adminRouter.patch(
    "/users/:userId/role",
    userMiddleware,
    adminMiddleware,
    updateUserRole
);

// Activate / deactivate user
adminRouter.patch(
    "/users/:userId/status",
    userMiddleware,
    adminMiddleware,
    toggleUserStatus
);


// ================= CLUB MANAGEMENT =================

// Get all clubs
adminRouter.get(
    "/clubs",
    userMiddleware,
    adminMiddleware,
    getAllClubs
);

// Update club status
adminRouter.patch(
    "/clubs/:clubId/status",
    userMiddleware,
    adminMiddleware,
    updateClubStatus
);

// Delete club
adminRouter.delete(
    "/clubs/:clubId",
    userMiddleware,
    adminMiddleware,
    deleteClub
);


// ================= ANALYTICS =================

// Platform statistics
adminRouter.get(
    "/analytics/platform",
    userMiddleware,
    adminMiddleware,
    getPlatformStats
);

// Event analytics
adminRouter.get(
    "/analytics/events",
    userMiddleware,
    adminMiddleware,
    getEventAnalytics
);

// Club analytics
adminRouter.get(
    "/analytics/clubs",
    userMiddleware,
    adminMiddleware,
    getClubAnalytics
);


module.exports = adminRouter;