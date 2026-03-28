// jobs/notificationJobs.js

const cron = require('node-cron');

const Notification = require('../models/Notification');
const Event = require('../models/event');
const Registration = require('../models/registration');

const { sendEventReminders } = require('../services/notificationService');

const { sendEmail } = require('../utils/emailSend');



/**
 * ============================================================
 * PROCESS SCHEDULED NOTIFICATIONS
 * Runs every minute
 * ============================================================
 */

const processScheduledNotifications = async () => {

    try {

        const now = new Date();

        const notifications = await Notification.find({

            scheduledFor: { $lte: now },

            isSent: false

        })
        .populate('user')
        .sort({ scheduledFor: 1 });



        for (const notification of notifications) {

            try {

                // Send Email if user has email

                if (notification.user?.email) {

                    await sendEmail({

                        to: notification.user.email,

                        subject: notification.title,

                        html: `
                        
                        <div style="font-family: Arial">

                            <h3>${notification.title}</h3>

                            <p>${notification.message}</p>

                        </div>

                        `

                    });

                }


                // Update notification status

                notification.isSent = true;

                notification.sentAt = new Date();

                notification.sentVia = ['in_app', 'email'];

                await notification.save();


                console.log(`✅ Notification sent: ${notification._id}`);

            }

            catch (error) {

                console.error(

                    `❌ Failed notification ${notification._id}:`,

                    error.message

                );

            }

        }

    }

    catch (error) {

        console.error("ProcessScheduledNotifications Error:", error);

    }

};




/**
 * ============================================================
 * SEND 24 HOUR EVENT REMINDERS
 * Runs every hour
 * ============================================================
 */

const send24hReminders = async () => {

    try {

        const targetTime = new Date(

            Date.now() + 24 * 60 * 60 * 1000
        );


        const nextHour = new Date(

            targetTime.getTime() + 60 * 60 * 1000
        );



        const events = await Event.find({

            startDate: {

                $gte: targetTime,

                $lt: nextHour

            },

            status: 'published',

            reminder24hSent: { $ne: true }

        });



        for (const event of events) {

            await sendEventReminders(event._id, 24);

            await Event.updateOne(
                { _id: event._id },
                { $set: { reminder24hSent: true } }
            );

            console.log(`📧 24h reminder sent: ${event.title}`);

        }

    }

    catch (error) {

        console.error("24h Reminder Error:", error);

    }

};




/**
 * ============================================================
 * SEND 1 HOUR EVENT REMINDERS
 * Runs every minute
 * ============================================================
 */

const send1hReminders = async () => {

    try {

        const targetTime = new Date(

            Date.now() + 60 * 60 * 1000
        );


        const nextMinute = new Date(

            targetTime.getTime() + 60 * 1000
        );



        const events = await Event.find({

            startDate: {

                $gte: targetTime,

                $lt: nextMinute

            },

            status: 'published',

            reminder1hSent: { $ne: true }

        });



        for (const event of events) {

            await sendEventReminders(event._id, 1);

            await Event.updateOne(
                { _id: event._id },
                { $set: { reminder1hSent: true } }
            );

            console.log(`📧 1h reminder sent: ${event.title}`);

        }

    }

    catch (error) {

        console.error("1h Reminder Error:", error);

    }

};




/**
 * ============================================================
 * CLEANUP EXPIRED NOTIFICATIONS
 * Runs daily at 2 AM
 * ============================================================
 */

const cleanupExpiredNotifications = async () => {

    try {

        const result = await Notification.deleteMany({

            expiresAt: {

                $lt: new Date()

            }

        });


        console.log(

            `🧹 Cleaned ${result.deletedCount} expired notifications`

        );

    }

    catch (error) {

        console.error("Cleanup Error:", error);

    }

};




/**
 * ============================================================
 * CLEANUP CANCELLED REGISTRATIONS
 * Deletes cancelled registrations 7 days after the event ends
 * Runs daily at 3 AM
 * ============================================================
 */

const cleanupCancelledRegistrations = async () => {
    try {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

        // Find events that ended more than 7 days ago
        const pastEvents = await Event.find({
            endDate: { $lt: sevenDaysAgo }
        }).select('_id');

        if (pastEvents.length === 0) return;

        const eventIds = pastEvents.map(e => e._id);

        const result = await Registration.deleteMany({
            event: { $in: eventIds },
            status: 'cancelled'
        });

        if (result.deletedCount > 0) {
            console.log(`🧹 Cleaned ${result.deletedCount} cancelled registrations from ${eventIds.length} past events`);
        }

    } catch (error) {
        console.error("Cleanup Cancelled Registrations Error:", error);
    }
};


/**
 * ============================================================
 * INITIALIZE ALL CRON JOBS
 * ============================================================
 */

const initNotificationJobs = () => {

    try {

        // Every minute

        cron.schedule(

            '* * * * *',

            processScheduledNotifications

        );



        // Every hour

        cron.schedule(

            '0 * * * *',

            send24hReminders

        );



        // Every minute

        cron.schedule(

            '* * * * *',

            send1hReminders

        );



        // Daily at 2 AM
        cron.schedule('0 2 * * *', cleanupExpiredNotifications);

        // Daily at 3 AM — cleanup cancelled registrations
        cron.schedule('0 3 * * *', cleanupCancelledRegistrations);

        console.log("📬 Notification & Cleanup Cron Jobs Started Successfully");

    }

    catch (error) {

        console.error(

            "Cron Initialization Error:",

            error

        );

    }

};



module.exports = {

    initNotificationJobs,

    processScheduledNotifications,

    send24hReminders,

    send1hReminders,

    cleanupCancelledRegistrations,

    cleanupExpiredNotifications

};