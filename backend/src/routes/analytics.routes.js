const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middlewares/auth');

const router = express.Router();

router.use(protect);

router.get('/:id/analytics', analyticsController.getAnalytics);

module.exports = router;
