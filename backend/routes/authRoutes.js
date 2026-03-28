const express = require('express');
const authRouter = express.Router();
const { register, login, googleAuth, githubAuth, logout, forgotPassword, resetPassword, getProfile, updateProfile, verifyEmail, sendVerification, changePassword, deleteProfile, googleAuthCallback, githubAuthCallback } = require('../controllers/authController');
const userMiddleware = require('../middleware/userMiddleware');

authRouter.post('/register', register);
authRouter.post('/login', login);


// OAuth Routes
authRouter.get('/google', googleAuth);
authRouter.get('/google/callback', googleAuthCallback);
authRouter.get('/github', githubAuth);
authRouter.get('/github/callback', githubAuthCallback);

// Password Reset
authRouter.post('/forgot-password', forgotPassword);
authRouter.post('/reset-password/:token', resetPassword);

// ==================== PROTECTED ROUTES ====================
// 🔒 All routes below this line require authentication
authRouter.use(userMiddleware);
authRouter.post('/logout', logout);

// Profile
authRouter.get('/profile', getProfile);
authRouter.patch('/profile', updateProfile);
// Email Verification
authRouter.get('/verify-email/:token', verifyEmail);
authRouter.post('/send-verification', sendVerification);


// Password
authRouter.post('/change-password', changePassword);

// Account Deletion
authRouter.delete('/account', deleteProfile);

module.exports = authRouter;
