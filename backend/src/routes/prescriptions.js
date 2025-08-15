const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Protected routes - require authentication
router.use(authenticateToken);

// Placeholder routes - implement as needed
router.get('/', (req, res) => {
  res.json({ message: 'Prescriptions endpoint - implement as needed' });
});

module.exports = router;
