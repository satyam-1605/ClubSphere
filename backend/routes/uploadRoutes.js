const express = require("express");
const uploadRouter = express.Router();

const userMiddleware = require("../middleware/userMiddleware");
const { upload, validateUpload, handleMulterError } = require("../middleware/uploadMiddleware");

const uploadController = require("../controllers/uploadController");

// ================= USER AVATAR =================

// Upload avatar
uploadRouter.post(
    "/avatar",
    userMiddleware,
    upload.single("image"),
    handleMulterError,
    validateUpload("avatar"),
    uploadController.uploadAvatar
);

// Delete avatar
uploadRouter.delete(
    "/avatar",
    userMiddleware,
    uploadController.deleteAvatar
);

// ================= CLUB =================

// Upload club logo
uploadRouter.post(
    "/club/:clubId/logo",
    userMiddleware,
    upload.single("image"),
    handleMulterError,
    validateUpload("clubLogo"),
    uploadController.uploadClubLogo
);

// Upload club banner
uploadRouter.post(
    "/club/:clubId/banner",
    userMiddleware,
    upload.single("image"),
    handleMulterError,
    validateUpload("general"),
    uploadController.uploadClubBanner
);

// ================= EVENT =================

// Upload event poster
uploadRouter.post(
    "/event/:eventId/poster",
    userMiddleware,
    upload.single("image"),
    handleMulterError,
    validateUpload("eventPoster"),
    uploadController.uploadEventPoster
);

// Upload multiple gallery images
uploadRouter.post(
    "/event/:eventId/gallery",
    userMiddleware,
    upload.array("images", 5),
    handleMulterError,
    uploadController.uploadGalleryImages
);

// ================= GENERIC DELETE =================

// Delete any image (admin or internal use)
uploadRouter.delete(
    "/image",
    userMiddleware,
    uploadController.deleteImage
);

module.exports = uploadRouter;