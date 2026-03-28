const Registration = require('../models/registration');
const Event = require('../models/event');
const Club = require('../models/club');
const mongoose = require('mongoose');


// ======================================================
// GET MY REGISTRATIONS
// ======================================================

const getMyRegistrations = async (req, res) => {
    try {
        const userId = req.user._id;
        const { status, page = 1, limit = 10 } = req.query;

        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
        const skip = (pageNum - 1) * limitNum;

        let query = { user: userId };

        if (status) query.status = status;

        const [registrations, total] = await Promise.all([

            Registration.find(query)
                .populate({
                    path: 'event',
                    select: 'title slug posterUrl startDate endDate locationType location club',
                    populate: {
                        path: 'club',
                        select: 'name logoUrl'
                    }
                })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),

            Registration.countDocuments(query)

        ]);

        res.status(200).json({
            success: true,
            count: registrations.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: { registrations }
        });

    } catch (error) {

        console.error('GetMyRegistrations Error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error fetching registrations'
        });
    }
};


// ======================================================
// GET REGISTRATION BY ID
// ======================================================

const getRegistrationById = async (req, res) => {
    try {

        res.status(200).json({
            success: true,
            data: {
                registration: req.registration
            }
        });

    } catch (error) {

        console.error('GetRegistrationById Error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error fetching registration'
        });

    }
};


// ======================================================
// GET EVENT REGISTRATIONS (ADMIN)
// ======================================================

const getEventRegistrations = async (req, res) => {

    try {

        const { eventId } = req.params;
        const { status, page = 1, limit = 20 } = req.query;


        if (!mongoose.Types.ObjectId.isValid(eventId)) {

            return res.status(400).json({
                success: false,
                error: 'Invalid event ID'
            });

        }


        const event = await Event.findById(eventId);

        if (!event) {

            return res.status(404).json({
                success: false,
                error: 'Event not found'
            });

        }


        const club = await Club.findById(event.club);


        const isCollegeAdmin = req.user.role === 'college_admin';

        const isPresident =
            club.president?.toString() === req.user._id.toString();

        const isVicePresident =
            club.vicePresident?.toString() === req.user._id.toString();

        const isTreasurer =
            club.treasurer?.toString() === req.user._id.toString();

        const isOrganizer =
            event.organizers?.some(
                id => id.toString() === req.user._id.toString()
            );


        if (!isCollegeAdmin &&
            !isPresident &&
            !isVicePresident &&
            !isTreasurer &&
            !isOrganizer) {

            return res.status(403).json({

                success: false,
                error: 'Not authorized'

            });

        }


        const pageNum = Math.max(parseInt(page) || 1, 1);

        const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 100);

        const skip = (pageNum - 1) * limitNum;


        let query = { event: eventId };

        if (status) query.status = status;


        const [registrations, total] = await Promise.all([

            Registration.find(query)

                .populate(
                    'user',
                    'name email avatarUrl yearOfStudy department'
                )

                .sort({ createdAt: -1 })

                .skip(skip)

                .limit(limitNum)

                .lean(),

            Registration.countDocuments(query)

        ]);


        const stats = await Registration.aggregate([

            {
                $match: {
                    event: new mongoose.Types.ObjectId(eventId)
                }
            },

            {
                $group: {

                    _id: '$status',

                    count: {
                        $sum: 1
                    }

                }

            }

        ]);


        const counts = {

            registered: 0,
            waitlisted: 0,
            cancelled: 0,
            attended: 0,
            no_show: 0

        };


        stats.forEach(item => {

            counts[item._id] = item.count;

        });


        res.status(200).json({

            success: true,

            count: registrations.length,

            total,

            page: pageNum,

            pages: Math.ceil(total / limitNum),

            data: {

                registrations,

                stats: {

                    ...counts,

                    total: await Registration.countDocuments({
                        event: eventId
                    }),

                    checkedIn: await Registration.countDocuments({

                        event: eventId,

                        attended: true

                    })

                }

            }

        });

    }

    catch (error) {

        console.error(error);

        res.status(500).json({

            success: false,

            error: 'Server error'

        });

    }

};


// ======================================================
// CHECK IN ATTENDEE
// ======================================================

const checkInAttendee = async (req, res) => {

    try {

        const registration = req.registration;


        if (registration.attended) {

            return res.status(400).json({

                success: false,

                error: 'Already checked in'

            });

        }


        if (registration.status !== 'registered') {

            return res.status(400).json({

                success: false,

                error: 'Invalid registration status'

            });

        }


        registration.attended = true;

        registration.status = 'attended';

        registration.checkInTime = new Date();

        await registration.save();


        res.status(200).json({

            success: true,

            message: 'Checked in',

            data: { registration }

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            error: 'Server error'

        });

    }

};


// ======================================================
// UPDATE PAYMENT STATUS
// ======================================================

const updatePaymentStatus = async (req, res) => {

    try {

        const { paymentStatus } = req.body;

        const registration = req.registration;


        if (!['free', 'paid', 'pending', 'refunded']
            .includes(paymentStatus)) {

            return res.status(400).json({

                success: false,

                error: 'Invalid payment status'

            });

        }


        registration.metadata = registration.metadata || {};

        registration.metadata.paymentStatus = paymentStatus;


        await registration.save();


        res.status(200).json({

            success: true,

            message: 'Payment updated',

            data: { registration }

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,

            error: 'Server error'

        });

    }

};


// ======================================================
// SUBMIT FEEDBACK
// ======================================================

const submitFeedback = async (req, res) => {

    try {

        const { rating, comment } = req.body;

        const registration = req.registration;


        if (!registration.attended) {

            return res.status(400).json({

                success: false,

                error: 'Not attended'

            });

        }


        if (registration.feedback?.submittedAt) {

            return res.status(400).json({

                success: false,

                error: 'Feedback exists'

            });

        }


        registration.feedback = {

            rating,

            comment,

            submittedAt: new Date()

        };


        await registration.save();


        res.status(200).json({

            success: true,

            message: 'Feedback submitted',

            data: registration.feedback

        });

    }

    catch {

        res.status(500).json({

            success: false,

            error: 'Server error'

        });

    }

};


// ======================================================
// EXPORT
// ======================================================

const exportRegistrations = async (req, res) => {
    try {
        const { eventId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({ success: false, error: 'Invalid ID' });
        }

        const event = await Event.findById(eventId).select('title registrationType').lean();
        if (!event) {
            return res.status(404).json({ success: false, error: 'Event not found' });
        }

        const regs = await Registration.find({
            event: eventId,
            status: { $ne: 'cancelled' }
        })
            .populate('user', 'name email department yearOfStudy enrollmentNumber')
            .sort({ createdAt: 1 })
            .lean();

        // Build CSV
        const escapeCSV = (val) => {
            if (val === null || val === undefined) return '';
            const str = String(val);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };

        // Header
        const headers = ['S.No', 'Name', 'Email', 'Department', 'Year', 'Enrollment No', 'Status', 'Registered At'];
        if (event.registrationType === 'team') {
            headers.push('Team Name', 'Team Members');
        }
        // Add custom form response headers
        const formKeys = new Set();
        regs.forEach(r => {
            if (r.formResponses) {
                Object.keys(r.formResponses).forEach(k => formKeys.add(k));
            }
        });
        formKeys.forEach(k => headers.push(k));

        const rows = [headers.map(escapeCSV).join(',')];

        regs.forEach((r, i) => {
            const row = [
                i + 1,
                escapeCSV(r.user?.name),
                escapeCSV(r.user?.email),
                escapeCSV(r.user?.department),
                escapeCSV(r.user?.yearOfStudy),
                escapeCSV(r.user?.enrollmentNumber),
                escapeCSV(r.status),
                escapeCSV(r.createdAt ? new Date(r.createdAt).toLocaleString('en-IN') : ''),
            ];

            if (event.registrationType === 'team') {
                row.push(escapeCSV(r.teamName));
                const members = (r.teamMembers || []).map(m => `${m.name}(${m.email || ''})`).join('; ');
                row.push(escapeCSV(members));
            }

            formKeys.forEach(k => {
                const val = r.formResponses?.[k];
                row.push(escapeCSV(Array.isArray(val) ? val.join(', ') : val));
            });

            rows.push(row.join(','));
        });

        const csv = rows.join('\n');
        const filename = `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_registrations.csv`;

        res.header('Content-Type', 'text/csv');
        res.attachment(filename);
        res.send(csv);

    } catch (error) {
        console.error('Export registrations error:', error);
        res.status(500).json({ success: false, error: 'Server error exporting registrations' });
    }
};


module.exports = {

    getMyRegistrations,

    getRegistrationById,

    getEventRegistrations,


    updatePaymentStatus,

    submitFeedback,

    exportRegistrations

};