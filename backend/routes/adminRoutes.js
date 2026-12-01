const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { roleMiddleware } = require('../middlewares/roleMiddleware');
const {
  getAllUsers,
  toggleGrantOwner,
  deleteUser,
  getAllProperties,
  deletePropertyAdmin,
  getAllBookings,
  getAdminStats,
} = require('../controllers/adminController');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('admin'));

router.get('/users', getAllUsers);
router.patch('/users/:id/grant', toggleGrantOwner);
router.delete('/users/:id', deleteUser);

router.get('/properties', getAllProperties);
router.delete('/properties/:id', deletePropertyAdmin);

router.get('/bookings', getAllBookings);
router.get('/stats', getAdminStats);

module.exports = router;
