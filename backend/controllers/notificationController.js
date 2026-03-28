// controllers/notificationController.js

const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const { sendEmail } = require('../utils/emailSend');



// ======================================================
// GET MY NOTIFICATIONS
// GET /api/notifications/me
// ======================================================

const getMyNotifications = async (req, res) => {

    try {

        const userId = req.user._id;

        const {
            type,
            isRead,
            page = 1,
            limit = 20
        } = req.query;


        const pageNum = Math.max(parseInt(page) || 1, 1);

        const limitNum = Math.min(
            Math.max(parseInt(limit) || 20, 1),
            50
        );

        const skip = (pageNum - 1) * limitNum;



        const query = {

            user: userId,

            $or: [
                { expiresAt: null },
                { expiresAt: { $exists: false } },
                { expiresAt: { $gt: new Date() } }
            ]
        };


        if (type) query.type = type;

        if (isRead !== undefined)
            query.isRead = isRead === 'true';



        const [notifications, total, unreadCount] =
            await Promise.all([


                Notification.find(query)
                    .populate('data.event', 'title slug')
                    .populate('data.club', 'name logoUrl')
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(limitNum)
                    .lean(),


                Notification.countDocuments(query),


                Notification.countDocuments({
                    user: userId,
                    isRead: false
                })
            ]);


        res.status(200).json({

            success: true,

            count: notifications.length,

            total,

            unreadCount,

            page: pageNum,

            pages: Math.ceil(total / limitNum),

            data: { notifications }

        });


    }

    catch (error) {

        console.error("GetMyNotifications Error:", error);

        res.status(500).json({

            success: false,

            error: "Server error fetching notifications"
        });
    }

};



// ======================================================
// GET UNREAD COUNT
// GET /api/notifications/unread-count
// ======================================================

const getUnreadCount = async (req, res) => {

    try {

        const count = await Notification.countDocuments({

            user: req.user._id,

            isRead: false,

            $or: [

                { expiresAt: null },

                { expiresAt: { $exists: false } },

                { expiresAt: { $gt: new Date() } }

            ]

        });


        res.status(200).json({

            success: true,

            data: { unreadCount: count }

        });

    }

    catch (error) {

        console.error("GetUnreadCount Error:", error);

        res.status(500).json({

            success: false,

            error: "Server error fetching unread count"

        });

    }

};



// ======================================================
// MARK ONE AS READ
// PATCH /api/notifications/:notifId/read
// ======================================================

const markAsRead = async (req, res) => {

    try {

        const { notifId } = req.params;


        if (!mongoose.Types.ObjectId.isValid(notifId)) {

            return res.status(400).json({

                success: false,

                error: "Invalid notification ID"

            });

        }



        const notification = await Notification.findOne({

            _id: notifId,

            user: req.user._id

        });


        if (!notification) {

            return res.status(404).json({

                success: false,

                error: "Notification not found"

            });

        }



        if (notification.isRead) {

            return res.status(400).json({

                success: false,

                error: "Already marked as read"

            });

        }



        notification.isRead = true;

        notification.readAt = new Date();

        await notification.save();



        res.status(200).json({

            success: true,

            message: "Notification marked as read",

            data: { notification }

        });

    }

    catch (error) {

        console.error("MarkAsRead Error:", error);

        res.status(500).json({

            success: false,

            error: "Server error"

        });

    }

};



// ======================================================
// MARK ALL AS READ
// PATCH /api/notifications/read-all
// ======================================================

const markAllAsRead = async (req, res) => {

    try {

        const result = await Notification.updateMany(

            {

                user: req.user._id,

                isRead: false

            },

            {

                $set: {

                    isRead: true,

                    readAt: new Date()

                }

            }

        );


        res.status(200).json({

            success: true,

            message: "All notifications marked as read",

            data: {

                modifiedCount: result.modifiedCount

            }

        });

    }

    catch (error) {

        console.error("MarkAllAsRead Error:", error);

        res.status(500).json({

            success: false,

            error: "Server error"

        });

    }

};



// ======================================================
// DELETE NOTIFICATION
// DELETE /api/notifications/:notifId
// ======================================================

const deleteNotification = async (req, res) => {

    try {

        const { notifId } = req.params;


        if (!mongoose.Types.ObjectId.isValid(notifId)) {

            return res.status(400).json({

                success: false,

                error: "Invalid notification ID"

            });

        }



        const notification = await Notification.findOne({

            _id: notifId,

            user: req.user._id

        });


        if (!notification) {

            return res.status(404).json({

                success: false,

                error: "Notification not found"

            });

        }



        await notification.deleteOne();


        res.status(200).json({

            success: true,

            message: "Notification deleted"

        });

    }

    catch (error) {

        console.error("DeleteNotification Error:", error);

        res.status(500).json({

            success: false,

            error: "Server error"

        });

    }

};




// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getMyNotifications,

    getUnreadCount,

    markAsRead,

    markAllAsRead,

    deleteNotification

};