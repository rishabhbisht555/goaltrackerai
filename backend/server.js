const { startServer } = require('./src/app');
const { PORT } = require('./src/config/env');

startServer(PORT).catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
