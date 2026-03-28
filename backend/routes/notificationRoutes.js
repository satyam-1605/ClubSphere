// routes/notificationRoutes.js

const express = require('express');
const notificationRouter = express.Router();

const userMiddleware = require('../middleware/userMiddleware');

const {
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    
} = require('../controllers/notificationController');


// ======================================================
// All routes require authentication
// ======================================================

notificationRouter.use(userMiddleware);


// Get current user's notifications
// GET /api/notifications/me
notificationRouter.get('/me', getMyNotifications);


// Get unread count
// GET /api/notifications/unread-count
notificationRouter.get('/unread-count', getUnreadCount);


// Mark all notifications as read (static route before dynamic :notifId)
// PATCH /api/notifications/read-all
notificationRouter.patch('/read-all', markAllAsRead);


// Mark single notification as read
// PATCH /api/notifications/:notifId/read
notificationRouter.patch('/:notifId/read', markAsRead);


// Delete single notification
// DELETE /api/notifications/:notifId
notificationRouter.delete('/:notifId', deleteNotification);



module.exports = notificationRouter;