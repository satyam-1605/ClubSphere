const User = require('../models/user');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const validator = require('validator');
const passport = require('../config/passport');
const redisClient = require('../config/redis');
const { sendPasswordResetEmail, sendVerificationEmail } = require('../utils/emailSend');

/**
 * Generate JWT Token and set as HTTP-only cookie
 */
const setTokenCookie = (res, userId) => {
    const token = jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

    // Set HTTP-only cookie
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/'
    });

    return token;
};

/**
 * Clear authentication cookie
 */
const clearTokenCookie = (res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/'
    });
};

/**
 * Register new user (Manual signup)
 */
const register = async (req, res) => {
    try {
        const { name, email, password, yearOfStudy, department, enrollmentNumber, interests } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Name, email and password are required'
            });
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({
                success: false,
                error: 'Please provide a valid email address'
            });
        }

        // ✅ PASSWORD VALIDATION USING VALIDATOR
        if (!validator.isLength(password, { min: 8 })) {
            return res.status(400).json({
                success: false,
                error: 'Password must be at least 8 characters long'
            });
        }

        // ✅ OPTIONAL: Strong password validation
        if (!validator.isStrongPassword(password, {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 0  // Set to 1 if you want special characters
        })) {
            return res.status(400).json({
                success: false,
                error: 'Password must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                error: 'User with this email already exists'
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user (no email verification required at registration)
        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            yearOfStudy: yearOfStudy || 1,
            department: department || 'CSE-AIML',
            enrollmentNumber,
            interests: interests || [],
            isVerified: false,
            authProvider: 'local',
            role: 'student'
        });

        // Set JWT token as cookie
        setTokenCookie(res, user._id);

        // Remove sensitive data
        const userResponse = user.toObject();
        delete userResponse.password;
        delete userResponse.verificationToken;
        delete userResponse.verificationTokenExpires;
        delete userResponse.passwordResetToken;
        delete userResponse.passwordResetExpires;

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                user: userResponse
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error during registration'
        });
    }
};

/**
 * Login user (Manual login)
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email and password are required'
            });
        }

        // Find user with password
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Set JWT token as cookie
        setTokenCookie(res, user._id);

        // Remove sensitive data
        const userResponse = user.toObject();
        delete userResponse.password;
        delete userResponse.verificationToken;
        delete userResponse.verificationTokenExpires;
        delete userResponse.passwordResetToken;
        delete userResponse.passwordResetExpires;

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: userResponse
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

/**
 * Google OAuth login initiation
 */
const googleAuth = (req, res, next) => {
    passport.authenticate('google', {
        scope: ['profile', 'email']
    })(req, res, next);
};

/**
 * Google OAuth callback
 */
const googleAuthCallback = (req, res, next) => {
    passport.authenticate('google', async (err, user) => {
        try {
            if (err || !user) {
                return res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
            }

            // Set JWT token as cookie
            setTokenCookie(res, user._id);

            // Redirect to frontend
            res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
            
        } catch (error) {
            console.error('Google callback error:', error);
            res.redirect(`${process.env.FRONTEND_URL}/login?error=server_error`);
        }
    })(req, res, next);
};

/**
 * GitHub OAuth login initiation
 */
const githubAuth = (req, res, next) => {
    passport.authenticate('github', {
        scope: ['user:email']
    })(req, res, next);
};

/**
 * GitHub OAuth callback
 */
const githubAuthCallback = (req, res, next) => {
    passport.authenticate('github', async (err, user) => {
        try {
            if (err || !user) {
                return res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
            }

            // Set JWT token as cookie
            setTokenCookie(res, user._id);

            // Redirect to frontend
            res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
            
        } catch (error) {
            console.error('GitHub callback error:', error);
            res.redirect(`${process.env.FRONTEND_URL}/login?error=server_error`);
        }
    })(req, res, next);
};

/**
 * Get current user profile
 */
const getProfile = async (req, res) => {
    try {
        const userId = req.userId;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
        }

        const user = await User.findById(userId)
            .select('-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires')
            .lean();

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { user }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error fetching profile'
        });
    }
};
const deleteProfile = async (req, res) => {
    try {
        const userId = req.userId;  // ✅ Use req.userId (from middleware)
        
        // Delete user
        await User.findByIdAndDelete(userId);
        
        // Clear cookie
        clearTokenCookie(res);
        
        res.status(200).json({
            success: true,
            message: 'Account deleted successfully'
        });
        
    } catch (err) {
        res.status(500).json({
            success: false,
            error: 'Internal Server Error'
        });
    }
}

/**
 * Update user profile
 */
const updateProfile = async (req, res) => {
    try {
        
        const userId = req.userId;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
        }

        const allowedUpdates = [
            "name",
            "avatarUrl",
            "bio",
            "yearOfStudy",
            "department",
            "enrollmentNumber",
            "interests"
        ];

        const updates = {};

        Object.keys(req.body).forEach((key) => {
            if (allowedUpdates.includes(key)) {
                updates[key] = req.body[key];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                error: "No valid fields to update"
            });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { $set: updates },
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
            message: 'Profile updated successfully',
            data: { user }
        });

    } catch (error) {
        console.error('Update profile error:', error);

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                error: "Duplicate field value"
            });
        }

        res.status(500).json({
            success: false,
            error: 'Server error updating profile'
        });
    }
};

/**
 * Logout user
 */
const logout = async (req, res) => {
    try {
        const { token } = req.cookies;

        if (token) {
            try {
                // Verify JWT
                const payload = jwt.verify(token, process.env.JWT_SECRET);

                // Calculate remaining token lifetime
                const expiresIn = payload.exp - Math.floor(Date.now() / 1000);

                if (expiresIn > 0) {
                    // Store token in Redis blacklist
                    await redisClient.setEx(`token:${token}`, expiresIn, "Blocked");
                }

            } catch (err) {
                console.error("Invalid token during logout:", err.message);
            }
        }

        // Clear authentication cookie
        clearTokenCookie(res);

        res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout error:", error);

        res.status(500).json({
            success: false,
            error: "Server error during logout"
        });
    }
};

/**
 * Forgot password
 */
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email is required'
            });
        }

        // Always return same message for security
        const responseMessage = 'If an account exists with this email, a password reset link has been sent.';
        
        const user = await User.findOne({ email: email.toLowerCase() });
        
        // If no user OR OAuth user - return same generic message
        if (!user || user.authProvider !== 'local') {
            return res.status(200).json({
                success: true,
                message: responseMessage
            });
        }

        // Generate reset token (valid for 1 hour)
        const resetToken = crypto.randomBytes(20).toString('hex');
        const resetTokenExpires = Date.now() + 60 * 60 * 1000; // 1 hour

        // Save to user
        const hashedResetToken = crypto
             .createHash("sha256")
             .update(resetToken)
             .digest("hex");
        user.passwordResetToken = hashedResetToken;
        user.passwordResetExpires = resetTokenExpires;
        await user.save();

        // Send email - don't await (non-blocking)
        sendPasswordResetEmail(user.email, resetToken, user.name)
            .catch(err => console.error('Password reset email failed:', err));

        // Always return same message
        res.status(200).json({
            success: true,
            message: responseMessage
        });

    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error processing password reset'
        });
    }
};

/**
 * Reset password
 */
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { newPassword, confirmPassword } = req.body;

        // ================= VALIDATION =================
        if (!token || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                error: "Token, new password and confirm password are required"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                error: "Passwords do not match"
            });
        }

        // Password length validation
        if (!validator.isLength(newPassword, { min: 8 })) {
            return res.status(400).json({
                success: false,
                error: "Password must be at least 8 characters long"
            });
        }

        // Strong password validation
        if (!validator.isStrongPassword(newPassword, {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1
        })) {
            return res.status(400).json({
                success: false,
                error: "Password must contain uppercase, lowercase, number and special character"
            });
        }

        // ================= HASH TOKEN =================
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // ================= FIND USER =================
        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() }
        }).select("+password");

        if (!user) {
            return res.status(400).json({
                success: false,
                error: "Invalid or expired reset token"
            });
        }

        // ================= HASH NEW PASSWORD =================
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // ================= UPDATE USER =================
        user.password = hashedPassword;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Password reset successful. You can now login with your new password."
        });

    } catch (error) {
        console.error("Reset password error:", error);

        res.status(500).json({
            success: false,
            error: "Server error resetting password"
        });
    }
};
/**
 * Verify email
 */
const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;
        if (!token) {
            return res.status(400).json({
                success: false,
                error: "Verification token is required"
            });
        }
        const hashedToken = crypto
             .createHash("sha256")
             .update(token)
             .digest("hex");        
        const user = await User.findOne({
            verificationToken: hashedToken,
            verificationTokenExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                error: 'Invalid or expired verification token'
            });
        }
        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                error: 'Email already verified'
            });
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpires = undefined;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Email verified successfully'
        });

    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error verifying email'
        });
    }
};

/**
 * Change password
 */
const changePassword = async (req, res) => {
    try {
        const userId = req.userId;
        const { currentPassword, newPassword, confirmPassword } = req.body;

        // Authentication check
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
        }

        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                error: 'Current password, new password and confirm password are required'
            });
        }

        // Check if passwords match
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                error: 'Passwords do not match'
            });
        }

        // Check if new password is same as current
        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                error: 'New password must be different from current password'
            });
        }

        // Validate password length
        if (!validator.isLength(newPassword, { min: 8})) {
            return res.status(400).json({
                success: false,
                error: 'New password must be at least 8 characters long'
            });
        }

        // Optional: Strong password validation
        if (!validator.isStrongPassword(newPassword, {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 0
        })) {
            return res.status(400).json({
                success: false,
                error: 'Password must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number'
            });
        }

        // Get user with password
        const user = await User.findById(userId).select('+password');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        // Check if user has local auth
        if (user.authProvider !== 'local') {
            return res.status(400).json({
                success: false,
                error: 'Password change not available for social login accounts'
            });
        }

        // Verify current password
        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                error: 'Current password is incorrect'
            });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update password
        user.password = hashedPassword;
        await user.save();

       
        clearTokenCookie(res);
        res.status(200).json({
            success: true,
            message: 'Password changed successfully. Please login again.'
        });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error changing password'
        });
    }
};


/**
 * Send verification email (for logged-in users from their profile)
 */
const sendVerification = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        if (user.isVerified) {
            return res.status(400).json({ success: false, error: 'Email is already verified' });
        }

        // Generate new token
        const verificationToken = crypto.randomBytes(20).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(verificationToken).digest('hex');

        user.verificationToken = hashedToken;
        user.verificationTokenExpires = Date.now() + 24 * 60 * 60 * 1000;
        await user.save();

        await sendVerificationEmail(user.email, verificationToken, user.name);

        res.status(200).json({
            success: true,
            message: 'Verification email sent. Please check your inbox.'
        });

    } catch (error) {
        console.error('Send verification error:', error);
        res.status(500).json({ success: false, error: 'Failed to send verification email' });
    }
};

module.exports = {
    register,
    login,
    googleAuth,
    googleAuthCallback,
    githubAuth,
    githubAuthCallback,
    getProfile,
    updateProfile,
    deleteProfile,
    logout,
    forgotPassword,
    resetPassword,
    verifyEmail,
    sendVerification,
    changePassword,
}