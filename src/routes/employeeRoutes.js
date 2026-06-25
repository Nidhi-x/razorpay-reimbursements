const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { authenticate } = require('../middlewares/auth');
const { requireRole } = require('../middlewares/rbac');

router.get('/', authenticate, employeeController.listEmployees);
router.post('/assign', authenticate, requireRole(['CFO']), employeeController.assignEmployeeToManager);
router.delete('/assign', authenticate, requireRole(['CFO']), employeeController.removeEmployeeFromManager);

module.exports = router;
