const User = require('../models/UserSchema');
const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

/**
 * GET /api/admin/users (Admin)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      message: 'All users fetched successfully',
      data: users,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/admin/users/:id/grant (Admin)
 */
const toggleGrantOwner = async (req, res, next) => {
  try {
    const { granted } = req.body;
    if (typeof granted !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Field "granted" must be a boolean',
        data: null,
      });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    if (user.type !== 'owner') {
      return res.status(400).json({
        success: false,
        message: 'Grant status can only be modified for owner accounts',
        data: null,
      });
    }

    user.granted = granted;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `Owner account ${granted ? 'granted' : 'ungranted'} successfully`,
      data: user,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/admin/users/:id (Admin)
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    if (user.type === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin accounts',
        data: null,
      });
    }

    if (user.type === 'owner') {
      const ownerProperties = await Property.find({ ownerId: user._id }).select('_id');
      const propIds = ownerProperties.map((p) => p._id);
      if (propIds.length > 0) {
        await Booking.updateMany(
          { propertyId: { $in: propIds }, bookingStatus: 'pending' },
          { $set: { bookingStatus: 'cancelled' } }
        );
        await Property.deleteMany({ ownerId: user._id });
      }
    } else if (user.type === 'renter') {
      await Booking.updateMany(
        { userId: user._id, bookingStatus: 'pending' },
        { $set: { bookingStatus: 'cancelled' } }
      );
    }

    await user.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'User removed successfully',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/admin/properties (Admin)
 */
const getAllProperties = async (req, res, next) => {
  try {
    const properties = await Property.find()
      .populate('ownerId', 'name email granted')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: 'All properties fetched successfully',
      data: properties,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/admin/properties/:id (Admin)
 */
const deletePropertyAdmin = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
        data: null,
      });
    }

    await Booking.updateMany(
      { propertyId: property._id, bookingStatus: 'pending' },
      { $set: { bookingStatus: 'cancelled' } }
    );

    await property.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Property deleted successfully',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/admin/bookings (Admin)
 */
const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('propertyId', 'propertyAddress propertyType propertyAdType propertyAmt')
      .populate('ownerId', 'name email')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: 'All bookings fetched successfully',
      data: bookings,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/admin/stats (Admin)
 */
const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalRenters,
      totalOwners,
      pendingOwners,
      totalProperties,
      availableProperties,
      totalBookings,
      pendingBookings,
      bookedBookings,
      cancelledBookings,
    ] = await Promise.all([
      User.countDocuments({ type: { $ne: 'admin' } }),
      User.countDocuments({ type: 'renter' }),
      User.countDocuments({ type: 'owner' }),
      User.countDocuments({ type: 'owner', granted: false }),
      Property.countDocuments(),
      Property.countDocuments({ isAvailable: true }),
      Booking.countDocuments(),
      Booking.countDocuments({ bookingStatus: 'pending' }),
      Booking.countDocuments({ bookingStatus: 'booked' }),
      Booking.countDocuments({ bookingStatus: 'cancelled' }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Admin stats fetched successfully',
      data: {
        users: {
          total: totalUsers,
          renters: totalRenters,
          owners: totalOwners,
          pendingOwners,
        },
        properties: {
          total: totalProperties,
          available: availableProperties,
          unavailable: totalProperties - availableProperties,
        },
        bookings: {
          total: totalBookings,
          pending: pendingBookings,
          booked: bookedBookings,
          cancelled: cancelledBookings,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getAllUsers,
  toggleGrantOwner,
  deleteUser,
  getAllProperties,
  deletePropertyAdmin,
  getAllBookings,
  getAdminStats,
};
