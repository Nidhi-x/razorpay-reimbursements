const { verifyToken } = require('../utils/jwt');
const userModel = require('../models/userModel');

const COOKIE_NAME = 'auth_token';

async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
      return res.status(401).json({ status: 'error', message: 'Not authenticated' });
    }

    const decoded = verifyToken(token);
    // Note: The controller should sign the token with { userId: user.id }
    const user = await userModel.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ status: 'error', message: 'User no longer exists' });
    }

    req.user = user; // user object contains { id, name, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ status: 'error', message: 'Invalid or expired session' });
  }
}

module.exports = { authenticate, COOKIE_NAME };
