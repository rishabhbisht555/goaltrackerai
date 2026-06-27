const express = require('express');
const schedulerController = require('../controllers/schedulerController');
const { protect } = require('../middlewares/auth');

const router = express.Router();

router.use(protect);

router.get('/:id/schedule', schedulerController.getSchedule);
router.post('/:id/complete-day', schedulerController.completeDay);

module.exports = router;
