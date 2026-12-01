const { validationResult } = require('express-validator');
const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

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
 * POST /api/owner/properties (Owner, granted)
 */
const createProperty = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const {
      propertyType,
      propertyAdType,
      propertyAddress,
      ownerContact,
      propertyAmt,
      additionalInfo,
    } = req.body;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one property image is required',
        data: null,
      });
    }

    const imagePaths = req.files.map((file) => `/uploads/${file.filename}`);

    const property = await Property.create({
      ownerId: req.user._id,
      ownerName: req.user.name,
      propertyType,
      propertyAdType,
      propertyAddress: String(propertyAddress).trim(),
      ownerContact: String(ownerContact).trim(),
      propertyAmt: Number(propertyAmt),
      propertyImages: imagePaths,
      additionalInfo: additionalInfo ? String(additionalInfo).trim() : '',
      isAvailable: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Property added successfully',
      data: property,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/owner/properties (Owner)
 */
const getOwnerProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ ownerId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: 'Owner properties fetched successfully',
      data: properties,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/owner/properties/:id (Owner, granted)
 */
const updateProperty = async (req, res, next) => {
  try {
    if (!handleValidation(req, res)) return;

    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
        data: null,
      });
    }

    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only update your own properties',
        data: null,
      });
    }

    const {
      propertyType,
      propertyAdType,
      propertyAddress,
      ownerContact,
      propertyAmt,
      additionalInfo,
    } = req.body;

    if (propertyType) property.propertyType = propertyType;
    if (propertyAdType) property.propertyAdType = propertyAdType;
    if (propertyAddress) property.propertyAddress = String(propertyAddress).trim();
    if (ownerContact) property.ownerContact = String(ownerContact).trim();
    if (propertyAmt !== undefined) property.propertyAmt = Number(propertyAmt);
    if (additionalInfo !== undefined) property.additionalInfo = String(additionalInfo).trim();

    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => `/uploads/${file.filename}`);
      property.propertyImages = newImages;
    }

    await property.save();

    return res.status(200).json({
      success: true,
      message: 'Property updated successfully',
      data: property,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/owner/properties/:id (Owner, granted)
 */
const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
        data: null,
      });
    }

    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only delete your own properties',
        data: null,
      });
    }

    // Cancel all pending bookings for this property (FR-15)
    await Booking.updateMany(
      { propertyId: property._id, bookingStatus: 'pending' },
      { $set: { bookingStatus: 'cancelled' } }
    );

    await property.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Property deleted and pending bookings cancelled',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/owner/properties/:id/availability (Owner, granted)
 */
const toggleAvailability = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
        data: null,
      });
    }

    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only modify your own properties',
        data: null,
      });
    }

    property.isAvailable =
      typeof req.body.isAvailable === 'boolean' ? req.body.isAvailable : !property.isAvailable;
    await property.save();

    return res.status(200).json({
      success: true,
      message: `Property marked as ${property.isAvailable ? 'Available' : 'Unavailable'}`,
      data: property,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/owner/bookings (Owner)
 */
const getOwnerBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ ownerId: req.user._id })
      .populate('propertyId', 'propertyAddress propertyType propertyAdType propertyAmt isAvailable')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: 'Owner bookings fetched successfully',
      data: bookings,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/owner/bookings/:id/status (Owner, granted)
 */
const updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingStatus } = req.body;
    if (!['pending', 'booked', 'cancelled'].includes(bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking status. Allowed values: pending, booked, cancelled',
        data: null,
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        data: null,
      });
    }

    if (booking.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only manage bookings for your own properties',
        data: null,
      });
    }

    booking.bookingStatus = bookingStatus;
    await booking.save();

    // Sync property availability (FR-25)
    if (bookingStatus === 'booked') {
      await Property.findByIdAndUpdate(booking.propertyId, { $set: { isAvailable: false } });
    } else if (bookingStatus === 'cancelled') {
      await Property.findByIdAndUpdate(booking.propertyId, { $set: { isAvailable: true } });
    }

    return res.status(200).json({
      success: true,
      message: `Booking status updated to ${bookingStatus}`,
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createProperty,
  getOwnerProperties,
  updateProperty,
  deleteProperty,
  toggleAvailability,
  getOwnerBookings,
  updateBookingStatus,
};
