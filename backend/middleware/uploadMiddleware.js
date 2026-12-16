const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} = require('../config/cloudinary');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error('Only JPEG, PNG, WEBP, and GIF images are allowed');
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

const MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

/**
 * Persists an uploaded image buffer to Cloudinary (when configured) or local /uploads.
 * @param {Express.Multer.File} file
 * @returns {Promise<{url: string, publicId: string}>}
 */
async function persistUploadedImage(file) {
  if (!file) return { url: '', publicId: '' };

  if (isCloudinaryConfigured) {
    return uploadBufferToCloudinary(file.buffer);
  }

  const uploadsDir = path.resolve(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const ext = MIME_EXT[file.mimetype] || '.jpg';
  const filename = `item-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const targetPath = path.join(uploadsDir, filename);
  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${filename}`,
    publicId: '',
  };
}

module.exports = {
  upload,
  persistUploadedImage,
};
