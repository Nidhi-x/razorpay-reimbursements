const express = require('express');
const router = express.Router();
const reimbursementController = require('../controllers/reimbursementController');
const { authenticate } = require('../middlewares/auth');
const { requireRole } = require('../middlewares/rbac');

router.post('/', authenticate, requireRole(['EMP']), reimbursementController.raiseReimbursement);
router.get('/', authenticate, reimbursementController.listReimbursements);
router.patch(
  '/',
  authenticate,
  requireRole(['RM', 'APE', 'CFO']),
  reimbursementController.patchReimbursement
);
router.get('/:userId', authenticate, reimbursementController.listReimbursementsForUser);

module.exports = router;
