const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDatabase = require('./database/connect');
const authRoutes = require('./routes/auth.routes');
const roadmapRoutes = require('./routes/roadmap.routes');
const schedulerRoutes = require('./routes/scheduler.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const goalosRoutes = require('./routes/goalos.routes');
const { sendSuccess } = require('./utils/response');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/health', (req, res) => {
  sendSuccess(res, 200, {
    status: 'ok',
    message: 'GoalTrackerAI backend is running',
  });
});

app.get('/api', (req, res) => {
  sendSuccess(res, 200, {
    message: 'Welcome to GoalTrackerAI API',
    version: '1.0.0',
  });
});

app.use('/auth', authRoutes);
app.use('/roadmaps', roadmapRoutes);
app.use('/scheduler', schedulerRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/goalos', goalosRoutes);

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Invalid JSON payload' });
  }

  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const startServer = async (port = 5000) => {
  await connectDatabase();
  return app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
};

module.exports = { app, startServer };
