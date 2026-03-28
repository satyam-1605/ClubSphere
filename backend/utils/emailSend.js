// utils/emailSend.js

const nodemailer = require('nodemailer');

// ======================================================
// EMAIL TRANSPORTER
// ======================================================

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: Number(process.env.EMAIL_PORT) === 465, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Verify connection when server starts
transporter.verify((error) => {
    if (error) {
        console.error("Email server connection failed:", error);
    } else {
        console.log("Email server ready");
    }
});


// ======================================================
// GENERIC EMAIL FUNCTION
// ======================================================

const sendEmail = async ({ to, subject, html }) => {

    try {

        const mailOptions = {
            from: `"ClubSphere" <${process.env.EMAIL_FROM}>`,
            to,
            subject,
            html
        };

        await transporter.sendMail(mailOptions);

        console.info(`📧 Email sent → ${to}`);

        return true;

    } catch (error) {

        console.error(`❌ Email failed → ${to}:`, error.message);

        return false;
    }
};


// ======================================================
// PASSWORD RESET EMAIL
// ======================================================

const sendPasswordResetEmail = async (email, resetToken, userName) => {

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

    const html = `
        <div style="font-family: Arial, sans-serif;">
            <h2 style="color:#4F46E5;">Password Reset Request</h2>
            <p>Hello ${userName},</p>
            <p>You requested to reset your password.</p>
            <p>Click the link below to reset it:</p>

            <p>
                <a href="${resetUrl}" 
                   style="background:#4F46E5;color:white;padding:10px 15px;
                   text-decoration:none;border-radius:5px;">
                   Reset Password
                </a>
            </p>

            <p>This link expires in <b>1 hour</b>.</p>

            <p>If you didn't request this, please ignore this email.</p>
        </div>
    `;

    return sendEmail({
        to: email,
        subject: "Reset Your Password - ClubSphere",
        html
    });

};


// ======================================================
// EMAIL VERIFICATION EMAIL
// ======================================================

const sendVerificationEmail = async (email, verificationToken, userName) => {

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const verifyUrl = `${frontendUrl}/verify-email/${verificationToken}`;

    const html = `
        <div style="font-family: Arial, sans-serif;">
            <h2 style="color:#4F46E5;">Welcome to ClubSphere!</h2>

            <p>Hello ${userName},</p>

            <p>Please verify your email by clicking the button below.</p>

            <p>
                <a href="${verifyUrl}" 
                   style="background:#4F46E5;color:white;padding:10px 15px;
                   text-decoration:none;border-radius:5px;">
                   Verify Email
                </a>
            </p>

            <p>This link expires in <b>24 hours</b>.</p>
        </div>
    `;

    return sendEmail({
        to: email,
        subject: "Verify Your Email - ClubSphere",
        html
    });

};


// ======================================================
// EVENT REGISTRATION EMAIL
// ======================================================

const sendEventRegistrationEmail = async ({ user, event }) => {

    const eventDate = event.startDate ?? event.endDate;

    const formattedDate = new Date(eventDate).toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

    const html = `
        <div style="font-family: Arial, sans-serif;">
            <h2 style="color:#4F46E5;">Registration Confirmed 🎉</h2>

            <p>Hello ${user.name},</p>

            <p>You are successfully registered for:</p>

            <div style="background:#f8fafc;padding:15px;border-radius:6px;margin:15px 0;">
                <h3 style="margin:0;color:#1e293b;">${event.title}</h3>

                <p style="margin-top:10px;color:#64748b;">
                    📅 ${formattedDate}<br>
                    📍 ${event.location || "Online"}
                </p>
            </div>

            <p style="color:#666;">
                We will send you a reminder before the event.
            </p>
        </div>
    `;

    return sendEmail({
        to: user.email,
        subject: "Event Registration Confirmed - ClubSphere",
        html
    });

};


// ======================================================
// EXPORTS
// ======================================================

module.exports = {
    sendEmail,
    sendPasswordResetEmail,
    sendVerificationEmail,
    sendEventRegistrationEmail
};