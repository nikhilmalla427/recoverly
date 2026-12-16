const fs = require('fs');
const path = require('path');
const Item = require('../models/Item');
const Message = require('../models/Message');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { persistUploadedImage } = require('../middleware/uploadMiddleware');
const { findTopMatches } = require('../utils/matchEngine');

/**
 * Redacts direct contact details when a poster chooses anonymous or in-app only contact.
 */
function sanitizeItemContact(itemObj, viewer) {
  const isOwner = viewer && String(viewer._id) === String(itemObj.userId?._id || itemObj.userId);
  const isAdmin = viewer && viewer.role === 'admin';

  if (isOwner || isAdmin) {
    return itemObj;
  }

  const sanitized = { ...itemObj };
  if (sanitized.isAnonymous && sanitized.userId && typeof sanitized.userId === 'object') {
    sanitized.userId = {
      _id: sanitized.userId._id,
      name: 'Anonymous Poster',
      avatarColor: sanitized.userId.avatarColor || '#64748B',
    };
  }
  if (sanitized.contactPreference === 'in-app' || sanitized.isAnonymous) {
    sanitized.contactInfo = '';
  }
  return sanitized;
}

/**
 * Escapes special regex characters in user query strings.
 */
function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/items
 */
async function getItems(req, res, next) {
  try {
    const {
      q = '',
      type = '',
      category = '',
      location = '',
      status = 'open',
      dateFrom = '',
      dateTo = '',
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (type && ['lost', 'found'].includes(type)) {
      filter.type = type;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (status && status !== 'all' && ['open', 'resolved'].includes(status)) {
      filter.status = status;
    }
    if (location.trim()) {
      filter.location = { $regex: escapeRegex(location.trim()), $options: 'i' };
    }
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }
    if (q.trim()) {
      const regex = new RegExp(escapeRegex(q.trim()), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { location: regex },
        { category: regex },
        { tags: regex },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(48, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const sortOrder =
      sort === 'oldest'
        ? { createdAt: 1 }
        : sort === 'date_desc'
          ? { date: -1, createdAt: -1 }
          : { createdAt: -1 };

    const [items, totalItems] = await Promise.all([
      Item.find(filter)
        .populate('userId', 'name avatarColor')
        .sort(sortOrder)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Item.countDocuments(filter),
    ]);

    const safeItems = items.map((item) => sanitizeItemContact(item, req.user));

    return res.json({
      items: safeItems,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / limitNum)),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/items/stats
 */
async function getItemStats(_req, res, next) {
  try {
    const [totalLost, totalFound, resolvedCount, openCount] = await Promise.all([
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'resolved' }),
      Item.countDocuments({ status: 'open' }),
    ]);

    return res.json({
      totalLost,
      totalFound,
      resolvedCount,
      openCount,
      totalItems: totalLost + totalFound,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/items/my
 */
async function getMyItems(req, res, next) {
  try {
    const { type, status } = req.query;
    const filter = { userId: req.user._id };
    if (type && ['lost', 'found'].includes(type)) filter.type = type;
    if (status && ['open', 'resolved'].includes(status)) filter.status = status;

    const items = await Item.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ items });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/items/my-matches
 * Computes possible matches for all of the authenticated user's open items.
 */
async function getMyMatches(req, res, next) {
  try {
    const myOpenItems = await Item.find({
      userId: req.user._id,
      status: 'open',
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    if (!myOpenItems.length) {
      return res.json({ groups: [] });
    }

    const candidateItems = await Item.find({
      userId: { $ne: req.user._id },
      status: 'open',
    })
      .populate('userId', 'name avatarColor')
      .sort({ createdAt: -1 })
      .limit(250)
      .lean();

    const groups = myOpenItems
      .map((source) => {
        const oppositeType = source.type === 'lost' ? 'found' : 'lost';
        const oppositeCandidates = candidateItems.filter(
          (c) => c.type === oppositeType
        );
        const matches = findTopMatches(source, oppositeCandidates, {
          minScore: 30,
          limit: 4,
        }).map((m) => ({
          ...m,
          item: sanitizeItemContact(m.item, req.user),
        }));

        return {
          sourceItem: source,
          matches,
        };
      })
      .filter((group) => group.matches.length > 0);

    return res.json({ groups });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/items/:id
 */
async function getItemById(req, res, next) {
  try {
    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate('userId', 'name avatarColor createdAt')
      .lean();

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    return res.json({ item: sanitizeItemContact(item, req.user) });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/items/:id/matches
 */
async function getItemMatches(req, res, next) {
  try {
    const sourceItem = await Item.findById(req.params.id).lean();
    if (!sourceItem) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const oppositeType = sourceItem.type === 'lost' ? 'found' : 'lost';
    const candidates = await Item.find({
      _id: { $ne: sourceItem._id },
      type: oppositeType,
      status: 'open',
    })
      .populate('userId', 'name avatarColor')
      .sort({ createdAt: -1 })
      .limit(250)
      .lean();

    const matches = findTopMatches(sourceItem, candidates, {
      minScore: 25,
      limit: 6,
    }).map((entry) => ({
      ...entry,
      item: sanitizeItemContact(entry.item, req.user),
    }));

    return res.json({ matches });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/items
 */
async function createItem(req, res, next) {
  try {
    const {
      title,
      description,
      category,
      type,
      location,
      date,
      contactInfo = '',
      contactPreference = 'in-app',
      isAnonymous = false,
      identifyingHint = '',
      reward = '',
      tags,
      imageUrl = '',
    } = req.body;

    let finalImage = imageUrl ? String(imageUrl).trim() : '';
    let imagePublicId = '';

    if (req.file) {
      const uploaded = await persistUploadedImage(req.file);
      finalImage = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const parsedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean)
      : typeof tags === 'string' && tags.trim()
        ? tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

    const item = await Item.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category,
      type,
      location: String(location).trim(),
      date: new Date(date),
      image: finalImage,
      imagePublicId,
      contactInfo: String(contactInfo).trim(),
      contactPreference,
      isAnonymous: isAnonymous === true || isAnonymous === 'true',
      identifyingHint: String(identifyingHint).trim(),
      reward: String(reward).trim(),
      tags: parsedTags.slice(0, 10),
      userId: req.user._id,
    });

    const populated = await Item.findById(item._id)
      .populate('userId', 'name avatarColor')
      .lean();

    return res.status(201).json({ item: populated });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/items/:id
 */
async function updateItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const isOwner = String(item.userId) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to edit this listing' });
    }

    const updatableFields = [
      'title',
      'description',
      'category',
      'type',
      'location',
      'date',
      'contactInfo',
      'contactPreference',
      'identifyingHint',
      'reward',
      'status',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        if (field === 'date') {
          item.date = new Date(req.body.date);
        } else {
          item[field] = typeof req.body[field] === 'string'
            ? req.body[field].trim()
            : req.body[field];
        }
      }
    }

    if (req.body.isAnonymous !== undefined) {
      item.isAnonymous = req.body.isAnonymous === true || req.body.isAnonymous === 'true';
    }

    if (req.body.status === 'resolved' && !item.resolvedAt) {
      item.resolvedAt = new Date();
    } else if (req.body.status === 'open') {
      item.resolvedAt = null;
    }

    if (req.body.tags !== undefined) {
      const parsedTags = Array.isArray(req.body.tags)
        ? req.body.tags.map((t) => String(t).trim()).filter(Boolean)
        : String(req.body.tags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
      item.tags = parsedTags.slice(0, 10);
    }

    if (req.file) {
      const uploaded = await persistUploadedImage(req.file);
      item.image = uploaded.url;
      item.imagePublicId = uploaded.publicId;
    } else if (req.body.imageUrl !== undefined) {
      item.image = String(req.body.imageUrl).trim();
    }

    await item.save();

    const populated = await Item.findById(item._id)
      .populate('userId', 'name avatarColor')
      .lean();

    return res.json({ item: populated });
  } catch (error) {
    return next(error);
  }
}

/**
 * Helper to remove uploaded asset from Cloudinary or local /uploads.
 */
async function cleanupItemAsset(item) {
  if (item.imagePublicId && isCloudinaryConfigured) {
    try {
      await cloudinary.uploader.destroy(item.imagePublicId);
    } catch (_err) {
      // Ignore cleanup error
    }
  } else if (item.image && item.image.startsWith('/uploads/')) {
    const filePath = path.resolve(__dirname, '..', item.image.replace(/^\//, ''));
    if (fs.existsSync(filePath)) {
      fs.promises.unlink(filePath).catch(() => {});
    }
  }
}

/**
 * DELETE /api/items/:id
 */
async function deleteItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const isOwner = String(item.userId) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to delete this listing' });
    }

    await Promise.all([
      cleanupItemAsset(item),
      Message.deleteMany({ itemId: item._id }),
      item.deleteOne(),
    ]);

    return res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getItems,
  getItemStats,
  getMyItems,
  getMyMatches,
  getItemById,
  getItemMatches,
  createItem,
  updateItem,
  deleteItem,
};
