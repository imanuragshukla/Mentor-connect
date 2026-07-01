const MentorProfile = require('../models/MentorProfile');
const User = require('../models/User');

// @desc    Get current mentor profile
// @route   GET /api/mentors/profile
// @access  Private (Mentor)
exports.getMentorProfile = async (req, res, next) => {
  try {
    const profile = await MentorProfile.findOne({ user: req.user.id }).populate('user', 'name email profilePicture');

    if (!profile) {
      return res.status(200).json({ success: true, data: null, message: 'Profile not found' });
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or update mentor profile
// @route   POST /api/mentors/profile
// @access  Private (Mentor)
exports.upsertMentorProfile = async (req, res, next) => {
  try {
    const {
      bio,
      skills,
      experience,
      languages,
      hourlyPrice,
      availability,
      linkedinUrl,
      professionalSummary,
      experienceHighlights,
      technologyTags,
    } = req.body;

    // Handle files if uploaded
    let resumeUrl = undefined;
    let profilePictureUrl = undefined;
    
    if (req.files) {
      if (req.files.resume) {
        resumeUrl = `/uploads/${req.files.resume[0].filename}`;
      }
      if (req.files.profilePicture) {
        profilePictureUrl = `/uploads/${req.files.profilePicture[0].filename}`;
      }
    }

    // Update User profile picture if provided
    if (profilePictureUrl) {
      await User.findByIdAndUpdate(req.user.id, { profilePicture: profilePictureUrl });
    }

    // Parse array fields if they come as strings (e.g., from FormData)
    const parsedSkills = typeof skills === 'string' ? skills.split(',').map(s => s.trim()) : skills;
    const parsedLanguages = typeof languages === 'string' ? languages.split(',').map(l => l.trim()) : languages;
    const parsedAvailability = typeof availability === 'string' ? availability.split(',').map(a => a.trim()) : availability;

    const profileFields = {
      user: req.user.id,
      bio,
      skills: parsedSkills,
      experience,
      languages: parsedLanguages,
      hourlyPrice,
      availability: parsedAvailability,
      linkedinUrl,
    };

    // Add AI fields if provided
    if (professionalSummary !== undefined) profileFields.professionalSummary = professionalSummary;
    if (experienceHighlights !== undefined) {
      profileFields.experienceHighlights = typeof experienceHighlights === 'string'
        ? JSON.parse(experienceHighlights) : experienceHighlights;
    }
    if (technologyTags !== undefined) {
      profileFields.technologyTags = typeof technologyTags === 'string'
        ? JSON.parse(technologyTags) : technologyTags;
    }

    if (resumeUrl) profileFields.resumeUrl = resumeUrl;

    let profile = await MentorProfile.findOne({ user: req.user.id });

    if (profile) {
      // Update
      profile = await MentorProfile.findOneAndUpdate(
        { user: req.user.id },
        { $set: profileFields },
        { new: true, runValidators: true }
      ).populate('user', 'name email profilePicture');
      
      return res.status(200).json({ success: true, data: profile });
    }

    // Create
    profile = await MentorProfile.create(profileFields);
    profile = await profile.populate('user', 'name email profilePicture');

    res.status(201).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all approved mentors with pagination, search, and filtering
// @route   GET /api/mentors
// @access  Public
exports.getApprovedMentors = async (req, res, next) => {
  try {
    const { skills, experience, maxPrice, rating, search } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    let query = { isApproved: true };

    if (skills) {
      query.skills = { $in: skills.split(',').map(s => s.trim()) };
    }
    if (experience) {
      query.experience = { $gte: Number(experience) };
    }
    if (maxPrice) {
      query.hourlyPrice = { $lte: Number(maxPrice) };
    }
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // Get mentors
    let mentors = await MentorProfile.find(query)
      .populate('user', 'name email profilePicture')
      .sort({ rating: -1, createdAt: -1 });

    // Text search on populated fields (name, bio, skills)
    if (search) {
      const searchLower = search.toLowerCase();
      mentors = mentors.filter(m =>
        m.user?.name?.toLowerCase().includes(searchLower) ||
        m.bio?.toLowerCase().includes(searchLower) ||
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

// @desc    Get single mentor by ID
// @route   GET /api/mentors/:id
// @access  Public
exports.getMentorById = async (req, res, next) => {
  try {
    const profile = await MentorProfile.findById(req.params.id).populate('user', 'name email profilePicture');

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Mentor not found' });
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};
