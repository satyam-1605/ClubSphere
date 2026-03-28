// controllers/eventController.js
const Event = require('../models/event');
const Club = require('../models/club');
const Registration = require('../models/registration');
const mongoose = require('mongoose');
const { 
    createNotification 
} = require('../services/notificationService');

const { 
    sendEventRegistrationEmail 
} = require('../utils/emailSend');



// ==================== CREATE ====================

/**
 * Create new event (Club Core Members only)
 * POST /api/events
 */
const createEvent = async (req, res) => {
    try {
        const {
            title,
            description,
            posterUrl,
            club: clubId,
            type,
            category,
            tags,
            startDate,
            endDate,
            locationType,
            location,
            meetingLink,
            registrationRequired,
            registrationDeadline,
            capacity,
            visibility,
            organizers,
            contactPerson,
            isAIGeneratedDescription
        } = req.body;

        if (!title || !description || !clubId || !startDate || !endDate) {
            const missing = [];
            if (!title) missing.push('title');
            if (!description) missing.push('description');
            if (!clubId) missing.push('club');
            if (!startDate) missing.push('startDate');
            if (!endDate) missing.push('endDate');
            return res.status(400).json({
                success: false,
                error: `Missing required fields: ${missing.join(', ')}`
            });
        }

        const club = await Club.findById(clubId);
        if (!club) {
            return res.status(404).json({
                success: false,
                error: 'Club not found'
            });
        }

        const userId = req.user._id.toString();

        const isCollegeAdmin = req.user.role === 'college_admin';
        const isPresident = club.president?.toString() === userId;
        const isVicePresident = club.vicePresident?.toString() === userId;
        const isTreasurer = club.treasurer?.toString() === userId;

        if (!isCollegeAdmin && !isPresident && !isVicePresident && !isTreasurer) {
            return res.status(403).json({
                success: false,
                error: 'Only club core members can create events'
            });
        }

        // Date validation
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (start >= end) {
            return res.status(400).json({
                success: false,
                error: 'End date must be after start date'
            });
        }

        if (registrationDeadline) {
            const deadline = new Date(registrationDeadline);
            if (deadline >= start) {
                return res.status(400).json({
                    success: false,
                    error: 'Registration deadline must be before event start date'
                });
            }
        }

        // Location and meeting link are optional (can be TBA)
        // Capacity is optional — null/undefined means unlimited

        const eventData = {
            title,
            description,
            club: clubId,
            type: type || 'workshop',
            category,
            tags: tags || [],
            startDate,
            endDate,
            locationType: locationType || 'physical',
            registrationRequired: registrationRequired !== false,
            currentRegistrations: 0,
            visibility: visibility || 'public',
            status: 'published',
            organizers: organizers || [req.user._id],
            isAIGeneratedDescription: !!isAIGeneratedDescription,
        };

        // Optional fields — only set if provided
        if (posterUrl) eventData.posterUrl = posterUrl;
        if (location) eventData.location = location;
        if (meetingLink) eventData.meetingLink = meetingLink;
        if (registrationDeadline) eventData.registrationDeadline = registrationDeadline;
        if (capacity) eventData.capacity = capacity;
        if (contactPerson?.name || contactPerson?.email) eventData.contactPerson = contactPerson;

        const event = await Event.create(eventData);

        // Atomic increment
        await Club.findByIdAndUpdate(clubId, {
            $inc: { eventCount: 1 }
        });

        res.status(201).json({
            success: true,
            message: 'Event created successfully',
            data: { event }
        });

    } catch (error) {
        console.error('❌ CreateEvent Error:', error);

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                error: 'Event with this title already exists'
            });
        }

        res.status(500).json({
            success: false,
            error: error.message || 'Server error creating event'
        });
    }
};


// ==================== READ ====================

/**
 * Get all events with filters (Public)
 * GET /api/events
 * Query: type, category, club, search, status, page, limit
 */
const getAllEvents = async (req, res) => {
    try {
        const { 
            type, 
            category, 
            club, 
            search, 
            status = 'published',
            page = 1, 
            limit = 10 
        } = req.query;

        const now = new Date();

        let query = {};

        // Status handling
        if (status === 'upcoming') {
            query.status = 'published';
            query.startDate = { $gt: now };
        } 
        else if (status === 'past') {
            query.status = 'completed';
            query.endDate = { $lt: now };
        } 
        else if (status === 'ongoing') {
            query.status = 'ongoing';
            query.startDate = { $lte: now };
            query.endDate = { $gte: now };
        } 
        else {
            query.status = status;
        }

        if (type) query.type = type;
        if (category) query.category = category;

        if (club) {
            if (!mongoose.Types.ObjectId.isValid(club)) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid club ID'
                });
            }
            query.club = club;
        }

        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { title: { $regex: safeSearch, $options: 'i' } },
                { description: { $regex: safeSearch, $options: 'i' } },
                { tags: { $regex: safeSearch, $options: 'i' } }
            ];
        }

        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
        const skip = (pageNum - 1) * limitNum;

        let sortOption = { startDate: 1 };
        if (search) {
            sortOption = { score: { $meta: "textScore" } };
        }

        const [events, total] = await Promise.all([
            Event.find(query)
                .populate('club', 'name logoUrl')
                .populate('organizers', 'name avatarUrl')
                .sort(sortOption)
                .skip(skip)
                .limit(limitNum)
                .select(search ? { score: { $meta: "textScore" } } : '-__v')
                .lean(),
            Event.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            count: events.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: { events }
        });

    } catch (error) {
        console.error('❌ GetAllEvents Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching events'
        });
    }
};


/**
 * Get single event by ID/slug (Public)
 * GET /api/events/:eventId
 */
const getEvent = async (req, res) => {
    try {
        // Populate club, organizers, and contactPerson for full event detail
        const event = await Event.findById(req.event._id)
            .populate('club', 'name logoUrl bannerUrl category slug')
            .populate('organizers', 'name avatarUrl email');

        if (!event) {
            return res.status(404).json({ success: false, error: 'Event not found' });
        }

        // Increment view count (non-blocking)
        Event.findByIdAndUpdate(
            event._id,
            { $inc: { views: 1 } }
        ).exec().catch(err => console.error('View increment failed:', err.message));

        let isRegistered = false;
        let registrationStatus = null;

        // Check if logged-in user is registered
        if (req.user?._id) {
            const registration = await Registration.findOne({
                event: event._id,
                user: req.user._id,
                status: { $in: ['registered', 'waitlisted'] }
            }).lean();

            if (registration) {
                isRegistered = true;
                registrationStatus = registration.status;
            }
        }

        const registeredCount = event.currentRegistrations || 0;
        const availableSpots = event.capacity
            ? Math.max(0, event.capacity - registeredCount)
            : null;

        res.status(200).json({
            success: true,
            data: {
                event,
                isRegistered,
                registrationStatus,
                registeredCount,
                availableSpots,
                isRegistrationOpen: event.isRegistrationOpen
            }
        });

    } catch (error) {
        console.error('❌ GetEvent Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching event'
        });
    }
};


/**
 * Get upcoming events (Public)
 * GET /api/events/upcoming
 */
const getUpcomingEvents = async (req, res) => {
    try {
        const { limit = 10, page = 1 } = req.query;
        const now = new Date();

        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
        const skip = (pageNum - 1) * limitNum;

        const query = {
            status: 'published',
            startDate: { $gt: now }
        };

        const [events, total] = await Promise.all([
            Event.find(query)
                .populate('club', 'name logoUrl')
                .sort({ startDate: 1 })
                .skip(skip)
                .limit(limitNum)
                .select('title slug posterUrl startDate endDate locationType location type club views likesCount currentRegistrations capacity registrationRequired registrationType')
                .lean(),

            Event.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            count: events.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: { events }
        });

    } catch (error) {
        console.error('❌ GetUpcomingEvents Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching upcoming events'
        });
    }
};


/**
 * Get ongoing events (Public)
 * GET /api/events/ongoing
 */
const getOngoingEvents = async (req, res) => {
    try {
        const { limit = 10, page = 1 } = req.query;
        const now = new Date();

        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
        const skip = (pageNum - 1) * limitNum;

        const query = {
            status: 'published',
            startDate: { $lte: now },
            endDate: { $gte: now }
        };

        const [events, total] = await Promise.all([
            Event.find(query)
                .populate('club', 'name logoUrl')
                .sort({ endDate: 1 })
                .skip(skip)
                .limit(limitNum)
                .select('title slug posterUrl startDate endDate locationType location type club views currentRegistrations capacity registrationRequired registrationType')
                .lean(),
            Event.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            count: events.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: { events }
        });

    } catch (error) {
        console.error('GetOngoingEvents Error:', error);
        res.status(500).json({ success: false, error: 'Server error fetching ongoing events' });
    }
};


/**
 * Get past events (Public)
 * GET /api/events/past
 */
const getPastEvents = async (req, res) => {
    try {
        const { limit = 10, page = 1 } = req.query;
        const now = new Date();

        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
        const skip = (pageNum - 1) * limitNum;

        const query = {
            status: { $in: ['completed', 'cancelled'] },
            endDate: { $lt: now }
        };

        const [events, total] = await Promise.all([
            Event.find(query)
                .populate('club', 'name logoUrl')
                .sort({ endDate: -1 })
                .skip(skip)
                .limit(limitNum)
                .select('title slug posterUrl startDate endDate locationType location type club status')
                .lean(),
            Event.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            count: events.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: { events }
        });

    } catch (error) {
        console.error('❌ GetPastEvents Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching past events'
        });
    }
};


// ==================== UPDATE ====================

/**
 * Update event (Club Core Members only)
 * PATCH /api/events/:eventId
 */
const updateEvent = async (req, res) => {
    try {
        const event = req.event;
        const updates = { ...req.body };

        // ========== RESTRICTED FIELDS ==========
        const restrictedFields = [
            '_id',
            'slug',
            'club',
            'currentRegistrations',
            'views',
            'createdAt',
            'createdBy'
        ];
        restrictedFields.forEach(field => delete updates[field]);

        // ========== DATE VALIDATION ==========

        const newStartDate = updates.startDate
            ? new Date(updates.startDate)
            : event.startDate;

        const newEndDate = updates.endDate
            ? new Date(updates.endDate)
            : event.endDate;

        if (newEndDate <= newStartDate) {
            return res.status(400).json({
                success: false,
                error: 'End date must be after start date'
            });
        }

        // ========== REGISTRATION DEADLINE VALIDATION ==========

        if (updates.registrationDeadline || updates.startDate) {
            const newDeadline = updates.registrationDeadline
                ? new Date(updates.registrationDeadline)
                : event.registrationDeadline;

            if (newDeadline && newDeadline > newStartDate) {
                return res.status(400).json({
                    success: false,
                    error: 'Registration deadline must be before event start'
                });
            }
        }

        // ========== CAPACITY VALIDATION ==========

        if (
            updates.capacity !== undefined &&
            updates.capacity < event.currentRegistrations
        ) {
            return res.status(400).json({
                success: false,
                error: `Capacity cannot be less than current registrations (${event.currentRegistrations})`
            });
        }

        // ========== UPDATE ==========
        const updatedEvent = await Event.findByIdAndUpdate(
            event._id,
            { $set: updates },
            { new: true, runValidators: true }
        )
            .populate('club', 'name logoUrl')
            .populate('organizers', 'name email avatarUrl');

        res.status(200).json({
            success: true,
            message: 'Event updated successfully',
            data: { event: updatedEvent }
        });

    } catch (error) {
        console.error('❌ UpdateEvent Error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Server error updating event'
        });
    }
};


/**
 * Publish event (Club Core Members only)
 * PATCH /api/events/:eventId/publish
 */
const publishEvent = async (req, res) => {
    try {
        const event = req.event;

        // ========== STATUS VALIDATION ==========
        if (event.status === 'published') {
            return res.status(400).json({
                success: false,
                error: 'Event is already published'
            });
        }

        if (['cancelled', 'completed'].includes(event.status)) {
            return res.status(400).json({
                success: false,
                error: `Cannot publish a ${event.status} event`
            });
        }

        // ========== REQUIRED FIELD VALIDATION ==========
        if (!event.title || !event.description || !event.startDate || !event.endDate) {
            return res.status(400).json({
                success: false,
                error: 'Event must have title, description, start date and end date before publishing'
            });
        }

        if (event.endDate <= event.startDate) {
            return res.status(400).json({
                success: false,
                error: 'End date must be after start date'
            });
        }

        if (event.registrationDeadline && event.registrationDeadline > event.startDate) {
            return res.status(400).json({
                success: false,
                error: 'Registration deadline must be before event start date'
            });
        }

        if (event.locationType === 'physical' && !event.location) {
            return res.status(400).json({
                success: false,
                error: 'Physical events must have a location'
            });
        }

        if (event.locationType === 'online' && !event.meetingLink) {
            return res.status(400).json({
                success: false,
                error: 'Virtual events must have a meeting link'
            });
        }

        // ========== PUBLISH ==========
        event.status = 'published';
        event.publishedAt = new Date();

        await event.save();

        res.status(200).json({
            success: true,
            message: 'Event published successfully',
            data: { event }
        });

    } catch (error) {
        console.error('❌ PublishEvent Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error publishing event'
        });
    }
};


// ==================== DELETE ====================

/**
 * Delete event (Club Core Members only)
 * DELETE /api/events/:eventId
 */
const deleteEvent = async (req, res) => {
    try {
        const event = req.event;

        // Count active registrations
        const activeRegistrations = await Registration.countDocuments({
            event: event._id,
            status: { $in: ['registered', 'waitlisted'] }
        });

        // ================= CANCEL INSTEAD OF DELETE =================
        if (activeRegistrations > 0) {

            event.status = 'cancelled';
            await event.save();

            // Update all active registrations to cancelled
            await Registration.updateMany(
                {
                    event: event._id,
                    status: { $in: ['registered', 'waitlisted'] }
                },
                { status: 'cancelled' }
            );

            return res.status(200).json({
                success: true,
                message: 'Event had active registrations. It has been cancelled instead of deleted.',
                data: { event }
            });
        }

        // ================= HARD DELETE =================

        // Delete all registrations
        await Registration.deleteMany({ event: event._id });

        // Delete event
        await Event.findByIdAndDelete(event._id);

        // Safely decrement club eventCount
        await Club.findByIdAndUpdate(
            event.club,
            { $inc: { eventCount: -1 } }
        );

        res.status(200).json({
            success: true,
            message: 'Event deleted successfully'
        });

    } catch (error) {
        console.error('❌ DeleteEvent Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error deleting event'
        });
    }
};

const registerForEvent = async (req, res) => {

    try {

        const event = req.event;

        const userId = req.user._id;

        const user = req.user;

        const { metadata, formResponses, teamName, teamMembers } = req.body;


        if (!event.registrationRequired) {
            return res.status(400).json({
                success: false,
                error: "Registration not required"
            });
        }

        // VALIDATE TEAM REGISTRATION
        if (event.registrationType === 'team') {
            if (!teamName || !teamName.trim()) {
                return res.status(400).json({ success: false, error: 'Team name is required' });
            }
            if (!teamMembers || !Array.isArray(teamMembers) || teamMembers.length === 0) {
                return res.status(400).json({ success: false, error: 'Team members are required' });
            }
            const minSize = event.teamConfig?.minSize || 2;
            const maxSize = event.teamConfig?.maxSize || 5;
            if (teamMembers.length < minSize || teamMembers.length > maxSize) {
                return res.status(400).json({
                    success: false,
                    error: `Team size must be between ${minSize} and ${maxSize} members`
                });
            }
            for (const member of teamMembers) {
                if (!member.name || !member.name.trim()) {
                    return res.status(400).json({ success: false, error: 'Each team member must have a name' });
                }
            }
        }

        // VALIDATE CUSTOM FORM FIELDS
        if (event.registrationForm && event.registrationForm.length > 0) {
            const responses = formResponses || {};
            for (const field of event.registrationForm) {
                if (field.perMember && event.registrationType === 'team') continue; // validated per member
                const value = responses[field.fieldId];
                if (field.required && (value === undefined || value === null || value === '')) {
                    return res.status(400).json({
                        success: false,
                        error: `"${field.label}" is required`
                    });
                }
            }
        }

        // PREVENT DUPLICATE REGISTRATION

        const existing = await Registration.findOne({

            event: event._id,

            user: userId,

            status: { $in: ['registered', 'waitlisted'] }

        });

        if (existing) {

            return res.status(400).json({

                success: false,

                error: "Already registered"

            });

        }



        // CAPACITY CHECK

        let registrationStatus = "registered";


        if (event.capacity) {

            const updatedEvent = await Event.findOneAndUpdate(

                {

                    _id: event._id,

                    currentRegistrations:

                    { $lt: event.capacity }

                },

                {

                    $inc:

                    { currentRegistrations: 1 }

                },

                { new: true }

            );


            if (!updatedEvent)

                registrationStatus = "waitlisted";

        }




        // CREATE REGISTRATION
        const registrationData = {
            event: event._id,
            user: userId,
            club: event.club,
            status: registrationStatus,
            metadata: metadata || {},
            formResponses: formResponses || {},
        };

        if (event.registrationType === 'team') {
            registrationData.teamName = teamName;
            registrationData.teamMembers = teamMembers;
        }

        const registration = await Registration.create(registrationData);




        // =====================================================
        // NOTIFICATION

        if (registrationStatus === "registered") {

            await createNotification({

                userId,

                type: "registration_confirmation",

                title: "✅ Registration Confirmed",

                message:

                `You're registered for "${event.title}"`,

                data: {

                    event: event._id,

                    club: event.club,

                    registration: registration._id

                },

                priority: 3,

                sendEmailNotification: false

            });


        }

        else {

            await createNotification({

                userId,

                type: "registration_confirmation",

                title: "⏳ Added to Waitlist",

                message:

                `You're on waitlist for "${event.title}"`,

                data: {

                    event: event._id,

                    club: event.club,

                    registration: registration._id

                },

                priority: 2

            });

        }




        // EMAIL CONFIRMATION
        if (registrationStatus === "registered") {
            await sendEventRegistrationEmail({ user, event });
        }

        // Registration data is stored and accessible via GET /events/:eventId/registrations
        // Club admins can view all registrations event-wise in their dashboard




        // RESPONSE

        res.status(201).json({

            success: true,

            message:

            registrationStatus === "registered"

                ? "Registered successfully"

                : "Added to waitlist",

            data: {

                registration,

                waitlisted:

                registrationStatus === "waitlisted"

            }

        });

    }

    catch (error) {

        console.error(

            "Register Error:",

            error

        );



        res.status(500).json({

            success: false,

            error: "Server error"

        });

    }

};



// registerForEvent defined above





const cancelRegistration = async (req, res) => {

    try {

        const event = req.event;

        const userId = req.user._id;



        // FIND REGISTRATION

        const registration = await Registration.findOne({

            event: event._id,

            user: userId,

            status: { $in: ['registered', 'waitlisted'] }

        })
        .populate('user');


        if (!registration)

            return res.status(404).json({

                success: false,

                error: "No active registration found"

            });



        const wasRegistered =
            registration.status === "registered";


        const wasWaitlisted =
            registration.status === "waitlisted";



        // CANCEL

        registration.status = "cancelled";

        await registration.save();




        // NOTIFY USER

        await createNotification({

            userId,

            type: "registration_cancelled",

            title: wasRegistered

                ? "❌ Registration Cancelled"

                : "⏳ Waitlist Removed",

            message: wasRegistered

                ? `You cancelled "${event.title}"`

                : `Removed from waitlist of "${event.title}"`,

            data: {

                event: event._id,

                club: event.club,

                registration: registration._id

            },

            priority: 3

        });




        // UPDATE EVENT COUNT

        if (wasRegistered) {

            await Event.findByIdAndUpdate(

                event._id,

                {

                    $inc: {

                        currentRegistrations: -1

                    }

                }

            );

        }




        // PROMOTE WAITLIST

        if (wasRegistered && event.capacity) {

            const nextWaitlisted = await Registration.findOne({

                event: event._id,

                status: "waitlisted"

            })

            .sort({ registrationDate: 1 })

            .populate("user");



            if (nextWaitlisted) {



                nextWaitlisted.status = "registered";

                await nextWaitlisted.save();




                await Event.findByIdAndUpdate(

                    event._id,

                    {

                        $inc: {

                            currentRegistrations: 1

                        }

                    }

                );




                // NOTIFICATION

                await createNotification({

                    userId: nextWaitlisted.user._id,

                    type: "registration_confirmed",

                    title: "🎉 Spot Opened!",

                    message:

                        `You are now registered for "${event.title}"`,

                    data: {

                        event: event._id,

                        club: event.club,

                        registration: nextWaitlisted._id

                    },

                    priority: 5,

                    sendEmailNotification: true

                });




                // EMAIL

                await sendEventRegistrationEmail({

                    user: nextWaitlisted.user,

                    event

                });



            }

        }




        // RESPONSE

        res.status(200).json({

            success: true,

            message: "Registration cancelled successfully"

        });



    }

    catch (error) {

        console.error(error);


        res.status(500).json({

            success: false,

            error: "Server error"

        });

    }

};


// cancelRegistration defined above


module.exports = {
    // Create
    createEvent,

    // Read
    getAllEvents,
    getEvent,
    getUpcomingEvents,
    getOngoingEvents,
    getPastEvents,

    // Update
    updateEvent,
    publishEvent,

    // Delete
    deleteEvent,

    // Registration
    registerForEvent,
    cancelRegistration,
};