const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    ownerName: {
      type: String,
      required: true,
      trim: true,
    },
    propertyType: {
      type: String,
      enum: ['residential', 'commercial'],
      required: [true, 'Property type is required'],
    },
    propertyAdType: {
      type: String,
      enum: ['rent', 'sale'],
      required: [true, 'Property ad type is required'],
    },
    propertyAddress: {
      type: String,
      required: [true, 'Property address is required'],
      trim: true,
    },
    ownerContact: {
      type: String,
      required: [true, 'Owner contact is required'],
      trim: true,
    },
    propertyAmt: {
      type: Number,
      required: [true, 'Property amount is required'],
      min: [0, 'Property amount cannot be negative'],
      index: true,
    },
    propertyImages: {
      type: [String],
      default: [],
    },
    additionalInfo: {
      type: String,
      trim: true,
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    strict: true,
  }
);

propertySchema.index({ propertyAddress: 'text' });

module.exports = mongoose.model('Property', propertySchema);
