// middleware/registrationMiddleware.js

const mongoose = require('mongoose');
const Registration = require('../models/registration');
const Club = require('../models/club');


/**
 * Validate Registration Exists
 */
const validateRegistrationExists = async (req, res, next) => {
    try {
        const { regId } = req.params;

        if (!regId) {
            return res.status(400).json({
                success: false,
                error: 'Registration ID is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(regId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid registration ID'
            });
        }

        const registration = await Registration.findById(regId)
            .populate({
                path: 'event',
                select: 'title club organizers startDate endDate'
            })
            .populate({
                path: 'user',
                select: 'name email avatarUrl yearOfStudy department'
            });

        if (!registration) {
            return res.status(404).json({
                success: false,
                error: 'Registration not found'
            });
        }

        req.registration = registration;

        next();

    } catch (error) {
        console.error('ValidateRegistrationExists Error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error validating registration'
        });
    }
};



/**
 * Authorization middleware
 */
const canManageRegistration = async (req, res, next) => {
    try {

        const registration = req.registration;

        const userId = req.user._id.toString();


        // ✅ Owner access
        if (registration.user._id.toString() === userId) {

            req.event = registration.event;

            return next();
        }


        const club = await Club.findById(registration.event.club);

        if (!club) {

            return res.status(404).json({
                success: false,
                error: 'Club not found'
            });

        }



        const isCollegeAdmin =
            req.user.role === 'college_admin';


        const isPresident =
            club.president?.toString() === userId;


        const isVicePresident =
            club.vicePresident?.toString() === userId;


        const isTreasurer =
            club.treasurer?.toString() === userId;


        const isOrganizer =
            registration.event.organizers?.some(
                id => id.toString() === userId
            );



        if (
            !isCollegeAdmin &&
            !isPresident &&
            !isVicePresident &&
            !isTreasurer &&
            !isOrganizer
        ) {

            return res.status(403).json({

                success: false,

                error: 'Not authorized'

            });

        }


        req.event = registration.event;

        req.club = club;


        next();


    } catch (error) {

        console.error('CanManageRegistration Error:', error);


        res.status(500).json({

            success: false,

            error: 'Server error checking permissions'

        });

    }

};



/**
 * Feedback validation
 */
const validateFeedback = (req, res, next) => {

    const { rating, comment } = req.body;


    if (rating !== undefined) {

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {

            return res.status(400).json({

                success: false,

                error: 'Rating must be 1 to 5'

            });

        }

    }



    if (comment && comment.length > 500) {

        return res.status(400).json({

            success: false,

            error: 'Comment max length is 500'

        });

    }



    next();

};



module.exports = {

    validateRegistrationExists,

    canManageRegistration,

    validateFeedback

};