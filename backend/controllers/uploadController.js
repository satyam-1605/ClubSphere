const { cloudinary, uploadPresets } = require("../config/cloudinary");
const User = require("../models/user");
const Club = require("../models/club");
const Event = require("../models/event");
const logger = require("../utils/logger");

// ================= HELPER =================
const uploadFromBuffer = (buffer, options) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            options,
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );
        stream.end(buffer);
    });
};

// ================= AUTH HELPER =================
const isClubAuthorized = (req, club) => {
    const userId = req.userId?.toString() || req.user?._id?.toString();
    return (
        req.user.role === "college_admin" ||
        club.president?.toString() === userId ||
        req.user.clubsManaged?.some(
            (id) => id.toString() === club._id.toString()
        )
    );
};

// ================= AVATAR =================
const uploadAvatar = async (req, res) => {
    try {
        const result = await uploadFromBuffer(
            req.file.buffer,
            uploadPresets.avatar
        );

        await User.findByIdAndUpdate(req.userId, {
            avatarUrl: result.secure_url,
            avatarPublicId: result.public_id
        });

        logger.info(`👤 Avatar uploaded: ${req.userId}`);

        res.json({
            success: true,
            data: {
                url: result.secure_url,
                publicId: result.public_id
            }
        });
    } catch (error) {
        logger.errorWithStack("Avatar upload error", error);
        res.status(500).json({ success: false, error: "Upload failed" });
    }
};

// ================= DELETE AVATAR =================
const deleteAvatar = async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user || !user.avatarPublicId) {
            return res.status(404).json({
                success: false,
                error: "Avatar not found"
            });
        }

        await cloudinary.uploader.destroy(user.avatarPublicId);

        user.avatarUrl = undefined;
        user.avatarPublicId = undefined;
        await user.save();

        logger.info(`🗑️ Avatar deleted: ${req.userId}`);

        res.json({ success: true, message: "Avatar deleted" });
    } catch (error) {
        logger.errorWithStack("Delete avatar error", error);
        res.status(500).json({ success: false, error: "Delete failed" });
    }
};

// ================= CLUB LOGO =================
const uploadClubLogo = async (req, res) => {
    try {
        const { clubId } = req.params;

        const club = await Club.findById(clubId);
        if (!club) {
            return res.status(404).json({ success: false, error: "Club not found" });
        }

        if (!isClubAuthorized(req, club)) {
            return res.status(403).json({ success: false, error: "Unauthorized" });
        }

        const result = await uploadFromBuffer(
            req.file.buffer,
            uploadPresets.clubLogo
        );

        club.logoUrl = result.secure_url;
        club.logoPublicId = result.public_id;
        await club.save();

        logger.info(`🏷️ Club logo uploaded: ${clubId}`);

        res.json({
            success: true,
            data: {
                url: result.secure_url,
                publicId: result.public_id
            }
        });
    } catch (error) {
        logger.errorWithStack("Club logo upload error", error);
        res.status(500).json({ success: false, error: "Upload failed" });
    }
};

// ================= CLUB BANNER =================
const uploadClubBanner = async (req, res) => {
    try {
        const { clubId } = req.params;

        const club = await Club.findById(clubId);
        if (!club) {
            return res.status(404).json({ success: false, error: "Club not found" });
        }

        if (!isClubAuthorized(req, club)) {
            return res.status(403).json({ success: false, error: "Unauthorized" });
        }

        const result = await uploadFromBuffer(
            req.file.buffer,
            uploadPresets.clubBanner
        );

        club.bannerUrl = result.secure_url;
        club.bannerPublicId = result.public_id;
        await club.save();

        logger.info(`🖼️ Club banner uploaded: ${clubId}`);

        res.json({
            success: true,
            data: {
                url: result.secure_url,
                publicId: result.public_id
            }
        });
    } catch (error) {
        logger.errorWithStack("Club banner upload error", error);
        res.status(500).json({ success: false, error: "Upload failed" });
    }
};

// ================= EVENT POSTER =================
const uploadEventPoster = async (req, res) => {
    try {
        const { eventId } = req.params;

        const event = await Event.findById(eventId).populate("club");
        if (!event) {
            return res.status(404).json({ success: false, error: "Event not found" });
        }

        if (!isClubAuthorized(req, event.club)) {
            return res.status(403).json({ success: false, error: "Unauthorized" });
        }

        const result = await uploadFromBuffer(
            req.file.buffer,
            uploadPresets.eventPoster
        );

        event.posterUrl = result.secure_url;
        event.posterPublicId = result.public_id;
        await event.save();

        logger.info(`🎫 Event poster uploaded: ${eventId}`);

        res.json({
            success: true,
            data: {
                url: result.secure_url,
                publicId: result.public_id
            }
        });
    } catch (error) {
        logger.errorWithStack("Event poster upload error", error);
        res.status(500).json({ success: false, error: "Upload failed" });
    }
};

// ================= GALLERY =================
const uploadGalleryImages = async (req, res) => {
    try {
        const { eventId } = req.params;

        const event = await Event.findById(eventId).populate("club");
        if (!event) {
            return res.status(404).json({ success: false, error: "Event not found" });
        }

        if (!isClubAuthorized(req, event.club)) {
            return res.status(403).json({ success: false, error: "Unauthorized" });
        }

        const uploads = await Promise.all(
            req.files.map(file =>
                uploadFromBuffer(file.buffer, uploadPresets.gallery)
            )
        );

        const images = uploads.map(r => ({
            url: r.secure_url,
            publicId: r.public_id
        }));

        event.gallery = event.gallery || [];
        event.gallery.push(...images);
        await event.save();

        logger.info(`🖼️ Gallery uploaded: ${images.length} images`);

        res.json({
            success: true,
            data: { images }
        });
    } catch (error) {
        logger.errorWithStack("Gallery upload error", error);
        res.status(500).json({ success: false, error: "Upload failed" });
    }
};

// ================= GENERIC DELETE =================
const deleteImage = async (req, res) => {
    try {
        const { publicId } = req.body;

        if (!publicId) {
            return res.status(400).json({
                success: false,
                error: "publicId is required"
            });
        }

        const result = await cloudinary.uploader.destroy(publicId);

        if (result.result !== "ok") {
            return res.status(400).json({
                success: false,
                error: "Failed to delete image"
            });
        }

        logger.info(`🗑️ Image deleted: ${publicId}`);

        res.json({
            success: true,
            message: "Image deleted successfully"
        });
    } catch (error) {
        logger.errorWithStack("Delete image error", error);
        res.status(500).json({ success: false, error: "Delete failed" });
    }
};
module.exports= {uploadAvatar,uploadClubBanner,uploadClubLogo,uploadEventPoster,uploadGalleryImages,deleteAvatar,deleteImage}