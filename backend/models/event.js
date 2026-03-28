const mongoose = require('mongoose');
const validator = require('validator');
const { Schema } = mongoose;

const eventSchema = new Schema(
  {
    // ================= BASIC INFORMATION =================
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters']
    },

    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true
    },

    description: {
      type: String,
      required: [true, 'Event description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters']
    },

    posterUrl: {
      type: String,
      validate: {
        validator: (value) => !value || value.startsWith('/') || validator.isURL(value),
        message: 'Invalid poster URL'
      }
    },

    // ================= CLUB REFERENCE =================
    club: {
      type: Schema.Types.ObjectId,
      ref: 'Club',
      required: [true, 'Event must belong to a club']
    },

    // ================= TYPE & CATEGORY =================
    type: {
      type: String,
      required: true,
      enum: [
        'workshop',
        'competition',
        'seminar',
        'conference',
        'hackathon',
        'talk',
        'social',
        'meeting',
        'cultural',
        'sports',
        'other'
      ],
      default: 'workshop'
    },

    category: {
      type: String,
      enum: [
        'technical',
        'cultural',
        'sports',
        'literary',
        'social',
        'entrepreneurship',
        'other'
      ]
    },

    tags: [
      {
        type: String,
        lowercase: true,
        trim: true
      }
    ],

    // ================= DATE & TIME =================
    startDate: {
      type: Date,
      required: [true, 'Start date is required']
    },

    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function (value) {
          return value > this.startDate;
        },
        message: 'End date must be after start date'
      }
    },

    // ================= LOCATION =================
    locationType: {
      type: String,
      enum: ['physical', 'online', 'hybrid'],
      default: 'physical'
    },

    location: {
      type: String,
      trim: true
    },

    meetingLink: {
      type: String,
      validate: {
        validator: (value) => !value || validator.isURL(value),
        message: 'Invalid meeting link'
      }
    },

    // ================= REGISTRATION =================
    registrationRequired: {
      type: Boolean,
      default: true
    },

    registrationDeadline: {
      type: Date,
      validate: {
        validator: function (value) {
          if (!value) return true;
          return (
            value <= this.startDate &&
            value <= this.endDate
          );
        },
        message: 'Registration deadline must be before event start'
      }
    },

    // If capacity is null/undefined → unlimited event
    capacity: {
      type: Number,
      min: [1, 'Capacity must be at least 1']
    },

    currentRegistrations: {
      type: Number,
      default: 0,
      min: 0
    },

    // ================= REGISTRATION TYPE =================
    registrationType: {
      type: String,
      enum: ['individual', 'team'],
      default: 'individual'
    },

    teamConfig: {
      minSize: { type: Number, min: 2, default: 2 },
      maxSize: { type: Number, min: 2, default: 5 },
    },

    // ================= CUSTOM REGISTRATION FORM =================
    registrationForm: [
      {
        fieldId: { type: String, required: true },
        label: { type: String, required: true, trim: true },
        type: {
          type: String,
          required: true,
          enum: ['text', 'email', 'number', 'phone', 'textarea', 'select', 'radio', 'checkbox', 'file'],
        },
        placeholder: { type: String, trim: true },
        required: { type: Boolean, default: false },
        options: [String], // for select, radio, checkbox
        validation: {
          minLength: Number,
          maxLength: Number,
          min: Number,
          max: Number,
          pattern: String, // regex string
        },
        perMember: { type: Boolean, default: false }, // true = each team member fills this
        order: { type: Number, default: 0 },
      }
    ],
    // ================= ANALYTICS =================
views: {
  type: Number,
  default: 0
},

likesCount: {
  type: Number,
  default: 0
},
reminder24hSent: { type: Boolean, default: false },
reminder1hSent: { type: Boolean, default: false },



    // ================= VISIBILITY & STATUS =================
    visibility: {
      type: String,
      enum: ['public', 'club_members', 'invite_only'],
      default: 'public'
    },

    status: {
      type: String,
      enum: ['draft', 'published', 'ongoing', 'completed', 'cancelled'],
      default: 'draft'
    },

    // ================= ORGANIZERS =================
    organizers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User'
      }
    ],

    contactPerson: {
      name: {
        type: String,
        trim: true
      },
      email: {
        type: String,
        lowercase: true,
        trim: true,
        validate: {
          validator: (value) => !value || validator.isEmail(value),
          message: 'Invalid contact email'
        }
      },
      phone: {
        type: String,
        trim: true
      }
    },

    // ================= AI FEATURE FLAG =================
    isAIGeneratedDescription: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);


// ================= VIRTUAL FIELDS =================

// Duration in hours
eventSchema.virtual('durationHours').get(function () {
  if (!this.startDate || !this.endDate) return 0;
  const durationMs = this.endDate - this.startDate;
  return Math.round(durationMs / (1000 * 60 * 60));
});

// Event is full (only if capacity exists)
eventSchema.virtual('isFull').get(function () {
  if (!this.capacity) return false; // Unlimited event
  return this.currentRegistrations >= this.capacity;
});

// Registration open logic
eventSchema.virtual('isRegistrationOpen').get(function () {
  if (!this.registrationRequired) return false;
  if (this.status !== 'published') return false;

  // Check deadline
  if (this.registrationDeadline && new Date() > this.registrationDeadline)
    return false;

  // Check capacity only if defined
  if (this.capacity && this.currentRegistrations >= this.capacity)
    return false;

  return true;
});


// ================= PRE-SAVE HOOK =================

eventSchema.pre('save', function () {
  if (this.isModified('title')) {
    const baseSlug = this.title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '');

      this.slug = `${baseSlug}-${new mongoose.Types.ObjectId()}`;
  }
});


// ================= INDEXES =================

eventSchema.index({ club: 1 });
eventSchema.index({ status: 1, startDate: 1 });
eventSchema.index({ type: 1, category: 1 });
eventSchema.index({ tags: 1 });
// `slug` already has `unique: true` which creates an index.


const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
