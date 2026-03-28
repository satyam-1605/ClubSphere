const mongoose = require('mongoose');
const validator = require('validator');
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    // ================= AUTH =================
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: validator.isEmail,
        message: 'Invalid email format'
      }
    },

    password: {
      type: String,
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
      required: function () {
        return this.authProvider === 'local';
      }
    },

    authProvider: {
      type: String,
      enum: ['local', 'google', 'github'],
      default: 'local'
    },

    googleId: {
      type: String,
      sparse: true,
      unique: true
    },

    githubId: {
      type: String,
      sparse: true,
      unique: true
    },

    // ================= PROFILE =================
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [3, 'Name must be at least 3 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters']
    },

    avatarUrl: {
      type: String,
      default: '/default-avatar.png',
      validate: {
        validator: function (value) {
          return (
            !value || 
            validator.isURL(value, { require_protocol: true }) || 
            value.startsWith('/')
          );
        },
        message: 'Invalid avatar URL'
      }
    },

    bio: {
      type: String,
      maxlength: [200, 'Bio cannot exceed 200 characters'],
      default: ''
    },

    yearOfStudy: {
      type: Number,
      min: 1,
      max: 5,
      default: 1
    },

    department: {
      type: String,
      enum: [
        'CSE', 'CSE-AIML', 'CSE-DS', 'CSE-Cyber Security',
        'ECE', 'Mechanical', 'Civil', 'Electrical',
        'Biotechnology', 'Other'
      ],
      default: 'CSE-AIML'
    },

    enrollmentNumber: {
      type: String,
      uppercase: true,
      trim: true,
      sparse: true,
      unique: true
    },

    role: {
      type: String,
      enum: ['student','club_admin', 'college_admin'],
      default: 'student'
    },

    isActive: {
      type: Boolean,
      default: true
    },

    // ================= RELATIONS =================
    clubsManaged: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Club'
      }
    ],

    interests: [
      {
        type: String,
        trim: true,
        lowercase: true
      }
    ],

    clubsFollowing: [
      {
        club: {
          type: Schema.Types.ObjectId,
          ref: 'Club'
        },
        followedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    eventsAttended: {
      type: Number,
      default: 0
    },

    // ================= NOTIFICATIONS =================
    notificationPreferences: {
      email: { type: Boolean, default: true },
      inApp: { type: Boolean, default: true },
      eventReminders: { type: Boolean, default: true },
      newEventAlerts: { type: Boolean, default: true }
    },

    // ================= VERIFICATION =================
    isVerified: {
      type: Boolean,
      default: false
    },

    verificationToken: String,
    verificationTokenExpires: Date,
    passwordResetToken: String,
    passwordResetExpires: Date
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);


// ================= VIRTUALS =================
userSchema.virtual('totalClubsFollowed').get(function () {
  return this.clubsFollowing?.length || 0;
});

userSchema.virtual('isNewUser').get(function () {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  return this.createdAt > sevenDaysAgo;
});


// ================= INDEXES =================
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ department: 1, yearOfStudy: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ 'clubsFollowing.club': 1 });
userSchema.index({ interests: 1 });
userSchema.index({ authProvider: 1 });


module.exports = mongoose.model('User', userSchema);
