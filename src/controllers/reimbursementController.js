const reimbursementService = require('../services/reimbursementService');

async function raiseReimbursement(req, res) {
  try {
    if (req.user.role !== 'EMP') {
      return res.status(403).json({ status: 'error', message: 'Only an EMP can raise a reimbursement' });
    }

    const { title, description, amount } = req.body || {};

    if (!title || amount === undefined || amount === null) {
      return res.status(400).json({ status: 'error', message: 'title and amount are required' });
    }

    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ status: 'error', message: 'amount must be a positive number' });
    }

    const reimbursement = await reimbursementService.raise({
      employeeId: req.user.id,
      title,
      description: description || '',
      amount: numericAmount,
    });

    return res.status(201).json({ status: 'success', data: { reimbursement } });
  } catch (err) {
    console.error('raiseReimbursement error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

async function listReimbursements(req, res) {
  try {
    const reimbursements = await reimbursementService.getForRole(req.user);
    return res.status(200).json({ status: 'success', data: { reimbursements } });
  } catch (err) {
    console.error('listReimbursements error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

async function listReimbursementsForUser(req, res) {
  try {
    const targetUserId = req.params.userId;

    if (!targetUserId) {
      return res.status(400).json({ status: 'error', message: 'Invalid user id' });
    }

    const reimbursements = await reimbursementService.getForSubordinate(req.user, targetUserId);

    if (reimbursements === null) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only view reimbursements of your direct EMP subordinates',
      });
    }

    return res.status(200).json({ status: 'success', data: { reimbursements } });
  } catch (err) {
    console.error('listReimbursementsForUser error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

async function patchReimbursement(req, res) {
  try {
    if (req.user.role === 'EMP') {
      return res.status(403).json({ status: 'error', message: 'EMP cannot edit a reimbursement once raised' });
    }

    const { reimbursementId, status } = normalizeBody(req.body, req.params);
    const allowedStatuses = ['APPROVED', 'REJECTED'];

    if (!reimbursementId || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: `reimbursementId and a valid status (${allowedStatuses.join(' | ')}) are required`,
      });
    }

    const result = await reimbursementService.applyDecision({
      reimbursementId,
      decidingUser: req.user,
      status,
    });

    if (result.error === 'NOT_FOUND') {
      return res.status(404).json({ status: 'error', message: 'Reimbursement not found' });
    }
    if (result.error === 'FORBIDDEN') {
      return res.status(403).json({ status: 'error', message: 'You are not permitted to act on this reimbursement' });
    }
    if (result.error === 'RM_PENDING') {
      return res.status(409).json({ status: 'error', message: 'Reimbursement is still pending at the RM level' });
    }
    if (result.error === 'ALREADY_DECIDED') {
      return res.status(409).json({ status: 'error', message: 'This stage has already been decided' });
    }

    return res.status(200).json({ status: 'success', data: { reimbursement: result.data } });
  } catch (err) {
    console.error('patchReimbursement error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

// Spec's request body uses `userId` for the actor, but the actor is already
// known from the auth cookie (req.user). We treat the body's `userId` as the
// target reimbursement reference unless a `reimbursementId` is explicitly sent.
function normalizeBody(body = {}, params = {}) {
  return {
    reimbursementId: body.reimbursementId ?? body.userId ?? params.id,
    status: body.status,
  };
}

module.exports = {
  raiseReimbursement,
  listReimbursements,
  listReimbursementsForUser,
  patchReimbursement,
};
