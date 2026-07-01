const express = require('express');
const { createOrder, verifyPayment, getMyBookings } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getMyBookings);

router.post('/create-order', createOrder);
router.post('/verify-payment', verifyPayment);

module.exports = router;
