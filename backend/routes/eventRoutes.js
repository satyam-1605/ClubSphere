const express = require('express');
const EventRouter = express.Router();

const userMiddleware = require('../middleware/userMiddleware');
const { optionalAuth } = require('../middleware/userMiddleware');

const {
    validateEventExists,
    canManageEvent,
    canRegisterForEvent
} = require('../middleware/eventMiddleware');

const {
    createEvent,
    updateEvent,
    deleteEvent,
    publishEvent,
    getAllEvents,
    getEvent,
    getUpcomingEvents,
    getOngoingEvents,
    getPastEvents,
    registerForEvent,
    cancelRegistration,
} = require('../controllers/eventController');

const { getEventRegistrations } = require('../controllers/registrationController');


// =====================================================
// ===================== PUBLIC ========================
// =====================================================

// Get all events
EventRouter.get('/', getAllEvents);

// Get upcoming events
EventRouter.get('/upcoming', getUpcomingEvents);

// Get ongoing events
EventRouter.get('/ongoing', getOngoingEvents);

// Get past events
EventRouter.get('/past', getPastEvents);

// Get single event (by ID or slug, optionalAuth for logged-in user context)
EventRouter.get('/:eventId', optionalAuth, validateEventExists, getEvent);


// =====================================================
// ================= AUTH REQUIRED =====================
// =====================================================

// Create event
EventRouter.post(
    '/',
    userMiddleware,
    createEvent
);

// Update event
EventRouter.patch(
    '/:eventId',
    userMiddleware,
    validateEventExists,
    canManageEvent,
    updateEvent
);

// Publish event
EventRouter.patch(
    '/:eventId/publish',
    userMiddleware,
    validateEventExists,
    canManageEvent,
    publishEvent
);

// Delete event
EventRouter.delete(
    '/:eventId',
    userMiddleware,
    validateEventExists,
    canManageEvent,
    deleteEvent
);


// =====================================================
// ================= REGISTRATION ======================
// =====================================================

// Register for event
EventRouter.post(
    '/:eventId/register',
    userMiddleware,
    validateEventExists,
    canRegisterForEvent,
    registerForEvent
);

// Cancel registration
EventRouter.patch(
    '/:eventId/cancel',
    userMiddleware,
    validateEventExists,
    cancelRegistration
);


// =====================================================
// ============= EVENT ORGANIZER ROUTES ===============
// =====================================================

// Get event registrations (core members / organizers)
EventRouter.get(
    '/:eventId/registrations',
    userMiddleware,
    validateEventExists,
    canManageEvent,
    getEventRegistrations
);


module.exports = EventRouter;
