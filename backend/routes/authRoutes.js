const express = require('express');
const {
  register,
  login,
  getMe,
  updateProfile,
  toggleBookmark,
  getBookmarks,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateRegister,
  validateLogin,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/me', protect, getMe);
router.patch('/profile', protect, updateProfile);
router.get('/bookmarks', protect, getBookmarks);
router.post('/bookmarks/:itemId', protect, toggleBookmark);

module.exports = router;
