const userModel = require('../models/userModel');

async function assignRole(req, res) {
  try {
    const { userId, role } = req.body || {};

    if (!userId || !role) {
      return res.status(400).json({ status: 'error', message: 'userId and role are required' });
    }

    if (!userModel.ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        status: 'error',
        message: `role must be one of: ${userModel.ALLOWED_ROLES.join(', ')}`,
      });
    }

    const targetUser = await userModel.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    const updated = await userModel.updateRole(userId, role);

    return res.status(200).json({ status: 'success', data: { user: updated } });
  } catch (err) {
    console.error('assignRole error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

module.exports = { assignRole };
