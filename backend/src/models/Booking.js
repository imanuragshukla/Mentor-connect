const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true // Index for student's booking lookups
  },
  mentor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MentorProfile',
    required: true,
    index: true // Index for mentor's booking lookups
  },
  date: {
    type: String, // e.g., '2023-11-25'
    required: true
  },
  time: {
    type: String, // e.g., '10:00 AM'
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
    default: 'Pending',
    index: true // Index for status filtering
  },
  amount: {
    type: Number,
    required: true
  },
  paymentInfo: {
    orderId: {
      type: String,
      default: ''
    },
    paymentId: {
      type: String,
      default: ''
    },
    signature: {
      type: String,
      default: ''
    }
  },
  meetingRoomId: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Compound index for efficient date-sorted queries per user
bookingSchema.index({ student: 1, date: -1 });
bookingSchema.index({ mentor: 1, date: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
