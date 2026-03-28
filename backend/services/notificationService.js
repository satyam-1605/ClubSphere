const Notification = require('../models/Notification');
const User = require('../models/user');
const Event = require('../models/event');
const Club = require('../models/club');
const Registration = require('../models/registration');

const { sendEmail } = require('../utils/emailSend');


/**
 * =====================================================
 * CREATE SINGLE NOTIFICATION
 * =====================================================
 */

const createNotification = async ({
    userId,
    type,
    title,
    message,
    data = {},
    priority = 3,
    expiresAt = null,
    sendEmailNotification = false
}) => {

    try {

        const notification = await Notification.create({
            user: userId,
            type,
            title,
            message,
            data,
            priority,
            expiresAt,
            isSent: true,
            sentVia: ['in_app'],
            sentAt: new Date()
        });

        // Send Email if enabled
        if (sendEmailNotification) {

            try {

                const user = await User.findById(userId).select('email name');

                if (user?.email) {

                    await sendEmail({
                        to: user.email,
                        subject: title,
                        html: `<p>${message}</p>`
                    });

                    notification.sentVia.push('email');
                    await notification.save();
                }

            } catch (emailError) {

                console.error("Email notification failed:", emailError);
            }
        }

        return notification;

    } catch (error) {

        console.error("CreateNotification Error:", error);
        throw error;
    }
};



/**
 * =====================================================
 * BULK NOTIFICATIONS
 * =====================================================
 */

const sendBulkNotifications = async ({
    userIds,
    type,
    title,
    message,
    data = {},
    priority = 3,
    sendEmailNotification = false
}) => {

    try {

        if (!userIds || userIds.length === 0) return [];

        const notifications = await Promise.all(

            userIds.map(userId =>
                createNotification({
                    userId,
                    type,
                    title,
                    message,
                    data,
                    priority,
                    sendEmailNotification
                })
            )
        );

        return notifications;

    } catch (error) {

        console.error("BulkNotification Error:", error);
        throw error;
    }
};



/**
 * =====================================================
 * EVENT REMINDERS
 * =====================================================
 */

const sendEventReminders = async (eventId, hoursBefore) => {

    try {

        const event = await Event.findById(eventId)
            .populate('club', 'name');

        if (!event) return;

        const registrations = await Registration.find({
            event: eventId,
            status: 'registered'
        }).populate('user', '_id email name');

        if (!registrations.length) return;

        const title = `Event Reminder: ${event.title}`;

        const message =
            `Reminder: The event "${event.title}" starts in ${hoursBefore} hours. Don't miss it!`;

        await Promise.all(

            registrations.map(reg =>

                createNotification({
                    userId: reg.user._id,
                    type: 'event_reminder',
                    title,
                    message,
                    data: {
                        event: event._id,
                        club: event.club._id
                    },
                    priority: 4,
                    sendEmailNotification: true
                })
            )
        );

    } catch (error) {

        console.error("EventReminder Error:", error);
    }
};



/**
 * =====================================================
 * CLUB ANNOUNCEMENTS
 * =====================================================
 */

const sendClubAnnouncement = async (clubId, announcement) => {

    try {

        const club = await Club.findById(clubId)
            .populate('members.user', '_id');

        if (!club) return;

        const userIds = club.members
            .filter(member => member.isActive)
            .map(member => member.user._id);

        if (!userIds.length) return;

        return await sendBulkNotifications({
            userIds,
            type: 'club_announcement',
            title: announcement.title,
            message: announcement.content,
            data: {
                club: clubId
            },
            priority: 3
        });

    } catch (error) {

        console.error("ClubAnnouncement Error:", error);
    }
};



/**
 * =====================================================
 * EVENT REGISTRATION NOTIFICATION
 * =====================================================
 */

const sendEventRegistrationNotification = async (userId, event) => {

    try {

        const title = `Registration Confirmed`;

        const message =
            `You have successfully registered for "${event.title}".`;

        return await createNotification({
            userId,
            type: 'event_registration',
            title,
            message,
            data: {
                event: event._id,
                club: event.club
            },
            priority: 3,
            sendEmailNotification: true
        });

    } catch (error) {

        console.error("EventRegistrationNotification Error:", error);
    }
};



/**
 * =====================================================
 * EXPORTS
 * =====================================================
 */

module.exports = {

    createNotification,

    sendBulkNotifications,

    sendEventReminders,

    sendClubAnnouncement,

    sendEventRegistrationNotification
};