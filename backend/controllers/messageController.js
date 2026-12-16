const nodemailer = require('nodemailer');
const Item = require('../models/Item');
const Message = require('../models/Message');
const User = require('../models/User');
const config = require('../config/env');

/**
 * Sends an optional notification email when SMTP credentials are configured.
 */
async function sendEmailNotification({ to, subject, text }) {
  if (!config.smtp.host || !config.smtp.user || !config.smtp.pass || !to) {
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });

    await transporter.sendMail({
      from: config.smtp.from,
      to,
      subject,
      text,
    });
  } catch (err) {
    if (config.nodeEnv !== 'test') {
      console.warn('Optional email notification skipped:', err.message);
    }
  }
}

/**
 * POST /api/messages
 */
async function sendMessage(req, res, next) {
  try {
    const { itemId, content, contactReply = '', anonymous = false } = req.body;

    const item = await Item.findById(itemId).populate('userId', 'name email');
    if (!item) {
      return res.status(404).json({ message: 'Item listing not found' });
    }

    const recipientId = req.body.recipientId || item.userId._id;

    if (String(recipientId) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot send a message to yourself' });
    }

    const recipientUser = await User.findById(recipientId).select('name email');
    if (!recipientUser) {
      return res.status(404).json({ message: 'Recipient user not found' });
    }

    const message = await Message.create({
      itemId: item._id,
      senderId: req.user._id,
      recipientId: recipientUser._id,
      senderName: anonymous ? 'Anonymous Finder/Owner' : req.user.name,
      contactReply: String(contactReply).trim(),
      content: String(content).trim(),
    });

    const populated = await Message.findById(message._id)
      .populate('itemId', 'title type status image location')
      .populate('senderId', 'name avatarColor')
      .populate('recipientId', 'name avatarColor')
      .lean();

    await sendEmailNotification({
      to: recipientUser.email,
      subject: `New Lost & Found inquiry about "${item.title}"`,
      text: `${populated.senderName} sent you a message regarding "${item.title}":\n\n${message.content}\n\nReply inside your Lost & Found Dashboard.`,
    });

    return res.status(201).json({ message: populated });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/messages
 */
async function getMyMessages(req, res, next) {
  try {
    const userId = req.user._id;
    const [inbox, sent] = await Promise.all([
      Message.find({ recipientId: userId })
        .populate('itemId', 'title type status image location')
        .populate('senderId', 'name avatarColor')
        .sort({ createdAt: -1 })
        .lean(),
      Message.find({ senderId: userId })
        .populate('itemId', 'title type status image location')
        .populate('recipientId', 'name avatarColor')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const unreadCount = inbox.filter((m) => !m.read).length;

    return res.json({ inbox, sent, unreadCount });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/messages/:id/read
 */
async function markMessageRead(req, res, next) {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (String(message.recipientId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to update this message' });
    }

    message.read = true;
    await message.save();

    return res.json({ message });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  sendMessage,
  getMyMessages,
  markMessageRead,
};
