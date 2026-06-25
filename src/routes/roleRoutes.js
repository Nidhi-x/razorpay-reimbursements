const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const { authenticate } = require('../middlewares/auth');
const { requireRole } = require('../middlewares/rbac');

router.post('/assign', authenticate, requireRole(['CFO']), roleController.assignRole);

module.exports = router;
