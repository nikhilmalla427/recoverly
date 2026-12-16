const User = require('../models/User');
const Item = require('../models/Item');
const Message = require('../models/Message');

/**
 * GET /api/admin/overview
 */
async function getAdminOverview(_req, res, next) {
  try {
    const [
      totalUsers,
      totalItems,
      openItems,
      resolvedItems,
      lostItems,
      foundItems,
      totalMessages,
      recentItems,
    ] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ status: 'open' }),
      Item.countDocuments({ status: 'resolved' }),
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
      Message.countDocuments(),
      Item.find()
        .populate('userId', 'name email avatarColor')
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
    ]);

    return res.json({
      stats: {
        totalUsers,
        totalItems,
        openItems,
        resolvedItems,
        lostItems,
        foundItems,
        totalMessages,
        recoveryRate: totalItems ? Math.round((resolvedItems / totalItems) * 100) : 0,
      },
      recentItems,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/admin/users
 */
async function getAllUsers(_req, res, next) {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ users });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/admin/users/:id/role
 */
async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    if (String(req.params.id) === String(req.user._id) && role !== 'admin') {
      return res.status(400).json({ message: 'You cannot demote yourself' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAdminOverview,
  getAllUsers,
  updateUserRole,
};
