const mongoose = require('mongoose');
const {Schema} = mongoose;

const notificationSchema = new Schema({

  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  type: {
    type: String,
    enum: [
      'event_reminder',
      'new_event',
      'registration_confirmation',
      'registration_cancelled',
      'event_updated',
      'event_cancelled',
      'event_registration',
      'new_registration',
      'club_announcement',
      'club_followed',
      'club_status_updated',
      'system_alert',
      'welcome'
    ],
    default: 'system_alert'
  },

  title: {
    type: String,
    required: true,
    maxlength: 200
  },

  message: {
    type: String,
    required: true,
    maxlength: 1000
  },

  data: {
    event: { type: Schema.Types.ObjectId, ref: 'Event' },
    club: { type: Schema.Types.ObjectId, ref: 'Club' },
    registration: { type: Schema.Types.ObjectId, ref: 'Registration' },
    metadata: Schema.Types.Mixed
  },

  isRead: {
    type: Boolean,
    default: false,
    index: true
  },

  isSent: {
    type: Boolean,
    default: false
  },

  sentVia: [{
    type: String,
    enum: ['in_app', 'email', 'push', 'sms']
  }],

  scheduledFor: Date,

  expiresAt: Date,

  priority: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },

  sentAt: Date,

  readAt: Date

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});


// TTL auto delete expired notifications
notificationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);


const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;