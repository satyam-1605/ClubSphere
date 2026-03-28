const express = require('express');
const RegistrationRouter = express.Router();

const userMiddleware = require('../middleware/userMiddleware');

const {
    validateRegistrationExists,
    canManageRegistration,
    validateFeedback
} = require('../middleware/registrationMiddleware');

const {

    // GET
    getMyRegistrations,
    getRegistrationById,

    // UPDATE
    updatePaymentStatus,

    // FEEDBACK
    submitFeedback,

    // EXPORT
    exportRegistrations

} = require('../controllers/registrationController');






// Get logged in user registrations
// GET /api/registrations/me
RegistrationRouter.get(
    '/me',
    userMiddleware,
    getMyRegistrations
);



// Get single registration
// GET /api/registrations/:regId
RegistrationRouter.get(
    '/:regId',
    userMiddleware,
    validateRegistrationExists,
    canManageRegistration,
    getRegistrationById
);












// Update payment status
// PATCH /api/registrations/:regId/payment
RegistrationRouter.patch(
    '/:regId/payment',
    userMiddleware,
    validateRegistrationExists,
    canManageRegistration,
    updatePaymentStatus
);






// Submit feedback
// POST /api/registrations/:regId/feedback
RegistrationRouter.post(
    '/:regId/feedback',
    userMiddleware,
    validateRegistrationExists,
    validateFeedback,
    submitFeedback
);



// Export registrations CSV
// GET /api/registrations/export/:eventId
RegistrationRouter.get(
    '/export/:eventId',
    userMiddleware,
    exportRegistrations
);



module.exports = RegistrationRouter;