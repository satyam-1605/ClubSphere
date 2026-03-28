const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/user');

// ==================== GOOGLE OAUTH STRATEGY ====================

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL
}, async (accessToken, refreshToken, profile, done) => {
    try {
        // Check if user already exists with this Google ID
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
            // User exists with Google login
            return done(null, user);
        }

        // Check if user exists with same email
        user = await User.findOne({ email: profile.emails[0].value.toLowerCase() });

        if (user) {
            // User exists with same email but different auth method
            // Link Google account to existing user
            user.googleId = profile.id;
            user.authProvider = 'google'; // Update auth provider
            user.avatarUrl = profile.photos[0]?.value || user.avatarUrl;
            user.isVerified = true; // Google emails are verified
            
            await user.save();
            return done(null, user);
        }

        // Create new user
        user = new User({
            email: profile.emails[0].value.toLowerCase(),
            name: profile.displayName,
            googleId: profile.id,
            authProvider: 'google',
            avatarUrl: profile.photos[0]?.value || '/default-avatar.png',
            isVerified: true
        });

        await user.save();
        return done(null, user);

    } catch (error) {
        console.error('Google OAuth error:', error);
        return done(error, null);
    }
}));

// ==================== GITHUB OAUTH STRATEGY ====================

passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: process.env.GITHUB_CALLBACK_URL,
    scope: ['user:email']
}, async (accessToken, refreshToken, profile, done) => {
    try {
        // Check if user already exists with this GitHub ID
        let user = await User.findOne({ githubId: profile.id });

        if (user) {
            // User exists with GitHub login
            return done(null, user);
        }

        // GitHub may not return email in profile
        let email = profile.emails?.[0]?.value?.toLowerCase();
        
        if (!email) {
            // Try to get email from GitHub API or use placeholder
            email = `${profile.username}@github.user`;
        }

        // Check if user exists with same email
        user = await User.findOne({ email: email.toLowerCase() });

        if (user) {
            // User exists with same email but different auth method
            // Link GitHub account to existing user
            user.githubId = profile.id;
            user.authProvider = 'github'; // Update auth provider
            user.avatarUrl = profile.photos[0]?.value || user.avatarUrl;
            
            await user.save();
            return done(null, user);
        }

        // Create new user
        user = new User({
            email: email.toLowerCase(),
            name: profile.displayName || profile.username,
            githubId: profile.id,
            authProvider: 'github',
            avatarUrl: profile.photos[0]?.value || '/default-avatar.png',
            isVerified: false // GitHub emails may not be verified
        });

        await user.save();
        return done(null, user);

    } catch (error) {
        console.error('GitHub OAuth error:', error);
        return done(error, null);
    }
}));

module.exports = passport;