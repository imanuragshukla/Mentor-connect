const express = require('express');
const {
  getAllMentors,
  updateMentorStatus,
  getAllStudents,
  getAllBookings,
  getAnalytics
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes here are protected and require Admin role
router.use(protect);
router.use(authorize('Admin'));

// Analytics
router.get('/analytics', getAnalytics);

// Mentor management
router.get('/mentors', getAllMentors);
router.put('/mentors/:id/status', updateMentorStatus);

// Student management
router.get('/students', getAllStudents);

// Booking management
router.get('/bookings', getAllBookings);

module.exports = router;
