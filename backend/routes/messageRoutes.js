const express = require('express');
const {
  sendMessage,
  getMyMessages,
  markMessageRead,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');
const { validateMessagePayload } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getMyMessages);
router.post('/', validateMessagePayload, sendMessage);
router.patch('/:id/read', markMessageRead);

module.exports = router;
