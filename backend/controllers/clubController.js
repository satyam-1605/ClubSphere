// controllers/clubController.js
const Club = require('../models/club');
const User = require('../models/user');
const Event = require('../models/event');
const { sendClubAnnouncement } = require('../services/notificationService');

const mongoose = require('mongoose');


// ==================== PUBLIC ROUTES ====================

/**
 * Get all active clubs (Public)
 * GET /api/clubs
 * Query params: category, search, sort, page, limit
 */
const getAllClubs = async (req, res) => {
    try {
        const { category, search, sort, page = 1, limit = 10 } = req.query;

        // Build query - only active clubs
        const query = { status: 'active' };

        // Filter by category
        if (category && category !== 'all') {
            query.category = category;
        }

        // Search by name/description/tags (regex for partial matching)
        if (search && search.trim()) {
            const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { name: { $regex: safeSearch, $options: 'i' } },
                { description: { $regex: safeSearch, $options: 'i' } },
                { tags: { $regex: safeSearch, $options: 'i' } }
            ];
        }

        // Pagination
        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
        const skip = (pageNum - 1) * limitNum;

        // Sorting
        let sortOption = { followerCount: -1 };
        if (sort === 'newest') sortOption = { createdAt: -1 };
        if (sort === 'oldest') sortOption = { createdAt: 1 };
        if (sort === 'alphabetical') sortOption = { name: 1 };
        if (sort === 'events') sortOption = { eventCount: -1 };
        if (sort === 'followers') sortOption = { followerCount: -1 };

        // Execute query
        const [clubs, total] = await Promise.all([
            Club.find(query)
                .populate('president', 'name email avatarUrl')
                .populate('vicePresident', 'name email avatarUrl')
                .populate('treasurer', 'name email avatarUrl')
                .select('-members -announcements')
                .sort(sortOption)
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Club.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            count: clubs.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: { clubs }
        });

    } catch (error) {
        console.error('GetAllClubs Error:', error.message, error.stack);
        res.status(500).json({
            success: false,
            error: 'Server error fetching clubs'
        });
    }
};

/**
 * Get single club by ID (Public)
 * GET /api/clubs/:clubId
 */
const getClub = async (req, res) => {
    try {
        const club = req.club;
        const now = new Date();
        const userId = req.user?._id;

        const [
            _,
            upcomingEvents,
            pastEventsCount,
            isFollowing
        ] = await Promise.all([

            // Populate club relations
            club.populate([
                {
                    path: 'president',
                    select: 'name email avatarUrl bio yearOfStudy department'
                },
                {
                    path: 'vicePresident',
                    select: 'name email avatarUrl bio yearOfStudy department'
                },
                {
                    path: 'treasurer',
                    select: 'name email avatarUrl bio yearOfStudy department'
                },
                {
                    path: 'members.user',
                    select: 'name email avatarUrl yearOfStudy department'
                }
            ]),

            // Upcoming events
            Event.find({
                club: club._id,
                status: 'published',
                startDate: { $gt: now }
            })
                .sort({ startDate: 1 })
                .limit(5)
                .select('title slug startDate endDate locationType location meetingLink posterUrl')
                .lean(),

            // Past events count
            Event.countDocuments({
                club: club._id,
                status: 'completed',
                endDate: { $lt: now }
            }),

            // isFollowing check
            userId
                ? User.exists({
                    _id: userId,
                    'clubsFollowing.club': club._id
                })
                : false
        ]);

        // ===== Membership Check =====
        let isMember = false;
        let memberRole = null;

        if (userId) {
            const member = club.members.find(
                m =>
                    m.user?._id?.toString() === userId.toString() &&
                    m.isActive
            );

            if (member) {
                isMember = true;
                memberRole = member.role;
            }
        }

        res.status(200).json({
            success: true,
            data: {
                club,
                upcomingEvents,
                pastEventsCount,
                isMember,
                memberRole,
                isFollowing: !!isFollowing
            }
        });

    } catch (error) {
        console.error('GetClub Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching club'
        });
    }
};



/**
 * Get club members (Public)
 * GET /api/clubs/:clubId/members
 */
const getClubMembers = async (req, res) => {
    try {
        const club = req.club;
        const { role, status = 'active', page = 1, limit = 20 } = req.query;

        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 20, 1), 50);

        // ================= FILTER MEMBERS =================
        let filteredMembers = club.members.filter(member => {
            if (status === 'all') return true;
            if (status === 'pending') return member.membershipStatus === 'pending';
            if (status === 'inactive') return !member.isActive && member.membershipStatus !== 'pending';
            // Default 'active': show approved active + pending
            if (member.membershipStatus === 'pending') return true;
            if (!member.isActive) return false;
            if (role && member.role !== role) return false;
            return true;
        });

        // ================= SORT MEMBERS =================
        const roleWeight = { core_member: 1, volunteer: 2, member: 3 };
        filteredMembers.sort((a, b) =>
            (roleWeight[a.role] || 4) - (roleWeight[b.role] || 4)
        );

        const total = filteredMembers.length;

        // ================= PAGINATION =================
        const paginatedMembers = filteredMembers.slice(
            (pageNum - 1) * limitNum,
            pageNum * limitNum
        );

        // ================= POPULATE USER =================
        await Club.populate(paginatedMembers, {
            path: 'user',
            select: 'name email avatarUrl yearOfStudy department bio'
        });

        res.status(200).json({
            success: true,
            count: paginatedMembers.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: {
                clubName: club.name,
                members: paginatedMembers
            }
        });

    } catch (error) {
        console.error('❌ GetClubMembers Error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching club members'
        });
    }
};

/**
 * Get club events (Public)
 * GET /api/clubs/:clubId/events
 */
const getClubEvents = async (req, res) => {
    try {
        const club = req.club;
        const { status, limit = 10, page = 1 } = req.query;

        // ✅ Safe pagination
        const pageNum = Math.max(parseInt(page) || 1, 1);
        const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 50);
        const skip = (pageNum - 1) * limitNum;

        const now = new Date();

        // ✅ Base query
        let query = { club: club._id };

        // ✅ Status filtering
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
            // Default behavior
            query.status = 'published';
        }

        // ✅ Smart sorting
        let sortOption = { startDate: 1 }; // upcoming default
        if (status === 'past') {
            sortOption = { startDate: -1 }; // newest past first
        }

        // ✅ Run in parallel (performance boost)
        const [events, total] = await Promise.all([
            Event.find(query)
                .sort(sortOption)
                .skip(skip)
                .limit(limitNum)
                .select('title slug description startDate endDate locationType location meetingLink posterUrl type status')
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
        console.error('Get club events error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching club events'
        });
    }
};


/**
 * Get club announcements (Public)
 * GET /api/clubs/:clubId/announcements
 */
const getClubAnnouncements = async (req, res) => {
    try {
        const club = req.club;
        const now = new Date();

        // ✅ Filter active announcements
        let activeAnnouncements = club.announcements.filter(a =>
            !a.expiresAt || a.expiresAt > now
        );

        // ✅ Sort: pinned first → newest first
        activeAnnouncements.sort((a, b) => {
            if (a.isPinned && !b.isPinned) return -1;
            if (!a.isPinned && b.isPinned) return 1;
            return b.createdAt - a.createdAt;
        });

        // ✅ Limit results
        activeAnnouncements = activeAnnouncements.slice(0, 20);

        // ✅ Populate ONLY filtered announcements
        await Club.populate(activeAnnouncements, {
            path: 'createdBy',
            select: 'name avatarUrl'
        });

        res.status(200).json({
            success: true,
            count: activeAnnouncements.length,
            data: {
                clubName: club.name,
                announcements: activeAnnouncements
            }
        });

    } catch (error) {
        console.error('Get announcements error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching announcements'
        });
    }
};


// ==================== PROTECTED ROUTES ====================

/**
 * Create club (College Admin only)
 * POST /api/clubs
 */
const createClub = async (req, res) => {
    try {
        // Only college admin can create clubs
        if (req.user.role !== 'college_admin') {
            return res.status(403).json({
                success: false,
                error: 'Only college admin can create clubs'
            });
        }

        const {
            name,
            category,
            description,
            logoUrl,
            bannerUrl,
            contactEmail,
            socialLinks,
            facultyAdvisor,
            establishedYear,
            president,
            vicePresident,
            treasurer,
            tags
        } = req.body;

        // Basic validation
        if (!name || !category || !description || !president) {
            return res.status(400).json({
                success: false,
                error: 'Name, category, description and president are required'
            });
        }

        // Check if club already exists
        const existingClub = await Club.findOne({ name });
        if (existingClub) {
            return res.status(400).json({
                success: false,
                error: 'Club with this name already exists'
            });
        }

        // Validate president exists
        const presidentUser = await User.findById(president);
        if (!presidentUser) {
            return res.status(400).json({
                success: false,
                error: 'President user not found'
            });
        }

        // Create club
        const clubData = {
            name,
            category,
            description,
            contactEmail,
            socialLinks,
            facultyAdvisor,
            establishedYear,
            president,
            vicePresident,
            treasurer,
            tags: tags || [],
            status: 'active',
            members: [{
                user: president,
                role: 'core_member',
                isActive: true
            }]
        };
        if (logoUrl && logoUrl.startsWith('http')) clubData.logoUrl = logoUrl;
        if (bannerUrl && bannerUrl.startsWith('http')) clubData.bannerUrl = bannerUrl;

        const club = await Club.create(clubData);

        // Promote president to club_admin (if needed)
        await User.findByIdAndUpdate(president, {
            $addToSet: { clubsManaged: club._id }
        });

        res.status(201).json({
            success: true,
            message: 'Club created successfully.',
            data: { club }
        });

    } catch (error) {
        console.error('Create club error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error creating club'
        });
    }
};



/**
 * Update club (Core members only)
 * PATCH /api/clubs/:clubId
 */
const updateClub = async (req, res) => {
    try {
        const club = req.club;
        const userId = req.user._id.toString();

        const isPresident = club.president?.toString() === userId;
        const isVicePresident = club.vicePresident?.toString() === userId;
        const isTreasurer = club.treasurer?.toString() === userId;
        const isCollegeAdmin = req.user.role === 'college_admin';

        // Authorization
        if (!isCollegeAdmin && !isPresident && !isVicePresident && !isTreasurer) {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to update club'
            });
        }

        // Whitelist of allowed fields
        const allowedFields = [
            'name', 'description', 'category', 'contactEmail',
            'socialLinks', 'facultyAdvisor', 'establishedYear', 'tags',
        ];

        // Only president and college admin can change core member assignments
        if (isPresident || isCollegeAdmin) {
            allowedFields.push('vicePresident', 'treasurer');
        }
        // Only college admin can change president
        if (isCollegeAdmin) {
            allowedFields.push('president', 'status');
        }

        // Build sanitized update object
        const updates = {};
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        // Handle empty string → null for optional ObjectId refs
        if (updates.vicePresident === '') updates.vicePresident = null;
        if (updates.treasurer === '') updates.treasurer = null;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No valid fields to update'
            });
        }

        const updatedClub = await Club.findByIdAndUpdate(
            club._id,
            { $set: updates },
            { new: true, runValidators: true }
        )
            .populate('president', 'name email avatarUrl')
            .populate('vicePresident', 'name email avatarUrl')
            .populate('treasurer', 'name email avatarUrl');

        res.status(200).json({
            success: true,
            message: 'Club updated successfully',
            data: { club: updatedClub }
        });

    } catch (error) {
        console.error('UpdateClub Error:', error.message);
        res.status(500).json({
            success: false,
            error: error.message || 'Server error updating club'
        });
    }
};


/**
 * Join club (Student)
 * POST /api/clubs/:clubId/join
 */
const joinClub = async (req, res) => {
    try {
        const club = req.club;
        const userId = req.user._id;

        if (club.status !== 'active') {
            return res.status(400).json({
                success: false,
                error: `Club is ${club.status}. Only active clubs can accept members.`
            });
        }

        const existingMember = club.members.find(
            m => m.user.toString() === userId.toString()
        );

        if (existingMember) {
            if (existingMember.membershipStatus === 'pending') {
                return res.status(400).json({
                    success: false,
                    error: 'Your membership request is already pending approval'
                });
            }
            if (existingMember.isActive && existingMember.membershipStatus === 'approved') {
                return res.status(400).json({
                    success: false,
                    error: 'You are already a member of this club'
                });
            }

            // Rejoin — set back to pending
            existingMember.membershipStatus = 'pending';
            existingMember.isActive = false;
            existingMember.joinedAt = new Date();
            await club.save();

            return res.status(200).json({
                success: true,
                message: 'Membership request sent. Waiting for admin approval.',
                data: { memberCount: club.memberCount }
            });
        }

        club.members.push({
            user: userId,
            role: 'member',
            joinedAt: new Date(),
            isActive: false,
            membershipStatus: 'pending'
        });

        await club.save();

        res.status(201).json({
            success: true,
            message: 'Membership request sent. Waiting for admin approval.',
            data: { memberCount: club.memberCount }
        });

    } catch (error) {
        console.error('Join club error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error joining club'
        });
    }
};


/**
 * Leave club (Member)
 * POST /api/clubs/:clubId/leave
 */
const leaveClub = async (req, res) => {
    try {
        const club = req.club;
        const userId = req.user._id.toString();

        const memberIndex = club.members.findIndex(
            m => m.user.toString() === userId
        );

        if (memberIndex === -1) {
            return res.status(400).json({
                success: false,
                error: 'You are not a member of this club'
            });
        }

        const member = club.members[memberIndex];

        if (!member.isActive) {
            return res.status(400).json({
                success: false,
                error: 'You are not an active member of this club'
            });
        }

        const isPresident = club.president?.toString() === userId;
        const isVicePresident = club.vicePresident?.toString() === userId;
        const isTreasurer = club.treasurer?.toString() === userId;

        if (isPresident || isVicePresident || isTreasurer) {
            return res.status(403).json({
                success: false,
                error: 'Core members cannot leave. Contact college admin.'
            });
        }

        club.members[memberIndex].isActive = false;
        await club.save();

        res.status(200).json({
            success: true,
            message: 'Successfully left the club',
            data: { memberCount: club.memberCount }
        });

    } catch (error) {
        console.error('Leave club error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error leaving club'
        });
    }
};


/**
 * Add announcement (Core members only)
 * POST /api/clubs/:clubId/announcements
 */
const addAnnouncement = async (req, res) => {
    try {
        const club = req.club;
        const { title, content, type, expiresAt, isPinned } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                success: false,
                error: 'Title and content are required'
            });
        }

        if (title.length > 200) {
            return res.status(400).json({
                success: false,
                error: 'Title cannot exceed 200 characters'
            });
        }

        if (content.length > 2000) {
            return res.status(400).json({
                success: false,
                error: 'Content cannot exceed 2000 characters'
            });
        }

        const announcement = {
            title,
            content,
            announcementType: type || 'general',
            isPinned: !!isPinned,
            createdBy: req.user._id,
            expiresAt: expiresAt ? new Date(expiresAt) : null
        };

        club.announcements.push(announcement);

        // Keep latest 50 by date
        club.announcements.sort((a, b) => b.createdAt - a.createdAt);
        club.announcements = club.announcements.slice(0, 50);

        await club.save();

        await club.populate({
            path: 'announcements.createdBy',
            select: 'name avatarUrl'
        });

        const newAnnouncement = club.announcements[0];

        // Notify all active club members (non-blocking)
        sendClubAnnouncement(club._id, { title, content })
            .catch(err => console.error('Club announcement notification failed:', err.message));

        res.status(201).json({
            success: true,
            message: 'Announcement posted successfully',
            data: { announcement: newAnnouncement }
        });

    } catch (error) {
        console.error('Add announcement error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error posting announcement'
        });
    }
};


/**
 * Delete announcement (Core members only)
 * DELETE /api/clubs/:clubId/announcements/:announcementId
 */


const deleteAnnouncement = async (req, res) => {
    try {
        const club = req.club;
        const { announcementId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(announcementId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid announcement ID'
            });
        }

        const announcementIndex = club.announcements.findIndex(
            a => a._id.toString() === announcementId
        );

        if (announcementIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Announcement not found'
            });
        }

        const announcement = club.announcements[announcementIndex];

        const isCollegeAdmin = req.user.role === 'college_admin';
        const isCreator = announcement.createdBy?.toString() === req.user._id.toString();

        if (!isCollegeAdmin && !isCreator) {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to delete this announcement'
            });
        }

        club.announcements.splice(announcementIndex, 1);
        await club.save();

        res.status(200).json({
            success: true,
            message: 'Announcement deleted successfully'
        });

    } catch (error) {
        console.error('Delete announcement error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error deleting announcement'
        });
    }
};


const removeMember = async (req, res) => {
    try {
        const club = req.club;
        const { memberId } = req.params;
        const userId = req.user._id.toString();

        // Validate memberId
        if (!mongoose.Types.ObjectId.isValid(memberId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid member ID'
            });
        }

        // ========== AUTHORIZATION ==========
        const isPresident = club.president?.toString() === userId;
        const isVicePresident = club.vicePresident?.toString() === userId;
        const isTreasurer = club.treasurer?.toString() === userId;
        const isCollegeAdmin = req.user.role === 'college_admin';

        if (!isPresident && !isVicePresident && !isTreasurer && !isCollegeAdmin) {
            return res.status(403).json({
                success: false,
                error: 'Not authorized to remove members'
            });
        }

        // Find member in club
        const memberIndex = club.members.findIndex(
            m => m.user.toString() === memberId
        );

        if (memberIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Member not found in this club'
            });
        }

        const member = club.members[memberIndex];

        // Prevent removing inactive member
        if (!member.isActive) {
            return res.status(400).json({
                success: false,
                error: 'Member is already inactive'
            });
        }

        // Prevent removing core members
        const isTargetPresident = club.president?.toString() === memberId;
        const isTargetVicePresident = club.vicePresident?.toString() === memberId;
        const isTargetTreasurer = club.treasurer?.toString() === memberId;

        if (isTargetPresident || isTargetVicePresident || isTargetTreasurer) {
            return res.status(403).json({
                success: false,
                error: 'Core members cannot be removed'
            });
        }

        // Soft delete member
        club.members[memberIndex].isActive = false;

        await club.save(); // pre-save updates memberCount

        res.status(200).json({
            success: true,
            message: 'Member removed successfully',
            data: {
                memberCount: club.memberCount
            }
        });

    } catch (error) {
        console.error('Remove member error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error removing member'
        });
    }
};


const updateMemberRole = async (req, res) => {
    try {
        const club = req.club;
        const { memberId } = req.params;
        const { role } = req.body;
        const userId = req.user._id.toString();

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(memberId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid member ID'
            });
        }

        // Validate role
        const allowedRoles = ['member', 'core_member', 'volunteer'];
        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid role value'
            });
        }

        // ========== AUTHORIZATION ==========
        const isPresident = club.president?.toString() === userId;
        const isCollegeAdmin = req.user.role === 'college_admin';

        if (!isPresident && !isCollegeAdmin) {
            return res.status(403).json({
                success: false,
                error: 'Only president or college admin can update member roles'
            });
        }

        // Find member
        const member = club.members.find(
            m => m.user.toString() === memberId
        );

        if (!member) {
            return res.status(404).json({
                success: false,
                error: 'Member not found'
            });
        }

        if (!member.isActive) {
            return res.status(400).json({
                success: false,
                error: 'Cannot change role of inactive member'
            });
        }

        // Prevent changing role of core leadership
        const isTargetPresident = club.president?.toString() === memberId;
        const isTargetVicePresident = club.vicePresident?.toString() === memberId;
        const isTargetTreasurer = club.treasurer?.toString() === memberId;

        if (isTargetPresident || isTargetVicePresident || isTargetTreasurer) {
            return res.status(403).json({
                success: false,
                error: 'Cannot change role of core leadership'
            });
        }

        // Update role
        member.role = role;

        await club.save();

        res.status(200).json({
            success: true,
            message: `Member role updated to ${role}`,
            data: {
                memberId,
                role
            }
        });

    } catch (error) {
        console.error('Update member role error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error updating member role'
        });
    }
};
const toggleFollowClub = async (req, res) => {
    try {
        const club = req.club;
        const userId = req.user._id;

        // Only active clubs can be followed
        if (club.status !== 'active') {
            return res.status(400).json({
                success: false,
                error: 'Only active clubs can be followed'
            });
        }

        // Check if user already follows the club
        const isFollowing = await User.exists({
            _id: userId,
            'clubsFollowing.club': club._id
        });

        // ================= UNFOLLOW =================
        if (isFollowing) {

            await User.updateOne(
                { _id: userId },
                { $pull: { clubsFollowing: { club: club._id } } }
            );

            // Prevent follower count from going negative
            await Club.updateOne(
                { _id: club._id, followerCount: { $gt: 0 } },
                { $inc: { followerCount: -1 } }
            );

            return res.status(200).json({
                success: true,
                message: 'Club unfollowed successfully',
                isFollowing: false
            });
        }

        // ================= FOLLOW =================

        await User.updateOne(
            { _id: userId },
            {
                $addToSet: {
                    clubsFollowing: {
                        club: club._id,
                        followedAt: new Date()
                    }
                }
            }
        );

        await Club.updateOne(
            { _id: club._id },
            { $inc: { followerCount: 1 } }
        );

        return res.status(200).json({
            success: true,
            message: 'Club followed successfully',
            isFollowing: true
        });

    } catch (error) {
        console.error('Toggle follow error:', error);

        res.status(500).json({
            success: false,
            error: 'Server error toggling follow'
        });
    }
};


/**
 * Approve or reject membership
 * PATCH /api/clubs/:clubId/members/:memberId/approve
 */
const approveMembership = async (req, res) => {
    try {
        const club = req.club;
        const { memberId } = req.params;
        const { action } = req.body; // 'approve' or 'reject'

        if (!['approve', 'reject'].includes(action)) {
            return res.status(400).json({ success: false, error: 'Action must be approve or reject' });
        }

        const member = club.members.id(memberId);
        if (!member) {
            return res.status(404).json({ success: false, error: 'Member not found' });
        }

        if (member.membershipStatus !== 'pending') {
            return res.status(400).json({ success: false, error: `Membership is already ${member.membershipStatus}` });
        }

        if (action === 'approve') {
            member.membershipStatus = 'approved';
            member.isActive = true;
        } else {
            member.membershipStatus = 'rejected';
            member.isActive = false;
        }

        await club.save();

        res.status(200).json({
            success: true,
            message: `Membership ${action}d successfully`,
            data: { memberCount: club.memberCount }
        });

    } catch (error) {
        console.error('Approve membership error:', error);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};



module.exports = {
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
    approveMembership,
};