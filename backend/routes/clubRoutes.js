// routes/clubRoutes.js

const express = require('express');
const clubRouter = express.Router();

const userMiddleware = require('../middleware/userMiddleware');
const { optionalAuth } = require('../middleware/userMiddleware');
const { validateClubExists, isCoreMember } = require('../middleware/clubMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const {
    // Public
    getAllClubs,
    getClub,
    getClubMembers,
    getClubEvents,
    getClubAnnouncements,

    // Protected
    createClub,
    updateClub,
    joinClub,
    leaveClub,
    addAnnouncement,
    deleteAnnouncement,


    removeMember,
    updateMemberRole,
    toggleFollowClub,
    approveMembership
} = require('../controllers/clubController');


// ======================================================
// ===================== PUBLIC ROUTES ==================
// ======================================================

// Get all active clubs
clubRouter.get('/', getAllClubs);

// Get single club (optionalAuth so logged-in users get isFollowing/isMember data)
clubRouter.get('/:clubId', optionalAuth, validateClubExists, getClub);

// Get club members
clubRouter.get('/:clubId/members', validateClubExists, getClubMembers);

// Get club events
clubRouter.get('/:clubId/events', validateClubExists, getClubEvents);

// Get club announcements
clubRouter.get('/:clubId/announcements', validateClubExists, getClubAnnouncements);



// ======================================================
// ================= AUTH REQUIRED ROUTES ===============
// ======================================================

// Follow / Unfollow club
clubRouter.post(
    '/:clubId/follow',
    userMiddleware,
    validateClubExists,
    toggleFollowClub
);

// Join club
clubRouter.post(
    '/:clubId/join',
    userMiddleware,
    validateClubExists,
    joinClub
);

// Leave club
clubRouter.post(
    '/:clubId/leave',
    userMiddleware,
    validateClubExists,
    leaveClub
);



// ======================================================
// ================= CORE MEMBER ROUTES =================
// ======================================================

// Update club details
clubRouter.patch(
    '/:clubId',
    userMiddleware,
    validateClubExists,
    isCoreMember,
    updateClub
);

// Add announcement
clubRouter.post(
    '/:clubId/announcements',
    userMiddleware,
    validateClubExists,
    isCoreMember,
    addAnnouncement
);

// Delete announcement
clubRouter.delete(
    '/:clubId/announcements/:announcementId',
    userMiddleware,
    validateClubExists,
    isCoreMember,
    deleteAnnouncement
);

// Remove member
clubRouter.delete(
    '/:clubId/members/:memberId',
    userMiddleware,
    validateClubExists,
    isCoreMember,
    removeMember
);

// Promote / Demote member
clubRouter.patch(
    '/:clubId/members/:memberId/role',
    userMiddleware,
    validateClubExists,
    isCoreMember,
    updateMemberRole
);

// Approve / Reject membership
clubRouter.patch(
    '/:clubId/members/:memberId/approve',
    userMiddleware,
    validateClubExists,
    isCoreMember,
    approveMembership
);


// ======================================================
// ================= COLLEGE ADMIN ROUTES ===============
// ======================================================

// Create club (admin only - checked inside controller)
clubRouter.post(
    '/',
    userMiddleware,
    adminMiddleware,
    createClub
);







module.exports = clubRouter;
