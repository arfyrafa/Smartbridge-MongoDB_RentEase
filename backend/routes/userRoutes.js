const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const authMiddleware = require('../middlewares/authMiddleware');
const { roleMiddleware } = require('../middlewares/roleMiddleware');
const {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  createBooking,
  getRenterBookings,
  cancelRenterBooking,
} = require('../controllers/userController');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
    data: null,
  },
});

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 100 }),
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('type').isIn(['renter', 'owner']).withMessage('User type must be renter or owner'),
  ],
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  login
);

router.post(
  '/forgot-password',
  authLimiter,
  [body('email').isEmail().withMessage('Valid email is required').normalizeEmail()],
  forgotPassword
);

router.post(
  '/reset-password/:token',
  authLimiter,
  [body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')],
  resetPassword
);

router.get('/me', authMiddleware, getMe);

router.post(
  '/bookings',
  authMiddleware,
  roleMiddleware('renter'),
  [
    body('propertyId').notEmpty().withMessage('Property ID is required'),
    body('userName').trim().notEmpty().withMessage('Your name is required'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
  ],
  createBooking
);

router.get('/bookings', authMiddleware, roleMiddleware('renter'), getRenterBookings);
router.patch('/bookings/:id/cancel', authMiddleware, roleMiddleware('renter'), cancelRenterBooking);

module.exports = router;
