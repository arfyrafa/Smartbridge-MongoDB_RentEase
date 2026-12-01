const express = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../middlewares/authMiddleware');
const { roleMiddleware, requireGrantedOwner } = require('../middlewares/roleMiddleware');
const upload = require('../middlewares/upload');
const {
  createProperty,
  getOwnerProperties,
  updateProperty,
  deleteProperty,
  toggleAvailability,
  getOwnerBookings,
  updateBookingStatus,
} = require('../controllers/ownerController');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('owner'));

const propertyValidation = [
  body('propertyType')
    .isIn(['residential', 'commercial'])
    .withMessage('Property type must be residential or commercial'),
  body('propertyAdType')
    .isIn(['rent', 'sale'])
    .withMessage('Ad type must be rent or sale'),
  body('propertyAddress').trim().notEmpty().withMessage('Property address is required'),
  body('ownerContact').trim().notEmpty().withMessage('Owner contact is required'),
  body('propertyAmt')
    .isFloat({ min: 0 })
    .withMessage('Property amount must be a non-negative number'),
];

router.post(
  '/properties',
  requireGrantedOwner,
  upload.array('propertyImages', 10),
  propertyValidation,
  createProperty
);

router.get('/properties', getOwnerProperties);

router.put(
  '/properties/:id',
  requireGrantedOwner,
  upload.array('propertyImages', 10),
  [
    body('propertyType')
      .optional()
      .isIn(['residential', 'commercial'])
      .withMessage('Property type must be residential or commercial'),
    body('propertyAdType')
      .optional()
      .isIn(['rent', 'sale'])
      .withMessage('Ad type must be rent or sale'),
    body('propertyAmt')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Property amount must be a non-negative number'),
  ],
  updateProperty
);

router.delete('/properties/:id', requireGrantedOwner, deleteProperty);
router.patch('/properties/:id/availability', requireGrantedOwner, toggleAvailability);

router.get('/bookings', getOwnerBookings);
router.patch('/bookings/:id/status', requireGrantedOwner, updateBookingStatus);

module.exports = router;
