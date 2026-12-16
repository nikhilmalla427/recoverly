const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Generates a signed JWT access token for a user.
 * @param {string} userId
 * @param {string} role
 * @returns {string}
 */
function generateToken(userId, role = 'user') {
  return jwt.sign({ id: userId, role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

module.exports = generateToken;
