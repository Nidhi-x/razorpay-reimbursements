const express = require('express');
const router = express.Router();

router.use('/onboardings', require('./onboardingRoutes'));
router.use('/roles', require('./roleRoutes'));
router.use('/employees', require('./employeeRoutes'));
router.use('/reimbursements', require('./reimbursementRoutes'));

module.exports = router;
