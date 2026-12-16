const express = require('express');
const {
  getAdminOverview,
  getAllUsers,
  updateUserRole,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);
router.get('/overview', getAdminOverview);
router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);

module.exports = router;
