// middleware/clubMiddleware.js
const mongoose = require('mongoose');
const Club = require('../models/club');

/**
 * Validate Club Exists Middleware
 */
const validateClubExists = async (req, res, next) => {
    try {
        const { clubId } = req.params;

        if (!clubId) {
            return res.status(400).json({
                success: false,
                error: 'Club ID is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid Club ID'
            });
        }

        const club = await Club.findById(clubId);

        if (!club) {
            return res.status(404).json({
                success: false,
                error: 'Club not found'
            });
        }

        req.club = club;
        req.clubId = club._id.toString();
        next();
    } catch (error) {
        console.error('ValidateClubExists Error:', error);
        return res.status(500).json({
            success: false,
            error: 'Server error validating club'
        });
    }
};

/**
 * Core Member Authorization Middleware
 * Allowed: President, Vice President, Treasurer
 */
const isCoreMember = async (req, res, next) => {
    try {
        if (!req.user || !req.user._id) {
            return res.status(401).json({
                success: false,
                error: 'Authentication required'
            });
        }

        if (!req.club) {
            return res.status(400).json({
                success: false,
                error: 'Club information missing'
            });
        }

        const userId = req.user._id.toString();
        const club = req.club;

        const presidentId = club.president?.toString();
        const vicePresidentId = club.vicePresident?.toString();  // ✅ vicePresident (matches schema)
        const treasurerId = club.treasurer?.toString();

        // College admin has full access
        if (req.user.role === 'college_admin') {
            req.clubRole = 'college_admin';
            return next();
        }

        // Check core member access
        if (
            userId !== presidentId &&
            userId !== vicePresidentId &&
            userId !== treasurerId
        ) {
            return res.status(403).json({
                success: false,
                error: 'Access denied. Only core members can perform this action.'
            });
        }

        // Attach role for controller usage - MATCH SCHEMA NAMES
        if (userId === presidentId) {
            req.clubRole = 'president';
        } else if (userId === vicePresidentId) {    // ✅ vicePresident
            req.clubRole = 'vicePresident';         // ✅ vicePresident (not vice_president)
        } else if (userId === treasurerId) {
            req.clubRole = 'treasurer';
        }

        next();
    } catch (error) {
        console.error('isCoreMember Error:', error);
        return res.status(500).json({
            success: false,
            error: 'Server error checking permissions'
        });
    }
};

module.exports = {
    validateClubExists,
    isCoreMember,
};