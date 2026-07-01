const mongoose = require('mongoose');

const mentorProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true // Index for user lookups
  },
  bio: {
    type: String,
    required: false,
    maxlength: 2000
  },
  skills: {
    type: [String],
    default: [],
    index: true // Index for skill-based search
  },
  experience: {
    type: Number, // In years
    default: 0
  },
  languages: {
    type: [String],
    default: ['English']
  },
  hourlyPrice: {
    type: Number,
    default: 0
  },
  availability: {
    type: [String], // e.g., ['Monday 10AM-12PM', 'Wednesday 2PM-4PM']
    default: []
  },
  linkedinUrl: {
    type: String,
    match: [
      /^(https?:\/\/)?(www\.)?linkedin\.com\/.*$/,
      'Please enter a valid LinkedIn URL'
    ],
    default: ''
  },
  resumeUrl: {
    type: String,
    default: ''
  },
  isApproved: {
    type: Boolean,
    default: false,
    index: true // Index for filtering approved mentors
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  // --- AI-extracted fields ---
  professionalSummary: {
    type: String,
    default: ''
  },
  experienceHighlights: {
    type: [String],
    default: []
  },
  technologyTags: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('MentorProfile', mentorProfileSchema);
