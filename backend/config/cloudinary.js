const cloudinary = require("cloudinary").v2;
const logger = require("../utils/logger");

/**
 * Configure Cloudinary
 */
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});


/**
 * Test Cloudinary connection (optional but recommended)
 */
const testCloudinaryConnection = async () => {
    try {
        // Skip ping if not configured (avoid noisy startup errors)
        if (
            !process.env.CLOUDINARY_CLOUD_NAME ||
            !process.env.CLOUDINARY_API_KEY ||
            !process.env.CLOUDINARY_API_SECRET
        ) {
            logger.warn("Cloudinary not configured (skipping connection test)");
            return false;
        }

        await cloudinary.api.ping();

        logger.info(" Cloudinary connected successfully");

        return true;

    } catch (error) {

        logger.errorWithStack("Cloudinary connection failed", error);

        return false;
    }
};


/**
 * Upload presets for different resource types
 */
const uploadPresets = {
    avatar: {
        folder: 'clubsphere/avatars',
        transformation: [{ width: 300, height: 300, crop: 'fill', gravity: 'face' }],
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        resource_type: 'image',
    },
    clubLogo: {
        folder: 'clubsphere/clubs/logos',
        transformation: [{ width: 400, height: 400, crop: 'fill' }],
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        resource_type: 'image',
    },
    clubBanner: {
        folder: 'clubsphere/clubs/banners',
        transformation: [{ width: 1200, height: 400, crop: 'fill' }],
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        resource_type: 'image',
    },
    eventPoster: {
        folder: 'clubsphere/events/posters',
        transformation: [{ width: 800, height: 1000, crop: 'limit' }],
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        resource_type: 'image',
    },
    gallery: {
        folder: 'clubsphere/events/gallery',
        transformation: [{ width: 1200, height: 800, crop: 'limit' }],
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        resource_type: 'image',
    },
};

module.exports = {
    cloudinary,
    uploadPresets,
    testCloudinaryConnection
};