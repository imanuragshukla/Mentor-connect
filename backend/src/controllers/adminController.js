const MentorProfile = require('../models/MentorProfile');
const User = require('../models/User');
const Booking = require('../models/Booking');

// ============================================================
// MENTOR MANAGEMENT
// ============================================================

/**
 * @desc    Get all mentors with pagination, search, and filtering
 * @route   GET /api/admin/mentors
 * @access  Private (Admin)
 */
exports.getAllMentors = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const status = req.query.status; // 'approved', 'pending', or undefined for all

    // Build filter
    let filter = {};
    if (status === 'approved') filter.isApproved = true;
    if (status === 'pending') filter.isApproved = false;

    // Get mentors with populated user data
    let mentors = await MentorProfile.find(filter)
      .populate('user', 'name email profilePicture role')
      .sort({ createdAt: -1 });

    // Apply search filter on populated user name/email
    if (search) {
      const searchLower = search.toLowerCase();
      mentors = mentors.filter(m =>
        m.user?.name?.toLowerCase().includes(searchLower) ||
        m.user?.email?.toLowerCase().includes(searchLower) ||
        m.skills.some(s => s.toLowerCase().includes(searchLower))
      );
    }

    const total = mentors.length;
    const paginatedMentors = mentors.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      count: paginatedMentors.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: paginatedMentors
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update mentor approval status
 * @route   PUT /api/admin/mentors/:id/status
 * @access  Private (Admin)
 */
exports.updateMentorStatus = async (req, res, next) => {
  try {
    const { isApproved } = req.body;

    const profile = await MentorProfile.findByIdAndUpdate(
      req.params.id,
      { isApproved },
      { new: true, runValidators: true }
    ).populate('user', 'name email profilePicture');

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Mentor profile not found' });
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// STUDENT MANAGEMENT
// ============================================================

/**
 * @desc    Get all students with pagination and search
 * @route   GET /api/admin/students
 * @access  Private (Admin)
 */
exports.getAllStudents = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    let filter = { role: 'Student' };

    // Search by name or email
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(filter);
    const students = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: students.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// BOOKING MANAGEMENT
// ============================================================

/**
 * @desc    Get all bookings with pagination, search, and filtering
 * @route   GET /api/admin/bookings
 * @access  Private (Admin)
 */
exports.getAllBookings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status; // Pending, Confirmed, Completed, Cancelled
    const search = req.query.search || '';

    let filter = {};
    if (status) filter.status = status;

    // Get bookings with populated data
    let bookings = await Booking.find(filter)
      .populate('student', 'name email profilePicture')
      .populate({
        path: 'mentor',
        populate: { path: 'user', select: 'name email profilePicture' }
      })
      .sort({ createdAt: -1 });

    // Apply search on populated fields
    if (search) {
      const searchLower = search.toLowerCase();
      bookings = bookings.filter(b =>
        b.student?.name?.toLowerCase().includes(searchLower) ||
        b.student?.email?.toLowerCase().includes(searchLower) ||
        b.mentor?.user?.name?.toLowerCase().includes(searchLower)
      );
    }

    const total = bookings.length;
    const paginatedBookings = bookings.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      count: paginatedBookings.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: paginatedBookings
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// ANALYTICS & DASHBOARD
// ============================================================

/**
 * @desc    Get platform analytics (revenue, counts, breakdowns)
 * @route   GET /api/admin/analytics
 * @access  Private (Admin)
 */
exports.getAnalytics = async (req, res, next) => {
  try {
    // Total counts
    const totalStudents = await User.countDocuments({ role: 'Student' });
    const totalMentors = await MentorProfile.countDocuments();
    const approvedMentors = await MentorProfile.countDocuments({ isApproved: true });
    const pendingMentors = await MentorProfile.countDocuments({ isApproved: false });
    const totalBookings = await Booking.countDocuments();

    // Revenue aggregation (only from confirmed/completed bookings)
    const revenueResult = await Booking.aggregate([
      { $match: { status: { $in: ['Confirmed', 'Completed'] } } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
    ]);
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    // Booking status breakdown
    const statusBreakdown = await Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Monthly revenue for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Booking.aggregate([
      {
        $match: {
          status: { $in: ['Confirmed', 'Completed'] },
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Recent bookings (last 5)
    const recentBookings = await Booking.find()
      .populate('student', 'name email')
      .populate({
        path: 'mentor',
        populate: { path: 'user', select: 'name email' }
      })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalMentors,
        approvedMentors,
        pendingMentors,
        totalBookings,
        totalRevenue,
        statusBreakdown: statusBreakdown.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        monthlyRevenue,
        recentBookings
      }
    });
  } catch (error) {
    next(error);
  }
};
