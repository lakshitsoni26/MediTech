require('dotenv').config();
const app = require('./app');
const { connectDatabase } = require('./config/database');
const { connectRedis } = require('./config/redis');
const { initializeQueues } = require('./jobs/queueManager');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 4000;

async function startServer() {
  // Always start the HTTP server first to expose health endpoint even if deps are down
  const server = app.listen(PORT, () => {
    logger.info(`🚀 MediChain Backend API running on port ${PORT}`);
    logger.info(`📊 Health check: http://localhost:${PORT}/health`);
    logger.info(`🔗 API Base URL: http://localhost:${PORT}/api/v1`);
    logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  });

  // Best-effort connect dependencies with retries
  const withRetry = async (fn, name, retries = 5, delayMs = 2000) => {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        await fn();
        logger.info(`✅ ${name} connected (attempt ${attempt})`);
        return;
      } catch (error) {
        logger.warn(`⚠️ ${name} connection failed (attempt ${attempt}/${retries}): ${error.message}`);
        if (attempt < retries) await new Promise(r => setTimeout(r, delayMs));
      }
    }
    logger.error(`❌ ${name} unavailable after ${retries} attempts. Continuing without it.`);
  };

  await withRetry(connectDatabase, 'Database');
  await withRetry(connectRedis, 'Redis');

  try {
    await initializeQueues();
    logger.info('✅ Job queues initialized');
  } catch (error) {
    logger.warn(`⚠️ Failed to initialize job queues: ${error.message}`);
  }

  // Graceful shutdown
  const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down gracefully`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
});

startServer();
