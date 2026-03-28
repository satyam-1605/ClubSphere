const User = require('../models/user');
const Club = require('../models/club');
const Event = require('../models/event');
const Registration = require('../models/registration');
const { createNotification } = require('../services/notificationService');
const mongoose = require('mongoose');
// ==================== USER MANAGEMENT (3 APIS) ====================

/**
 * Get all users with filters
 * Access: College Admin only
 */
const getAllUsers = async (req, res) => {
    try {
        const { role, department, year, isVerified, search, page = 1, limit = 20 } = req.query;

        // Build filter
        const filter = {};
        if (role) filter.role = role;
        if (department) filter.department = department;
        if (year) filter.yearOfStudy = Number(year);
        if (isVerified) filter.isVerified = isVerified === 'true';

        // Search by name or email
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        // Pagination
        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 100);
        const skip = (pageNum - 1) * limitNum;

        const users = await User.find(filter)
            .select('-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum)


        const total = await User.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: {
                users,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    pages: Math.ceil(total / limitNum)
                }
            }
        });

    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching users'
        });
    }
};

/**
 * Update user role (promote/demote)
 * Access: College Admin only
 */
const updateUserRole = async (req, res) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;

        if (!role || !['student', 'club_admin', 'college_admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                error: 'Valid role is required (student, club_admin, college_admin)'
            });
        }
        if (req.user._id.toString() === userId) {
            return res.status(400).json({
                success: false,
                error: 'Admins cannot change their own role'
            });
        }
        const user = await User.findByIdAndUpdate(
            userId,
            { role },
            { new: true, runValidators: true }
        ).select('-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires');

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: `User role updated to ${role} successfully`,
            data: { user }
        });

    } catch (error) {
        console.error('Update user role error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error updating user role'
        });
    }
};

/**
 * Toggle user active status (activate/deactivate)
 * Access: College Admin only
 */
const toggleUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { isActive } = req.body;

        if (typeof isActive !== 'boolean') {
            return res.status(400).json({
                success: false,
                error: 'isActive boolean is required'
            });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { isActive },
            { new: true, runValidators: true }
        ).select('-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires');

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: { user }
        });

    } catch (error) {
        console.error('Toggle user status error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error updating user status'
        });
    }
};

// ==================== CLUB MANAGEMENT (5 APIS) ====================

const getAllClubs = async (req, res) => {
    try {

        const { status, category, search, page = 1, limit = 20 } = req.query;

        // ================= BUILD FILTER =================
        const filter = {};

        if (status) filter.status = status;
        if (category) filter.category = category;

        // Escape regex search
        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            filter.$or = [
                { name: { $regex: safeSearch, $options: 'i' } },
                { description: { $regex: safeSearch, $options: 'i' } }
            ];
        }

        // ================= PAGINATION =================
        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 100);
        const skip = (pageNum - 1) * limitNum;

        // ================= FETCH CLUBS =================
        const clubs = await Club.find(filter)
            .populate('president', 'name email')
            .populate('vicePresident', 'name email')
            .populate('treasurer', 'name email')
            .select('-announcements')
            .skip(skip)
            .limit(limitNum)
            .sort({ createdAt: -1 })
            .lean();

        const total = await Club.countDocuments(filter);

        // ================= RESPONSE =================
        res.status(200).json({
            success: true,
            data: {
                clubs,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    pages: Math.ceil(total / limitNum)
                }
            }
        });

    } catch (error) {

        console.error('Get all clubs error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error fetching clubs'
        });
    }
};

/**
 * Update club status (active/inactive/suspended)
 * Access: College Admin only
 */

const updateClubStatus = async (req, res) => {
    try {

        const { clubId } = req.params;
        const { status, reason = '' } = req.body;

        // ================= VALIDATE CLUB ID =================
        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid club ID'
            });
        }

        // ================= VALIDATE STATUS =================
        const allowedStatus = ['active', 'inactive', 'suspended'];

        if (!status || !allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Valid status is required (active, inactive, suspended)'
            });
        }

        // ================= FIND CLUB =================
        const club = await Club.findById(clubId)
            .populate('president', 'name email');

        if (!club) {
            return res.status(404).json({
                success: false,
                error: 'Club not found'
            });
        }

        // ================= PREVENT SAME STATUS =================
        if (club.status === status) {
            return res.status(400).json({
                success: false,
                error: `Club is already ${status}`
            });
        }

        // ================= UPDATE STATUS =================
        club.status = status;

        // ================= CREATE ANNOUNCEMENT =================
        const content =
            `Your club status has been updated to "${status}". ${reason ? `Reason: ${reason}` : ''
            }`;

        club.announcements.push({
            title: '🔔 Club Status Updated',
            content,
            announcementType: 'important',
            isPinned: true,
            createdBy: req.user._id,
            createdAt: new Date()
        });

        await club.save();

        // ================= SEND NOTIFICATION =================
        await createNotification({
            userId: club.president._id,
            type: 'club_status_updated',
            title: '🔔 Club Status Updated',
            message: `Your club "${club.name}" status is now "${status}".`,
            data: {
                club: club._id,
                status
            },
            priority: 4,
            sendEmailNotification: true
        });

        // ================= RESPONSE =================
        res.status(200).json({
            success: true,
            message: `Club status updated to ${status}`,
            data: { club }
        });

    } catch (error) {

        console.error('Update club status error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error updating club status'
        });
    }
};

/**
 * Delete club (use with caution)
 * Access: College Admin only
 * 
 */
const deleteClub = async (req, res) => {

    const session = await mongoose.startSession();
    session.startTransaction();

    try {

        const { clubId } = req.params;
        const { confirmation } = req.body;

        // ================= VALIDATE CLUB ID =================
        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid club ID'
            });
        }

        // ================= CONFIRM DELETE =================
        if (confirmation !== 'DELETE') {
            return res.status(400).json({
                success: false,
                error: 'Please type DELETE to confirm club deletion'
            });
        }

        // ================= FIND CLUB =================
        const club = await Club.findById(clubId).session(session);

        if (!club) {
            return res.status(404).json({
                success: false,
                error: 'Club not found'
            });
        }

        // ================= DELETE REGISTRATIONS =================
        await Registration.deleteMany({ club: clubId }).session(session);

        // ================= DELETE EVENTS =================
        await Event.deleteMany({ club: clubId }).session(session);

        // ================= REMOVE CLUB FROM USERS =================
        await User.updateMany(
            { clubsManaged: clubId },
            { $pull: { clubsManaged: clubId } },
            { session }
        );

        await User.updateMany(
            { 'clubsFollowing.club': clubId },
            { $pull: { clubsFollowing: { club: clubId } } },
            { session }
        );

        // ================= DELETE CLUB =================
        await Club.deleteOne({ _id: clubId }).session(session);

        await session.commitTransaction();
        session.endSession();

        // ================= RESPONSE =================
        res.status(200).json({
            success: true,
            message: 'Club and all associated data deleted successfully'
        });

    } catch (error) {

        await session.abortTransaction();
        session.endSession();

        console.error('Delete club error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error deleting club'
        });
    }
};

// ==================== ANALYTICS (3 APIS) ====================

/**
 * Get platform statistics
 * Access: College Admin only
 */
const getPlatformStats = async (req, res) => {
    try {

        const now = new Date();

        const [
            totalUsers,
            totalStudents,
            totalClubAdmins,
            totalCollegeAdmins,
            totalClubs,
            pendingClubs,
            activeClubs,
            rejectedClubs,
            totalEvents,
            upcomingEvents,
            totalRegistrations,
            recentUsers,
            recentClubs,
            recentEvents
        ] = await Promise.all([

            User.countDocuments(),
            User.countDocuments({ role: 'student' }),
            User.countDocuments({ role: 'club_admin' }),
            User.countDocuments({ role: 'college_admin' }),

            Club.countDocuments(),
            Club.countDocuments({ status: 'pending' }),
            Club.countDocuments({ status: 'active' }),
            Club.countDocuments({ status: 'rejected' }),

            Event.countDocuments(),
            Event.countDocuments({ startDate: { $gt: now } }),

            Registration.countDocuments({ status: { $ne: 'cancelled' } }),

            User.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .select('name email role createdAt')
                .lean(),

            Club.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .select('name category status createdAt')
                .lean(),

            Event.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .select('title club startDate status')
                .populate('club', 'name')
                .lean()
        ]);

        // ================= LAST 30 DAYS =================

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const registrationTrend = await Registration.aggregate([
            { $match: { createdAt: { $gte: thirtyDaysAgo } } },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const userTrend = await User.aggregate([
            { $match: { createdAt: { $gte: thirtyDaysAgo } } },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // ================= RESPONSE =================

        res.status(200).json({
            success: true,
            data: {
                users: {
                    total: totalUsers,
                    students: totalStudents,
                    clubAdmins: totalClubAdmins,
                    collegeAdmins: totalCollegeAdmins,
                    recent: recentUsers,
                    trend: userTrend
                },
                clubs: {
                    total: totalClubs,
                    pending: pendingClubs,
                    active: activeClubs,
                    rejected: rejectedClubs,
                    recent: recentClubs
                },
                events: {
                    total: totalEvents,
                    upcoming: upcomingEvents,
                    recent: recentEvents
                },
                registrations: {
                    total: totalRegistrations,
                    trend: registrationTrend
                }
            }
        });

    } catch (error) {

        console.error('Get platform stats error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error fetching statistics'
        });
    }
};

/**
 * Get event analytics
 * Access: College Admin only
 */


const getEventAnalytics = async (req, res) => {
    try {

        const { startDate, endDate, clubId, type, page = 1, limit = 20 } = req.query;

        const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 100);
        const pageNum = Math.max(parseInt(page) || 1, 1);
        const skip = (pageNum - 1) * limitNum;

        // ================= FILTER =================
        const filter = {};

        if (startDate || endDate) {
            filter.startDate = {};
            if (startDate) filter.startDate.$gte = new Date(startDate);
            if (endDate) filter.startDate.$lte = new Date(endDate);
        }

        if (clubId) {
            if (!mongoose.Types.ObjectId.isValid(clubId)) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid clubId'
                });
            }
            filter.club = new mongoose.Types.ObjectId(clubId);
        }

        if (type) filter.type = type;

        // ================= EVENTS =================

        const [events, totalEvents] = await Promise.all([

            Event.find(filter)
                .populate('club', 'name category')
                .populate('organizers', 'name email')
                .select('title club startDate type locationType capacity views')
                .skip(skip)
                .limit(limitNum)
                .sort({ startDate: -1 })
                .lean(),

            Event.countDocuments(filter)
        ]);

        if (!events.length) {
            return res.status(200).json({
                success: true,
                data: {
                    summary: {
                        totalEvents: 0,
                        totalRegistrations: 0,
                        totalAttended: 0,
                        averageAttendanceRate: 0
                    },
                    events: [],
                    pagination: {
                        page: pageNum,
                        limit: limitNum,
                        total: 0,
                        pages: 0
                    }
                }
            });
        }

        // ================= REGISTRATIONS =================

        const eventIds = events.map(e => e._id);

        const registrations = await Registration.aggregate([
            { $match: { event: { $in: eventIds } } },
            {
                $group: {
                    _id: '$event',
                    totalRegistrations: { $sum: 1 },
                    attended: { $sum: { $cond: ['$attended', 1, 0] } },
                    cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
                    waitlisted: { $sum: { $cond: [{ $eq: ['$status', 'waitlisted'] }, 1, 0] } }
                }
            }
        ]);

        const regMap = {};
        registrations.forEach(r => {
            regMap[r._id.toString()] = r;
        });

        // ================= EVENT ANALYTICS =================

        const eventAnalytics = events.map(event => {

            const reg = regMap[event._id.toString()] || {
                totalRegistrations: 0,
                attended: 0,
                cancelled: 0,
                waitlisted: 0
            };

            const attendanceRate =
                reg.totalRegistrations > 0
                    ? (reg.attended / reg.totalRegistrations) * 100
                    : 0;

            return {
                eventId: event._id,
                title: event.title,
                club: event.club?.name,
                clubCategory: event.club?.category,
                startDate: event.startDate,
                type: event.type,
                locationType: event.locationType,
                capacity: event.capacity || 'Unlimited',
                totalRegistrations: reg.totalRegistrations,
                attended: reg.attended,
                cancelled: reg.cancelled,
                waitlisted: reg.waitlisted,
                attendanceRate: attendanceRate.toFixed(2),
                isFull: event.capacity && reg.totalRegistrations >= event.capacity,
                fillRate: event.capacity
                    ? ((reg.totalRegistrations / event.capacity) * 100).toFixed(2)
                    : 0,
                views: event.views || 0
            };
        });

        // ================= SUMMARY =================

        const totalRegistrations = eventAnalytics.reduce(
            (sum, e) => sum + e.totalRegistrations,
            0
        );

        const totalAttended = eventAnalytics.reduce(
            (sum, e) => sum + e.attended,
            0
        );

        const averageAttendanceRate =
            eventAnalytics.length > 0
                ? (eventAnalytics.reduce(
                    (sum, e) => sum + parseFloat(e.attendanceRate),
                    0
                ) / eventAnalytics.length)
                : 0;

        const summary = {
            totalEvents,
            totalRegistrations,
            totalAttended,
            averageAttendanceRate: averageAttendanceRate.toFixed(2),
            mostPopularEvents: [...eventAnalytics]
                .sort((a, b) => b.totalRegistrations - a.totalRegistrations)
                .slice(0, 5)
                .map(e => ({
                    title: e.title,
                    club: e.club,
                    registrations: e.totalRegistrations,
                    attendanceRate: e.attendanceRate
                })),
            eventsByType: events.reduce((acc, e) => {
                acc[e.type] = (acc[e.type] || 0) + 1;
                return acc;
            }, {})
        };

        // ================= RESPONSE =================

        res.status(200).json({
            success: true,
            data: {
                summary,
                events: eventAnalytics,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total: totalEvents,
                    pages: Math.ceil(totalEvents / limitNum)
                }
            }
        });

    } catch (error) {

        console.error('Get event analytics error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error fetching event analytics'
        });
    }
};

/**
 * Get club analytics
 * Access: College Admin only
 */
const getClubAnalytics = async (req, res) => {
    try {

        const { status, category, sortBy = 'followerCount', limit = 50 } = req.query;

        const limitNum = Math.min(Math.max(parseInt(limit) || 50, 1), 100);

        const filter = {};

        if (status) filter.status = status;
        if (category) filter.category = category;

        const now = new Date();

        const [clubs, totalClubs] = await Promise.all([

            Club.find(filter)
                .populate('president', 'name email')
                .limit(limitNum)
                .lean(),

            Club.countDocuments(filter)

        ]);

        if (!clubs.length) {
            return res.status(200).json({
                success: true,
                data: {
                    summary: {
                        totalClubs: 0,
                        activeClubs: 0,
                        pendingClubs: 0
                    },
                    clubs: []
                }
            });
        }

        const clubIds = clubs.map(c => c._id);

        // ================= EVENT COUNTS =================

        const eventCounts = await Event.aggregate([
            { $match: { club: { $in: clubIds } } },
            {
                $group: {
                    _id: '$club',
                    totalEvents: { $sum: 1 },
                    upcomingEvents: {
                        $sum: {
                            $cond: [{ $gt: ['$startDate', now] }, 1, 0]
                        }
                    },
                    pastEvents: {
                        $sum: {
                            $cond: [{ $lt: ['$startDate', now] }, 1, 0]
                        }
                    }
                }
            }
        ]);

        // ================= REGISTRATION COUNTS =================

        const registrationCounts = await Registration.aggregate([
            { $match: { club: { $in: clubIds } } },
            {
                $group: {
                    _id: '$club',
                    totalRegistrations: { $sum: 1 },
                    attended: { $sum: { $cond: ['$attended', 1, 0] } }
                }
            }
        ]);

        const eventMap = {};
        eventCounts.forEach(e => {
            eventMap[e._id.toString()] = e;
        });

        const regMap = {};
        registrationCounts.forEach(r => {
            regMap[r._id.toString()] = r;
        });

        // ================= CLUB ANALYTICS =================

        let clubAnalytics = clubs.map(club => {

            const events =
                eventMap[club._id.toString()] ||
                { totalEvents: 0, upcomingEvents: 0, pastEvents: 0 };

            const registrations =
                regMap[club._id.toString()] ||
                { totalRegistrations: 0, attended: 0 };

            const engagementRate =
                registrations.totalRegistrations > 0
                    ? (registrations.attended / registrations.totalRegistrations) * 100
                    : 0;

            return {
                clubId: club._id,
                name: club.name,
                category: club.category,
                status: club.status,
                presidentName: club.president?.name,
                establishedYear: club.establishedYear,
                followerCount: club.followerCount || 0,
                memberCount: club.memberCount || 0,
                totalEvents: events.totalEvents,
                upcomingEvents: events.upcomingEvents,
                pastEvents: events.pastEvents,
                totalRegistrations: registrations.totalRegistrations,
                totalAttended: registrations.attended,
                engagementRate: engagementRate.toFixed(2),
                isNew: club.createdAt > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                createdAt: club.createdAt
            };
        });

        // ================= SORT =================

        const allowedSort = ['followerCount', 'eventCount', 'engagementRate', 'newest'];

        if (!allowedSort.includes(sortBy)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid sort option'
            });
        }

        if (sortBy === 'followerCount') {
            clubAnalytics.sort((a, b) => b.followerCount - a.followerCount);
        }

        if (sortBy === 'eventCount') {
            clubAnalytics.sort((a, b) => b.totalEvents - a.totalEvents);
        }

        if (sortBy === 'engagementRate') {
            clubAnalytics.sort(
                (a, b) => parseFloat(b.engagementRate) - parseFloat(a.engagementRate)
            );
        }

        if (sortBy === 'newest') {
            clubAnalytics.sort((a, b) => b.createdAt - a.createdAt);
        }

        // ================= SUMMARY =================

        const summary = {

            totalClubs,

            activeClubs: clubs.filter(c => c.status === 'active').length,

            pendingClubs: clubs.filter(c => c.status === 'pending').length,

            rejectedClubs: clubs.filter(c => c.status === 'rejected').length,

            totalFollowers: clubs.reduce(
                (sum, c) => sum + (c.followerCount || 0),
                0
            ),

            totalMembers: clubs.reduce(
                (sum, c) => sum + (c.memberCount || 0),
                0
            ),

            totalEvents: clubAnalytics.reduce(
                (sum, c) => sum + c.totalEvents,
                0
            ),

            averageEngagement: (
                clubAnalytics.reduce(
                    (sum, c) => sum + parseFloat(c.engagementRate),
                    0
                ) / (clubAnalytics.length || 1)
            ).toFixed(2),

            clubsByCategory: clubs.reduce((acc, c) => {
                acc[c.category] = (acc[c.category] || 0) + 1;
                return acc;
            }, {}),

            topClubs: clubAnalytics
                .slice(0, 5)
                .map(c => ({
                    name: c.name,
                    followers: c.followerCount,
                    events: c.totalEvents,
                    engagement: c.engagementRate
                }))
        };

        // ================= RESPONSE =================

        res.status(200).json({
            success: true,
            data: {
                summary,
                clubs: clubAnalytics
            }
        });

    } catch (error) {

        console.error('Get club analytics error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error fetching club analytics'
        });
    }
};

module.exports = {
    getAllUsers, updateUserRole, toggleUserStatus, getAllClubs, updateClubStatus, deleteClub, getPlatformStats, getEventAnalytics, getClubAnalytics
}