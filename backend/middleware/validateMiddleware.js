const { ITEM_CATEGORIES } = require('../models/Item');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function createValidationError(message, details = []) {
  const err = new Error(message);
  err.statusCode = 400;
  if (details.length) err.details = details;
  return err;
}

function validateRegister(req, _res, next) {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || String(name).trim().length < 2) {
    errors.push('Name must be at least 2 characters');
  }
  if (!email || !EMAIL_REGEX.test(String(email).trim())) {
    errors.push('Valid email address is required');
  }
  if (!password || String(password).length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  if (errors.length) {
    return next(createValidationError(errors[0], errors));
  }
  return next();
}

function validateLogin(req, _res, next) {
  const { email, password } = req.body;
  if (!email || !EMAIL_REGEX.test(String(email).trim())) {
    return next(createValidationError('Valid email address is required'));
  }
  if (!password) {
    return next(createValidationError('Password is required'));
  }
  return next();
}

function validateItemPayload(isUpdate = false) {
  return (req, _res, next) => {
    const { title, description, category, type, location, date, contactPreference } = req.body;
    const errors = [];

    if (!isUpdate || title !== undefined) {
      if (!title || String(title).trim().length < 3) {
        errors.push('Title must be at least 3 characters');
      }
    }
    if (!isUpdate || description !== undefined) {
      if (!description || String(description).trim().length < 10) {
        errors.push('Description must be at least 10 characters');
      }
    }
    if (!isUpdate || category !== undefined) {
      if (!ITEM_CATEGORIES.includes(category)) {
        errors.push('Please select a valid category');
      }
    }
    if (!isUpdate || type !== undefined) {
      if (!['lost', 'found'].includes(type)) {
        errors.push('Type must be either "lost" or "found"');
      }
    }
    if (!isUpdate || location !== undefined) {
      if (!location || String(location).trim().length < 2) {
        errors.push('Location must be at least 2 characters');
      }
    }
    if (!isUpdate || date !== undefined) {
      const parsed = new Date(date);
      if (!date || Number.isNaN(parsed.getTime())) {
        errors.push('A valid date is required');
      }
    }
    if (
      contactPreference !== undefined &&
      !['in-app', 'email', 'phone', 'both'].includes(contactPreference)
    ) {
      errors.push('Invalid contact preference');
    }

    if (errors.length) {
      return next(createValidationError(errors[0], errors));
    }
    return next();
  };
}

function validateMessagePayload(req, _res, next) {
  const { itemId, content } = req.body;
  if (!itemId) {
    return next(createValidationError('Item reference is required'));
  }
  if (!content || String(content).trim().length < 5) {
    return next(createValidationError('Message must be at least 5 characters'));
  }
  return next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateItemPayload,
  validateMessagePayload,
};
