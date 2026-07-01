const Booking = require('../models/Booking');
const MentorProfile = require('../models/MentorProfile');
const User = require('../models/User');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const sendEmail = require('../utils/sendEmail');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'dummy_key_id',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_key_secret',
});

// @desc    Create new booking and Razorpay order
// @route   POST /api/bookings/create-order
// @access  Private (Student)
exports.createOrder = async (req, res, next) => {
  try {
    const { mentorId, date, time } = req.body;

    const mentorProfile = await MentorProfile.findById(mentorId).populate('user');
    if (!mentorProfile) {
      return res.status(404).json({ success: false, message: 'Mentor not found' });
    }

    const amount = mentorProfile.hourlyPrice;

    // Create booking as Pending
    const booking = await Booking.create({
      student: req.user.id,
      mentor: mentorId,
      date,
      time,
      amount,
      status: 'Pending'
    });

    // Create Razorpay order
    const options = {
      amount: amount * 100, // amount in smallest currency unit (paise)
      currency: "USD", // Assuming USD for now, can be INR
      receipt: `receipt_${booking._id}`,
    };

    try {
      const order = await razorpay.orders.create(options);
      res.status(200).json({
        success: true,
        data: {
          bookingId: booking._id,
          order,
          amount,
          mentorName: mentorProfile.user.name
        }
      });
    } catch (razorpayError) {
      // If Razorpay keys are dummy, mock the order for development
      console.log('Razorpay order creation failed, likely using dummy keys. Mocking order for development.', razorpayError);
      res.status(200).json({
        success: true,
        data: {
          bookingId: booking._id,
          order: { id: `order_mock_${Date.now()}`, amount: amount * 100, currency: 'USD' },
          amount,
          mentorName: mentorProfile.user.name,
          mock: true
        }
      });
    }

  } catch (error) {
    next(error);
  }
};

// @desc    Verify payment and confirm booking
// @route   POST /api/bookings/verify-payment
// @access  Private (Student)
exports.verifyPayment = async (req, res, next) => {
  try {
    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature, isMock } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate('student', 'name email')
      .populate({
        path: 'mentor',
        populate: { path: 'user', select: 'name email' }
      });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify signature if not mocked
    if (!isMock) {
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'dummy_key_secret')
        .update(body.toString())
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ success: false, message: 'Invalid payment signature' });
      }
    }

    const meetingRoomId = uuidv4();

    // Update booking
    booking.status = 'Confirmed';
    booking.meetingRoomId = meetingRoomId;
    booking.paymentInfo = {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature || 'mock_signature'
    };
    await booking.save();

    // Send Emails
    const sessionDetails = `Date: ${booking.date}\nTime: ${booking.time}\nMeeting Link: http://localhost:5173/meeting/${meetingRoomId}`;

    await sendEmail({
      email: booking.student.email,
      subject: 'Session Confirmed!',
      message: `Hi ${booking.student.name},\n\nYour session with ${booking.mentor.user.name} is confirmed.\n\n${sessionDetails}\n\nThanks,\nMentorConnect`,
    });

    await sendEmail({
      email: booking.mentor.user.email,
      subject: 'New Session Booked!',
      message: `Hi ${booking.mentor.user.name},\n\nA new session has been booked by ${booking.student.name}.\n\n${sessionDetails}\n\nThanks,\nMentorConnect`,
    });

    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming and past bookings for logged in user
// @route   GET /api/bookings
// @access  Private
exports.getMyBookings = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'Student') {
      query.student = req.user.id;
    } else if (req.user.role === 'Mentor') {
      const mentorProfile = await MentorProfile.findOne({ user: req.user.id });
      if (!mentorProfile) {
        return res.status(200).json({ success: true, count: 0, data: [] });
      }
      query.mentor = mentorProfile._id;
    } else {
      // Admin sees all? For now restrict to user's bookings or all if admin wants it. Let's just return all for admin
    }

    const bookings = await Booking.find(query)
      .populate('student', 'name email profilePicture')
      .populate({
        path: 'mentor',
        populate: { path: 'user', select: 'name email profilePicture' }
      })
      .sort({ date: 1, time: 1 });

    res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    next(error);
  }
};
