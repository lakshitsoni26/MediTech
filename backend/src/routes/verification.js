const express = require('express');
const verificationController = require('../controllers/verificationController');

const router = express.Router();

// Public route - no authentication required
router.get('/', verificationController.verifyPrescription);

module.exports = router;
