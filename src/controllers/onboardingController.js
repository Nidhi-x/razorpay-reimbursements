const userModel = require('../models/userModel');
const { hashPassword, comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');
const { COOKIE_NAME } = require('../middlewares/auth');

const ORG_DOMAIN = '@org.com';

function isOrgEmail(email) {
  return typeof email === 'string' && email.toLowerCase().endsWith(ORG_DOMAIN);
}

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 24 * 60 * 60 * 1000, // 1 day
};

async function register(req, res) {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ status: 'error', message: 'name, email and password are required' });
    }

    if (!isOrgEmail(email)) {
      return res.status(400).json({ status: 'error', message: 'Only org.com emails are allowed' });
    }

    const existing = await userModel.findByEmail(email.toLowerCase());
    if (existing) {
      return res.status(409).json({ status: 'error', message: 'An account with this email already exists' });
    }

    const passwordHash = await hashPassword(password);
    const user = await userModel.createUser({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'EMP',
    });

    return res.status(201).json({ status: 'success', data: { user } });
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ status: 'error', message: 'email and password are required' });
    }

    if (!isOrgEmail(email)) {
      return res.status(400).json({ status: 'error', message: 'Only org.com emails are allowed' });
    }

    const user = await userModel.findByEmail(email.toLowerCase());
    if (!user) {
      return res.status(401).json({ status: 'error', message: 'Invalid email or password' });
    }

    const passwordMatches = await comparePassword(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ status: 'error', message: 'Invalid email or password' });
    }

    const token = signToken({ userId: user.id, role: user.role });
    res.cookie(COOKIE_NAME, token, cookieOptions);

    return res.status(200).json({
      status: 'success',
      data: {
        user: { userId: user.id, name: user.name, email: user.email, role: user.role },
      },
    });
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

async function logout(req, res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  return res.status(200).json({ status: 'success', data: { message: 'Logged out' } });
}

module.exports = { register, login, logout };
