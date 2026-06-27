const express = require('express');
const { protect } = require('../middlewares/auth');
const goalosService = require('../services/goalosService');
const { sendSuccess, sendError } = require('../utils/response');

const router = express.Router();
router.use(protect);

router.post('/generate', async (req, res) => {
  try {
    const { goalTitle, goalDescription = '', totalHours, dailyLimitMinutes } = req.body;
    const result = await goalosService.createRoadmapWithTasks({
      userId: req.user._id,
      goalTitle,
      goalDescription,
      totalHours,
      dailyLimitMinutes,
    });
    return sendSuccess(res, 201, result);
  } catch (error) {
    return sendError(res, 400, error.message);
  }
});

router.get('/:id/schedule', async (req, res) => {
  try {
    const schedule = await goalosService.getSchedule(req.params.id);
    return sendSuccess(res, 200, { schedule });
  } catch (error) {
    return sendError(res, 400, error.message);
  }
});

router.get('/:id/analytics', async (req, res) => {
  try {
    const analytics = await goalosService.getAnalytics(req.params.id);
    return sendSuccess(res, 200, { analytics });
  } catch (error) {
    return sendError(res, 400, error.message);
  }
});

module.exports = router;
