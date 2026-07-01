const express = require('express');
const {
  getMentorProfile,
  upsertMentorProfile,
  getApprovedMentors,
  getMentorById
} = require('../controllers/mentorController');
const { aiExtractProfile } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// Public routes
router.get('/', getApprovedMentors);

// Protected routes (Mentors only)
router.get('/profile', protect, authorize('Mentor'), getMentorProfile);
router.post('/profile', protect, authorize('Mentor'), upload.fields([{ name: 'resume', maxCount: 1 }, { name: 'profilePicture', maxCount: 1 }]), upsertMentorProfile);
router.post('/ai-extract', protect, authorize('Mentor'), aiExtractProfile);

// Public route for single mentor
router.get('/:id', getMentorById);

module.exports = router;
