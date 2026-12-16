const express = require('express');
const {
  getItems,
  getItemStats,
  getMyItems,
  getMyMatches,
  getItemById,
  getItemMatches,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { validateItemPayload } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/stats', getItemStats);
router.get('/my', protect, getMyItems);
router.get('/my-matches', protect, getMyMatches);
router.get('/', optionalProtect, getItems);
router.post(
  '/',
  protect,
  upload.single('image'),
  validateItemPayload(false),
  createItem
);
router.get('/:id/matches', optionalProtect, getItemMatches);
router.get('/:id', optionalProtect, getItemById);
router.put(
  '/:id',
  protect,
  upload.single('image'),
  validateItemPayload(true),
  updateItem
);
router.delete('/:id', protect, deleteItem);

module.exports = router;
