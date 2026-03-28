// middleware/eventMiddleware.js
const mongoose = require('mongoose');
const Event = require('../models/event');
const Club = require('../models/club');
const Registration = require('../models/registration');
/**
 * Validate Event Exists (by ID or slug)
 */
const validateEventExists = async (req, res, next) => {
    try {
        const { eventId } = req.params;

        if (!eventId) {
            return res.status(400).json({
                success: false,
                error: 'Event ID or slug is required'
            });
        }

        let event;
        
        // Check if it's MongoDB ID or slug
        if (mongoose.Types.ObjectId.isValid(eventId)) {
            event = await Event.findById(eventId);
        } else {
            event = await Event.findOne({ slug: eventId });
        }
        
        if (!event) {
            return res.status(404).json({
                success: false,
                error: 'Event not found'
            });
        }

        req.event = event;
        req.eventId = event._id.toString();
        next();
    } catch (error) {
        console.error(' ValidateEventExists Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error validating event'
        });
    }
};

/**
 * Check if user can manage event (Club Core Members + College Admin)
 */
const canManageEvent = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'Authentication required'
            });
        }

        const event = req.event;

        // If club already attached from middleware, use it
        let club = req.club;

        if (!club) {
            club = await Club.findById(event.club);
            if (!club) {
                return res.status(404).json({
                    success: false,
                    error: 'Associated club not found'
                });
            }
        }

        const userId = req.user._id.toString();

        const isCollegeAdmin = req.user.role === 'college_admin';
        const isPresident = club.president?.toString() === userId;
        const isVicePresident = club.vicePresident?.toString() === userId;
        const isTreasurer = club.treasurer?.toString() === userId;
        const isOrganizer = event.organizers?.some(
            id => id.toString() === userId
        );

        if (!isCollegeAdmin && !isPresident && !isVicePresident && !isTreasurer && !isOrganizer) {
            return res.status(403).json({
                success: false,
                error: 'Only club core members or organizers can manage this event'
            });
        }

        req.club = club; // attach for controller
        next();

    } catch (error) {
        console.error('❌ CanManageEvent Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error checking permissions'
        });
    }
};

/**
 * Check if user can register for event
 * Must be used AFTER validateEventExists and userMiddleware
 */


const canRegisterForEvent = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'Authentication required to register'
            });
        }

        const event = req.event;
        const userId = req.user._id;
        const now = new Date();

        // 1️⃣ Event must be published
        if (event.status !== 'published') {
            return res.status(400).json({
                success: false,
                error: `Cannot register: Event is ${event.status}`
            });
        }

        // 2️⃣ Event must not have started
        if (event.startDate <= now) {
            return res.status(400).json({
                success: false,
                error: 'Cannot register for event that has already started'
            });
        }

        // 3️⃣ Registration deadline
        if (event.registrationDeadline && event.registrationDeadline <= now) {
            return res.status(400).json({
                success: false,
                error: 'Registration deadline has passed'
            });
        }

        // 4️⃣ Registration required
        if (!event.registrationRequired) {
            return res.status(400).json({
                success: false,
                error: 'This event does not require registration'
            });
        }

        // 5️⃣ Capacity check (soft check - controller must re-check)
        if (event.capacity && event.currentRegistrations >= event.capacity) {
            return res.status(400).json({
                success: false,
                error: 'Event is at full capacity'
            });
        }

        // 6️⃣ Visibility rules
        if (event.visibility === 'club_members') {
            const club = await Club.findById(event.club);

            if (!club) {
                return res.status(404).json({
                    success: false,
                    error: 'Club not found'
                });
            }

            const isMember = club.members.some(
                m => m.user.toString() === userId.toString() && m.isActive
            );

            if (!isMember) {
                return res.status(403).json({
                    success: false,
                    error: 'Only club members can register for this event'
                });
            }
        }

        if (event.visibility === 'invite_only') {
            const isOrganizer = event.organizers?.some(
                id => id.toString() === userId.toString()
            );

            if (!isOrganizer) {
                return res.status(403).json({
                    success: false,
                    error: 'This event is invite-only'
                });
            }
        }

        // 7️⃣ Duplicate registration check
        const existingRegistration = await Registration.findOne({
            event: event._id,
            user: userId,
            status: { $in: ['registered', 'waitlisted'] }
        });

        if (existingRegistration) {
            return res.status(400).json({
                success: false,
                error: 'You have already registered for this event'
            });
        }

        // 8️⃣ Email verified check
        if (!req.user.isVerified) {
            return res.status(403).json({
                success: false,
                error: 'Please verify your email before registering'
            });
        }

        next();

    } catch (error) {
        console.error('❌ CanRegisterForEvent Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error checking registration eligibility'
        });
    }
};


module.exports = {
    validateEventExists,
    canManageEvent,
    canRegisterForEvent
};