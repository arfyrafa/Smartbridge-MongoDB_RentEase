const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    userName: {
      type: String,
      required: [true, 'Renter name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    bookingStatus: {
      type: String,
      enum: ['pending', 'booked', 'cancelled'],
      default: 'pending',
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
    strict: true,
  }
);

// Prevent duplicate active (pending/booked) bookings by the same renter for the same property
bookingSchema.index(
  { userId: 1, propertyId: 1 },
  {
    unique: true,
    partialFilterExpression: { bookingStatus: { $in: ['pending', 'booked'] } },
  }
);

module.exports = mongoose.model('Booking', bookingSchema);
