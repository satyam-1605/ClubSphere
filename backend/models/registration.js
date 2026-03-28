const mongoose = require('mongoose');
const { Schema } = mongoose;

const registrationSchema = new Schema({

  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event reference is required'],
    index: true
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required'],
    index: true
  },

  club: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Club',
    required: [true, 'Club reference is required']
  },

  status: {
    type: String,
    enum: ['registered', 'waitlisted', 'cancelled', 'attended', 'no_show'],
    default: 'registered'
  },

  remindersSent: {
    '24h': { type: Boolean, default: false },
    '1h': { type: Boolean, default: false },
    'day_of': { type: Boolean, default: false }
  },

  checkInTime: {
    type: Date
  },

  attended: {
    type: Boolean,
    default: false
  },

  metadata: {
    dietaryPreferences: {
      type: String,
      trim: true
    },
    accommodationNeeded: {
      type: Boolean,
      default: false
    },
    paymentStatus: {
      type: String,
      enum: ['free', 'paid', 'pending', 'refunded'],
      default: 'free'
    }
  },

  // ================= CUSTOM FORM RESPONSES =================
  formResponses: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  },

  // ================= TEAM REGISTRATION =================
  teamName: {
    type: String,
    trim: true,
    maxlength: [100, 'Team name cannot exceed 100 characters']
  },

  teamMembers: [
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, trim: true, lowercase: true },
      phone: { type: String, trim: true },
      role: { type: String, trim: true }, // e.g. "Team Lead", "Member"
      formResponses: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: {}
      }
    }
  ],

  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
      trim: true
    },
    submittedAt: {
      type: Date
    }
  }

}, {
  timestamps: true, // adds createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});


// ================= VIRTUALS =================

// Active registration
registrationSchema.virtual('isActive').get(function () {
  return ['registered', 'waitlisted'].includes(this.status);
});

// Age of registration in days (now using createdAt)
registrationSchema.virtual('registrationAgeDays').get(function () {
  if (!this.createdAt) return 0;

  const now = new Date();
  const diffTime = Math.abs(now - this.createdAt);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});


// ================= INDEXES =================

// Prevent duplicate registrations
registrationSchema.index({ event: 1, user: 1 }, { unique: true });

// Club-wise analytics
registrationSchema.index({ club: 1, createdAt: -1 });

// Status filtering
registrationSchema.index({ status: 1, createdAt: -1 });

// Reminder jobs optimization
registrationSchema.index({
  event: 1,
  'remindersSent.24h': 1,
  'remindersSent.1h': 1
});

// Attendance analytics
registrationSchema.index({ attended: 1, checkInTime: 1 });


const Registration = mongoose.model('Registration', registrationSchema);

module.exports = Registration;
