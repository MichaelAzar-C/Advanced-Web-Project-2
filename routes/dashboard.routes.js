const express = require('express');
const router = express.Router();
const controller = require('../controllers/dashboard.controller');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, controller.showDashboard);

module.exports = router;
