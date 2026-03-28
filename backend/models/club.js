const mongoose = require('mongoose');
const validator = require('validator');
const { Schema } = mongoose;

const clubSchema = new Schema(
  {
    // ================= BASIC INFO =================
    name: {
      type: String,
      required: [true, 'Club name is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Club name must be at least 3 characters'],
      maxlength: [100, 'Club name cannot exceed 100 characters']
    },

    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true
    },

    category: {
      type: String,
      required: true,
      enum: [
        'technical',
        'cultural',
        'sports',
        'literary',
        'social',
        'entrepreneurship',
        'other'
      ],
      default: 'technical'
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },

    logoUrl: {
      type: String,
      default: '/default-club-logo.png',
      validate: {
        validator: (value) => !value || value.startsWith('/') || validator.isURL(value),
        message: 'Invalid logo URL'
      }
    },

    bannerUrl: {
      type: String,
      default: '/default-club-banner.png',
      validate: {
        validator: (value) => !value || value.startsWith('/') || validator.isURL(value),
        message: 'Invalid banner URL'
      }
    },

    // ================= CONTACT =================
    contactEmail: {
      type: String,
      lowercase: true,
      trim: true,
      validate: {
        validator: (value) => !value || validator.isEmail(value),
        message: 'Invalid contact email'
      }
    },

    socialLinks: {
      instagram: {
        type: String,
        trim: true,
        validate: {
          validator: (value) => !value || validator.isURL(value),
          message: 'Invalid Instagram URL'
        }
      },
      linkedin: {
        type: String,
        trim: true,
        validate: {
          validator: (value) => !value || validator.isURL(value),
          message: 'Invalid LinkedIn URL'
        }
      },
      website: {
        type: String,
        trim: true,
        validate: {
          validator: (value) => !value || validator.isURL(value),
          message: 'Invalid website URL'
        }
      }
    },

    // ================= FACULTY ADVISOR =================
    facultyAdvisor: {
      name: { type: String, trim: true },
      email: {
        type: String,
        lowercase: true,
        trim: true,
        validate: {
          validator: (value) => !value || validator.isEmail(value),
          message: 'Invalid faculty email'
        }
      },
      department: { type: String, trim: true }
    },

    establishedYear: {
      type: Number,
      min: 2000,
      validate: {
        validator: function (value) {
          return value <= new Date().getFullYear();
        },
        message: 'Established year cannot be in the future'
      }
    },

    // ================= CORE MEMBERS =================
    president: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Club must have a president']
    },

    vicePresident: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },

    treasurer: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },

    // ================= MEMBERS =================
    members: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true
        },
        role: {
          type: String,
          enum: ['member', 'volunteer', 'core_member'],
          default: 'member'
        },

        joinedAt: {
          type: Date,
          default: Date.now
        },
        isActive: {
          type: Boolean,
          default: true
        },
        membershipStatus: {
          type: String,
          enum: ['pending', 'approved', 'rejected'],
          default: 'approved'
        }
      }
    ],

    // ================= STATS =================
    followerCount: {
      type: Number,
      default: 0,
      min: 0
    },

    eventCount: {
      type: Number,
      default: 0,
      min: 0
    },

    memberCount: {
      type: Number,
      default: 0,
      min: 0
    },

    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active'
    },

    tags: [
      {
        type: String,
        lowercase: true,
        trim: true
      }
    ],

    announcements: [
      {
        title: { type: String, trim: true },
        content: { type: String, trim: true },
        announcementType: { type: String, default: 'general' },
        isPinned: {
          type: Boolean,
          default: false
        },
        createdBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        createdAt: {
          type: Date,
          default: Date.now
        },
        expiresAt: Date
      }
    ]
  },

  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);


// ================= VIRTUAL =================
clubSchema.virtual('activeMemberCount').get(function () {
  return this.members?.filter(m => m.isActive).length || 0;
});


// ================= PRE-SAVE =================
clubSchema.pre('save', function () {

  // Auto-sync memberCount
  this.memberCount = this.members?.filter(m => m.isActive).length || 0;

  // Generate unique slug when name changes
  if (this.isModified('name')) {
    const baseSlug = this.name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '');

    this.slug = `${baseSlug}-${Date.now()}`;
  }

});


// ================= INDEXES =================
clubSchema.index({ name: 'text', description: 'text', tags: 'text' });
clubSchema.index({ category: 1, status: 1 });
clubSchema.index({ president: 1 });
clubSchema.index({ 'members.user': 1 });
// `slug` already has `unique: true` which creates an index.


const Club = mongoose.model('Club', clubSchema);

module.exports = Club;
