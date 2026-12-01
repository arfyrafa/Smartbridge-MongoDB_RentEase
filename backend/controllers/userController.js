const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/UserSchema');
const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  type: user.type,
  granted: user.granted,
  phone: user.phone || '',
  createdAt: user.createdAt,
});

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: errors.array().map((e) => e.msg).join('; '),
      data: null,
    });
    return false;
  }
  return true;
};

/**
 * POST /api/user/register (Public)
 */
const register = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { name, email, password, type, phone } = req.body;
    const normalizedEmail = String(email).toLowerCase().trim();

    if (!['renter', 'owner'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'User type must be either renter or owner',
        data: null,
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered',
        data: null,
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
      type,
      granted: type === 'renter',
      phone: phone ? String(phone).trim() : '',
    });

    const token = signToken(user._id);

    return res.status(201).json({
      success: true,
      message:
        type === 'owner'
          ? 'Registration successful. Your owner account is pending admin approval.'
          : 'Registration successful.',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/user/login (Public)
 */
const login = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { email, password } = req.body;
    const normalizedEmail = String(email).toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/user/me (Auth)
 */
const getMe = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      message: 'User profile fetched',
      data: sanitizeUser(req.user),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/user/forgot-password (Public)
 */
const forgotPassword = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const normalizedEmail = String(req.body.email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If that email is registered, a password reset link has been generated.',
        data: null,
      });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetToken = hashedToken;
    user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetLink = `${clientUrl}/reset-password/${rawToken}`;
    console.log(`[Password Reset] User: ${user.email} | Link: ${resetLink}`);

    return res.status(200).json({
      success: true,
      message: 'Password reset link generated. Check server console in development mode.',
      data: process.env.NODE_ENV === 'production' ? null : { resetToken: rawToken, resetLink },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/user/reset-password/:token (Public)
 */
const resetPassword = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const hashedToken = crypto
      .createHash('sha256')
      .update(String(req.params.token))
      .digest('hex');

    const user = await User.findOne({
      resetToken: hashedToken,
      resetTokenExpires: { $gt: new Date() },
    }).select('+resetToken +resetTokenExpires +password');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Reset token is invalid or has expired',
        data: null,
      });
    }

    user.password = String(req.body.password);
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You can now log in.',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/properties (Public)
 * Supports search, adType, propertyType, minPrice, maxPrice, available, page, limit, sort.
 */
const getPublicProperties = async (req, res, next) => {
  try {
    const {
      search,
      adType,
      propertyType,
      minPrice,
      maxPrice,
      available,
      page = 1,
      limit = 12,
      sort = 'newest',
    } = req.query;

    const filter = {};

    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.propertyAddress = { $regex: escaped, $options: 'i' };
    }

    if (adType && ['rent', 'sale'].includes(adType)) {
      filter.propertyAdType = adType;
    }

    if (propertyType && ['residential', 'commercial'].includes(propertyType)) {
      filter.propertyType = propertyType;
    }

    if (available === 'true' || available === 'false') {
      filter.isAvailable = available === 'true';
    }

    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (!Number.isNaN(min) && min >= 0) {
        filter.propertyAmt = { ...filter.propertyAmt, $gte: min };
      }
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (!Number.isNaN(max) && max >= 0) {
        filter.propertyAmt = { ...filter.propertyAmt, $lte: max };
      }
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { propertyAmt: 1, createdAt: -1 };
    if (sort === 'price_desc') sortOption = { propertyAmt: -1, createdAt: -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .select('-ownerContact')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Property.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Properties fetched successfully',
      data: {
        properties,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum) || 1,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/properties/:id (Auth)
 * Returns full property details including ownerContact.
 */
const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).lean();
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Property details fetched',
      data: property,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/user/bookings (Renter)
 */
const createBooking = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const { propertyId, userName, phone, startDate, endDate } = req.body;
    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
        data: null,
      });
    }

    if (!property.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'This property is currently not available for booking',
        data: null,
      });
    }

    const existingActive = await Booking.findOne({
      userId: req.user._id,
      propertyId: property._id,
      bookingStatus: { $in: ['pending', 'booked'] },
    });

    if (existingActive) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active booking for this property',
        data: null,
      });
    }

    const booking = await Booking.create({
      propertyId: property._id,
      ownerId: property.ownerId,
      userId: req.user._id,
      userName: String(userName).trim(),
      phone: String(phone).trim(),
      bookingStatus: 'pending',
      ...(startDate ? { startDate: new Date(startDate) } : {}),
      ...(endDate ? { endDate: new Date(endDate) } : {}),
    });

    return res.status(201).json({
      success: true,
      message: 'Booking request submitted successfully',
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/user/bookings (Renter)
 */
const getRenterBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate(
        'propertyId',
        'propertyAddress propertyType propertyAdType propertyAmt propertyImages isAvailable ownerName ownerContact'
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: 'Your bookings fetched successfully',
      data: bookings,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/user/bookings/:id/cancel (Renter)
 */
const cancelRenterBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        data: null,
      });
    }

    if (booking.bookingStatus !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending bookings can be cancelled by the renter',
        data: null,
      });
    }

    booking.bookingStatus = 'cancelled';
    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  getPublicProperties,
  getPropertyById,
  createBooking,
  getRenterBookings,
  cancelRenterBooking,
};
