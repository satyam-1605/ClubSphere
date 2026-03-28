const multer = require("multer");
const path = require("path");

// ================= STORAGE =================
// Use memory storage (best for Cloudinary)
const storage = multer.memoryStorage();

// ================= FILE FILTER =================
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;

    const extname = allowedTypes.test(
        path.extname(file.originalname).toLowerCase()
    );

    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    }

    cb(new Error("Only image files (jpg, jpeg, png, webp) are allowed"));
};

// ================= MULTER INSTANCE =================
const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB max
    },
    fileFilter
});

// ================= VALIDATION MIDDLEWARE =================
const validateUpload = (type = "general") => {
    return (req, res, next) => {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: "No file uploaded"
            });
        }

        const sizeMB = req.file.size / (1024 * 1024);

        switch (type) {
            case "avatar":
                if (sizeMB > 2) {
                    return res.status(400).json({
                        success: false,
                        error: "Avatar must be less than 2MB"
                    });
                }
                break;

            case "clubLogo":
                if (sizeMB > 3) {
                    return res.status(400).json({
                        success: false,
                        error: "Club logo must be less than 3MB"
                    });
                }
                break;

            case "eventPoster":
                if (sizeMB > 5) {
                    return res.status(400).json({
                        success: false,
                        error: "Event poster must be less than 5MB"
                    });
                }
                break;

            default:
                if (sizeMB > 5) {
                    return res.status(400).json({
                        success: false,
                        error: "File must be less than 5MB"
                    });
                }
        }

        next();
    };
};

// ================= ERROR HANDLER =================
const handleMulterError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                error: "File too large (max 5MB)"
            });
        }

        return res.status(400).json({
            success: false,
            error: err.message
        });
    }

    if (err) {
        return res.status(400).json({
            success: false,
            error: err.message
        });
    }

    next();
};

module.exports = {
    upload,
    validateUpload,
    handleMulterError
};