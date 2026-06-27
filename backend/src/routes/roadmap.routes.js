const express = require('express');
const roadmapController = require('../controllers/roadmapController');
const schedulerController = require('../controllers/schedulerController');
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middlewares/auth');

const router = express.Router();

router.use(protect);

router.post('/', roadmapController.createRoadmap);
router.get('/', roadmapController.getRoadmaps);
router.get('/:id', roadmapController.getRoadmap);
router.patch('/:id', roadmapController.updateRoadmap);
router.delete('/:id', roadmapController.deleteRoadmap);
router.get('/:id/schedule', schedulerController.getSchedule);
router.post('/:id/complete-day', schedulerController.completeDay);
router.get('/:id/analytics', analyticsController.getAnalytics);

router.get('/:id/tasks', roadmapController.getTasks);
router.post('/:id/tasks', roadmapController.createTask);
router.post('/tasks', roadmapController.createTask);
router.patch('/tasks/:id', roadmapController.updateTask);
router.patch('/tasks/:id/complete', schedulerController.completeTask);
router.delete('/tasks/:id', roadmapController.deleteTask);

module.exports = router;
