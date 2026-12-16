const User = require('../models/User');
const Item = require('../models/Item');
const generateToken = require('../utils/generateToken');

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      phone: phone ? String(phone).trim() : '',
    });

    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id, user.role);

    return res.json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 */
async function getMe(req, res) {
  return res.json({ user: req.user });
}

/**
 * PATCH /api/auth/profile
 */
async function updateProfile(req, res, next) {
  try {
    const { name, phone } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (String(name).trim().length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters' });
      }
      updates.name = String(name).trim();
    }
    if (phone !== undefined) {
      updates.phone = String(phone).trim();
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/bookmarks/:itemId
 */
async function toggleBookmark(req, res, next) {
  try {
    const { itemId } = req.params;
    const itemExists = await Item.exists({ _id: itemId });
    if (!itemExists) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const user = await User.findById(req.user._id);
    const existsIndex = user.bookmarks.findIndex((id) => String(id) === String(itemId));

    let bookmarked;
    if (existsIndex >= 0) {
      user.bookmarks.splice(existsIndex, 1);
      bookmarked = false;
    } else {
      user.bookmarks.push(itemId);
      bookmarked = true;
    }

    await user.save();

    return res.json({
      bookmarked,
      bookmarks: user.bookmarks,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/bookmarks
 */
async function getBookmarks(req, res, next) {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      populate: { path: 'userId', select: 'name avatarColor' },
      options: { sort: { createdAt: -1 } },
    });

    const items = (user?.bookmarks || []).filter(Boolean);
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  toggleBookmark,
  getBookmarks,
};
